
import sqlite3
import os
import jwt

from pathlib import Path
from datetime import datetime, timedelta, timezone
from pwdlib import PasswordHash


# Database location
DATABASE_PATH = (
    Path(__file__).resolve().parent.parent / "skillvector.db"
)

# Password hashing
password_hash = PasswordHash.recommended()

# JWT configuration
# Set SKILLVECTOR_SECRET_KEY in your environment before deployment.
SECRET_KEY = os.getenv(
    "SKILLVECTOR_SECRET_KEY",
    "development-only-change-this-secret-key"
)

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60


# Connect to database
def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


# Create users table
def init_db():
    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()


# Register a new user
def create_user(name, email, password):
    hashed_password = password_hash.hash(password)

    connection = get_connection()

    try:
        cursor = connection.execute(
            """
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
            """,
            (name, email, hashed_password)
        )

        connection.commit()

        return cursor.lastrowid

    finally:
        connection.close()


# Find user using email
def get_user_by_email(email):
    connection = get_connection()

    try:
        user = connection.execute(
            "SELECT * FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        return dict(user) if user else None

    finally:
        connection.close()


# Verify password
def verify_password(plain_password, hashed_password):
    return password_hash.verify(
        plain_password,
        hashed_password
    )


# Generate JWT access token
def create_access_token(user_id):
    expires = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user_id),
        "exp": expires
    }

    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


# Create database when the application starts
init_db()
