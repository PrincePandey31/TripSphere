"""Synthetic provider: no real money, no external hotel or email records."""
import base64
import hashlib
import hmac
import json
import os
import re
import time
from typing import Literal
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter(prefix='/v1')

class PaymentRequest(BaseModel):
    model_config = ConfigDict(extra='forbid')
    reference: str = Field(min_length=1, max_length=100)
    providerRef: str = Field(pattern=r'^phase6-sandbox:[a-f0-9-]{36}$')
    amount: str = Field(pattern=r'^\d{1,10}\.\d{2}$')
    currency: Literal['INR']
    outcome: Literal['SUCCEEDED', 'FAILED']
    credential: str = Field(min_length=64, max_length=64)

@router.post('/sandbox/payment')
def payment(req: PaymentRequest):
    secret = os.environ.get('PHASE6_SECRET', '')
    if os.environ.get('PHASE6_SANDBOX') != 'true' or os.environ.get('NODE_ENV') == 'production':
        raise HTTPException(404, 'Sandbox disabled')
    if not re.fullmatch(r'[a-fA-F0-9]{64}', secret) or not hmac.compare_digest(secret, req.credential):
        raise HTTPException(401, 'Invalid service credential')
    if os.environ.get('PHASE6_PROVIDER_OUTAGE') == 'true':
        raise HTTPException(503, 'Simulated provider outage')
    event = req.model_dump(exclude={'credential'})
    event['timestamp'] = int(time.time() * 1000)
    payload = base64.urlsafe_b64encode(json.dumps(event, separators=(',', ':')).encode()).decode().rstrip('=')
    return {'payload': payload, 'signature': hmac.new(secret.encode(), payload.encode(), hashlib.sha256).hexdigest()}

# Approximate city centers, not hotel coordinates or live geocoding.
CITY = {'bhopal': (23.2599, 77.4126), 'jaipur': (26.9124, 75.7873), 'goa': (15.4909, 73.8278)}
class Destination(BaseModel):
    model_config = ConfigDict(extra='forbid')
    destination: str = Field(min_length=1, max_length=80)

@router.post('/sandbox/geocode')
def geocode(req: Destination):
    point = CITY.get(req.destination.strip().lower())
    if point is None:
        raise HTTPException(404, 'Destination not in synthetic catalog')
    return {'latitude': point[0], 'longitude': point[1], 'source': 'synthetic-city-center'}
