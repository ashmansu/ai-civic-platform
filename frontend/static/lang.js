/**
 * AI-Civic Platform - Instant Zero-Reload Bilingual Translation Engine (English / Hindi)
 * Complete data-i18n attributes support + Automatic TreeWalker Text-Node Fallback Dictionary.
 * Fully reversible, instant <10ms text swap with smooth 0.18s opacity transition.
 */

(function () {
    'use strict';

    var STORAGE_KEY = 'site_lang';
    var LEGACY_KEY = 'civic_platform_lang';

    // 1. Comprehensive Master Translation Dictionary
    var I18N = {
        // --- Navigation ---
        "nav_brand": { en: "AI-Civic Platform", hi: "AI-नागरिक मंच" },
        "nav_home": { en: "Home", hi: "होम" },
        "nav_about": { en: "About Us", hi: "हमारे बारे में" },
        "nav_track": { en: "Track Ticket", hi: "शिकायत ट्रैक करें" },
        "nav_dashboard": { en: "Dashboard", hi: "डैशबोर्ड" },
        "nav_control_panel": { en: "Control Panel", hi: "कंट्रोल पैनल" },
        "nav_report": { en: "Report Issue", hi: "समस्या दर्ज करें" },
        "nav_login": { en: "Login", hi: "लॉग इन" },
        "nav_logout": { en: "Logout", hi: "लॉग आउट" },
        "nav_register": { en: "Register", hi: "रजिस्टर करें" },
        "nav_admin_panel": { en: "Municipal Admin Panel", hi: "नगर निगम व्यवस्थापक पैनल" },
        "nav_profile": { en: "Profile", hi: "प्रोफ़ाइल" },

        // --- Common Roles & User Pills ---
        "role_citizen": { en: "Citizen", hi: "नागरिक" },
        "role_citizen_user": { en: "Citizen User", hi: "नागरिक उपयोगकर्ता" },
        "role_urban_citizen": { en: "Urban Citizen", hi: "शहरी नागरिक" },
        "role_rural_citizen": { en: "Rural Citizen / Panchayat User", hi: "ग्रामीण नागरिक / पंचायत उपयोगकर्ता" },
        "role_admin": { en: "Admin", hi: "व्यवस्थापक" },
        "role_municipal_admin": { en: "Municipal Admin", hi: "नगर निगम व्यवस्थापक" },
        "role_guest": { en: "Guest", hi: "अतिथि" },
        "role_guest_citizen": { en: "Guest Citizen", hi: "अतिथि नागरिक" },

        // --- Home Page (index.html) ---
        "hero_badge": { en: "CLIP AI-Powered Civic Dispatch • Real-Time Accountability", hi: "CLIP AI-संचालित नागरिक प्रेषण • रीयल-टाइम जवाबदेही" },
        "hero_title_p1": { en: "Empowering Citizens, Fixing Cities with ", hi: "नागरिकों का सशक्तिकरण, कंप्यूटर विज़न " },
        "hero_title_highlight": { en: "Computer Vision AI", hi: "AI से शहरों का कायाकल्प" },
        "hero_lead": { en: "Snap a photo of road damage, traffic bottlenecks, or sanitation issues. Our zero-shot CLIP AI validates visual evidence, filters fake photos, aggregates area duplicates, and automatically dispatches work orders to the right municipal authority.", hi: "सड़क क्षति, ट्रैफिक जाम या कचरे की समस्या की फोटो लें। हमारा ज़ीरो-शॉट CLIP AI साक्ष्य की पुष्टि करता है, फर्जी फोटो रोकता है, क्षेत्रवार एकीकरण करता है और संबंधित नगर निगम विभाग को स्वचालित कार्य आदेश भेजता है।" },
        "hero_cta_report": { en: "📸 Report an Issue Now", hi: "📸 अभी समस्या दर्ज करें" },
        "hero_cta_about": { en: "ℹ️ How It Works", hi: "ℹ️ यह कैसे काम करता है" },
        "hero_trust_clip": { en: "⚡ Zero-Shot CLIP Verification", hi: "⚡ ज़ीरो-शॉट CLIP सत्यापन" },
        "hero_trust_gps": { en: "📍 Auto GPS Geotagging", hi: "📍 ऑटो GPS जियोटैगिंग" },
        "hero_trust_dedup": { en: "👥 Area Deduplication", hi: "👥 क्षेत्र आधारित एकीकरण" },
        "hero_trust_dispatch": { en: "🏛️ Direct Department Dispatch", hi: "🏛️ सीधा विभाग प्रेषण" },

        "steps_tagline": { en: "Simple 3-Step Journey", hi: "सरल 3-चरणीय प्रक्रिया" },
        "steps_title": { en: "How It Works in 3 Quick Steps", hi: "3 त्वरित चरणों में कार्यप्रणाली" },
        "steps_desc": { en: "From snapping a photo to municipal work order dispatch in seconds without manual bureaucracy.", hi: "फोटो खींचने से लेकर नगर निगम कार्य आदेश प्रेषण तक कुछ ही सेकंडों में, बिना किसी कागज़ी झंझट के।" },
        "step1_title": { en: "Capture & Geotag", hi: "फोटो लें और जियोटैग करें" },
        "step1_desc": { en: "Take an authentic camera photo of any road damage, traffic hazard, or garbage heap. One-click GPS auto-detects your precise street and ward.", hi: "सड़क क्षति, ट्रैफिक खतरे या कचरे के ढेर की वास्तविक फोटो लें। एक क्लिक में GPS आपकी सटीक सड़क और वार्ड का पता लगाता है।" },
        "step2_title": { en: "CLIP AI Verification", hi: "CLIP AI सत्यापन" },
        "step2_desc": { en: "Our vision model analyzes forensic metadata to reject AI-generated fakes, verifies category alignment, and measures issue confidence.", hi: "हमारा विज़न मॉडल AI-जनरेटेड फर्जी फोटो को खारिज करता है, श्रेणी की पुष्टि करता है और समस्या के विश्वास स्तर को मापता है।" },
        "step3_title": { en: "Smart Dispatch & Escalation", hi: "स्मार्ट प्रेषण व प्राथमिकता" },
        "step3_desc": { en: "The issue routes straight to PWD, Traffic Police, or Sanitation. Multiple reports in the same area dynamically escalate priority without duplicates.", hi: "समस्या सीधे PWD, ट्रैफिक पुलिस या स्वच्छता विभाग को भेजी जाती है। एक ही क्षेत्र की कई रिपोर्ट बिना डुप्लीकेट बने प्राथमिकता को बढ़ाती हैं।" },

        "domains_tagline": { en: "Municipal Domains", hi: "नगर निगम कार्यक्षेत्र" },
        "domains_title": { en: "What We Monitor & Route", hi: "हम क्या निगरानी व रूट करते हैं" },
        "domains_desc": { en: "Targeted Computer Vision AI fine-tuned for high-impact urban infrastructure redressing.", hi: "शहरी बुनियादी ढांचे के त्वरित निवारण हेतु प्रशिक्षित कंप्यूटर विज़न AI।" },

        "card1_overlay": { en: "PWD Roads Division", hi: "लोक निर्माण (PWD) सड़क प्रभाग" },
        "card1_title": { en: "Pothole & Road Damage", hi: "सड़क क्षति / गड्ढा" },
        "card1_desc": { en: "Identifies asphalt craters, broken concrete, and structural road cracks to prevent vehicular accidents and pedestrian hazards.", hi: "डामर के गड्ढों, टूटे कंक्रीट और दरारों की पहचान कर दुर्घटनाओं और पैदल खतरों को रोकता है।" },
        "card1_f1": { en: "Automated dispatch to Public Works Dept", hi: "लोक निर्माण विभाग को स्वचालित प्रेषण" },
        "card1_f2": { en: "Asphalt & crater severity scoring", hi: "डामर व गड्ढे की गंभीरता स्कोरिंग" },
        "card1_f3": { en: "Prevents hazardous tire & vehicle damage", hi: "वाहनों और टायरों को होने वाले नुकसान से बचाव" },

        "card2_overlay": { en: "City Traffic Police", hi: "नगर ट्रैफिक पुलिस" },
        "card2_title": { en: "Smart Traffic Management", hi: "स्मार्ट ट्रैफिक प्रबंधन" },
        "card2_desc": { en: "Flags severe intersection gridlocks, broken traffic lights, and dangerous road obstructions for prompt police intervention.", hi: "चौराहों पर भारी जाम, खराब ट्रैफिक लाइट और सड़क अवरोधों की त्वरित पुलिस कार्रवाई हेतु पहचान।" },
        "card2_f1": { en: "Real-time dispatch to Traffic Control Room", hi: "ट्रैफिक कंट्रोल रूम को रीयल-टाइम प्रेषण" },
        "card2_f2": { en: "Junction congestion verification", hi: "चौराहा जाम की सटीक पुष्टि" },
        "card2_f3": { en: "Illegal parking & roadblock reporting", hi: "अवैध पार्किंग व अवरोध रिपोर्टिंग" },

        "card3_overlay": { en: "Municipal Sanitation", hi: "नगर निगम स्वच्छता विभाग" },
        "card3_title": { en: "Clean City Sanitation", hi: "स्वच्छ नगर स्वच्छता" },
        "card3_desc": { en: "Detects overflowing community dumpsters, hazardous waste spills, and uncollected litter heaps to maintain public hygiene.", hi: "ओवरफ्लो कूड़ेदानों, खतरनाक कचरे और अनछुए कचरे के ढेरों की पहचान कर सार्वजनिक स्वच्छता बनाए रखता है।" },
        "card3_f1": { en: "Direct work orders for garbage trucks", hi: "कचरा गाड़ियों के लिए सीधे कार्य आदेश" },
        "card3_f2": { en: "Public health & hygiene hazard alerts", hi: "सार्वजनिक स्वास्थ्य व स्वच्छता अलर्ट" },
        "card3_f3": { en: "Bio-waste & debris pile classification", hi: "जैविक कचरा व मलबे का वर्गीकरण" },

        "stats_tagline": { en: "Built for Municipal Scale", hi: "नगर निगम स्तर पर निर्मित" },
        "stats_title": { en: "Live Automated Civic Impact", hi: "लाइव स्वचालित नागरिक प्रभाव" },
        "stats_desc": { en: "Harnessing intelligence to speed up municipal response times and eliminate lost paperwork.", hi: "प्रतिक्रिया समय तेज करने और कागजी फाइलों के खोने को समाप्त करने हेतु बुद्धिमत्ता का उपयोग।" },
        "stat1_title": { en: "AI Photo Verification", hi: "AI फोटो सत्यापन" },
        "stat1_desc": { en: "Zero-shot CLIP model accurately matches civic damage while blocking fake images and screen captures.", hi: "ज़ीरो-शॉट CLIP मॉडल नागरिक क्षति का सटीक मिलान करता है और नकली/स्क्रीनशॉट छवियों को रोकता है।" },
        "stat2_title": { en: "Auto-Department Routing", hi: "स्वचालित विभाग रूटिंग" },
        "stat2_desc": { en: "Direct programmatic dispatch to PWD, Traffic Police, or Sanitation without manual triage bottlenecks.", hi: "PWD, ट्रैफिक पुलिस या स्वच्छता विभाग को बिना किसी मानवीय देरी के सीधा कार्य आवंटन।" },
        "stat3_title": { en: "Crowd Priority Boost", hi: "सामूहिक प्राथमिकता वृद्धि" },
        "stat3_desc": { en: "Area deduplication aggregates neighborhood reports, escalating priority from Normal to High and Critical.", hi: "क्षेत्रीय एकीकरण रिपोर्टों को जोड़ता है और प्राथमिकता को सामान्य से उच्च व गंभीर में बदलता है।" },

        "cta_banner_title": { en: "Ready to Transform Your Neighborhood?", hi: "क्या आप अपने क्षेत्र को बेहतर बनाने के लिए तैयार हैं?" },
        "cta_banner_desc": { en: "Notice a broken road, gridlock, or uncollected garbage right now? Snap a photo and let our AI ensure it gets resolved promptly.", hi: "क्या अभी टूटी सड़क, जाम या कचरा दिखा? एक फोटो लें और हमारी AI से इसे तुरंत हल करवाएं।" },
        "cta_banner_btn": { en: "📸 Report a Civic Issue Now", hi: "📸 अभी नागरिक समस्या दर्ज करें" },

        // --- Common Footer ---
        "footer_brand_desc": { en: "Autonomous Civic Grievance & Dispatch Platform powered by Computer Vision AI, zero-shot visual verification, and area-based crowd escalation.", hi: "कंप्यूटर विज़न AI, ज़ीरो-शॉट सत्यापन और क्षेत्र आधारित सामूहिक प्राथमिकता द्वारा संचालित स्वायत्त नागरिक मंच।" },
        "footer_status": { en: "Municipal Dispatch Gateways Operational", hi: "नगर निगम प्रेषण गेटवे सक्रिय हैं" },
        "footer_nav": { en: "Navigation", hi: "नेविगेशन" },
        "footer_about_link": { en: "About Us & Workflow", hi: "हमारे बारे में और कार्यप्रणाली" },
        "footer_dash_link": { en: "Citizen Dashboard", hi: "नागरिक डैशबोर्ड" },
        "footer_report_link": { en: "Report an Issue", hi: "समस्या दर्ज करें" },
        "footer_admin_link": { en: "Municipal Admin Panel", hi: "नगर निगम व्यवस्थापक पैनल" },
        "footer_depts": { en: "Departments", hi: "विभाग" },
        "footer_pwd": { en: "Public Works Dept (PWD)", hi: "लोक निर्माण विभाग (PWD)" },
        "footer_traffic": { en: "City Traffic Police", hi: "नगर ट्रैफिक पुलिस" },
        "footer_sanitation": { en: "Municipal Sanitation", hi: "नगर निगम स्वच्छता विभाग" },
        "footer_grievance": { en: "General Grievance Cell", hi: "सामान्य शिकायत प्रकोष्ठ" },
        "footer_assistance": { en: "Civic Assistance", hi: "नागरिक सहायता" },
        "footer_helpline_desc": { en: "Emergency Civic Helplines are available 24/7 for critical life-threatening infrastructure hazards.", hi: "गंभीर खतरों के लिए 24/7 आपातकालीन नागरिक हेल्पलाइन उपलब्ध है।" },
        "footer_helpline_num": { en: "📞 Municipal Helpline: 1800-CIVIC-AID", hi: "📞 नगर निगम हेल्पलाइन: 1800-CIVIC-AID" },
        "footer_version": { en: "Official Government Integration v2.4", hi: "आधिकारिक सरकारी एकीकरण v2.4" },
        "footer_copy": { en: "© 2026 AI-Civic Platform. Dedicated to Smart, Clean & Transparent Governance.", hi: "© 2026 AI-नागरिक मंच। स्मार्ट, स्वच्छ एवं पारदर्शी शासन को समर्पित।" },
        "footer_quick_how": { en: "How It Works", hi: "यह कैसे काम करता है" },
        "footer_quick_dash": { en: "Public Dashboard", hi: "सार्वजनिक डैशबोर्ड" },
        "footer_quick_submit": { en: "Submit Report", hi: "शिकायत जमा करें" },

        // --- Login & Register Pages ---
        "auth_signin_title": { en: "Sign In", hi: "साइन इन करें" },
        "auth_login_as": { en: "Login As", hi: "भूमिका चुनें" },
        "auth_register_as": { en: "Register As", hi: "पंजीकरण भूमिका" },
        "auth_email": { en: "Email Address", hi: "ईमेल पता" },
        "auth_password": { en: "Password", hi: "पासवर्ड" },
        "auth_password_min6": { en: "Password (Min 6 characters)", hi: "पासवर्ड (न्यूनतम 6 अक्षर)" },
        "auth_fullname": { en: "Full Name", hi: "पूरा नाम" },
        "auth_signin_btn": { en: "Sign In", hi: "साइन इन करें" },
        "auth_create_account_btn": { en: "Create Account", hi: "खाता बनाएं" },
        "auth_or_divider": { en: "— OR —", hi: "— अथवा —" },
        "auth_google_signin": { en: "Sign in with Google", hi: "Google से साइन इन करें" },
        "auth_google_signup": { en: "Sign up with Google", hi: "Google से साइन अप करें" },
        "auth_guest_btn": { en: "Continue as Guest (View Public Issues & Alerts)", hi: "अतिथि के रूप में जारी रखें (सार्वजनिक रिपोर्ट व अलर्ट देखें)" },
        "auth_no_account": { en: "Don't have an account?", hi: "क्या आपका खाता नहीं है?" },
        "auth_create_one": { en: "Create one", hi: "नया खाता बनाएं" },
        "auth_already_account": { en: "Already have an account?", hi: "पहले से खाता मौजूद है?" },
        "auth_reg_title": { en: "Create Citizen Account", hi: "नागरिक खाता बनाएं" },

        // Google Modal
        "gmodal_choose_title": { en: "Choose a Google Account", hi: "एक Google खाता चुनें" },
        "gmodal_to_continue": { en: "to continue to", hi: "आगे बढ़ने के लिए:" },
        "gmodal_use_another": { en: "+ Use another Google account", hi: "+ अन्य Google खाता उपयोग करें" },
        "gmodal_login_btn": { en: "Login with this account", hi: "इस खाते से लॉगिन करें" },
        "gmodal_cancel": { en: "Cancel", hi: "रद्द करें" },

        // --- Report Issue Page (report.html) ---
        "rep_badge": { en: "🤖 CLIP Vision AI Verified", hi: "🤖 CLIP विज़न AI द्वारा सत्यापित" },
        "rep_title": { en: "Report a Civic Issue", hi: "नागरिक समस्या दर्ज करें" },
        "rep_subtitle": { en: "Upload a real camera photo with accurate street coordinates for automated department routing.", hi: "स्वचालित विभाग आवंटन हेतु सटीक सड़क निर्देशांक सहित वास्तविक फोटो अपलोड करें।" },
        "rep_guest_browsing": { en: "👋 Browsing as Guest Citizen:", hi: "👋 अतिथि नागरिक के रूप में ब्राउज़ कर रहे हैं:" },
        "rep_guest_msg": { en: "You can submit this report or sign in to link it to your personal profile.", hi: "आप इस रिपोर्ट को जमा कर सकते हैं या अपनी प्रोफ़ाइल से जोड़ने हेतु लॉगिन कर सकते हैं।" },
        "rep_cat_label": { en: "Issue Category", hi: "समस्या की श्रेणी" },
        "rep_loc_label": { en: "Exact Street / Area Location", hi: "सटीक सड़क / क्षेत्र लोकेशन" },
        "rep_gps_btn": { en: "Detect My Exact Location (GPS)", hi: "मेरी सटीक लोकेशन खोजें (GPS)" },
        "rep_loc_tip": { en: "📍 Tip: Click \"Detect My Exact Location (GPS)\" above to auto-fill your street address, or type a realistic street/landmark name (minimum 8 characters).", hi: "📍 सुझाव: अपना पता स्वतः भरने के लिए ऊपर \"मेरी सटीक लोकेशन खोजें (GPS)\" पर क्लिक करें, या कम से कम 8 अक्षरों का मान्य पता दर्ज करें।" },
        "rep_desc_label": { en: "Detailed Description", hi: "विस्तृत विवरण" },
        "rep_desc_sub": { en: "(Required for AI cross-matching)", hi: "(AI मिलान हेतु आवश्यक)" },
        "rep_desc_tip": { en: "💡 Our zero-shot CLIP AI directly cross-verifies your written description against the visual contents of your uploaded photo.", hi: "💡 हमारा ज़ीरो-शॉट CLIP AI आपके लिखे विवरण का अपलोड की गई फोटो से सीधा मिलान करता है।" },
        "rep_photo_label": { en: "Upload Evidence Photo", hi: "साक्ष्य फोटो अपलोड करें" },
        "rep_photo_click": { en: "Click or Drag Photo to Upload", hi: "फोटो अपलोड करने के लिए क्लिक करें या खींचें" },
        "rep_photo_format": { en: "Real camera photos only • JPG, PNG, or WEBP (10KB to 5MB)", hi: "केवल वास्तविक कैमरा फोटो • JPG, PNG, या WEBP (10KB से 5MB)" },
        "rep_photo_change": { en: "🔄 Change Photo", hi: "🔄 फोटो बदलें" },
        "rep_submit_btn": { en: "Submit Report for AI Verification", hi: "AI सत्यापन हेतु शिकायत जमा करें" },
        "rep_overlay_badge": { en: "🤖 CLIP Computer Vision Engine", hi: "🤖 CLIP कंप्यूटर विज़न इंजन" },
        "rep_overlay_title": { en: "Verifying & Routing Issue", hi: "समस्या का सत्यापन व रूटिंग जारी" },
        "rep_overlay_desc": { en: "Verifying Image with CLIP AI & Routing to Department...", hi: "CLIP AI द्वारा फोटो की पुष्टि व संबंधित विभाग को आवंटन किया जा रहा है..." },
        "rep_step1": { en: "1. Anti-Fake & AI Forensics Check", hi: "1. एंटी-फेक व AI फॉरेंसिक जांच" },
        "rep_step2": { en: "2. Semantic Category & Description Match", hi: "2. श्रेणी व विवरण का सिमेंटिक मिलान" },
        "rep_step3": { en: "3. GPS Deduplication & Automated Department Routing", hi: "3. GPS एकीकरण व स्वचालित विभाग प्रेषण" },

        // Dropdown Categories
        "cat_road": { en: "Road Damage / Pothole (Routes to PWD)", hi: "सड़क क्षति / गड्ढा (लोक निर्माण विभाग)" },
        "cat_traffic": { en: "Traffic Congestion / Violation (Routes to Traffic Police)", hi: "ट्रैफिक जाम / उल्लंघन (ट्रैफिक पुलिस)" },
        "cat_sanitation": { en: "Cleanliness / Garbage Dump (Routes to Sanitation Dept)", hi: "स्वच्छता / कचरे का ढेर (सफाई विभाग)" },
        "cat_light_water": { en: "Streetlight / Water Leakage (Routes to General Grievance Cell)", hi: "स्ट्रीटलाइट / पानी का रिसाव (सामान्य शिकायत प्रकोष्ठ)" },
        "cat_rural": { en: "Rural Infrastructure (Handpump / Kachcha Road / Water)", hi: "ग्रामीण बुनियादी ढांचा (हैंडपंप / कच्ची सड़क / जल)" },
        "cat_safety": { en: "Road Construction / Streetlight Out (Safety Alert)", hi: "सड़क निर्माण / स्ट्रीटलाइट बंद (सुरक्षा अलर्ट)" },

        // --- Dashboard Page (dashboard.html) ---
        "dash_intel_badge": { en: "📊 Real-Time Civic Intelligence", hi: "📊 रीयल-टाइम नागरिक सूचना केंद्र" },
        "dash_main_title": { en: "Municipal Impact Dashboard", hi: "नगर निगम प्रभाव डैशबोर्ड" },
        "dash_main_subtitle": { en: "Live tracking of verified infrastructure issues, crowd deduplication, automated department dispatch, and resolution proofs.", hi: "सत्यापित बुनियादी समस्याओं, सामूहिक एकीकरण, स्वचालित विभाग प्रेषण एवं समाधान साक्ष्यों की लाइव ट्रैकिंग।" },
        "dash_track_btn": { en: "🔍 Track Ticket", hi: "🔍 शिकायत ट्रैक करें" },
        "dash_report_btn": { en: "+ Report New Issue", hi: "+ नई समस्या दर्ज करें" },

        "dash_guest_badge": { en: "👤 Guest Citizen Access", hi: "👤 अतिथि नागरिक पहुँच" },
        "dash_guest_title": { en: "Browsing Public Civic Reports & Live Route Safety Advisories", hi: "सार्वजनिक नागरिक रिपोर्ट और लाइव मार्ग सुरक्षा परामर्श देखें" },
        "dash_guest_desc": { en: "You are in Guest Mode (Read-Only). You can view all live municipal grievances, safety alerts, and shortest alternate detours. To file a verified report under your name, sign in to your citizen account.", hi: "आप अतिथि मोड (केवल पढ़ने योग्य) में हैं। आप सभी लाइव शिकायतें, सुरक्षा अलर्ट और वैकल्पिक छोटे रास्ते देख सकते हैं। अपने नाम से रिपोर्ट दर्ज करने हेतु लॉगिन करें।" },

        "dash_safety_title": { en: "Live Area Safety & Route Alerts (2–3 km Zone)", hi: "लाइव क्षेत्र सुरक्षा एवं मार्ग अलर्ट (2–3 किमी परिधि)" },
        "dash_safety_badge": { en: "⚡ Real-Time Hazard Advisory", hi: "⚡ रीयल-टाइम खतरा परामर्श" },
        "dash_safety_desc": { en: "Active infrastructure hazards detected within 2–3 km of your municipal vicinity. Alternate shortest detour routes are calculated to help citizens bypass dark unlit streets, deep road craters, and construction closures.", hi: "आपकी नगर पालिका के 2-3 किमी क्षेत्र में सक्रिय खतरे पाए गए हैं। अंधेरे रास्तों, गड्ढों व निर्माण कार्यों से बचने के लिए वैकल्पिक छोटे रास्ते सुझाए गए हैं।" },
        "dash_alt_route_btn": { en: "View Alternate Shortest Route", hi: "वैकल्पिक छोटा रास्ता देखें" },
        "dash_safe_zone_title": { en: "Area Safety Zone Status: All Clear (No active dark roads, streetlight outages, or construction hazards reported within the 2–3 km zone).", hi: "क्षेत्र सुरक्षा स्थिति: सुरक्षित (2-3 किमी क्षेत्र में कोई अंधेरी सड़क, बंद स्ट्रीटलाइट या निर्माण बाधा नहीं है)।" },
        "dash_safe_zone_badge": { en: "Safe Travel Zone", hi: "सुरक्षित यात्रा क्षेत्र" },

        "kpi_verified_orders": { en: "Verified Work Orders", hi: "सत्यापित कार्य आदेश" },
        "kpi_clip_auth": { en: "CLIP AI Authenticated", hi: "CLIP AI द्वारा प्रमाणित" },
        "kpi_critical_impact": { en: "Critical High-Impact", hi: "अति गंभीर समस्याएँ" },
        "kpi_priority_escalated": { en: "Citizen Priority Escalated", hi: "नागरिकों द्वारा प्राथमिकता बढ़ाई गई" },
        "kpi_resolved_issues": { en: "Resolved Issues", hi: "निपटाई गई समस्याएँ" },
        "kpi_proof_uploads": { en: "With Field Proof Uploads", hi: "सुधार फोटो साक्ष्य सहित" },
        "kpi_agg_reports": { en: "Aggregated Citizen Reports", hi: "एकत्रित नागरिक रिपोर्ट" },
        "kpi_gps_dedup": { en: "GPS & Area Deduplicated", hi: "GPS व क्षेत्रवार एकीकृत" },

        "chart_dept_title": { en: "🏢 Department Routing Breakdown", hi: "🏢 विभागवार कार्य आवंटन" },
        "chart_dept_sub": { en: "Active Dispatches", hi: "सक्रिय आवंटन" },
        "chart_priority_title": { en: "⚡ Priority & Severity Distribution", hi: "⚡ प्राथमिकता एवं गंभीरता वितरण" },
        "chart_priority_sub": { en: "Crowd Escalation", hi: "सामूहिक प्राथमिकता" },

        "feed_title": { en: "Live Civic Grievances", hi: "सक्रिय नागरिक शिकायतें" },
        "feed_desc": { en: "Browse municipal tickets or filter your personal submissions.", hi: "नगर निगम की शिकायतें देखें या अपनी व्यक्तिगत रिपोर्ट फ़िल्टर करें।" },
        "tab_all_issues": { en: "🌐 All Civic Issues", hi: "🌐 सभी नागरिक समस्याएँ" },
        "tab_my_issues": { en: "👤 My Reported Issues", hi: "👤 मेरी दर्ज समस्याएँ" },
        "pill_all": { en: "All Categories", hi: "सभी श्रेणियां" },
        "pill_pwd": { en: "🛣️ PWD (Roads)", hi: "🛣️ लोक निर्माण (सड़कें)" },
        "pill_sanitation": { en: "🧹 Sanitation", hi: "🧹 स्वच्छता विभाग" },
        "pill_traffic": { en: "🚦 Traffic", hi: "🚦 ट्रैफिक पुलिस" },
        "pill_critical": { en: "⚡ Critical Impact", hi: "⚡ अति गंभीर" },
        "pill_resolved": { en: "✅ Resolved Proof", hi: "✅ समाधान साक्ष्य" },

        "card_inspect_btn": { en: "Inspect Ticket", hi: "टिकट विवरण देखें" },
        "empty_filter_title": { en: "No Matching Grievances Found", hi: "कोई मेल खाती शिकायत नहीं मिली" },
        "empty_filter_desc": { en: "No reported civic issues match the active filter combination. Try selecting a different category or clearing filters.", hi: "सक्रिय फ़िल्टर के अनुसार कोई समस्या नहीं मिली। कृपया कोई अन्य श्रेणी चुनें या फ़िल्टर साफ़ करें।" },
        "empty_reset_btn": { en: "Reset All Filters", hi: "सभी फ़िल्टर रीसेट करें" },
        "empty_all_clear_title": { en: "No Active Issues Reported", hi: "कोई सक्रिय समस्या दर्ज नहीं है" },
        "empty_all_clear_desc": { en: "All municipal areas are currently clear of reported hazards. Be the first citizen to report an issue in your area.", hi: "वर्तमान में सभी नगर क्षेत्र रिपोर्ट किए गए खतरों से मुक्त हैं। अपने क्षेत्र में समस्या दर्ज करने वाले पहले नागरिक बनें।" },
        "empty_report_btn": { en: "+ Report an Issue", hi: "+ समस्या दर्ज करें" },

        // Route Modal
        "modal_route_title": { en: "Live Shortest Alternate Detour Route", hi: "लाइव सबसे छोटा वैकल्पिक बाईपास मार्ग" },
        "modal_route_desc": { en: "Calculated via OpenStreetMap & Google Maps Directions to help vehicles bypass local road construction, active potholes, and dark unlit stretches.", hi: "सड़क निर्माण, गड्ढों व अंधेरे रास्तों से वाहनों को सुरक्षित निकालने हेतु तैयार किया गया सबसे छोटा वैकल्पिक मार्ग।" },
        "modal_dest_label": { en: "Destination Vicinity", hi: "गंतव्य क्षेत्र" },
        "modal_open_gps_btn": { en: "🚗 Open Live Turn-by-Turn GPS Navigation", hi: "🚗 लाइव GPS नेविगेशन शुरू करें" },
        "modal_close_btn": { en: "Close", hi: "बंद करें" },

        // --- Admin Panel (admin.html) ---
        "admin_main_title": { en: "Municipal Command Center", hi: "नगर निगम कमांड सेंटर" },
        "th_ticket_id": { en: "Ticket ID", hi: "टिकट आईडी" },
        "th_photo": { en: "Photo", hi: "फोटो" },
        "th_category": { en: "Category", hi: "श्रेणी" },
        "th_department": { en: "Department", hi: "विभाग" },
        "th_location": { en: "Location", hi: "स्थान" },
        "th_citizen_count": { en: "Citizen Count", hi: "नागरिक संख्या" },
        "th_priority": { en: "Priority", hi: "प्राथमिकता" },
        "th_ai_score": { en: "AI Score", hi: "AI स्कोर" },
        "th_status": { en: "Status", hi: "स्थिति" },
        "th_action_proof": { en: "Action & Resolution Proof", hi: "कार्रवाई एवं समाधान साक्ष्य" },
        "admin_update_btn": { en: "Update", hi: "अपडेट करें" },
        "admin_fix_photo_label": { en: "Fix Photo:", hi: "सुधार फोटो:" },
        "admin_view_proof_link": { en: "✓ View Proof", hi: "✓ साक्ष्य देखें" },

        // --- Ticket Detail & Issue Inspection (issue.html) ---
        "issue_work_order": { en: "Official Work Order", hi: "आधिकारिक कार्य आदेश" },
        "issue_proof_title": { en: "🔍 Resolution Proof Comparison", hi: "🔍 समाधान साक्ष्य तुलना" },
        "issue_work_completed": { en: "Field Work Completed", hi: "फील्ड कार्य पूर्ण" },
        "issue_before_label": { en: "⚠️ BEFORE (Reported Incident)", hi: "⚠️ पहले (दर्ज घटना)" },
        "issue_before_sub": { en: "Initial Report", hi: "प्रारंभिक रिपोर्ट" },
        "issue_after_label": { en: "✅ AFTER (Resolution Proof)", hi: "✅ बाद में (समाधान साक्ष्य)" },
        "issue_after_sub": { en: "Fixed by Department", hi: "विभाग द्वारा सुधारित" },
        "issue_remarks_title": { en: "Official Municipal Resolution Remarks", hi: "आधिकारिक नगर निगम समाधान टिप्पणी" },
        "issue_field_location": { en: "Location", hi: "स्थान" },
        "issue_field_category": { en: "Category", hi: "श्रेणी" },
        "issue_field_dept": { en: "Assigned Department", hi: "आवंटित विभाग" },
        "issue_field_priority": { en: "Crowd Priority", hi: "सामूहिक प्राथमिकता" },
        "issue_field_support": { en: "Citizen Support", hi: "नागरिक समर्थन" },
        "issue_field_ai_score": { en: "AI Verification Score", hi: "AI सत्यापन स्कोर" },
        "issue_field_submitted": { en: "Submitted Timestamp", hi: "जमा करने का समय" },
        "issue_field_desc": { en: "Citizen Report Description", hi: "नागरिक शिकायत विवरण" },
        "issue_back_dash": { en: "← Back to Dashboard", hi: "← डैशबोर्ड पर वापस जाएं" },
        "issue_track_live": { en: "🔍 Track Live Progress →", hi: "🔍 लाइव स्थिति ट्रैक करें →" },

        // --- Track Ticket Page (track.html) ---
        "track_public_badge": { en: "🔍 Public Live Grievance Tracking", hi: "🔍 सार्वजनिक लाइव शिकायत ट्रैकिंग" },
        "track_main_title": { en: "Live Ticket Progress Tracker", hi: "लाइव टिकट प्रगति ट्रैकर" },
        "track_main_desc": { en: "Enter your official Government Ticket ID (e.g. GOV-XXXXXX) to view real-time department routing, citizen impact escalation, and repair milestones.", hi: "रीयल-टाइम विभाग रूटिंग, प्राथमिकता और मरम्मत प्रगति देखने के लिए अपनी सरकारी टिकट आईडी (उदा. GOV-XXXXXX) दर्ज करें।" },
        "track_submit_btn": { en: "Track Issue →", hi: "शिकायत ट्रैक करें →" },
        "track_not_found_title": { en: "Ticket Not Found", hi: "टिकट नहीं मिला" },
        "track_official_label": { en: "Official Government Ticket", hi: "आधिकारिक सरकारी टिकट" },
        "track_step1_title": { en: "1. Verified by CLIP AI", hi: "1. CLIP AI द्वारा सत्यापित" },
        "track_step1_desc": { en: "Automated vision model authenticated damage & geotag.", hi: "स्वचालित विज़न मॉडल ने क्षति व स्थान की पुष्टि की।" },
        "track_step2_title": { en: "2. Dispatched to Department", hi: "2. संबंधित विभाग को आवंटित" },
        "track_step2_desc": { en: "Official work order created & assigned to field crews.", hi: "कार्य आदेश जारी कर फील्ड कर्मचारियों को सौंपा गया।" },
        "track_step3_title": { en: "3. Inspection & Repair", hi: "3. निरीक्षण व मरम्मत कार्य" },
        "track_step3_desc": { en: "Municipal crews deployed on-site for remediation.", hi: "सुधार हेतु नगर निगम कर्मचारी मौके पर तैनात हैं।" },
        "track_step4_title": { en: "4. Resolved with Proof", hi: "4. साक्ष्य सहित समाधान" },
        "track_step4_desc": { en: "Field remediation validated with after-fix photo proof.", hi: "मरम्मत की पुष्टि सुधार फोटो साक्ष्य के साथ की गई।" },

        // --- About Us Page (about.html) ---
        "about_badge": { en: "Bridging Citizens & Municipal Governance", hi: "नागरिकों और नगर निगम प्रशासन का सेतु" },
        "about_hero_title": { en: "About Us & How It Works", hi: "हमारे बारे में और कार्यप्रणाली" },
        "about_hero_sub": { en: "The AI-Civic Platform transforms urban governance by combining zero-shot Computer Vision AI, forensic anti-fake verification, and crowd-sourced priority escalation to resolve civic issues faster.", hi: "AI-नागरिक मंच ज़ीरो-शॉट कंप्यूटर विज़न AI, एंटी-फेक फॉरेंसिक सत्यापन और सामूहिक प्राथमिकता के संयोजन से नागरिक समस्याओं का तेजी से समाधान करता है।" },
        "about_mission_title": { en: "Our Mission", hi: "हमारा मिशन" },
        "about_mission_desc": { en: "To eliminate bureaucratic inertia, lost paper complaints, and manual triage delays. We empower every citizen to report local infrastructure defects with their smartphone while ensuring municipal crews receive authenticated, deduplicated, and geo-targeted work orders.", hi: "कागजी शिकायतों के खोने और लालफीताशाही को समाप्त करना। हर नागरिक को स्मार्टफोन से स्थानीय समस्याओं की रिपोर्ट करने में सक्षम बनाना और फील्ड कर्मचारियों तक सटीक कार्य आदेश पहुँचाना।" },
        "about_vision_title": { en: "Our Vision", hi: "हमारा विजन" },
        "about_vision_desc": { en: "A transparent, responsive smart city where public hazards—from cratered roads to blocked intersections and overflowing garbage heaps—are identified, verified by AI, prioritized by community volume, and resolved within hours rather than weeks.", hi: "एक पारदर्शी, उत्तरदायी स्मार्ट शहर जहाँ सड़कों के गड्ढों, ट्रैफिक जाम और कचरे के ढेरों की पहचान AI द्वारा की जाए, प्राथमिकता तय हो और हफ्तों के बजाय घंटों में समाधान हो।" },
        "about_wf_tagline": { en: "End-to-End Architecture", hi: "संपूर्ण तकनीकी संरचना" },
        "about_wf_title": { en: "The 4-Step Intelligent Workflow", hi: "4-चरणीय बुद्धिमत्तापूर्ण कार्यप्रणाली" },
        "about_wf_desc": { en: "How an authentic smartphone photograph turns into an actionable government dispatch in real time.", hi: "कैसे एक साधारण स्मार्टफोन फोटो रीयल-टाइम में एक आधिकारिक सरकारी कार्य आदेश में बदलती है।" },
        "about_step1_title": { en: "Capture & Pin Exact Location", hi: "फोटो लें और सटीक स्थान पिन करें" },
        "about_step1_desc": { en: "Citizens capture a photo of the civic problem on the street. With one tap on \"Auto-Detect GPS\", the platform queries browser geolocation APIs to fetch high-precision coordinates (latitude and longitude) and street addresses, pinning the exact municipal ward.", hi: "नागरिक सड़क पर समस्या की फोटो खींचते हैं। \"ऑटो-डिटेक्ट GPS\" पर क्लिक करने से सटीक निर्देशांक (अक्षांश व देशांतर) और सड़क का पता स्वतः दर्ज हो जाता है।" },
        "about_step2_title": { en: "CLIP AI & Anti-Fake Verification", hi: "CLIP AI व एंटी-फेक सत्यापन" },
        "about_step2_desc": { en: "Before a ticket is registered, our multimodal CLIP zero-shot vision model executes a forensic verification suite. It screens image metadata to detect AI-generated renders (Midjourney, DALL-E, Stable Diffusion), rejects mobile screenshots or blurry uploads, and semantically confirms category alignment with civic infrastructure.", hi: "टिकट दर्ज होने से पहले, हमारा CLIP विज़न मॉडल फॉरेंसिक जांच करता है। यह AI-जनरेटेड फर्जी फोटो (Midjourney, DALL-E) और स्क्रीनशॉट को अस्वीकार करता है और श्रेणी की पुष्टि करता है।" },
        "about_step3_title": { en: "Smart Deduplication & Priority Boost", hi: "स्मार्ट एकीकरण व प्राथमिकता वृद्धि" },
        "about_step3_desc": { en: "When multiple citizens report the same pothole or garbage pile in the same ward, our system does not create redundant duplicate tickets. Instead, it aggregates reports under the existing ticket and dynamically boosts its priority.", hi: "जब कई नागरिक एक ही स्थान के गड्ढे या कचरे की रिपोर्ट करते हैं, तो अलग टिकट बनाने के बजाय सिस्टम उन्हें एक ही टिकट में जोड़ता है और प्राथमिकता को स्वतः बढ़ाता है।" },
        "about_step4_title": { en: "Automated Dispatch & Resolution Proof", hi: "स्वचालित प्रेषण व समाधान साक्ष्य" },
        "about_step4_desc": { en: "Verified tickets route instantly to the relevant department dashboard (PWD, Sanitation, Traffic Police, or Rural Panchayat). When repairs are completed, municipal officers upload a mandatory \"After-Fix\" proof photograph, enabling complete public accountability.", hi: "सत्यापित शिकायतें सीधे संबंधित विभाग को भेजी जाती हैं। काम पूरा होने पर अधिकारी सुधार फोटो साक्ष्य अपलोड करते हैं, जिससे पूरी पारदर्शिता बनी रहती है।" },

        // --- Placeholders ---
        "ph_email": { en: "Enter your email", hi: "अपना ईमेल पता दर्ज करें" },
        "ph_password": { en: "Enter your password", hi: "अपना पासवर्ड दर्ज करें" },
        "ph_fullname": { en: "Enter your full name", hi: "अपना पूरा नाम दर्ज करें" },
        "ph_location": { en: "e.g. Ward 12, Main Street or MG Road near Station", hi: "उदा. वार्ड 12, मुख्य मार्ग या रेलवे स्टेशन के पास" },
        "ph_description": { en: "Describe what is visible in the photo (e.g. 'Deep broken pothole across the left lane near the market crossing causing traffic delay')...", hi: "फोटो में दिखने वाली समस्या का विवरण लिखें (उदा. बाजार चौराहे के पास बाईं लेन में गहरा गड्ढा जिससे जाम लग रहा है)..." },
        "ph_ticket_search": { en: "Enter Ticket ID (e.g. GOV-A1B2C3)", hi: "टिकट आईडी दर्ज करें (उदा. GOV-A1B2C3)" },
        "ph_admin_remarks": { en: "Admin remarks (e.g. Fixed by PWD)...", hi: "व्यवस्थापक टिप्पणी (उदा. PWD द्वारा मरम्मत पूर्ण)..." },
        "ph_new_password": { en: "Enter new password (min 6 characters)", hi: "नया पासवर्ड दर्ज करें (न्यूनतम 6 अक्षर)" },
        "ph_confirm_password": { en: "Confirm your new password", hi: "नए पासवर्ड की पुष्टि करें" },

        // --- Forgot Password ---
        "auth_forgot_password": { en: "Forgot Password?", hi: "पासवर्ड भूल गए?" },
        "fp_title": { en: "Reset Your Password", hi: "अपना पासवर्ड रीसेट करें" },
        "fp_desc": { en: "Enter your registered email address along with your new password to restore account access.", hi: "खाता पुनः प्राप्त करने के लिए अपना पंजीकृत ईमेल और नया पासवर्ड दर्ज करें।" },
        "fp_new_pwd": { en: "New Password", hi: "नया पासवर्ड" },
        "fp_confirm_pwd": { en: "Confirm New Password", hi: "नए पासवर्ड की पुष्टि करें" },
        "fp_btn": { en: "Reset Password", hi: "पासवर्ड रीसेट करें" },
        "fp_back_login": { en: "← Back to Sign In", hi: "← साइन इन पर वापस जाएं" },

        // --- Citizen Profile ---
        "profile_title": { en: "My Citizen Profile", hi: "मेरी नागरिक प्रोफ़ाइल" },
        "profile_subtitle": { en: "Manage your personal account details, display name, and avatar.", hi: "अपनी व्यक्तिगत खाता जानकारी, नाम और अवतार प्रबंधित करें।" },
        "profile_full_name": { en: "Full Name", hi: "पूरा नाम" },
        "profile_email": { en: "Registered Email Address", hi: "पंजीकृत ईमेल पता" },
        "profile_photo": { en: "Profile Picture", hi: "प्रोफ़ाइल फ़ोटो" },
        "profile_photo_hint": { en: "Upload a JPG, PNG, or WEBP image (max 3MB)", hi: "JPG, PNG या WEBP छवि अपलोड करें (अधिकतम 3MB)" },
        "profile_upload_avatar": { en: "Click or drag to upload new picture", hi: "नई फ़ोटो अपलोड करने हेतु क्लिक करें या खींचें" },
        "profile_save_btn": { en: "💾 Save Changes", hi: "💾 बदलाव सहेजें" },
        "profile_back_dash": { en: "← Back to Dashboard", hi: "← डैशबोर्ड पर वापस जाएं" },
        "profile_card_registered": { en: "🛡️ Verified Civic Citizen", hi: "🛡️ सत्यापित नागरिक" },
        "profile_badge": { en: "⚙️ Account Settings", hi: "⚙️ खाता सेटिंग्स" },
        "profile_name_hint": { en: "This name will be credited on your verified civic reports and department work orders.", hi: "यह नाम आपकी सत्यापित नागरिक रिपोर्टों और कार्य आदेशों पर दर्ज होगा।" }
    };

    // 2. Fallback Direct Text Dictionary (for TreeWalker & elements without data-i18n)
    var FALLBACK_DICT = {
        // Nav & Common
        "Home": "होम",
        "About Us": "हमारे बारे में",
        "Track Ticket": "शिकायत ट्रैक करें",
        "Track Issue": "शिकायत ट्रैक करें",
        "Dashboard": "डैशबोर्ड",
        "Control Panel": "कंट्रोल पैनल",
        "Profile": "प्रोफ़ाइल",
        "Forgot Password?": "पासवर्ड भूल गए?",
        "Reset Password": "पासवर्ड रीसेट करें",
        "Save Changes": "बदलाव सहेजें",
        "Profile Picture": "प्रोफ़ाइल फ़ोटो",
        "My Citizen Profile": "मेरी नागरिक प्रोफ़ाइल",
        "Account Settings": "खाता सेटिंग्स",
        "Report Issue": "समस्या दर्ज करें",
        "+ Report New Issue": "+ नई समस्या दर्ज करें",
        "Report an Issue Now": "अभी समस्या दर्ज करें",
        "+ Report an Issue": "+ समस्या दर्ज करें",
        "Login": "लॉग इन",
        "Logout": "लॉग आउट",
        "Register": "रजिस्टर करें",
        "AI-Civic Platform": "AI-नागरिक मंच",
        "Citizen": "नागरिक",
        "Admin": "व्यवस्थापक",
        "Guest": "अतिथि",
        "Guest Citizen": "अतिथि नागरिक",
        "Municipal Admin": "नगर निगम व्यवस्थापक",
        "Citizen User": "नागरिक उपयोगकर्ता",
        "Rural Citizen / Panchayat User": "ग्रामीण नागरिक / पंचायत उपयोगकर्ता",
        "Urban Citizen": "शहरी नागरिक",
        "Login As": "भूमिका चुनें",
        "Register As": "पंजीकरण भूमिका",

        // Actions
        "Sign In": "साइन इन करें",
        "Create Account": "खाता बनाएं",
        "Create Citizen Account": "नागरिक खाता बनाएं",
        "Submit Report for AI Verification": "AI सत्यापन हेतु शिकायत जमा करें",
        "Detect My Exact Location (GPS)": "मेरी सटीक लोकेशन खोजें (GPS)",
        "View Alternate Shortest Route": "वैकल्पिक छोटा रास्ता देखें",
        "Inspect Ticket": "टिकट विवरण देखें",
        "Reset All Filters": "सभी फ़िल्टर रीसेट करें",
        "How It Works": "यह कैसे काम करता है",
        "← Back to Dashboard": "← डैशबोर्ड पर वापस जाएं",
        "Close": "बंद करें",
        "Update": "अपडेट करें",
        "Cancel": "रद्द करें",
        "Track Issue →": "शिकायत ट्रैक करें →",

        // Statuses & Priorities
        "Pending": "लंबित",
        "In Progress": "प्रगति पर",
        "Resolved": "समाधानित",
        "Submitted to Govt": "सरकार को भेजा गया",
        "NORMAL": "सामान्य",
        "HIGH": "उच्च",
        "CRITICAL": "गंभीर",
        "CRITICAL (High Impact)": "अति गंभीर (उच्च प्रभाव)",

        // Categories
        "Road Damage / Pothole": "सड़क क्षति / गड्ढा",
        "Road Damage / Pothole (Routes to PWD)": "सड़क क्षति / गड्ढा (लोक निर्माण विभाग)",
        "Traffic Congestion / Violation": "ट्रैफिक जाम / उल्लंघन",
        "Traffic Congestion / Violation (Routes to Traffic Police)": "ट्रैफिक जाम / उल्लंघन (ट्रैफिक पुलिस)",
        "Cleanliness / Garbage Dump": "स्वच्छता / कचरे का ढेर",
        "Cleanliness / Garbage Dump (Routes to Sanitation Dept)": "स्वच्छता / कचरे का ढेर (सफाई विभाग)",
        "Streetlight / Water Leakage": "स्ट्रीटलाइट / पानी का रिसाव",
        "Streetlight / Water Leakage (Routes to General Grievance Cell)": "स्ट्रीटलाइट / पानी का रिसाव (सामान्य शिकायत प्रकोष्ठ)",
        "Rural Infrastructure (Handpump / Kachcha Road / Water)": "ग्रामीण बुनियादी ढांचा (हैंडपंप / कच्ची सड़क / जल)",
        "Road Construction / Streetlight Out (Safety Alert)": "सड़क निर्माण / स्ट्रीटलाइट बंद (सुरक्षा अलर्ट)",

        // Departments
        "Public Works Dept (PWD)": "लोक निर्माण विभाग (PWD)",
        "Public Works Department (PWD)": "लोक निर्माण विभाग (PWD)",
        "City Traffic Police": "नगर ट्रैफिक पुलिस",
        "Municipal Sanitation": "नगर निगम स्वच्छता विभाग",
        "Municipal Sanitation Department": "नगर निगम स्वच्छता विभाग",
        "General Grievance Cell": "सामान्य शिकायत प्रकोष्ठ",
        "Municipal General Grievance Cell": "सामान्य शिकायत प्रकोष्ठ",
        "Panchayat & Rural Infrastructure Cell": "पंचायत एवं ग्रामीण बुनियादी ढांचा प्रकोष्ठ",

        // Dashboard & KPIs
        "Verified Work Orders": "सत्यापित कार्य आदेश",
        "Critical High-Impact": "अति गंभीर समस्याएँ",
        "Resolved Issues": "निपटाई गई समस्याएँ",
        "Aggregated Citizen Reports": "एकत्रित नागरिक रिपोर्ट",
        "CLIP AI Authenticated": "CLIP AI द्वारा प्रमाणित",
        "Citizen Priority Escalated": "नागरिकों द्वारा प्राथमिकता बढ़ाई गई",
        "With Field Proof Uploads": "सुधार फोटो साक्ष्य सहित",
        "GPS & Area Deduplicated": "GPS व क्षेत्रवार एकीकृत",
        "Active Dispatches": "सक्रिय आवंटन",
        "Crowd Escalation": "सामूहिक प्राथमिकता",
        "Live Civic Grievances": "सक्रिय नागरिक शिकायतें",
        "All Civic Issues": "🌐 सभी नागरिक समस्याएँ",
        "My Reported Issues": "👤 मेरी दर्ज समस्याएँ",
        "All Categories": "सभी श्रेणियां",
        "🛣️ PWD (Roads)": "🛣️ लोक निर्माण (सड़कें)",
        "🧹 Sanitation": "🧹 स्वच्छता विभाग",
        "🚦 Traffic": "🚦 ट्रैफिक पुलिस",
        "⚡ Critical Impact": "⚡ अति गंभीर",
        "✅ Resolved Proof": "✅ समाधान साक्ष्य",
        "Safe Travel Zone": "सुरक्षित यात्रा क्षेत्र",
        "Field Work Completed": "फील्ड कार्य पूर्ण",
        "Initial Report": "प्रारंभिक रिपोर्ट",
        "Fixed by Department": "विभाग द्वारा सुधारित",
        "Official Municipal Resolution Remarks": "आधिकारिक नगर निगम समाधान टिप्पणी",
        "Resolution Proof Comparison": "समाधान साक्ष्य तुलना",
        "Ticket ID": "टिकट आईडी",
        "Photo": "फोटो",
        "Category": "श्रेणी",
        "Department": "विभाग",
        "Location": "स्थान",
        "Citizen Count": "नागरिक संख्या",
        "Priority": "प्राथमिकता",
        "AI Score": "AI स्कोर",
        "Status": "स्थिति",
        "Action & Resolution Proof": "कार्रवाई एवं समाधान साक्ष्य",
        "Fix Photo:": "सुधार फोटो:",
        "✓ View Proof": "✓ साक्ष्य देखें",
        "Navigation": "नेविगेशन",
        "Departments": "विभाग",
        "Civic Assistance": "नागरिक सहायता"
    };

    // Reverse lookup for Hindi -> English fallback
    var REVERSE_FALLBACK = {};
    for (var k in FALLBACK_DICT) {
        if (FALLBACK_DICT.hasOwnProperty(k)) {
            REVERSE_FALLBACK[FALLBACK_DICT[k]] = k;
        }
    }

    function getCurrentLanguage() {
        return localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY) || 'en';
    }

    function setStoredLanguage(lang) {
        try {
            localStorage.setItem(STORAGE_KEY, lang);
            localStorage.setItem(LEGACY_KEY, lang);
        } catch (e) {
            console.warn('LocalStorage access error:', e);
        }
    }

    function getTranslation(key, lang) {
        if (I18N[key]) {
            return I18N[key][lang] || (lang === 'en' ? (I18N[key].en || key) : null);
        }
        if (lang === 'hi' && FALLBACK_DICT[key]) {
            return FALLBACK_DICT[key];
        }
        if (lang === 'en' && REVERSE_FALLBACK[key]) {
            return REVERSE_FALLBACK[key];
        }
        return lang === 'en' ? key : null;
    }

    // Update active pill state on all toggle buttons
    function updateToggleButtons(lang) {
        var isHindi = (lang === 'hi');
        document.querySelectorAll('.lang-toggle-btn').forEach(function (btn) {
            var enPill = btn.querySelector('.lang-en');
            var hiPill = btn.querySelector('.lang-hi');
            if (enPill && hiPill) {
                if (isHindi) {
                    enPill.classList.remove('active');
                    hiPill.classList.add('active');
                } else {
                    enPill.classList.add('active');
                    hiPill.classList.remove('active');
                }
            }
            var textEl = btn.querySelector('.lang-toggle-text');
            if (textEl) {
                textEl.textContent = isHindi ? 'English' : 'हिंदी';
            }
        });
    }

    // Apply language to DOM
    function applyLanguage(lang) {
        var isHindi = (lang === 'hi');

        // 1. Update <html> tag attributes
        document.documentElement.lang = isHindi ? 'hi' : 'en';
        document.documentElement.setAttribute('data-lang', isHindi ? 'hi' : 'en');

        // 2. Translate all elements with [data-i18n]
        document.querySelectorAll('[data-i18n]').forEach(function (el) {
            var key = el.getAttribute('data-i18n');
            var trans = getTranslation(key, lang);
            if (trans) {
                if (!el._origHtml) el._origHtml = el.innerHTML;
                el.innerHTML = trans;
            } else if (!isHindi && el._origHtml) {
                el.innerHTML = el._origHtml;
            }
        });

        // 3. Translate all elements with [data-i18n-placeholder]
        document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
            var key = el.getAttribute('data-i18n-placeholder');
            var trans = getTranslation(key, lang);
            if (trans) {
                if (!el._origPlaceholder) el._origPlaceholder = el.getAttribute('placeholder') || '';
                el.setAttribute('placeholder', trans);
            } else if (!isHindi && el._origPlaceholder) {
                el.setAttribute('placeholder', el._origPlaceholder);
            }
        });

        // 4. Translate Select Options (strictly preserving option.value!)
        document.querySelectorAll('select option').forEach(function (opt) {
            var text = opt.innerText.trim();
            if (isHindi) {
                if (!opt._origText) opt._origText = opt.innerText;
                var trans = getTranslation(text, 'hi') || FALLBACK_DICT[text];
                if (trans) {
                    opt.innerText = trans;
                }
            } else {
                if (opt._origText) {
                    opt.innerText = opt._origText;
                } else {
                    var rev = REVERSE_FALLBACK[text];
                    if (rev) opt.innerText = rev;
                }
            }
        });

        // 5. Automatic Text-Node Fallback Dictionary (TreeWalker)
        // Ignores script, style, textarea, input, code, ticket IDs, and user coordinates
        try {
            var walker = document.createTreeWalker(
                document.body,
                NodeFilter.SHOW_TEXT,
                {
                    acceptNode: function (node) {
                        var parent = node.parentElement;
                        if (!parent) return NodeFilter.FILTER_REJECT;
                        var tag = parent.tagName.toLowerCase();
                        if (['script', 'style', 'textarea', 'input', 'code', 'pre', 'iframe'].indexOf(tag) !== -1) {
                            return NodeFilter.FILTER_REJECT;
                        }
                        if (parent.closest('[data-i18n]') || parent.closest('.no-translate') || parent.closest('#routeMapIframe')) {
                            return NodeFilter.FILTER_REJECT;
                        }
                        var val = node.nodeValue.trim();
                        if (!val) return NodeFilter.FILTER_SKIP;
                        // Skip ticket IDs like #GOV-..., GOV-..., TCK-...
                        if (/^#?(GOV|TCK)-[A-Z0-9]+$/i.test(val)) return NodeFilter.FILTER_REJECT;
                        return NodeFilter.FILTER_ACCEPT;
                    }
                }
            );

            var nodes = [];
            while (walker.nextNode()) {
                nodes.push(walker.currentNode);
            }

            nodes.forEach(function (node) {
                var trimmed = node.nodeValue.trim();
                if (isHindi) {
                    if (!node._origText) node._origText = node.nodeValue;
                    var cleanKey = trimmed.replace(/\s+/g, ' ');
                    if (FALLBACK_DICT[cleanKey]) {
                        node.nodeValue = node.nodeValue.replace(trimmed, FALLBACK_DICT[cleanKey]);
                    } else if (FALLBACK_DICT[trimmed]) {
                        node.nodeValue = node.nodeValue.replace(trimmed, FALLBACK_DICT[trimmed]);
                    }
                } else {
                    if (node._origText) {
                        node.nodeValue = node._origText;
                    } else if (REVERSE_FALLBACK[trimmed]) {
                        node.nodeValue = node.nodeValue.replace(trimmed, REVERSE_FALLBACK[trimmed]);
                    }
                }
            });
        } catch (e) {
            console.warn('TreeWalker translation note:', e);
        }

        // 6. Update all toggle button UI states
        updateToggleButtons(lang);
    }

    // Instant Zero-Reload Smooth Switch with visual 0.18s opacity transition
    function switchLanguage(lang) {
        // Briefly fade body opacity to 0.65
        document.body.classList.add('lang-fading');

        setTimeout(function () {
            applyLanguage(lang);
            setStoredLanguage(lang);

            // Restore body opacity smoothly
            setTimeout(function () {
                document.body.classList.remove('lang-fading');
            }, 30);
        }, 50);
    }

    // Global Public API
    window.toggleCivicLanguage = function () {
        var current = getCurrentLanguage();
        var next = current === 'en' ? 'hi' : 'en';
        switchLanguage(next);
    };

    window.applyCivicLanguage = function (lang) {
        if (!lang) lang = getCurrentLanguage();
        applyLanguage(lang);
    };

    window.switchCivicLanguage = switchLanguage;

    // Auto-run on DOM ready
    var initialLang = getCurrentLanguage();
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            applyLanguage(initialLang);
        });
    } else {
        applyLanguage(initialLang);
    }
})();
