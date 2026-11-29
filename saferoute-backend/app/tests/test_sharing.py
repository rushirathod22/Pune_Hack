from app.security.sharing_tokens import generate_emergency_token, hash_token, verify_token

def test_token_cryptographic_hashing():
    raw = generate_emergency_token()
    hashed = hash_token(raw)
    assert raw != hashed
    assert len(hashed) == 64 # SHA-256 hex length
    assert verify_token(raw, hashed) is True
    assert verify_token("wrong_token", hashed) is False

def test_public_sharing_link_access(client, auth_headers):
    # Trigger emergency
    res = client.post("/api/v1/emergencies", json={
        "trigger_type": "MANUAL_BUTTON",
        "location": {"latitude": 12.9716, "longitude": 77.5946, "accuracy_meters": 5.0}
    }, headers=auth_headers)
    assert res.status_code == 201
    token = res.json()["sharing_token"]

    # Public access without auth header
    public_res = client.get(f"/api/v1/sharing/{token}")
    assert public_res.status_code == 200
    data = public_res.json()
    assert data["user_name"] == "Priya Sharma"
    assert data["latest_location"]["latitude"] == 12.9716

    # Invalid token rejected
    bad_res = client.get("/api/v1/sharing/invalid_token_xyz")
    assert bad_res.status_code == 404
