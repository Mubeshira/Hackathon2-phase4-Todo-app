# PowerShell script to build and tag Docker images for the Todo application
# This script assumes you have Docker and Minikube installed and running

# Set Docker environment to Minikube
minikube docker-env | Invoke-Expression

Write-Host "Building backend Docker image..." -ForegroundColor Green
docker build -f Dockerfile.backend -t todo-backend:latest .

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Backend image built successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to build backend image" -ForegroundColor Red
    exit 1
}

Write-Host "Building frontend Docker image..." -ForegroundColor Green
docker build -f Dockerfile.frontend -t todo-frontend:latest .

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Frontend image built successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to build frontend image" -ForegroundColor Red
    exit 1
}

Write-Host "Listing built images..." -ForegroundColor Green
docker images | Select-String "todo-"

Write-Host "Images are now available in Minikube's Docker environment" -ForegroundColor Green
Write-Host "You can now proceed with Helm deployment" -ForegroundColor Green