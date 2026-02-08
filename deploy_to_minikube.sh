# Deployment script for Todo application on Minikube

# Create namespace for the application
kubectl create namespace todo-app --dry-run=client -o yaml | kubectl apply -f -

# Create secrets required by the application
kubectl create secret generic todo-secrets \
  --from-literal=secret-key=$(openssl rand -base64 32) \
  --from-literal=openai-api-key=your-openai-api-key-here \
  --namespace todo-app \
  --dry-run=client -o yaml | kubectl apply -f -

# Install the Helm chart
helm upgrade --install todo-app ./helm-chart \
  --namespace todo-app \
  --set backend.image.repository=todo-backend \
  --set backend.image.tag=latest \
  --set frontend.image.repository=todo-frontend \
  --set frontend.image.tag=latest \
  --timeout=10m

# Wait for all deployments to be ready
kubectl wait --for=condition=ready pod -l app=backend -n todo-app --timeout=300s
kubectl wait --for=condition=ready pod -l app=frontend -n todo-app --timeout=300s

# Display services
echo "Services:"
kubectl get svc -n todo-app

# Display ingress if enabled
echo "Ingress:"
kubectl get ingress -n todo-app

# Show deployment status
echo "Deployment status:"
kubectl get deployments -n todo-app

echo "Application deployed successfully!"
echo "Access the frontend at: http://$(minikube ip)"