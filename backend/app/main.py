
import os
import re
import sqlite3
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from app.engine import load_demand_data, analyze_role
from app.auth import (
    create_user,
    get_user_by_email,
    verify_password,
    create_access_token
)


app = FastAPI(
    title="SkillVector API",
    description="Skill gap analysis and career readiness platform",
    version="1.0.0"
)


# ---------------- CORS CONFIGURATION ----------------

# Extra allowed origins can be supplied as a comma-separated list, e.g.
# CORS_ORIGINS=https://my-frontend.vercel.app
# (Not needed when FastAPI serves the frontend itself, which is the default.)
extra_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        *extra_origins
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------- REQUEST MODELS ----------------

class AnalyzeRequest(BaseModel):
    role: str
    known: list[str]
    whatif: list[str] = Field(default_factory=list)


class PlanRequest(BaseModel):
    role: str
    known: list[str]


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=1, max_length=128)


# ---------------- DATA LOADING ----------------

def get_data():
    try:
        return load_demand_data()

    except FileNotFoundError:
        raise HTTPException(
            status_code=500,
            detail="Skill demand data not found. Run the demand pipeline first."
        )


# ---------------- BASIC ROUTES ----------------

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"


if not STATIC_DIR.exists():
    @app.get("/")
    def home():
        return {
            "message": "Welcome to SkillVector API",
            "status": "running"
        }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "message": "SkillVector backend is working"
    }


# ---------------- ROLE ROUTES ----------------

@app.get("/api/roles")
def get_roles():
    data = get_data()

    return {
        "roles": sorted(data.keys())
    }


@app.get("/api/roles/{role}/skills")
def get_role_skills(role: str):
    data = get_data()

    if role not in data:
        raise HTTPException(
            status_code=404,
            detail="Role not found"
        )

    role_data = data[role]

    return {
        "role": role,
        "total_postings": role_data.get(
            "total_postings",
            role_data.get("posting_count", 0)
        ),
        "skills": role_data.get("skills", {})
    }


# ---------------- SKILL ANALYSIS ----------------

@app.post("/api/analyze")
def analyze_skills(request: AnalyzeRequest):
    try:
        # IMPORTANT:
        # analyze_role accepts exactly three arguments.
        # Do not pass the data dictionary here.

        result = analyze_role(
            request.role,
            request.known,
            request.whatif
        )

        return result

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


# ---------------- LEARNING ROADMAP ----------------

@app.post("/api/plan")
def generate_learning_plan(request: PlanRequest):
    data = get_data()

    if request.role not in data:
        raise HTTPException(
            status_code=404,
            detail="Role not found"
        )

    role_data = data[request.role]
    all_skills = role_data.get("skills", {})

    known_skills = {
        skill.strip().lower()
        for skill in request.known
    }

    missing_skills = []

    for skill_name, details in all_skills.items():

        if skill_name.lower() not in known_skills:
            missing_skills.append({
                "skill": skill_name,
                **details
            })

    missing_skills.sort(
        key=lambda skill: skill.get("demand_percent", 0),
        reverse=True
    )

    priority_skills = missing_skills[:4]

    weeks = []

    for index, skill in enumerate(priority_skills):

        skill_name = skill["skill"]

        weeks.append({
            "week": index + 1,
            "title": f"Week {index + 1}",
            "focus": f"Learn {skill_name}",
            "tasks": [
                f"Understand the fundamentals of {skill_name}",
                f"Practice basic {skill_name} exercises",
                f"Work on a small practical task using {skill_name}",
                f"Revise and test your understanding of {skill_name}"
            ]
        })

    return {
        "role": request.role,
        "duration": f"{len(weeks)} weeks",
        "source": "rule-based",
        "message": "Your personalized learning roadmap is ready!",
        "weeks": weeks
    }


# ---------------- USER REGISTRATION ----------------

@app.post("/api/auth/register")
def register(request: RegisterRequest):

    name = request.name.strip()
    email = request.email.strip().lower()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Name cannot be empty"
        )

    if not re.fullmatch(
        r"[^@\s]+@[^@\s]+\.[^@\s]+",
        email
    ):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid email address"
        )

    if get_user_by_email(email):
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists"
        )

    try:
        user_id = create_user(
            name,
            email,
            request.password
        )

        return {
            "message": "Account created successfully",
            "user_id": user_id
        }

    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists"
        )


# ---------------- USER LOGIN ----------------

@app.post("/api/auth/login")
def login(request: LoginRequest):

    email = request.email.strip().lower()

    user = get_user_by_email(email)

    if not user or not verify_password(
        request.password,
        user["password"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password"
        )

    token = create_access_token(user["id"])

    return {
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"]
        }
    }


# ---------------- SERVE FRONTEND (production) ----------------
# Mounted last so that all /api routes take priority.

if STATIC_DIR.exists():
    app.mount(
        "/",
        StaticFiles(directory=STATIC_DIR, html=True),
        name="frontend"
    )
