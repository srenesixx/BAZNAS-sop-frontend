#!/bin/bash

# Pastikan gcloud sudah terkonfigurasi
PROJECT_ID=$(gcloud config get-value project)
SERVICE_NAME="sop-frontend"
REGION="asia-southeast2"
IMAGE_NAME="gcr.io/$PROJECT_ID/$SERVICE_NAME"

echo "🚀 Memulai proses deployment ke Cloud Run untuk $SERVICE_NAME..."

# 1. Build Image
echo "📦 Building image: $IMAGE_NAME..."
docker build -t $IMAGE_NAME .

# 2. Push Image
echo "📤 Pushing image to GCR..."
docker push $IMAGE_NAME

# 3. Deploy to Cloud Run
echo "🚀 Deploying to Cloud Run..."
gcloud run deploy $SERVICE_NAME \
  --image $IMAGE_NAME \
  --region $REGION \
  --allow-unauthenticated \
  --platform managed \
  --env-vars-file env.json

echo "✅ Deployment selesai!"
