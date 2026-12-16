# TripSphere API reference

Import `openapi.json` into Swagger Editor (locally or an approved editor). It is an OpenAPI 3.0.3 source document, not a hosted Swagger UI. The FastAPI service also serves its own generated `/docs` when running locally. Import `TripSphere.postman_collection.json` into Postman. Set the direct dev base URL, dates, IDs and local password in the client; login sets token variables. Do not export populated secret variables. The Compose stack intentionally does not publish the direct Express API. The browser bridge is `/api/travel/...` and permits only a subset of the direct API operations.

The reference covers request shapes, access boundaries and expected response status codes; detailed response schemas, endpoint-by-endpoint contract verification and a hosted Express Swagger UI remain outstanding. Error codes depend on the operation; readiness returns a distinct status response. No real payment gateway is documented as implemented.
