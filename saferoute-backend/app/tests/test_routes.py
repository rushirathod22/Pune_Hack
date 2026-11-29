def test_route_calculation_and_ranking(client):
    res = client.post("/api/v1/routes/calculate", json={
        "origin": {"lat": 12.9716, "lng": 77.5946},
        "destination": {"lat": 12.9352, "lng": 77.6245},
        "preferences": {
            "prioritize_lighting": True,
            "prioritize_public_activity": True
        }
    })
    assert res.status_code == 200
    data = res.json()
    assert len(data["routes"]) >= 1
    assert data["routes"][0]["is_recommended"] is True
    assert "disclaimer" in data
    assert data["routes"][0]["ranking_score"] > 0
