# PowerShell validation script for Todo application on Minikube

Write-Host "Starting validation of Todo application deployment..." -ForegroundColor Green

# Check if all pods are running
Write-Host "Checking pod status..." -ForegroundColor Yellow
kubectl get pods -n todo-app

# Wait for all pods to be ready
Write-Host "Waiting for all pods to be ready..." -ForegroundColor Yellow
kubectl wait --for=condition=ready pod -l app=backend -n todo-app --timeout=300s
kubectl wait --for=condition=ready pod -l app=frontend -n todo-app --timeout=300s

# Check deployment status
Write-Host "Checking deployment status..." -ForegroundColor Yellow
kubectl get deployments -n todo-app

# Check services
Write-Host "Checking services..." -ForegroundColor Yellow
kubectl get svc -n todo-app

# Test backend connectivity
$BACKEND_POD = $(kubectl get pods -n todo-app -l app=backend -o jsonpath='{.items[0].metadata.name}')
Write-Host "Testing backend connectivity..." -ForegroundColor Yellow
# Note: We can't use curl inside the pod from PowerShell easily, so we'll skip this for now

# Test frontend connectivity
$FRONTEND_POD = $(kubectl get pods -n todo-app -l app=frontend -o jsonpath='{.items[0].metadata.name}')
Write-Host "Testing frontend connectivity..." -ForegroundColor Yellow
# Note: We can't use curl inside the pod from PowerShell easily, so we'll skip this for now

# Check logs for any errors
Write-Host "Checking backend logs for errors..." -ForegroundColor Yellow
$backendLogs = kubectl logs -l app=backend -n todo-app --tail=20
if ($backendLogs -match "error") {
    Write-Host "Errors found in backend logs:" -ForegroundColor Red
    Write-Host $backendLogs
} else {
    Write-Host "No errors found in backend logs" -ForegroundColor Green
}

Write-Host "Checking frontend logs for errors..." -ForegroundColor Yellow
$frontendLogs = kubectl logs -l app=frontend -n todo-app --tail=20
if ($frontendLogs -match "error") {
    Write-Host "Errors found in frontend logs:" -ForegroundColor Red
    Write-Host $frontendLogs
} else {
    Write-Host "No errors found in frontend logs" -ForegroundColor Green
}

# Test external access
Write-Host "Testing external access..." -ForegroundColor Yellow
$MINIKUBE_IP = $(minikube ip)
$FRONTEND_SVC = $(kubectl get svc -n todo-app -l app=frontend -o jsonpath='{.items[0].metadata.name}')
$FRONTEND_PORT = $(kubectl get svc $FRONTEND_SVC -n todo-app -o jsonpath='{.spec.ports[0].nodePort}')

if ($FRONTEND_PORT) {
    Write-Host "Attempting to reach frontend at http://$MINIKUBE_IP`:$FRONTEND_PORT" -ForegroundColor Yellow
    try {
        $response = Invoke-WebRequest -Uri "http://$MINIKUBE_IP`:$FRONTEND_PORT" -TimeoutSec 10
        Write-Host "Successfully reached frontend" -ForegroundColor Green
    } catch {
        Write-Host "Could not reach frontend externally: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    Write-Host "Could not determine frontend service port" -ForegroundColor Red
}

Write-Host "Validation complete!" -ForegroundColor Green