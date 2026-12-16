import hashlib
import hmac
import base64
import json
from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.phase6 import router

app = FastAPI()
app.include_router(router)
client = TestClient(app)
secret = 'a' * 64
body = {'reference':'TS-test','providerRef':'phase6-sandbox:12345678-1234-1234-1234-123456789abc','amount':'123.00','currency':'INR','outcome':'SUCCEEDED','credential':secret}

def enable(monkeypatch):
    monkeypatch.setenv('PHASE6_SANDBOX','true')
    monkeypatch.setenv('PHASE6_SECRET',secret)
    monkeypatch.delenv('NODE_ENV',raising=False)
    monkeypatch.delenv('PHASE6_PROVIDER_OUTAGE',raising=False)

def test_signature(monkeypatch):
    enable(monkeypatch)
    r=client.post('/v1/sandbox/payment',json=body)
    assert r.status_code==200
    d=r.json(); p=d['payload']
    assert hmac.new(secret.encode(),p.encode(),hashlib.sha256).hexdigest()==d['signature']
    event=json.loads(base64.urlsafe_b64decode(p+'='*((-len(p))%4)))
    assert event['amount']=='123.00' and 'credential' not in event

def test_rejects_invalid_credential(monkeypatch):
    enable(monkeypatch)
    assert client.post('/v1/sandbox/payment',json={**body,'credential':'b'*64}).status_code==401

def test_outage(monkeypatch):
    enable(monkeypatch)
    monkeypatch.setenv('PHASE6_PROVIDER_OUTAGE','true')
    assert client.post('/v1/sandbox/payment',json=body).status_code==503

def test_production_disabled(monkeypatch):
    enable(monkeypatch)
    monkeypatch.setenv('NODE_ENV','production')
    assert client.post('/v1/sandbox/payment',json=body).status_code==404

def test_geocode():
    assert client.post('/v1/sandbox/geocode',json={'destination':'Bhopal'}).json()['source']=='synthetic-city-center'
    assert client.post('/v1/sandbox/geocode',json={'destination':'Unknown'}).status_code==404
