# Todo App Helm Chart

This Helm chart deploys the Todo application, which consists of a backend API built with FastAPI and a frontend built with Next.js.

## Prerequisites

- Kubernetes 1.19+
- Helm 3.0+

## Installing the Chart

To install the chart with the release name `my-release`:

```bash
helm install my-release .
```

## Uninstalling the Chart

To uninstall/delete the `my-release` deployment:

```bash
helm delete my-release
```

## Configuration

The following table lists the configurable parameters of the todo-app chart and their default values.

| Parameter                      | Description                                      | Default                          |
|-------------------------------|--------------------------------------------------|----------------------------------|
| `backend.image.repository`    | Backend image repository                         | `todo-backend`                   |
| `backend.image.tag`           | Backend image tag                                | `latest`                         |
| `backend.image.pullPolicy`    | Backend image pull policy                        | `IfNotPresent`                   |
| `backend.service.type`        | Backend service type                             | `ClusterIP`                      |
| `backend.service.port`        | Backend service port                             | `8000`                           |
| `backend.replicaCount`        | Number of backend replicas                       | `1`                              |
| `backend.resources`           | CPU/Memory resource requests/limits for backend  | Memory: 256Mi, CPU: 250m         |
| `frontend.image.repository`   | Frontend image repository                        | `todo-frontend`                  |
| `frontend.image.tag`          | Frontend image tag                               | `latest`                         |
| `frontend.image.pullPolicy`   | Frontend image pull policy                       | `IfNotPresent`                   |
| `frontend.service.type`       | Frontend service type                            | `LoadBalancer`                   |
| `frontend.service.port`       | Frontend service port                            | `3000`                           |
| `frontend.replicaCount`       | Number of frontend replicas                      | `1`                              |
| `frontend.resources`          | CPU/Memory resource requests/limits for frontend | Memory: 128Mi, CPU: 100m         |
| `postgresql.enabled`          | Enable PostgreSQL subchart                       | `true`                           |
| `ingress.enabled`             | Enable ingress                                   | `false`                          |
| `ingress.className`           | Ingress class name                               | `""`                             |

## Custom Configuration

To customize the deployment, create a `values.yaml` file with your custom settings and use it during installation:

```bash
helm install my-release -f values.yaml .
```

## Secrets

The application expects the following secrets to be available:

- `todo-secrets` with keys:
  - `secret-key`: Secret key for JWT tokens
  - `openai-api-key`: OpenAI API key

You can create these secrets manually or use a secrets management tool like Sealed Secrets or HashiCorp Vault.