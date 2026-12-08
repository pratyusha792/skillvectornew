
import pandas as pd
import json
import re
import os

# File paths
DATA_FILE = "data/job_postings.csv"
DICTIONARY_FILE = "app/skills_dictionary.json"
OUTPUT_FILE = "data/skill_counts.json"


def load_data():
    """Load and clean job postings."""

    df = pd.read_csv(DATA_FILE)

    # Convert text columns to lowercase
    df["description"] = df["description"].fillna("").str.lower().str.strip()
    df["role"] = df["role"].fillna("").str.strip()

    # Remove empty descriptions and roles
    df = df[(df["description"] != "") & (df["role"] != "")]

    # Remove duplicate postings
    df = df.drop_duplicates(subset=["role", "title", "description"])

    return df


def load_dictionary():
    """Load canonical skills and their aliases."""

    with open(DICTIONARY_FILE, "r", encoding="utf-8") as file:
        return json.load(file)


def find_skills(description, dictionary):
    """Find skills using whole-word alias matching."""

    found_skills = []

    for canonical_skill, aliases in dictionary.items():

        all_names = [canonical_skill] + aliases

        for alias in all_names:

            pattern = r"(?<!\w)" + re.escape(alias.lower()) + r"(?!\w)"

            if re.search(pattern, description.lower()):
                found_skills.append(canonical_skill)
                break

    return found_skills


def build_demand():

    df = load_data()
    dictionary = load_dictionary()

    results = {}

    for role in df["role"].unique():

        role_df = df[df["role"] == role]

        total_postings = len(role_df)

        skill_counts = {}

        for description in role_df["description"]:

            skills = find_skills(description, dictionary)

            for skill in skills:
                skill_counts[skill] = skill_counts.get(skill, 0) + 1

        skills_data = {}

        for skill, count in skill_counts.items():

            weight = count / total_postings

            skills_data[skill] = {
                "count": count,
                "weight": round(weight, 4),
                "demand_percent": round(weight * 100, 2)
            }

        results[role] = {
            "posting_count": total_postings,
            "skills": skills_data
        }

    # Save results
    with open(OUTPUT_FILE, "w", encoding="utf-8") as file:
        json.dump(results, file, indent=4)

    print("Demand pipeline completed!")
    print("Total postings:", len(df))
    print("Roles processed:", len(results))
    print("Output saved to:", OUTPUT_FILE)


if __name__ == "__main__":
    build_demand()
