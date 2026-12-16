from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get('/health')
    assert response.status_code == 200
    assert response.json() == {'status': 'ok', 'service': 'travel-engine'}

def test_ready():
    assert client.get('/ready').json()['status'] == 'ready'

def test_unknown_route():
    assert client.get('/unknown').status_code == 404
