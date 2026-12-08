from app.engine import analyze_role


def test_analyze_role_basic():
    result = analyze_role(
        role="Data Analyst",
        known_skills=["Python", "SQL"],
        whatif_skills=["Excel"]
    )

    assert result["role"] == "Data Analyst"
    assert 0 <= result["readiness"] <= 100
    assert result["readiness_after"] >= result["readiness"]
    assert result["ranked_gaps"]
    assert result["top_pick"] is not None
