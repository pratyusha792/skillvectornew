
def generate_roadmap(role, missing_skills):
    """
    Generate a simple 30-day learning roadmap
    based on the selected role and missing skills.
    """

    if not missing_skills:
        return {
            "role": role,
            "duration": "30 days",
            "message": "You have no identified skill gaps!",
            "weeks": []
        }

    weeks = []

    skills_per_week = max(1, (len(missing_skills) + 3) // 4)

    for week in range(4):
        start = week * skills_per_week
        end = start + skills_per_week

        week_skills = missing_skills[start:end]

        if not week_skills:
            break

        weeks.append({
            "week": week + 1,
            "title": f"Week {week + 1}: Learn and practise",
            "skills": week_skills,
            "tasks": [
                f"Understand the fundamentals of {skill}"
                for skill in week_skills
            ] + [
                f"Practise {skill} with beginner exercises"
                for skill in week_skills
            ] + [
                f"Complete a small task using {skill}"
                for skill in week_skills
            ]
        })

    return {
        "role": role,
        "duration": "30 days",
        "message": "Your personalised learning roadmap is ready!",
        "weeks": weeks
    }
