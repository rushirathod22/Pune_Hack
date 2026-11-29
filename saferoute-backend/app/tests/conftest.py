import os
import pytest
from fastapi.testclient import TestClient
import app.repositories.db as db_module
from app.main import app

@pytest.fixture(autouse=True)
def setup_test_db(tmp_path):
    """Creates a clean isolated SQLite database for every test module/function."""
    test_db_path = str(tmp_path / "test_saferoute.db")
    db_module.DB_FILE = test_db_path
    db_module.init_db()
    yield
    if os.path.exists(test_db_path):
        os.remove(test_db_path)

@pytest.fixture
def client():
    return TestClient(app)

@pytest.fixture
def auth_headers():
    return {"Authorization": "Bearer usr_demo_user_123"}
