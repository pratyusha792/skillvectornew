
import csv
import random
import os

# Create the data folder if it does not exist
os.makedirs("data", exist_ok=True)

# Skills required for each job role
role_skills = {
    "Data Analyst": [
        ["Python", "SQL", "Excel", "Power BI"],
        ["Python", "SQL", "Tableau", "Excel"],
        ["SQL", "Excel", "Power BI", "Pandas"],
        ["Python", "Pandas", "NumPy", "SQL"],
        ["Excel", "SQL", "Tableau", "Power BI"]
    ],

    "Frontend Developer": [
        ["HTML", "CSS", "JavaScript", "React"],
        ["HTML", "CSS", "JavaScript", "Bootstrap"],
        ["JavaScript", "React", "Git"],
        ["HTML", "CSS", "React", "Git"],
        ["JavaScript", "React", "REST APIs"]
    ],

    "Backend Developer": [
        ["Python", "SQL", "FastAPI", "REST APIs"],
        ["Python", "Django", "PostgreSQL", "REST APIs"],
        ["Java", "Spring Boot", "SQL", "REST APIs"],
        ["Python", "Flask", "MongoDB", "Git"],
        ["Java", "Spring Boot", "PostgreSQL", "Git"]
    ],

    "Full Stack Developer": [
        ["HTML", "CSS", "JavaScript", "React", "Node.js"],
        ["React", "Node.js", "Express.js", "MongoDB"],
        ["HTML", "CSS", "JavaScript", "Bootstrap", "SQL"],
        ["React", "Python", "FastAPI", "SQL"],
        ["JavaScript", "React", "REST APIs", "Git"]
    ],

    "Machine Learning Engineer": [
        ["Python", "Machine Learning", "Pandas", "NumPy"],
        ["Python", "Scikit-learn", "TensorFlow", "NumPy"],
        ["Python", "Machine Learning", "Deep Learning", "PyTorch"],
        ["Python", "Pandas", "Scikit-learn", "SQL"],
        ["Python", "TensorFlow", "Deep Learning", "NumPy"]
    ]
}

# Different job titles for each role
job_titles = {
    "Data Analyst": [
        "Junior Data Analyst",
        "Data Analyst",
        "Business Data Analyst",
        "Associate Data Analyst"
    ],

    "Frontend Developer": [
        "Junior Frontend Developer",
        "Frontend Developer",
        "React Developer",
        "UI Developer"
    ],

    "Backend Developer": [
        "Junior Backend Developer",
        "Backend Developer",
        "Python Developer",
        "Java Developer"
    ],

    "Full Stack Developer": [
        "Junior Full Stack Developer",
        "Full Stack Developer",
        "Web Application Developer"
    ],

    "Machine Learning Engineer": [
        "Junior Machine Learning Engineer",
        "Machine Learning Engineer",
        "AI/ML Engineer",
        "ML Developer"
    ]
}

# Different description details to make postings unique
experience_details = [
    "Entry-level candidates are welcome.",
    "Candidates should have practical experience.",
    "Strong problem-solving skills are required.",
    "Candidates should demonstrate project experience.",
    "Good communication and teamwork skills are preferred.",
    "Fresh graduates with relevant skills can apply.",
    "Candidates should be comfortable working in a team."
]

work_modes = [
    "Remote opportunity.",
    "Hybrid work environment.",
    "Office-based position.",
    "Flexible working environment."
]

# Store all generated job postings
job_postings = []

posting_id = 1

# Generate 200 postings for every role
for role, skill_groups in role_skills.items():

    for i in range(200):

        # Randomly select a skill combination and job title
        skills = random.choice(skill_groups)
        title = random.choice(job_titles[role])

        # Add variation to the description
        experience = random.choice(experience_details)
        work_mode = random.choice(work_modes)

        # Create the job description
        description = (
            f"We are hiring a {title}. "
            f"Required skills include {', '.join(skills)}. "
            f"{experience} "
            f"{work_mode} "
            f"Job reference number: {posting_id}."
        )

        job_postings.append({
            "id": posting_id,
            "role": role,
            "title": title,
            "description": description
        })

        posting_id += 1

# Shuffle postings so roles are not grouped together
random.shuffle(job_postings)

# Save the postings to CSV
file_path = "data/job_postings.csv"

with open(file_path, "w", newline="", encoding="utf-8") as file:

    fieldnames = ["id", "role", "title", "description"]

    writer = csv.DictWriter(file, fieldnames=fieldnames)

    writer.writeheader()
    writer.writerows(job_postings)

# Display the results
print("Demo job data generated successfully!")
print("Total job postings:", len(job_postings))
print("Postings per role: 200")
print("Saved to:", file_path)
