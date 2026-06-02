FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app ./app
RUN mkdir -p models
# Train the model at container startup if no model exists
EXPOSE 8000
CMD ["sh", "-c", "python -m app.training.train && uvicorn app.main:app --host 0.0.0.0 --port 8000"]
