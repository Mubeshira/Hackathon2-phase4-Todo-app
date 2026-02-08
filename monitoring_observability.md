# Monitoring and Observability Setup for Todo Application

## Overview
This document outlines the monitoring and observability setup for the Todo application deployed on Kubernetes.

## 1. Application Logging

### Structured Logging
- Implement structured logging in JSON format
- Include relevant metadata (timestamp, service name, request ID, user ID)
- Log levels: DEBUG, INFO, WARN, ERROR

### Log Aggregation
- Use a centralized logging solution (ELK Stack, Fluentd + Elasticsearch, or cloud solutions)
- Forward logs from Kubernetes pods to central logging system
- Set up log retention policies

### Example Logging Configuration for Python (Backend)
```python
import logging
import sys
import json
from pythonjsonlogger import jsonlogger

class CustomJsonFormatter(jsonlogger.JsonFormatter):
    def add_fields(self, log_record, record, message_dict):
        super(CustomJsonFormatter, self).add_fields(log_record, record, message_dict)
        log_record['service'] = 'todo-backend'
        log_record['timestamp'] = record.created

def setup_logging():
    logger = logging.getLogger()
    handler = logging.StreamHandler(sys.stdout)
    
    formatter = CustomJsonFormatter('%(timestamp)s %(level)s %(service)s %(message)s')
    handler.setFormatter(formatter)
    logger.addHandler(handler)
    logger.setLevel(logging.INFO)

setup_logging()
```

## 2. Metrics Collection

### Application Metrics
- Request count and response times
- Error rates
- Active users/concurrent connections
- Database connection pool metrics
- Business metrics (tasks created, completed, etc.)

### Infrastructure Metrics
- CPU and memory usage
- Disk I/O
- Network traffic
- Pod restarts and failures

### Prometheus Integration
- Expose metrics endpoint in applications
- Configure Prometheus to scrape metrics
- Create Grafana dashboards

### Example Metrics Endpoint for FastAPI (Backend)
```python
from prometheus_client import Counter, Histogram, generate_latest
from starlette.responses import Response
from starlette.middleware.base import BaseHTTPMiddleware
import time

REQUEST_COUNT = Counter('http_requests_total', 'Total HTTP Requests', ['method', 'endpoint', 'status_code'])
REQUEST_TIME = Histogram('http_request_duration_seconds', 'HTTP Request Duration', ['method', 'endpoint'])

class MetricsMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        start_time = time.time()
        
        response = await call_next(request)
        
        REQUEST_COUNT.labels(method=request.method, endpoint=request.url.path, status_code=response.status_code).inc()
        REQUEST_TIME.labels(method=request.method, endpoint=request.url.path).observe(time.time() - start_time)
        
        return response

# Add middleware to FastAPI app
app.add_middleware(MetricsMiddleware)

@app.get("/metrics")
def get_metrics():
    return Response(generate_latest())
```

## 3. Distributed Tracing

### Implementation
- Use OpenTelemetry for distributed tracing
- Trace requests across service boundaries
- Correlate logs with trace IDs

### Example Tracing Configuration
```python
from opentelemetry import trace
from opentelemetry.exporter.jaeger.thrift import JaegerExporter
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor

trace.set_tracer_provider(TracerProvider())
tracer = trace.get_tracer(__name__)

jaeger_exporter = JaegerExporter(
    agent_host_name='jaeger',
    agent_port=6831,
)

trace.get_tracer_provider().add_span_processor(
    BatchSpanProcessor(jaeger_exporter)
)
```

## 4. Health Checks

### Liveness and Readiness Probes
- Already implemented in our deployment configurations
- Health endpoints in applications

### Example Health Endpoint for FastAPI
```python
@app.get("/health")
def health_check():
    # Check database connectivity, etc.
    return {"status": "healthy", "timestamp": datetime.utcnow()}
```

## 5. Alerting

### Alert Rules
- High error rates (>5% of requests)
- Slow response times (>1 second p95)
- Service unavailable
- Resource exhaustion (CPU, memory, disk)
- Unexpected pod restarts

### Alertmanager Configuration
```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: alertmanager-config
  namespace: monitoring
data:
  config.yml: |
    global:
      smtp_smarthost: 'localhost:587'
      smtp_from: 'alertmanager@example.com'
    
    route:
      group_by: ['alertname']
      group_wait: 10s
      group_interval: 10s
      repeat_interval: 1h
      receiver: 'webhook'
    
    receivers:
    - name: 'webhook'
      webhook_configs:
      - url: 'http://alert-webhook:5000/'
```

## 6. Kubernetes Monitoring

### Kube State Metrics
- Deploy kube-state-metrics to expose cluster state
- Monitor Kubernetes objects (pods, deployments, services)

### Node Exporter
- Deploy node-exporter to collect node-level metrics
- Monitor hardware and OS metrics

## 7. Dashboards

### Grafana Dashboards
- Create dashboards for application metrics
- Create dashboards for infrastructure metrics
- Set up dashboard sharing and templating

### Example Grafana Dashboard Configuration
```json
{
  "dashboard": {
    "id": null,
    "title": "Todo Application Dashboard",
    "tags": ["todo-app"],
    "timezone": "browser",
    "panels": [
      {
        "id": 1,
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])",
            "legendFormat": "{{method}} {{endpoint}}"
          }
        ]
      }
    ]
  }
}
```

## 8. Implementation Checklist

- [ ] Implement structured logging in applications
- [ ] Set up metrics collection with Prometheus
- [ ] Configure distributed tracing
- [ ] Deploy monitoring stack (Prometheus, Grafana, Alertmanager)
- [ ] Create alert rules
- [ ] Set up log aggregation
- [ ] Create Grafana dashboards
- [ ] Document monitoring procedures