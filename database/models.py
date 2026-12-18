from database.connection import get_db_connection

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            fullname TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'citizen',
            profile_pic TEXT DEFAULT ''
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS issues (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ticket_id TEXT UNIQUE NOT NULL,
            category TEXT NOT NULL,
            location TEXT NOT NULL,
            description TEXT,
            image_path TEXT,
            ai_confidence TEXT DEFAULT '96% Match',
            status TEXT DEFAULT 'Pending',
            department TEXT,
            report_count INTEGER DEFAULT 1,
            priority TEXT DEFAULT 'NORMAL',
            latitude REAL,
            longitude REAL,
            resolved_image_path TEXT,
            admin_remarks TEXT,
            reported_by TEXT DEFAULT 'Anonymous Citizen',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Run ALTER TABLE safely inside try/except blocks for existing SQLite databases
    for col_name, col_type in [
        ("department", "TEXT"),
        ("report_count", "INTEGER DEFAULT 1"),
        ("priority", "TEXT DEFAULT 'NORMAL'"),
        ("latitude", "REAL"),
        ("longitude", "REAL"),
        ("resolved_image_path", "TEXT"),
        ("admin_remarks", "TEXT"),
        ("reported_by", "TEXT DEFAULT 'Anonymous Citizen'")
    ]:
        try:
            cursor.execute(f"ALTER TABLE issues ADD COLUMN {col_name} {col_type}")
        except Exception:
            pass

    # Ensure existing records have default values if columns were just added
    try:
        cursor.execute("UPDATE issues SET report_count = 1 WHERE report_count IS NULL")
        cursor.execute("UPDATE issues SET priority = 'NORMAL' WHERE priority IS NULL")
        cursor.execute("UPDATE issues SET reported_by = 'Anonymous Citizen' WHERE reported_by IS NULL")
    except Exception:
        pass

    # Safely migrate users table for profile_pic
    try:
        cursor.execute("ALTER TABLE users ADD COLUMN profile_pic TEXT DEFAULT ''")
    except Exception:
        pass

    try:
        cursor.execute("UPDATE users SET profile_pic = '' WHERE profile_pic IS NULL")
    except Exception:
        pass

    # Default Admin account (agar pehle se nahi hai toh create karega)
    cursor.execute("""
        INSERT OR IGNORE INTO users (fullname, email, password, role)
        VALUES ('Municipal Admin', 'admin@civic.gov', 'admin123', 'admin')
    """)

    conn.commit()
    conn.close()