FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY services/travel-engine/requirements.txt .
RUN pip install --disable-pip-version-check --timeout 180 --retries 10 --no-cache-dir -r requirements.txt && useradd --create-home --uid 10001 app
COPY services/travel-engine/app ./app
USER app
CMD ["python","-m","uvicorn","app.main:app","--host","0.0.0.0","--port","8206"]

