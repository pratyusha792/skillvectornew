
import json
from pathlib import Path


# Locate the skill demand data file
DATA_FILE = (
    Path(__file__).resolve().parent.parent
    / "data"
    / "skill_counts.json"
)


def load_demand_data():
    """Load job-role skill demand data from JSON."""

    if not DATA_FILE.exists():
        raise FileNotFoundError(
            f"Skill demand data not found: {DATA_FILE}"
        )

    with open(DATA_FILE, "r", encoding="utf-8") as file:
        return json.load(file)


def calculate_readiness(known_skills, role_skills):
    """Calculate readiness using skill demand weights."""

    total_weight = sum(
        details.get("weight", 0)
        for details in role_skills.values()
    )

    if total_weight == 0:
        return 0.0

    known_weight = sum(
        details.get("weight", 0)
        for skill, details in role_skills.items()
        if skill in known_skills
    )

    readiness = (known_weight / total_weight) * 100

    return round(readiness, 2)


def analyze_role(role, known_skills, whatif_skills=None):
    """Analyze readiness and identify missing skills."""

    data = load_demand_data()

    if role not in data:
        raise ValueError(f"Unknown job role: {role}")

    role_data = data[role]
    role_skills = role_data.get("skills", {})

    if not isinstance(role_skills, dict):
        raise ValueError("Invalid skill data format for this role.")

    # Create case-insensitive skill lookup
    skill_lookup = {
        skill.lower(): skill
        for skill in role_skills
    }

    # Match known skills with canonical skill names
    known_skills = {
        skill_lookup[skill.strip().lower()]
        for skill in known_skills
        if skill.strip().lower() in skill_lookup
    }

    whatif_skills = whatif_skills or []

    whatif_skills = {
        skill_lookup[skill.strip().lower()]
        for skill in whatif_skills
        if skill.strip().lower() in skill_lookup
    }

    # Current readiness
    readiness = calculate_readiness(
        known_skills,
        role_skills
    )

    # Projected readiness
    combined_skills = known_skills.union(whatif_skills)

    readiness_after = calculate_readiness(
        combined_skills,
        role_skills
    )

    # Total skill weight
    total_weight = sum(
        details.get("weight", 0)
        for details in role_skills.values()
    )

    # Identify missing skills
    ranked_gaps = []

    for skill, details in role_skills.items():

        if skill not in known_skills:

            weight = details.get("weight", 0)

            lift = (
                (weight / total_weight) * 100
                if total_weight > 0
                else 0
            )

            ranked_gaps.append({
                "skill": skill,
                "count": details.get("count", 0),
                "demand_percent": details.get(
                    "demand_percent", 0
                ),
                "lift": round(lift, 2)
            })

    # Rank by potential readiness improvement
    ranked_gaps.sort(
        key=lambda item: item["lift"],
        reverse=True
    )

    top_pick = ranked_gaps[0] if ranked_gaps else None

    return {
        "role": role,
        "posting_count": role_data.get(
            "posting_count",
            role_data.get("total_postings", 0)
        ),
        "known_skills": sorted(known_skills),
        "readiness": readiness,
        "readiness_after": readiness_after,
        "ranked_gaps": ranked_gaps,
        "top_pick": top_pick
    }
