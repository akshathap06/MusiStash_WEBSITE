# Stage 1: Build the frontend
FROM node:20-slim AS frontend-builder
WORKDIR /frontend

# Install dependencies first (cached unless package.json changes)
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps

# Copy everything needed for the build — let .dockerignore handle exclusions
COPY . .

# Empty VITE_API_URL → frontend uses same-origin (relative) API calls in production
ENV VITE_API_URL=""
RUN npm run build

# Stage 2: Python API gateway + built frontend
FROM python:3.12-slim
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev gcc \
    && rm -rf /var/lib/apt/lists/*

COPY api-gateway/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY api-gateway/ .
COPY --from=frontend-builder /frontend/dist /app/dist

EXPOSE 8000
ENV PYTHONPATH=/app

CMD uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000} --timeout-keep-alive 75 --log-level info
