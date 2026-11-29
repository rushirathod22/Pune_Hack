def test_emergency_trigger_and_deduplication(client, auth_headers):
    payload = {
        "trigger_type": "GESTURE_SHAKE",
        "location": {
            "latitude": 12.9716,
            "longitude": 77.5946,
            "accuracy_meters": 12.0
        },
        "notes": "Shake gesture detected"
    }
    res1 = client.post("/api/v1/emergencies", json=payload, headers=auth_headers)
    assert res1.status_code == 201
    data1 = res1.json()
    emg_id = data1["emergency"]["id"]
    assert data1["emergency"]["status"] == "DISPATCHING"
    assert data1["sharing_token"] is not None
    assert len(data1["attempts"]) >= 2

    # Second rapid trigger within cooldown should deduplicate to the same emergency ID
    res2 = client.post("/api/v1/emergencies", json=payload, headers=auth_headers)
    assert res2.status_code == 201
    data2 = res2.json()
    assert data2["emergency"]["id"] == emg_id

def test_emergency_escalation_and_resolution(client, auth_headers):
    res = client.post("/api/v1/emergencies", json={"trigger_type": "MANUAL_BUTTON"}, headers=auth_headers)
    assert res.status_code == 201
    emg_id = res.json()["emergency"]["id"]

    # Escalate
    esc = client.post(f"/api/v1/emergencies/{emg_id}/escalate", json={"reason": "No response"}, headers=auth_headers)
    assert esc.status_code == 200
    assert esc.json()["status"] == "ESCALATED"

    # Resolve
    resolve = client.post(f"/api/v1/emergencies/{emg_id}/resolve", json={"reason": "Reached home"}, headers=auth_headers)
    assert resolve.status_code == 200
    assert resolve.json()["status"] == "RESOLVED"

    # Cannot escalate after resolution
    esc_after = client.post(f"/api/v1/emergencies/{emg_id}/escalate", json={}, headers=auth_headers)
    assert esc_after.status_code == 400

def test_emergency_cancellation(client, auth_headers):
    res = client.post("/api/v1/emergencies", json={"trigger_type": "GESTURE_SHAKE"}, headers=auth_headers)
    emg_id = res.json()["emergency"]["id"]

    cancel = client.post(f"/api/v1/emergencies/{emg_id}/cancel", json={"reason": "Accidental trigger"}, headers=auth_headers)
    assert cancel.status_code == 200
    assert cancel.json()["status"] == "CANCELLED"
