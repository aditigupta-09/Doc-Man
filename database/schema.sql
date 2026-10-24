-- Database schema for Disaster Damage Assessment system

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('Admin', 'Responder', 'Observer'))
);

CREATE TABLE IF NOT EXISTS damage_assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    disaster_type TEXT NOT NULL,
    pre_image_path TEXT NOT NULL,
    post_image_path TEXT NOT NULL,
    damage_map_path TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assessed_by TEXT,
    FOREIGN KEY(assessed_by) REFERENCES users(email)
);

CREATE TABLE IF NOT EXISTS assessment_details (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assessment_id INTEGER NOT NULL,
    building_id INTEGER NOT NULL,
    damage_severity TEXT NOT NULL CHECK(damage_severity IN ('No Damage', 'Minor Damage', 'Major Damage', 'Destroyed')),
    confidence REAL NOT NULL,
    bbox_coordinates TEXT NOT NULL, -- JSON string or comma-separated values [x min, y min, x max, y max]
    FOREIGN KEY(assessment_id) REFERENCES damage_assessments(id) ON DELETE CASCADE
);
