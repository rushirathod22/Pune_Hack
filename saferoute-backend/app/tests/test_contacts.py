def test_trusted_contacts_crud(client, auth_headers):
    # List initial seeded contacts
    list_res = client.get("/api/v1/contacts", headers=auth_headers)
    assert list_res.status_code == 200
    initial_count = len(list_res.json())
    assert initial_count >= 2

    # Add contact
    add_res = client.post("/api/v1/contacts", json={
        "name": "Meera (Sister)",
        "phone": "+91 99887 76655",
        "email": "meera@example.com",
        "relationship": "Sister",
        "priority": 1
    }, headers=auth_headers)
    assert add_res.status_code == 201
    c_id = add_res.json()["id"]

    # Update contact
    upd_res = client.patch(f"/api/v1/contacts/{c_id}", json={"priority": 2, "enabled": False}, headers=auth_headers)
    assert upd_res.status_code == 200
    assert upd_res.json()["priority"] == 2
    assert upd_res.json()["enabled"] is False

    # Delete contact
    del_res = client.delete(f"/api/v1/contacts/{c_id}", headers=auth_headers)
    assert del_res.status_code == 204
