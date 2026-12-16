from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="TripSphere Travel Engine", version="0.1.0")
from .phase4 import router as phase4_router
app.include_router(phase4_router)
from .phase6 import router as phase6_router
app.include_router(phase6_router)

class Health(BaseModel):
    status: str
    service: str

@app.get("/health", response_model=Health)
def health() -> Health:
    return Health(status="ok", service="travel-engine")

@app.get("/ready", response_model=Health)
def ready() -> Health:
    return Health(status="ready", service="travel-engine")
