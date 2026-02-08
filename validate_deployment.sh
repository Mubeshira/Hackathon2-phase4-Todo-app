# Validation script for Todo application on Minikube

echo "Starting validation of Todo application deployment..."

# Check if all pods are running
echo "Checking pod status..."
kubectl get pods -n todo-app

# Wait for all pods to be ready
echo "Waiting for all pods to be ready..."
kubectl wait --for=condition=ready pod -l app=backend -n todo-app --timeout=300s
kubectl wait --for=condition=ready pod -l app=frontend -n todo-app --timeout=300s

# Check deployment status
echo "Checking deployment status..."
kubectl get deployments -n todo-app

# Check services
echo "Checking services..."
kubectl get svc -n todo-app

# Test backend connectivity
BACKEND_POD=$(kubectl get pods -n todo-app -l app=backend -o jsonpath='{.items[0].metadata.name}')
echo "Testing backend connectivity..."
kubectl exec -it $BACKEND_POD -n todo-app -- curl -f https://mubeshira-ai-todo-backend.hf.space/ || echo "Backend health check failed"

# Test frontend connectivity
FRONTEND_POD=$(kubectl get pods -n todo-app -l app=frontend -o jsonpath='{.items[0].metadata.name}')
echo "Testing frontend connectivity..."
kubectl exec -it $FRONTEND_POD -n todo-app -- curl -f http://localhost:3000/ || echo "Frontend health check failed"

# Check logs for any errors
echo "Checking backend logs for errors..."
kubectl logs -l app=backend -n todo-app --tail=20 | grep -i error || echo "No errors found in backend logs"

echo "Checking frontend logs for errors..."
kubectl logs -l app=frontend -n todo-app --tail=20 | grep -i error || echo "No errors found in frontend logs"

# Test external access
echo "Testing external access..."
MINIKUBE_IP=$(minikube ip)
FRONTEND_PORT=$(kubectl get svc -n todo-app -l app=frontend -o jsonpath='{.items[0].spec.ports[0].nodePort}')

if [ ! -z "$FRONTEND_PORT" ]; then
    echo "Attempting to reach frontend at http://$MINIKUBE_IP:$FRONTEND_PORT"
    curl -f http://$MINIKUBE_IP:$FRONTEND_PORT || echo "Could not reach frontend externally"
else
    echo "Could not determine frontend service port"
fi

echo "Validation complete!"