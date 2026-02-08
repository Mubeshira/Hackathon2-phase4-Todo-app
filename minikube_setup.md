# Minikube Setup Instructions

## Prerequisites

Before deploying the Todo application to Minikube, ensure you have the following tools installed:

1. **Minikube**: Latest version
2. **kubectl**: Kubernetes command-line tool
3. **Helm 3**: Package manager for Kubernetes
4. **Docker**: Container runtime

## Installation Steps

### 1. Install Minikube

#### Windows
```bash
# Using Chocolatey
choco install minikube

# Or download directly
curl -Lo minikube.exe https://storage.googleapis.com/minikube/releases/latest/minikube-windows-amd64.exe
```

### 2. Install kubectl

#### Windows
```bash
# Using Chocolatey
choco install kubernetes-cli

# Or download directly
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/windows/amd64/kubectl.exe"
```

### 3. Install Helm

#### Windows
```bash
# Using Chocolatey
choco install kubernetes-helm

# Or download directly
winget install Helm.Helm
```

### 4. Start Minikube Cluster

```bash
# Start Minikube with sufficient resources for our application
minikube start --cpus=4 --memory=8192 --disk-size=20g

# Enable ingress addon
minikube addons enable ingress

# Enable metallb addon for LoadBalancer services
minikube addons enable metallb

# Configure metallb with IP range
minikube addons configure metallb
```

### 5. Verify Installation

```bash
# Check Minikube status
minikube status

# Check kubectl connection
kubectl cluster-info

# Check Helm
helm version
```

## Docker Images for Minikube

Since Minikube runs in a VM, you'll need to build your Docker images inside the Minikube Docker daemon:

```bash
# Set Docker environment to Minikube
eval $(minikube docker-env)

# Build backend image
docker build -f Dockerfile.backend -t todo-backend:latest .

# Build frontend image
docker build -f Dockerfile.frontend -t todo-frontend:latest
```

Alternatively, you can use the `minikube image load` command after building images normally:

```bash
# Build images normally
docker build -f Dockerfile.backend -t todo-backend:latest .
docker build -f Dockerfile.frontend -t todo-frontend:latest .

# Load images into Minikube
minikube image load todo-backend:latest
minikube image load todo-frontend:latest
```

## Troubleshooting

### Common Issues

1. **Insufficient Resources**: Increase Minikube resources with `minikube delete` followed by `minikube start` with higher values
2. **Docker Connection**: Make sure to run `eval $(minikube docker-env)` before building images
3. **Ingress Not Working**: Verify ingress controller is running with `kubectl get pods -n ingress-nginx`