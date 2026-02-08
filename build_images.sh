#!/bin/bash

# Script to build and tag Docker images for the Todo application
# This script assumes you have Docker and Minikube installed and running

# Set Docker environment to Minikube
eval $(minikube docker-env)

echo "Building backend Docker image..."
docker build -f Dockerfile.backend -t todo-backend:latest .

if [ $? -eq 0 ]; then
    echo "✅ Backend image built successfully"
else
    echo "❌ Failed to build backend image"
    exit 1
fi

echo "Building frontend Docker image..."
docker build -f Dockerfile.frontend -t todo-frontend:latest .

if [ $? -eq 0 ]; then
    echo "✅ Frontend image built successfully"
else
    echo "❌ Failed to build frontend image"
    exit 1
fi

echo "Listing built images..."
docker images | grep todo-

echo "Images are now available in Minikube's Docker environment"
echo "You can now proceed with Helm deployment"