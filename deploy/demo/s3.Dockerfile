# Stockage S3 simulé (moto), version identique à celle des tests. En production : AWS, MinIO, Garage…
FROM python:3.12-slim
RUN pip install --no-cache-dir 'moto[server]==5.2.7'
CMD ["moto_server", "-H", "0.0.0.0", "-p", "5000"]
