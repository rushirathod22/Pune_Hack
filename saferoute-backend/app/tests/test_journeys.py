def test_journey_lifecycle(client, auth_headers):
    # Create journey
    create_res = client.post("/api/v1/journeys", json={
        "origin_lat": 12.9716,
        "origin_lng": 77.5946,
        "origin_label": "MG Road",
        "destination_lat": 12.9352,
        "destination_lng": 77.6245,
        "destination_label": "Koramangala",
        "distance_km": 5.4,
        "estimated_duration_mins": 18
    }, headers=auth_headers)
    assert create_res.status_code == 201
    j_id = create_res.json()["id"]
    assert create_res.json()["status"] == "PLANNED"

    # Start journey
    start_res = client.post(f"/api/v1/journeys/{j_id}/start", headers=auth_headers)
    assert start_res.status_code == 200
    assert start_res.json()["status"] == "IN_PROGRESS"

    # Submit GPS location
    loc_res = client.post(f"/api/v1/journeys/{j_id}/location", json={
        "latitude": 12.9600,
        "longitude": 77.6000,
        "accuracy_meters": 6.5
    }, headers=auth_headers)
    assert loc_res.status_code == 200
    assert loc_res.json()["status"] == "recorded"

    # Complete journey
    comp_res = client.post(f"/api/v1/journeys/{j_id}/complete", headers=auth_headers)
    assert comp_res.status_code == 200
    assert comp_res.json()["status"] == "COMPLETED"
