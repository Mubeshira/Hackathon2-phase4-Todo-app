FROM python:3.11-slim

# 1. User setup (Hugging Face ki requirement hai)
RUN useradd -m -u 1000 user
USER user
ENV HOME=/home/user \
    PATH=/home/user/.local/bin:$PATH \
    PYTHONPATH=/app

WORKDIR /app

# 2. System dependencies (As root)
USER root
RUN apt-get update && apt-get install -y \
    build-essential \
    libsqlite3-dev \
    && rm -rf /var/lib/apt/lists/*
USER user

# 3. Requirements install
COPY --chown=user requirements.txt .
RUN pip install --no-cache-dir --upgrade -r requirements.txt

# 4. App files copy karein
COPY --chown=user ./app /app/app

# 5. Database permission fix (SQLite ke liye)
# Agar aap SQLite use kar rahe hain, toh database file ko writable folder mein hona chahiye
RUN touch /app/app/todos.db && chmod 777 /app/app/todos.db

# 6. Port 7860 (Hugging Face default)
EXPOSE 7860

# 7. Uvicorn command
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "7860"]