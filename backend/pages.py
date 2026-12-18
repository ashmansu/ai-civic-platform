import sys
from pathlib import Path
from urllib.parse import quote_plus
from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import HTMLResponse, RedirectResponse
from fastapi.templating import Jinja2Templates

BASE_DIR = Path(__file__).resolve().parent.parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from database.connection import get_db_connection

router = APIRouter()
templates = Jinja2Templates(directory=str(BASE_DIR / "frontend" / "templates"))


def get_auth_context(request: Request) -> dict:
    """Helper to extract user session and profile picture for all templates."""
    role = request.cookies.get("user_role")
    user_name = request.cookies.get("user_name")
    user_email = request.cookies.get("user_email")
    profile_pic = request.cookies.get("profile_pic") or ""

    if role and role != "guest" and user_name and not profile_pic:
        try:
            conn = get_db_connection()
            user = None
            if user_email:
                user = conn.execute("SELECT profile_pic FROM users WHERE email = ?", (user_email,)).fetchone()
            if not user and user_name:
                user = conn.execute("SELECT profile_pic FROM users WHERE fullname = ?", (user_name,)).fetchone()
            conn.close()
            if user and "profile_pic" in user.keys() and user["profile_pic"]:
                profile_pic = user["profile_pic"]
        except Exception:
            pass

    return {
        "role": role,
        "user_name": user_name,
        "profile_pic": profile_pic
    }


@router.get("/", response_class=HTMLResponse)
async def home_page(request: Request):
    auth_ctx = get_auth_context(request)
    return templates.TemplateResponse(request=request, name="index.html", context={
        **auth_ctx
    })


@router.get("/about", response_class=HTMLResponse)
async def about_page(request: Request):
    auth_ctx = get_auth_context(request)
    return templates.TemplateResponse(request=request, name="about.html", context={
        **auth_ctx
    })


@router.get("/track", response_class=HTMLResponse)
async def track_page(request: Request, ticket_id: str = ""):
    auth_ctx = get_auth_context(request)
    issue = None
    error = None
    clean_ticket = (ticket_id or "").strip()
    if clean_ticket:
        search_id = clean_ticket.lstrip('#').upper()
        conn = get_db_connection()
        issue = conn.execute("SELECT * FROM issues WHERE UPPER(ticket_id) = ?", (search_id,)).fetchone()
        conn.close()
        if not issue:
            error = f"Ticket '{clean_ticket}' not found. Please verify the ID (e.g. GOV-XXXXXX) and try again."

    return templates.TemplateResponse(request=request, name="track.html", context={
        **auth_ctx,
        "ticket_id": clean_ticket,
        "issue": issue,
        "error": error
    })


@router.get("/login", response_class=HTMLResponse)
async def login_page(request: Request):
    auth_ctx = get_auth_context(request)
    return templates.TemplateResponse(request=request, name="login.html", context={
        **auth_ctx
    })


@router.get("/register", response_class=HTMLResponse)
async def register_page(request: Request):
    auth_ctx = get_auth_context(request)
    return templates.TemplateResponse(request=request, name="register.html", context={
        **auth_ctx
    })


@router.get("/forgot-password", response_class=HTMLResponse)
async def forgot_password_page(request: Request):
    auth_ctx = get_auth_context(request)
    return templates.TemplateResponse(request=request, name="forgot_password.html", context={
        **auth_ctx,
        "error": request.query_params.get("error"),
        "msg": request.query_params.get("msg")
    })


@router.get("/report", response_class=HTMLResponse)
async def report_page(request: Request):
    auth_ctx = get_auth_context(request)
    return templates.TemplateResponse(request=request, name="report.html", context={
        **auth_ctx
    })


@router.get("/guest")
async def guest_mode():
    response = RedirectResponse(url="/dashboard", status_code=303)
    response.set_cookie(key="user_role", value="guest", httponly=True)
    response.set_cookie(key="user_name", value="Guest Citizen", httponly=True)
    response.delete_cookie("user_email")
    response.delete_cookie("profile_pic")
    return response


@router.get("/profile", response_class=HTMLResponse)
async def profile_page(request: Request):
    role = request.cookies.get("user_role")
    user_name = request.cookies.get("user_name")
    user_email = request.cookies.get("user_email")

    if not role or role == "guest" or not user_name:
        return RedirectResponse(
            url="/login?error=" + quote_plus("Please sign in to view your profile"),
            status_code=303
        )

    conn = get_db_connection()
    user = None
    if user_email:
        user = conn.execute("SELECT * FROM users WHERE email = ?", (user_email,)).fetchone()
    if not user and user_name:
        user = conn.execute("SELECT * FROM users WHERE fullname = ?", (user_name,)).fetchone()

    user_reports_count = 0
    if user:
        row = conn.execute(
            "SELECT COUNT(*) as cnt FROM issues WHERE LOWER(TRIM(reported_by)) = LOWER(TRIM(?))",
            (user["fullname"],)
        ).fetchone()
        if row:
            user_reports_count = row["cnt"]
    conn.close()

    if not user:
        return RedirectResponse(
            url="/login?error=" + quote_plus("User session expired. Please sign in again."),
            status_code=303
        )

    profile_pic = user["profile_pic"] if "profile_pic" in user.keys() and user["profile_pic"] else ""

    return templates.TemplateResponse(request=request, name="profile.html", context={
        "user": user,
        "role": role,
        "user_name": user["fullname"],
        "user_email": user["email"],
        "profile_pic": profile_pic,
        "user_reports_count": user_reports_count,
        "error": request.query_params.get("error"),
        "msg": request.query_params.get("msg")
    })


@router.get("/dashboard", response_class=HTMLResponse)
async def dashboard_page(request: Request):
    auth_ctx = get_auth_context(request)
    user_name = auth_ctx["user_name"]
    role = auth_ctx["role"]
    user_type = request.cookies.get("user_type")

    conn = get_db_connection()
    issues = conn.execute("SELECT * FROM issues ORDER BY created_at DESC").fetchall()
    conn.close()

    all_issues = issues
    my_issues = [
        i for i in all_issues
        if i["reported_by"] and user_name and i["reported_by"].strip().lower() == user_name.strip().lower()
    ] if user_name and role != "guest" else []

    # Active safety alerts for 2-3 km simulation zone (streetlight, construction, pothole, traffic)
    safety_alerts = [
        i for i in all_issues
        if (i["status"] or "").strip().lower() in ("pending", "in progress", "submitted to govt")
        and any(k in (i["category"] or "").lower() or k in (i["description"] or "").lower() for k in ["streetlight", "construction", "pothole", "traffic", "dark", "hazard", "road"])
    ]

    total_issues = len(all_issues)
    critical_issues = sum(1 for i in all_issues if "CRITICAL" in (i["priority"] or "").upper())
    resolved_issues = sum(1 for i in all_issues if (i["status"] or "").strip().lower() == "resolved")
    total_citizen_reports = sum((i["report_count"] or 1) for i in all_issues)

    dept_counts = {
        "Public Works Dept (PWD)": 0,
        "City Traffic Police": 0,
        "Municipal Sanitation": 0,
        "General Grievance": 0
    }
    for i in all_issues:
        dept = (i["department"] or "").lower()
        if "public works" in dept or "pwd" in dept or "construction" in dept:
            dept_counts["Public Works Dept (PWD)"] += 1
        elif "traffic" in dept:
            dept_counts["City Traffic Police"] += 1
        elif "sanitation" in dept:
            dept_counts["Municipal Sanitation"] += 1
        else:
            dept_counts["General Grievance"] += 1

    priority_counts = {
        "Critical (High Impact)": 0,
        "High Priority": 0,
        "Normal Priority": 0
    }
    for i in all_issues:
        p = (i["priority"] or "").upper()
        if "CRITICAL" in p:
            priority_counts["Critical (High Impact)"] += 1
        elif "HIGH" in p:
            priority_counts["High Priority"] += 1
        else:
            priority_counts["Normal Priority"] += 1

    kpis = {
        "total_issues": total_issues,
        "critical_issues": critical_issues,
        "resolved_issues": resolved_issues,
        "total_citizen_reports": total_citizen_reports,
        "dept_counts": dept_counts,
        "priority_counts": priority_counts
    }

    return templates.TemplateResponse(request=request, name="dashboard.html", context={
        **auth_ctx,
        "issues": all_issues,
        "all_issues": all_issues,
        "my_issues": my_issues,
        "safety_alerts": safety_alerts,
        "kpis": kpis,
        "user_type": user_type
    })


@router.get("/admin", response_class=HTMLResponse)
async def admin_page(request: Request):
    auth_ctx = get_auth_context(request)
    role = auth_ctx["role"]
    if role != "admin":
        return RedirectResponse(url="/login", status_code=303)

    conn = get_db_connection()
    issues = conn.execute("SELECT * FROM issues ORDER BY created_at DESC").fetchall()
    conn.close()
    return templates.TemplateResponse(request=request, name="admin.html", context={
        **auth_ctx,
        "issues": issues
    })


@router.get("/issue/{ticket_id}", response_class=HTMLResponse)
async def issue_detail_page(request: Request, ticket_id: str):
    auth_ctx = get_auth_context(request)
    conn = get_db_connection()
    issue = conn.execute("SELECT * FROM issues WHERE ticket_id = ?", (ticket_id,)).fetchone()
    conn.close()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    return templates.TemplateResponse(request=request, name="issue.html", context={
        **auth_ctx,
        "issue": issue
    })


@router.get("/mock-govt-portal", response_class=HTMLResponse)
async def mock_govt_portal(request: Request):
    auth_ctx = get_auth_context(request)
    query_data = dict(request.query_params)
    return templates.TemplateResponse(
        request=request,
        name="mock_govt_portal.html",
        context={
            **auth_ctx,
            "data": query_data
        }
    )
