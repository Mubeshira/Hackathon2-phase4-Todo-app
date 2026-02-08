# # PowerShell script for deploying Todo application on Minikube

# # Create namespace for the application
# $namespaceYaml = @"
# apiVersion: v1
# kind: Namespace
# metadata:
#   name: todo-app
# "@

# $namespaceYaml | kubectl apply -f -

# # Create secrets required by the application
# $secretsYaml = @"
# apiVersion: v1
# kind: Secret
# metadata:
#   name: todo-secrets
#   namespace: todo-app
# type: Opaque
# data:
#   secret-key: $(openssl rand -base64 32 | base64)
#   openai-api-key: $(echo "your-openai-api-key-here" | base64)
# "@

# $secretsYaml | kubectl apply -f -

# # Install the Helm chart
# helm upgrade --install todo-app ./helm-chart `
#   --namespace todo-app `
#   --set backend.image.repository=todo-backend `
#   --set backend.image.tag=latest `
#   --set frontend.image.repository=todo-frontend `
#   --set frontend.image.tag=latest `
#   --timeout=10m

# # Wait for all deployments to be ready
# kubectl wait --for=condition=ready pod -l app=backend -n todo-app --timeout=300s
# kubectl wait --for=condition=ready pod -l app=frontend -n todo-app --timeout=300s

# # Display services
# Write-Host "Services:" -ForegroundColor Green
# kubectl get svc -n todo-app

# # Display ingress if enabled
# Write-Host "Ingress:" -ForegroundColor Green
# kubectl get ingress -n todo-app

# # Show deployment status
# Write-Host "Deployment status:" -ForegroundColor Green
# kubectl get deployments -n todo-app

# Write-Host "Application deployed successfully!" -ForegroundColor Green
# Write-Host "Access the frontend at: http://$(minikube ip)" -ForegroundColor Green


# PowerShell script for deploying Todo application on Minikube (Windows Fixed Version)

# 1. Create namespace
$namespaceYaml = @"
apiVersion: v1
kind: Namespace
metadata:
  name: todo-app
"@
$namespaceYaml | kubectl apply -f -

$secretsYaml = @"
apiVersion: v1
kind: Secret
metadata:
  name: todo-secrets
  namespace: todo-app
type: Opaque
data:
  secret-key: bXktc3VwZXItc2VjcmV0LWtleS12YWx1ZS0xMjM0NTY=
  openai-api-key: bm9uZQ==
  # Humne 'none' ko base64 mein encode kiya hai
  groq-api-key: bm9uZQ== 
"@
$secretsYaml | kubectl apply -f -

# 3. Install the Helm chart (Using .\helm.exe from your folder)
Write-Host "Starting Helm Deployment..." -ForegroundColor Cyan
.\helm.exe upgrade --install todo-app ./helm-chart `
  --namespace todo-app `
  --set backend.image.repository=todo-backend `
  --set backend.image.tag=latest `
  --set frontend.image.repository=todo-frontend `
  --set frontend.image.tag=latest `
  --timeout=10m

# 4. Display Status
Write-Host "`nPods Status:" -ForegroundColor Green
kubectl get pods -n todo-app

Write-Host "`nServices:" -ForegroundColor Green
kubectl get svc -n todo-app

Write-Host "`nApplication deployment command finished!" -ForegroundColor Green
Write-Host "To open the app, run: minikube service todo-frontend -n todo-app" -ForegroundColor Cyan