# Deployment Process and Operational Procedures

## Overview
This document provides comprehensive documentation for deploying, managing, and operating the Todo application on Kubernetes using Helm charts and Minikube.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Deployment Process](#deployment-process)
3. [Configuration Management](#configuration-management)
4. [Monitoring and Maintenance](#monitoring-and-maintenance)
5. [Troubleshooting](#troubleshooting)
6. [Rollback Procedures](#rollback-procedures)
7. [Scaling Guidelines](#scaling-guidelines)
8. [Security Considerations](#security-considerations)

## Prerequisites

### System Requirements
- Minikube with at least 4 CPUs and 8GB RAM
- Docker installed and running
- kubectl version 1.19+
- Helm 3.0+
- Git

### Environment Setup
1. Start Minikube with sufficient resources:
   ```bash
   minikube start --cpus=4 --memory=8192 --disk-size=20g
   ```

2. Enable required addons:
   ```bash
   minikube addons enable ingress
   minikube addons enable metallb
   ```

## Deployment Process

### 1. Prepare Docker Images
Set Docker environment to Minikube and build images:
```bash
# Set Docker environment to Minikube
eval $(minikube docker-env)

# Build Docker images
docker build -f Dockerfile.backend -t todo-backend:latest .
docker build -f Dockerfile.frontend -t todo-frontend:latest .
```

### 2. Create Required Secrets
```bash
kubectl create namespace todo-app --dry-run=client -o yaml | kubectl apply -f -

kubectl create secret generic todo-secrets \
  --from-literal=secret-key=$(openssl rand -base64 32) \
  --from-literal=openai-api-key=your-openai-api-key-here \
  --namespace todo-app
```

### 3. Deploy Using Helm
```bash
helm upgrade --install todo-app ./helm-chart \
  --namespace todo-app \
  --set backend.image.repository=todo-backend \
  --set backend.image.tag=latest \
  --set frontend.image.repository=todo-frontend \
  --set frontend.image.tag=latest \
  --timeout=10m
```

### 4. Verify Deployment
```bash
# Check pod status
kubectl get pods -n todo-app

# Check services
kubectl get svc -n todo-app

# Check ingress
kubectl get ingress -n todo-app

# Wait for deployments to be ready
kubectl wait --for=condition=ready pod -l app=backend -n todo-app --timeout=300s
kubectl wait --for=condition=ready pod -l app=frontend -n todo-app --timeout=300s
```

## Configuration Management

### Updating Application Configuration
To update application configuration, modify the `values.yaml` file or provide overrides during Helm upgrade:

```bash
# Update with custom values file
helm upgrade todo-app ./helm-chart -f custom-values.yaml --namespace todo-app

# Update with specific overrides
helm upgrade todo-app ./helm-chart \
  --set backend.replicaCount=2 \
  --set frontend.resources.limits.memory=512Mi \
  --namespace todo-app
```

### Managing Secrets
Secrets should be managed separately from the Helm chart:

```bash
# Update secrets
kubectl create secret generic todo-secrets \
  --from-literal=secret-key=new-secret-key \
  --from-literal=openai-api-key=new-openai-key \
  --namespace todo-app \
  --dry-run=client -o yaml | kubectl apply -f -
```

## Monitoring and Maintenance

### Checking Application Health
```bash
# View pod logs
kubectl logs -l app=backend -n todo-app
kubectl logs -l app=frontend -n todo-app

# Monitor resource usage
kubectl top pods -n todo-app

# Check events
kubectl get events -n todo-app --sort-by='.lastTimestamp'
```

### Backup and Restore
For PostgreSQL data backup:
```bash
# Create backup
kubectl exec -it -n todo-app deploy/todo-app-postgresql-hl \
  -- pg_dump -U postgres -d todoapp > backup.sql

# Restore backup
kubectl exec -i -n todo-app deploy/todo-app-postgresql-hl \
  -- psql -U postgres -d todoapp < backup.sql
```

## Troubleshooting

### Common Issues and Solutions

#### Pods Stuck in Pending State
- Check resource availability: `kubectl describe nodes`
- Verify resource requests in deployment: `kubectl describe pod <pod-name> -n todo-app`

#### Service Not Accessible
- Check service configuration: `kubectl get svc -n todo-app`
- Verify ingress: `kubectl get ingress -n todo-app`
- Check if Minikube ingress addon is enabled: `minikube addons list | grep ingress`

#### Database Connection Issues
- Verify PostgreSQL is running: `kubectl get pods -l app.kubernetes.io/name=postgresql -n todo-app`
- Check database connectivity: `kubectl exec -it <backend-pod> -n todo-app -- ping <db-service-name>`

#### Image Pull Issues
- Ensure images are built in Minikube's Docker environment: `eval $(minikube docker-env)`
- Verify image exists: `docker images | grep todo-`

### Diagnostic Commands
```bash
# Get detailed pod information
kubectl describe pod <pod-name> -n todo-app

# Check service endpoints
kubectl get endpoints <service-name> -n todo-app

# Port forward for debugging
kubectl port-forward -n todo-app svc/todo-app-backend 8000:8000
```

## Rollback Procedures

### Helm Rollback
If a deployment causes issues, rollback to a previous release:

```bash
# List releases to find revision number
helm list --namespace todo-app

# Rollback to a specific revision
helm rollback todo-app <revision-number> --namespace todo-app

# Example: rollback to revision 1
helm rollback todo-app 1 --namespace todo-app
```

### Manual Rollback
If Helm rollback is not possible, manually update deployments:

```bash
# Get previous deployment configuration
kubectl rollout history deployment/todo-app-backend -n todo-app

# Undo to previous version
kubectl rollout undo deployment/todo-app-backend -n todo-app

# Or undo to specific revision
kubectl rollout undo deployment/todo-app-backend -n todo-app --to-revision=1
```

### Complete Cleanup
To remove the entire deployment:
```bash
# Uninstall Helm release
helm uninstall todo-app --namespace todo-app

# Remove namespace
kubectl delete namespace todo-app

# Remove secrets (if stored separately)
kubectl delete secret todo-secrets --namespace todo-app
```

## Scaling Guidelines

### Horizontal Scaling
Scale backend and frontend independently based on load:

```bash
# Scale backend
kubectl scale deployment/todo-app-backend -n todo-app --replicas=3

# Scale frontend
kubectl scale deployment/todo-app-frontend -n todo-app --replicas=3
```

### Auto-scaling with HPA
Deploy HPA for automatic scaling:

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: backend-hpa
  namespace: todo-app
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: todo-app-backend
  minReplicas: 1
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

Apply with:
```bash
kubectl apply -f hpa-config.yaml
```

## Security Considerations

### Secrets Management
- Never store secrets in plain text
- Use Kubernetes secrets or external secret management systems
- Rotate secrets regularly
- Limit access to secrets using RBAC

### Network Security
- Implement network policies to restrict traffic
- Use TLS for all communications
- Regularly update base images to patch vulnerabilities

### Access Control
- Use least-privilege principle for service accounts
- Implement proper RBAC rules
- Regularly audit access permissions

## Operational Runbooks

### Daily Operations
- Monitor application health
- Check logs for errors
- Verify backup jobs completed successfully
- Review resource utilization

### Weekly Operations
- Review security logs
- Update base images if needed
- Check for Helm chart updates
- Review and optimize resource allocations

### Monthly Operations
- Perform backup restoration test
- Review and update security configurations
- Audit access controls
- Review performance metrics and optimize as needed

## Contact Information
- Operations Team: ops@todo-app.local
- Security Team: security@todo-app.local
- Development Team: dev@todo-app.local