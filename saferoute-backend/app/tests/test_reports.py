def test_community_reports_and_civic_analytics(client):
    # List seeded reports
    res = client.get("/api/v1/reports")
    assert res.status_code == 200
    assert len(res.json()) >= 3

    # Create new hazard report
    create_res = client.post("/api/v1/reports", json={
        "category": "POOR_LIGHTING",
        "description": "Streetlights broken near Indiranagar 100ft bus stop",
        "latitude": 12.9719,
        "longitude": 77.6412,
        "area_label": "Indiranagar 100ft Rd",
        "severity": 4,
        "expires_in_days": 30
    })
    assert create_res.status_code == 201
    rep_id = create_res.json()["id"]
    assert create_res.json()["status"] == "ACTIVE"

    # Verify report twice -> reaches 3 verifications -> VERIFIED
    client.post(f"/api/v1/reports/{rep_id}/verify")
    v2 = client.post(f"/api/v1/reports/{rep_id}/verify")
    assert v2.status_code == 200
    assert v2.json()["verifications_count"] == 3
    assert v2.json()["status"] == "VERIFIED"

    # Resolve report
    res_res = client.post(f"/api/v1/reports/{rep_id}/resolve")
    assert res_res.status_code == 200
    assert res_res.json()["status"] == "RESOLVED"

    # Analytics
    ana_res = client.get("/api/v1/reports/analytics")
    assert ana_res.status_code == 200
    ana = ana_res.json()
    assert ana["total_reports"] >= 4
    assert ana["resolved_count"] >= 2

def test_triple_tap_and_silent_2_tap_triggers(client, auth_headers):
    res = client.post("/api/v1/emergencies", json={
        "trigger_type": "TRIPLE_TAP_POLICE",
        "location": {"latitude": 12.9716, "longitude": 77.5946, "accuracy_meters": 9.0}
    }, headers=auth_headers)
    assert res.status_code == 201
    data = res.json()
    assert data["emergency"]["status"] == "ESCALATED"
    attempt_types = [a["attempt_type"] for a in data["attempts"]]
    assert "WHATSAPP_SHARE_LINK" in attempt_types
    assert "NEARBY_POLICE_LOOKUP" in attempt_types
