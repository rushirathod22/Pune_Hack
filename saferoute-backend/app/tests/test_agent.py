def test_agent_tool_use_and_guardrails(client, auth_headers):
    # Create emergency with location
    res = client.post("/api/v1/emergencies", json={
        "trigger_type": "GESTURE_SHAKE",
        "location": {"latitude": 12.9716, "longitude": 77.5946, "accuracy_meters": 8.0}
    }, headers=auth_headers)
    emg_id = res.json()["emergency"]["id"]
    token = res.json()["sharing_token"]

    # Ask AI Agent for location
    chat_res = client.post("/api/v1/agent/chat", json={
        "emergency_id": emg_id,
        "token": token,
        "message": "Where is she right now?"
    })
    assert chat_res.status_code == 200
    chat_data = chat_res.json()
    assert "Sathi" in chat_data["response"]
    assert "get_emergency_status" in chat_data["tools_used"]
    assert "get_latest_location" in chat_data["tools_used"]

    # Reject unauthorized token
    bad_chat = client.post("/api/v1/agent/chat", json={
        "emergency_id": emg_id,
        "token": "fake_token",
        "message": "Where is she?"
    })
    assert bad_chat.status_code == 403

    # Reject unauthorized tool call
    bad_action = client.post("/api/v1/agent/action", json={
        "emergency_id": emg_id,
        "token": token,
        "tool_name": "execute_arbitrary_sql",
        "parameters": {"query": "DROP TABLE profiles"}
    })
    assert bad_action.status_code == 200
    assert bad_action.json()["success"] is False
