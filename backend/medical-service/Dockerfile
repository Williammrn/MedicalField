FROM python:3.14-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

ENV MEDICAL_HOST=0.0.0.0
ENV MEDICAL_PORT=8083
ENV MEDICAL_STORAGE_PATH=/app/storage

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

RUN groupadd --system medicalfield \
    && useradd --system \
       --gid medicalfield \
       --create-home medicalfield

COPY --chown=medicalfield:medicalfield app ./app

RUN mkdir -p /app/storage/documents \
    /app/storage/temp \
    && chown -R medicalfield:medicalfield /app/storage

USER medicalfield

EXPOSE 8083

CMD ["python", "-m", "app.server"]
