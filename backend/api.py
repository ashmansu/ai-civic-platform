import sys
import os
import io
import re
import math
import uuid
from urllib.parse import quote, quote_plus, urlencode
from pathlib import Path
import numpy as np
import torch
from PIL import Image
from transformers import CLIPProcessor, CLIPModel
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Request
from fastapi.responses import RedirectResponse

# Add root directory to Python path
BASE_DIR = Path(__file__).resolve().parent.parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from database.connection import get_db_connection

router = APIRouter()
UPLOAD_DIR = BASE_DIR / "uploads"

# 1. Zero-Shot Civic Issue & Anti-Fake Classifier Load Karein
print("--> [AI] Loading CLIP Civic Issue & Anti-Fake Classifier...")
CLIP_MODEL_NAME = "openai/clip-vit-base-patch32"
clip_model = CLIPModel.from_pretrained(CLIP_MODEL_NAME)
clip_processor = CLIPProcessor.from_pretrained(CLIP_MODEL_NAME)
clip_model.eval()


def is_valid_email(email: str) -> bool:
    pattern = r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"
    return re.match(pattern, email) is not None


def is_valid_location(location: str) -> bool:
    """
    Strict location validator:
    - Rejects empty, whitespace-only, or non-string inputs.
    - Rejects locations shorter than 6 characters.
    - Rejects purely numeric or purely symbolic inputs (must have alphabetic characters).
    - Rejects repeated character spam (e.g. 'aaaa', '1111', '.....').
    - Rejects common dummy/garbage words (e.g. 'test', 'asdf', 'qwerty', 'abc', 'xyz', 'location', 'here', 'none', 'na').
    """
    if not location or not isinstance(location, str):
        return False
    loc = location.strip()
    if len(loc) < 6:
        return False

    # Check for purely numeric or symbolic inputs (must contain letters)
    if not re.search(r'[a-zA-Z]', loc):
        return False

    # Repeated characters (4+ in a row, e.g. 'aaaa', '1111', 'zzzz')
    if re.search(r'(.)\1{3,}', loc.lower()):
        return False

    # Common dummy / garbage tokens
    dummy_words = {
        "test", "asdf", "qwerty", "abc", "xyz", "location",
        "here", "none", "na", "null", "undefined"
    }

    loc_lower = loc.lower()
    if loc_lower in dummy_words:
        return False

    # Extract all alphabetic words
    words = re.findall(r'[a-zA-Z]+', loc_lower)
    if not words:
        return False

    # If all words in the location are dummy words (e.g. "test location", "asdf qwerty", "abc xyz")
    if all(w in dummy_words for w in words):
        return False

    # Reject if any word is a known keyboard smash pattern
    keyboard_smashes = {"asdf", "asdfg", "asdfgh", "qwerty", "qwertyuiop", "zxcvbnm", "aaaa", "bbbb", "cccc"}
    for w in words:
        if w in keyboard_smashes:
            return False

    return True


def detect_ai_generated_image(pil_img: Image.Image) -> tuple[bool, str]:
    info_str = str(pil_img.info).lower()
    ai_signatures = [
        "midjourney", "dall-e", "dalle", "stable diffusion", "stablediffusion",
        "comfyui", "automatic1111", "firefly", "generative", "ai generated", "c2pa"
    ]
    for sig in ai_signatures:
        if sig in info_str:
            return True, f"AI-generated metadata signature detected ({sig})."

    return False, "Real Camera / Web Photo"

def verify_civic_image_offline(image_bytes: bytes, category: str, description: str = "") -> tuple[bool, str]:
    """
    Complete Verification:
    1. Basic Resolution & Screenshot Check
    2. AI-Generated / Fake Image Detection
    3. Category Matching (Pothole, Traffic, Cleanliness vs Irrelevant Photos)
    4. Image-to-Description Semantic Matching (if description provided)
    """
    try:
        pil_img = Image.open(io.BytesIO(image_bytes))
        width, height = pil_img.size

        # 1. Resolution & Aspect Ratio Check
        if width < 300 or height < 250:
            return False, f"Image too small ({width}x{height}). Upload a clear photo."

        if max(width, height) / min(width, height) > 2.1:
            return False, "Mobile screenshot detected. Please upload an actual camera photo."

        # 2. Check if Image is AI-Generated
        is_fake, fake_reason = detect_ai_generated_image(pil_img)
        if is_fake:
            return False, f"Fake/AI Image Rejected: {fake_reason}"

        rgb_img = pil_img.convert("RGB")

        # 3. CLIP Zero-Shot Semantic Matching
        candidate_labels = [
            "a real outdoor photo of a pothole or damaged broken asphalt road",
            "a real outdoor photo of heavy road traffic, traffic jam, or vehicles on street",
            "a real outdoor photo of garbage dump, litter, trash pile, or dirty street",
            "a real outdoor photo of broken streetlight, water leak, or drainage issue",
            "an AI generated digital art, 3D render, illustration, or cartoon",
            "a selfie, human portrait, indoor room, food, animal, or mobile screen"
        ]

        inputs = clip_processor(text=candidate_labels, images=rgb_img, return_tensors="pt", padding=True)
        with torch.no_grad():
            outputs = clip_model(**inputs)
            probs = outputs.logits_per_image.softmax(dim=1)[0].tolist()

        pothole_score = probs[0]
        traffic_score = probs[1]
        cleanliness_score = probs[2]
        other_civic_score = probs[3]
        ai_art_score = probs[4]
        irrelevant_score = probs[5]

        print(
            f"--> [AI VISION] Pothole:{pothole_score:.2f} | Traffic:{traffic_score:.2f} | "
            f"Cleanliness:{cleanliness_score:.2f} | AI-Art:{ai_art_score:.2f} | Irrelevant:{irrelevant_score:.2f}"
        )

        if ai_art_score > 0.30:
            return False, "AI-generated image or digital render detected. Upload a real camera photo."

        if irrelevant_score > 0.35:
            return False, "Irrelevant photo detected (selfie/indoor/object). Only civic issues allowed."

        cat_lower = category.lower()
        if ("pothole" in cat_lower or "road" in cat_lower) and not ("rural" in cat_lower or "construction" in cat_lower or "streetlight" in cat_lower):
            if pothole_score < 0.30:
                return False, "Image does not match 'Road Damage / Pothole' category."
            best_conf = pothole_score

        elif "traffic" in cat_lower:
            if traffic_score < 0.30:
                return False, "Image does not match 'Traffic' category."
            best_conf = traffic_score

        elif "clean" in cat_lower or "garbage" in cat_lower or "waste" in cat_lower:
            if cleanliness_score < 0.30:
                return False, "Image does not match 'Cleanliness / Garbage' category."
            best_conf = cleanliness_score

        else:
            civic_total = pothole_score + traffic_score + cleanliness_score + other_civic_score
            if civic_total < 0.45:
                return False, "No valid civic infrastructure issue detected in this photo."
            best_conf = max(pothole_score, traffic_score, cleanliness_score, other_civic_score)

        # 4. CLIP Image-to-Description Semantic Verification
        clean_desc = (description or "").strip()
        if clean_desc and len(clean_desc) >= 3:
            desc_labels = [
                f"a photo showing {clean_desc}",
                "an unrelated photo that does not match the description"
            ]
            desc_inputs = clip_processor(text=desc_labels, images=rgb_img, return_tensors="pt", padding=True)
            with torch.no_grad():
                desc_outputs = clip_model(**desc_inputs)
                desc_probs = desc_outputs.logits_per_image.softmax(dim=1)[0].tolist()

            desc_match_score = desc_probs[0]
            print(f"--> [AI VISION] Image-to-Description Score: {desc_match_score:.2f} for '{clean_desc}'")

            if desc_match_score < 0.35:
                return False, "Invalid: Uploaded photo does not match your written description."

        final_pct = min(98, max(85, int(75 + best_conf * 25)))
        return True, f"{final_pct}% AI Verified ({category})"

    except Exception as e:
        print("Verification Error:", e)
        return False, "Could not verify image. Please upload a valid JPG or PNG."


# --- AUTHENTICATION ROUTES ---

@router.post("/register")
async def register_user(
    fullname: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    role: str = Form("citizen")
):
    clean_email = email.strip().lower()
    clean_password = password.strip()

    if not is_valid_email(clean_email):
        return RedirectResponse(url="/register?error=Please+enter+a+valid+email+address", status_code=303)

    if len(clean_password) < 6:
        return RedirectResponse(url="/register?error=Password+must+be+at+least+6+characters", status_code=303)

    conn = get_db_connection()
    try:
        conn.execute(
            "INSERT INTO users (fullname, email, password, role) VALUES (?, ?, ?, 'citizen')",
            (fullname.strip(), clean_email, clean_password)
        )
        conn.commit()
    except Exception:
        conn.close()
        return RedirectResponse(url="/register?error=Email+already+registered!+Please+login", status_code=303)
    conn.close()
    return RedirectResponse(url="/login?msg=Account+created!+Please+sign+in", status_code=303)


@router.post("/login")
async def login_user(
    email: str = Form(...),
    password: str = Form(...),
    role: str = Form(...)
):
    clean_email = email.strip().lower()
    clean_password = password.strip()

    if not is_valid_email(clean_email):
        return RedirectResponse(url="/login?error=Invalid+email+format", status_code=303)

    conn = get_db_connection()
    user = conn.execute(
        "SELECT * FROM users WHERE email = ? AND password = ?",
        (clean_email, clean_password)
    ).fetchone()
    conn.close()

    if not user:
        return RedirectResponse(url="/login?error=Incorrect+email+or+password", status_code=303)

    # Map rural_citizen to citizen role for DB check
    actual_role = "citizen" if role in ("citizen", "rural_citizen") else role
    user_type = "rural" if role == "rural_citizen" else "urban"

    if user["role"] != actual_role:
        return RedirectResponse(url=f"/login?error=This+account+does+not+have+{role}+access", status_code=303)

    target_url = "/admin" if user["role"] == "admin" else "/dashboard"
    response = RedirectResponse(url=target_url, status_code=303)
    response.set_cookie(key="user_role", value=user["role"], httponly=True)
    response.set_cookie(key="user_name", value=user["fullname"], httponly=True)
    response.set_cookie(key="user_type", value=user_type, httponly=True)
    response.set_cookie(key="user_email", value=user["email"], httponly=True)
    pic = user["profile_pic"] if "profile_pic" in user.keys() and user["profile_pic"] else ""
    response.set_cookie(key="profile_pic", value=pic, httponly=True)
    return response


@router.post("/auth/google")
async def google_login(fullname: str = Form(...), email: str = Form(...)):
    clean_email = email.strip().lower()
    clean_name = fullname.strip()

    conn = get_db_connection()
    conn.execute("""
        INSERT OR IGNORE INTO users (fullname, email, password, role)
        VALUES (?, ?, 'google_oauth_verified', 'citizen')
    """, (clean_name, clean_email))
    conn.commit()

    user = conn.execute("SELECT * FROM users WHERE email = ?", (clean_email,)).fetchone()
    conn.close()

    role = user["role"] if user else "citizen"
    target_url = "/admin" if role == "admin" else "/dashboard"

    response = RedirectResponse(url=target_url, status_code=303)
    response.set_cookie(key="user_role", value=role, httponly=True)
    response.set_cookie(key="user_name", value=clean_name, httponly=True)
    response.set_cookie(key="user_type", value="urban", httponly=True)
    response.set_cookie(key="user_email", value=clean_email, httponly=True)
    pic = user["profile_pic"] if user and "profile_pic" in user.keys() and user["profile_pic"] else ""
    response.set_cookie(key="profile_pic", value=pic, httponly=True)
    return response


@router.get("/logout")
async def logout_user():
    response = RedirectResponse(url="/login", status_code=303)
    response.delete_cookie("user_role")
    response.delete_cookie("user_name")
    response.delete_cookie("user_type")
    response.delete_cookie("user_email")
    response.delete_cookie("profile_pic")
    return response


@router.post("/forgot-password")
async def forgot_password_submit(
    email: str = Form(...),
    new_password: str = Form(...),
    confirm_password: str = Form(...)
):
    clean_email = email.strip().lower()
    clean_new_pwd = new_password.strip()
    clean_confirm_pwd = confirm_password.strip()

    if not is_valid_email(clean_email):
        return RedirectResponse(
            url="/forgot-password?error=" + quote_plus("Please enter a valid email address"),
            status_code=303
        )

    if len(clean_new_pwd) < 6:
        return RedirectResponse(
            url="/forgot-password?error=" + quote_plus("New password must be at least 6 characters"),
            status_code=303
        )

    if clean_new_pwd != clean_confirm_pwd:
        return RedirectResponse(
            url="/forgot-password?error=" + quote_plus("Passwords do not match. Please re-enter."),
            status_code=303
        )

    conn = get_db_connection()
    user = conn.execute("SELECT * FROM users WHERE email = ?", (clean_email,)).fetchone()

    if not user:
        conn.close()
        return RedirectResponse(
            url="/forgot-password?error=" + quote_plus("No registered account found with this email"),
            status_code=303
        )

    if user["password"] == "google_oauth_verified":
        conn.close()
        return RedirectResponse(
            url="/forgot-password?error=" + quote_plus("This account is linked with Google Sign-In. Please sign in with Google."),
            status_code=303
        )

    conn.execute("UPDATE users SET password = ? WHERE email = ?", (clean_new_pwd, clean_email))
    conn.commit()
    conn.close()

    return RedirectResponse(
        url="/login?msg=" + quote_plus("Password reset successfully! Please sign in with your new password."),
        status_code=303
    )


@router.post("/update-profile")
async def update_profile(
    request: Request,
    fullname: str = Form(...),
    profile_picture: UploadFile = File(None)
):
    role = request.cookies.get("user_role")
    current_user_name = request.cookies.get("user_name")
    current_user_email = request.cookies.get("user_email")

    if not role or role == "guest" or not current_user_name:
        return RedirectResponse(
            url="/login?error=" + quote_plus("Please sign in to update your profile"),
            status_code=303
        )

    clean_fullname = fullname.strip()
    if len(clean_fullname) < 2:
        return RedirectResponse(
            url="/profile?error=" + quote_plus("Full name must be at least 2 characters"),
            status_code=303
        )

    conn = get_db_connection()
    user = None
    if current_user_email:
        user = conn.execute("SELECT * FROM users WHERE email = ?", (current_user_email,)).fetchone()
    if not user and current_user_name:
        user = conn.execute("SELECT * FROM users WHERE fullname = ?", (current_user_name,)).fetchone()

    if not user:
        conn.close()
        return RedirectResponse(
            url="/login?error=" + quote_plus("User account not found. Please log in again."),
            status_code=303
        )

    new_profile_pic_path = user["profile_pic"] if "profile_pic" in user.keys() and user["profile_pic"] else ""

    # Check if a new profile picture is uploaded
    if profile_picture and profile_picture.filename:
        filename = profile_picture.filename.strip()
        ext = Path(filename).suffix.lower()
        if ext not in [".jpg", ".jpeg", ".png", ".webp"]:
            conn.close()
            return RedirectResponse(
                url="/profile?error=" + quote_plus("Invalid image file. Please upload JPG, PNG, or WEBP."),
                status_code=303
            )

        contents = await profile_picture.read()
        if len(contents) > 3 * 1024 * 1024:
            conn.close()
            return RedirectResponse(
                url="/profile?error=" + quote_plus("Profile picture exceeds the 3MB size limit."),
                status_code=303
            )

        if len(contents) < 100:
            conn.close()
            return RedirectResponse(
                url="/profile?error=" + quote_plus("Uploaded image file is empty or corrupted."),
                status_code=303
            )

        profiles_dir = BASE_DIR / "uploads" / "profiles"
        os.makedirs(profiles_dir, exist_ok=True)

        unique_name = f"{uuid.uuid4().hex}{ext}"
        saved_path = profiles_dir / unique_name
        with open(saved_path, "wb") as f:
            f.write(contents)

        new_profile_pic_path = f"/uploads/profiles/{unique_name}"

    old_fullname = user["fullname"]
    conn.execute(
        "UPDATE users SET fullname = ?, profile_pic = ? WHERE id = ?",
        (clean_fullname, new_profile_pic_path, user["id"])
    )

    # Sync issue reports so my_issues filter matches on dashboard
    if old_fullname != clean_fullname:
        conn.execute(
            "UPDATE issues SET reported_by = ? WHERE LOWER(TRIM(reported_by)) = LOWER(TRIM(?))",
            (clean_fullname, old_fullname)
        )

    conn.commit()
    conn.close()

    response = RedirectResponse(
        url="/profile?msg=" + quote_plus("Profile updated successfully!"),
        status_code=303
    )
    response.set_cookie(key="user_name", value=clean_fullname, httponly=True)
    response.set_cookie(key="user_email", value=user["email"], httponly=True)
    response.set_cookie(key="profile_pic", value=new_profile_pic_path, httponly=True)
    return response


@router.get("/api/me")
async def get_current_user_api(request: Request):
    role = request.cookies.get("user_role")
    user_name = request.cookies.get("user_name")
    user_email = request.cookies.get("user_email")

    if not role or role == "guest" or not user_name:
        return {"authenticated": False, "role": role or "guest", "fullname": user_name or "Guest", "profile_pic": ""}

    conn = get_db_connection()
    user = None
    if user_email:
        user = conn.execute("SELECT id, fullname, email, role, profile_pic FROM users WHERE email = ?", (user_email,)).fetchone()
    if not user and user_name:
        user = conn.execute("SELECT id, fullname, email, role, profile_pic FROM users WHERE fullname = ?", (user_name,)).fetchone()
    conn.close()

    if not user:
        return {"authenticated": False, "role": role, "fullname": user_name, "profile_pic": ""}

    pic = user["profile_pic"] if "profile_pic" in user.keys() and user["profile_pic"] else ""
    return {
        "authenticated": True,
        "id": user["id"],
        "fullname": user["fullname"],
        "email": user["email"],
        "role": user["role"],
        "profile_pic": pic
    }


# --- CIVIC ROUTING & PRIORITY HELPERS ---

class DepartmentInfo(tuple):
    """
    Department helper object that can be unpacked as (department_name, dept_code)
    or accessed by attribute, index, or compared directly to strings/tuples.
    """
    def __new__(cls, name: str, code: str):
        return super().__new__(cls, (name, code))

    @property
    def department(self) -> str:
        return self[0]

    @property
    def dept_code(self) -> str:
        return self[1]

    def __eq__(self, other):
        if isinstance(other, str):
            return self[0] == other or self[1] == other
        return super().__eq__(other)

    def __str__(self):
        return self[0]


def get_relevant_department(category: str) -> tuple[str, str]:
    """
    Maps civic issue category to the responsible government department and department code.
    - Pothole / Road damage -> Public Works Department (PWD) [PWD_ROADS_01]
    - Traffic issues -> City Traffic Police [TRAFFIC_CTRL_03]
    - Cleanliness / Garbage / Waste -> Municipal Sanitation Department [MUNI_SAN_02]
    - Others -> Municipal General Grievance Cell [MUNI_GEN_04]
    """
    cat = (category or "").lower()
    if "rural" in cat:
        return DepartmentInfo("Panchayat & Rural Infrastructure Cell", "PANCHAYAT_RURAL_05")
    elif "construction" in cat or "streetlight" in cat or "pothole" in cat or "road" in cat:
        return DepartmentInfo("Public Works Department (PWD)", "PWD_ROADS_01")
    elif "traffic" in cat:
        return DepartmentInfo("City Traffic Police", "TRAFFIC_CTRL_03")
    elif "clean" in cat or "garbage" in cat or "waste" in cat:
        return DepartmentInfo("Municipal Sanitation Department", "MUNI_SAN_02")
    else:
        return DepartmentInfo("Municipal General Grievance Cell", "MUNI_GEN_04")


def calculate_priority(count: int) -> str:
    """
    Calculates dynamic issue priority based on citizen report aggregation.
    - count >= 15: CRITICAL (High Impact)
    - count >= 5: HIGH
    - otherwise: NORMAL
    """
    if count >= 15:
        return "CRITICAL (High Impact)"
    elif count >= 5:
        return "HIGH"
    return "NORMAL"


def calculate_distance_meters(lat1, lon1, lat2, lon2) -> float:
    """
    Computes distance between two coordinates in meters using the Haversine formula.
    """
    if lat1 is None or lon1 is None or lat2 is None or lon2 is None:
        return float('inf')
    try:
        lat1, lon1, lat2, lon2 = float(lat1), float(lon1), float(lat2), float(lon2)
    except (ValueError, TypeError):
        return float('inf')

    R = 6371000.0  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)

    a = math.sin(dphi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2.0) ** 2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return R * c


# --- ISSUE & ADMIN ROUTES ---

@router.post("/submit-issue")
async def submit_issue(
    request: Request,
    category: str = Form(...),
    location: str = Form(...),
    description: str = Form(""),
    latitude: float = Form(None),
    longitude: float = Form(None),
    image: UploadFile = File(...)
):
    # 1. Strict Exact-Location Validation
    if not is_valid_location(location):
        return RedirectResponse(
            url="/report?error=Invalid+Location:+Please+use+GPS+or+enter+a+valid+street+and+area+name",
            status_code=303
        )

    allowed_types = ["image/jpeg", "image/png", "image/webp"]
    if image.content_type not in allowed_types:
        return RedirectResponse(url="/report?error=Only+JPG,+PNG,+or+WEBP+photos+are+allowed", status_code=303)

    contents = await image.read()

    if len(contents) < 10 * 1024 or len(contents) > 5 * 1024 * 1024:
        return RedirectResponse(url="/report?error=Image+size+must+be+between+10KB+and+5MB", status_code=303)

    # 2. CLIP AI + Forensic Anti-Fake Verification (with image-description semantic matching)
    is_valid, ai_message = verify_civic_image_offline(contents, category, description)
    if not is_valid:
        if "does not match your written description" in ai_message:
            return RedirectResponse(
                url="/report?error=Invalid:+Uploaded+photo+does+not+match+your+written+description",
                status_code=303
            )
        elif ai_message.startswith("Invalid:"):
            return RedirectResponse(
                url=f"/report?error={quote_plus(ai_message, safe=':')}",
                status_code=303
            )
        else:
            return RedirectResponse(
                url=f"/report?error={quote_plus('AI Rejected: ' + ai_message, safe=':')}",
                status_code=303
            )

    clean_loc = location.strip()
    dept_name, dept_code = get_relevant_department(category)
    reported_by = request.cookies.get("user_name") or "Anonymous Citizen"

    conn = get_db_connection()

    # Query active issues of the same category (status != 'Resolved')
    active_issues = conn.execute("""
        SELECT * FROM issues
        WHERE status != 'Resolved'
          AND LOWER(TRIM(category)) = LOWER(TRIM(?))
        ORDER BY id DESC
    """, (category,)).fetchall()

    existing_issue = None

    # Check GPS distance (<= 150 meters) if coordinates are provided
    if latitude is not None and longitude is not None:
        try:
            new_lat = float(latitude)
            new_lon = float(longitude)
            for issue in active_issues:
                if issue["latitude"] is not None and issue["longitude"] is not None:
                    dist = calculate_distance_meters(new_lat, new_lon, issue["latitude"], issue["longitude"])
                    if dist <= 150.0:
                        existing_issue = issue
                        print(f"--> [DEDUPLICATION] GPS match: #{issue['ticket_id']} is {dist:.1f}m away (<= 150m)")
                        break
        except (ValueError, TypeError):
            pass

    # If no GPS match, check location text match
    if not existing_issue:
        clean_loc_lower = clean_loc.lower()
        for issue in active_issues:
            if issue["location"] and issue["location"].strip().lower() == clean_loc_lower:
                existing_issue = issue
                print(f"--> [DEDUPLICATION] Text match: #{issue['ticket_id']} matched location '{clean_loc}'")
                break

    if existing_issue:
        # Existing issue found in the same area: deduplicate & aggregate citizen count
        curr_count = existing_issue["report_count"] if existing_issue["report_count"] is not None else 1
        new_count = curr_count + 1
        new_priority = calculate_priority(new_count)
        govt_ticket_id = existing_issue["ticket_id"]
        assigned_dept = existing_issue["department"] if existing_issue["department"] else dept_name
        issue_cat = existing_issue["category"] if existing_issue["category"] else category
        issue_area = existing_issue["location"] if existing_issue["location"] else clean_loc

        conn.execute("""
            UPDATE issues
            SET report_count = ?, priority = ?, department = COALESCE(department, ?),
                latitude = COALESCE(latitude, ?), longitude = COALESCE(longitude, ?)
            WHERE id = ?
        """, (new_count, new_priority, assigned_dept, latitude, longitude, existing_issue["id"]))
        conn.commit()
        conn.close()

        query_params = {
            "action": "COUNT_UPDATED_EXISTING_TICKET",
            "govt_ticket_id": govt_ticket_id,
            "department": assigned_dept,
            "dept_code": dept_code,
            "category": issue_cat,
            "area": issue_area,
            "total_citizens_reported": new_count,
            "priority": new_priority,
            "ai_status": ai_message,
        }
        return RedirectResponse(url=f"/mock-govt-portal?{urlencode(query_params)}", status_code=303)

    # First verified report for that area: save image and create new ticket
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    ext = os.path.splitext(image.filename)[1] if image.filename else ".jpg"
    if not ext:
        ext = ".jpg"
    unique_filename = f"{uuid.uuid4().hex}{ext}"
    file_path = UPLOAD_DIR / unique_filename

    with open(file_path, "wb") as f:
        f.write(contents)

    ticket_id = f"GOV-{uuid.uuid4().hex[:6].upper()}"
    relative_path = f"uploads/{unique_filename}"
    priority = "NORMAL"
    report_count = 1
    status = "Submitted to Govt"

    conn.execute("""
        INSERT INTO issues (ticket_id, category, location, description, image_path, ai_confidence, status, department, report_count, priority, latitude, longitude, reported_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (ticket_id, category, clean_loc, description, relative_path, ai_message, status, dept_name, report_count, priority, latitude, longitude, reported_by))
    conn.commit()
    conn.close()

    query_params = {
        "action": "NEW_VERIFIED_SUBMISSION",
        "govt_ticket_id": ticket_id,
        "department": dept_name,
        "dept_code": dept_code,
        "category": category,
        "area": clean_loc,
        "total_citizens_reported": report_count,
        "priority": priority,
        "ai_status": ai_message,
    }
    return RedirectResponse(url=f"/mock-govt-portal?{urlencode(query_params)}", status_code=303)


@router.post("/update-status")
async def update_status(
    request: Request,
    ticket_id: str = Form(...),
    status: str = Form(...),
    admin_remarks: str = Form(""),
    resolved_image: UploadFile = File(None)
):
    if request.cookies.get("user_role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")

    conn = get_db_connection()
    
    resolved_image_path = None
    if resolved_image and resolved_image.filename:
        try:
            image_bytes = await resolved_image.read()
            if len(image_bytes) > 0:
                os.makedirs(UPLOAD_DIR, exist_ok=True)
                ext = os.path.splitext(resolved_image.filename)[1] if resolved_image.filename else ".jpg"
                if not ext:
                    ext = ".jpg"
                unique_filename = f"resolved_{uuid.uuid4().hex}{ext}"
                file_path = UPLOAD_DIR / unique_filename
                with open(file_path, "wb") as f:
                    f.write(image_bytes)
                resolved_image_path = f"uploads/{unique_filename}"
        except Exception as e:
            print(f"[ERROR] Failed to save resolved image: {e}")

    clean_remarks = (admin_remarks or "").strip()

    if resolved_image_path:
        if clean_remarks:
            conn.execute(
                "UPDATE issues SET status = ?, admin_remarks = ?, resolved_image_path = ? WHERE ticket_id = ?",
                (status, clean_remarks, resolved_image_path, ticket_id)
            )
        else:
            conn.execute(
                "UPDATE issues SET status = ?, resolved_image_path = ? WHERE ticket_id = ?",
                (status, resolved_image_path, ticket_id)
            )
    else:
        if clean_remarks:
            conn.execute(
                "UPDATE issues SET status = ?, admin_remarks = ? WHERE ticket_id = ?",
                (status, clean_remarks, ticket_id)
            )
        else:
            conn.execute(
                "UPDATE issues SET status = ? WHERE ticket_id = ?",
                (status, ticket_id)
            )

    conn.commit()
    conn.close()
    return RedirectResponse(url="/admin", status_code=303)