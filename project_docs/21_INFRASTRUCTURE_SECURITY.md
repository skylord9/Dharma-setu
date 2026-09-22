# 🛡️ Dharma Setu — Infrastructure Security Specification

**Document Version**: 1.0.0  
**Date**: August 2026  
**Author**: Dharma Setu Security Engineering  
**Scope**: Network Perimeter, Edge Defenses, Cloud Infrastructure, and Identity & Access Management for Dharma Setu Production Environments.

---

## 1. Overview

This document specifies the target **Infrastructure Security Architecture** for Dharma Setu. By transitioning from application-only defenses (JWT, Helmets, rate-limiting) to a multi-tiered defense-in-depth model, this architecture mitigates risk at the network, edge, host, and cloud-management layers.

```
                                  [ Edge Layer ]
                         Cloudflare Magic Transit & WAF
                                        │
                                        ▼
                                  [ Perimeter ]
                         AWS Shield & Application Load Balancer
                                        │
                                        ▼
                       [ Private Multi-AZ VPC Network ]
             ┌──────────────────────────────────────────────────┐
             │  Public Subnets:                                 │
             │    - ALB / Client VPN Gateway / WireGuard        │
             │                                                  │
             │  Private Application Subnets (Security Group A): │
             │    - Express ECS Fargate Task (Falco HIDS)       │
             │                                                  │
             │  Isolated Database Subnets (Security Group B):   │
             │    - RDS PostgreSQL (No IGW/NAT routing)        │
             └──────────────────────────────────────────────────┘
```

---

## 2. The 10 Security Pillars & Architectures

### 2.1 WAF (Web Application Firewall)

At the outer edge, all public traffic bound for `api.dharmasetu.org` must pass through the Web Application Firewall (WAF).

*   **Managed Rule Sets**:
    *   **OWASP Core Rule Set (CRS v3.3)**: Automatic shielding against SQL Injection (SQLi), Cross-Site Scripting (XSS), Local/Remote File Inclusion (LFI/RFI), and Session Fixation.
    *   **Known Bad Bots & Crawlers Rule Set**: Block unauthorized web scrapers, vulnerability scanners (e.g., Shodan, Nessus, Acunetix), and content grabbers.
    *   **IP Reputation List**: Block ingress from high-risk IP addresses, including known command-and-control (C2) servers and active TOR exit nodes.
*   **Custom Rate-Limiting Rules (Edge)**:
    *   Stricter thresholds applied directly at edge nodes (before traffic hits backend servers):
        *   `/api/auth/login` and `/api/auth/register`: Max 5 requests per 10 minutes per IP/client fingerprint.
        *   `/api/ai/*`: Max 15 requests per minute per IP.
        *   Global rate-limit: 100 requests per minute.

---

### 2.2 DDoS Protection

High-availability edge mitigation blocks volumetric and protocol-based Denial of Service attacks.

*   **Layer 3/4 Mitigation (Volumetric/Protocol)**:
    *   Leverage AWS Shield Standard/Advanced or Cloudflare Magic Transit for scrubbing Layer 3 (IP) and Layer 4 (TCP/UDP) flood attacks (SYN floods, UDP amplification, DNS reflection).
    *   Edge routing automatically absorbs traffic peaks using Anycast distribution.
*   **Layer 7 Mitigation (Application Floods)**:
    *   Implement automatic challenge injection (JavaScript challenge / interactive CAPTCHA) at the edge when threat metrics detect anomalous request frequency from a single subnet.
    *   Automated HTTP request scrubbing ensures invalid headers, malformed payloads, and slow HTTP connections (Slowloris) are terminated at the edge proxy, shielding the internal node application from resources exhaustion.

---

### 2.3 Firewall & Security Groups

AWS Security Groups (SGs) act as virtual stateful firewalls controlling instance-level and container-level ingress/egress.

```mermaid
graph TD
    Internet[Internet Traffic] -->|TCP 443| EdgeWAF[Edge WAF / ALB]
    EdgeWAF -->|TCP 5000 / sg-alb| AppTier[Express API / sg-app]
    AppTier -->|TCP 5432 / sg-app| DB[RDS PostgreSQL / sg-db]
    
    style EdgeWAF fill:#f9f,stroke:#333,stroke-width:2px
    style AppTier fill:#bbf,stroke:#333,stroke-width:2px
    style DB fill:#ffb,stroke:#333,stroke-width:2px
```

*   **Load Balancer SG (`sg-alb`)**:
    *   **Ingress**: `Allow TCP 443` from WAF IP blocks. `Allow TCP 80` (redirect to HTTPS).
    *   **Egress**: `Allow TCP 5000` to `sg-app`.
*   **Application Task SG (`sg-app`)**:
    *   **Ingress**: `Allow TCP 5000` from `sg-alb` only.
    *   **Egress**: `Allow TCP 5432` to `sg-db`, `Allow TCP 443` to the Internet (restricted to necessary destinations: Gemini API, Groq API, Google OAuth via NAT Gateway).
*   **Database SG (`sg-db`)**:
    *   **Ingress**: `Allow TCP 5432` from `sg-app` only.
    *   **Egress**: `Deny All`.

---

### 2.4 Private Networks (VPC Topology)

The Virtual Private Cloud (VPC) divides infrastructure into isolated layers across multiple Availability Zones (AZs) to prevent lateral movement in the event of a breach.

```
VPC: 10.0.0.0/16
├── us-east-1a (AZ 1)
│   ├── Public Subnet (10.0.1.0/24)      --> ALB (Public IP)
│   ├── Private Subnet (10.0.3.0/24)     --> Express ECS Task (No Public IP)
│   └── Isolated Subnet (10.0.5.0/24)    --> RDS DB Primary (No Router)
└── us-east-1b (AZ 2)
    ├── Public Subnet (10.0.2.0/24)      --> Bastion/VPN Gateways
    ├── Private Subnet (10.0.4.0/24)     --> Express ECS Task (No Public IP)
    └── Isolated Subnet (10.0.6.0/24)    --> RDS DB Standby (No Router)
```

*   **Subnet Routing Strategy**:
    *   **Public Subnets**: Connected to Internet Gateway (IGW). Hosts ALB and NAT Gateways.
    *   **Private Subnets**: Routed to internet only through NAT Gateways. Host ECS Tasks.
    *   **Isolated Subnets**: No route to Internet Gateway or NAT Gateways. Host RDS PostgreSQL.
*   **VPC Endpoints (PrivateLink)**:
    *   ECS containers pull images from ECR and store log files in CloudWatch through private VPC endpoints, ensuring internal data transfers never traverse the public web.

---

### 2.5 VPN & Privileged Access Management

Operational/engineering access to internal systems and staging targets must be strictly authenticated and encrypted.

*   **Zero-Bastion WireGuard/Client VPN**:
    *   Dedicated client gateway deployed in the public subnet.
    *   Access is granted only after passing SAML Identity Provider (IdP) authentication with mandatory TOTP Multi-Factor Authentication (MFA).
    *   No public SSH keys or open port 22 on servers.
*   **AWS Systems Manager Session Manager**:
    *   Engineers request dynamic, audited sessions using IAM credentials.
    *   Every command typed, output returned, and file transferred is securely logged to an encrypted, read-only S3 bucket.

---

### 2.6 IDS (Intrusion Detection Systems)

Real-time visibility into malicious network activity, host intrusions, and abnormal container behaviors.

*   **Network IDS**:
    *   **AWS GuardDuty**: Continuous machine learning threat analysis evaluating VPC Flow Logs, CloudTrail logs, and DNS query histories to flag abnormal traffic patterns, port scans, and communication with known botnets.
*   **Host IDS (HIDS)**:
    *   **Falco**: Syscall auditing agent running as a daemon on Fargate/K8s nodes. Falco alerts on anomalous operational behaviors, including:
        *   Spawned shell inside the Express running container.
        *   Write attempts to `/etc` or `/usr/bin`.
        *   Unapproved network connections initiated from the database container.

---

### 2.7 IPS (Intrusion Prevention Systems)

Automated defense capabilities that actively block threats when detected by IDS sensors.

*   **VPC Network IPS (AWS Network Firewall)**:
    *   Inspects packet payloads passing through the NAT Gateway.
    *   Configured with Suricata rules to automatically drop connections matched to known malware payloads, command-and-control requests, or protocol anomalies.
*   **Host IPS / Automated Isolation**:
    *   Upon receiving a high-severity alert from Falco or GuardDuty, an automated serverless trigger (AWS Lambda) immediately modifies the compromised container's Security Group, isolating it into a quarantine zone (`sg-quarantine`) for forensic inspection and terminates it to trigger a clean replacement.

---

### 2.8 Zero Trust Network Architecture (ZTNA)

Zero Trust assumes the perimeter is already compromised. No service is trusted based on network location alone.

*   **mTLS (Mutual TLS)**:
    *   All network traffic between internal API layers, reverse proxies, and microservices is encrypted using TLS v1.3 with client certificate validation (e.g., via AWS App Mesh or Linkerd).
*   **Micro-segmentation**:
    *   Workloads are prevented from communicating with neighboring apps in the same subnet unless explicitly allowed by application-level service-mesh policies.
*   **Identity-Aware Access (IAP)**:
    *   Administration dashboards, metrics servers (Prometheus), and log aggregators (Grafana) are protected by a ZTNA proxy (e.g., Cloudflare Access or Teleport). Users must authenticate using enterprise credentials at the browser level before reaching the underlying app socket.

---

### 2.9 IAM (Identity & Access Management)

Enforcing granular credentials, service identities, and dynamic secret consumption.

*   **Role-Based Access Control (RBAC)**:
    *   Cloud operators are assigned specific roles (e.g., `ReadOnlyAccess`, `NetworkAdmin`, `DatabaseAdmin`) via AWS IAM Groups. Static root accounts are strictly prohibited from daily operations.
*   **Workload Service Identities (IRSA)**:
    *   The Express server container does not use hardcoded Access Keys. Instead, it assumes an IAM Role for Service Accounts (IRSA).
    *   The policy permits only read operations from designated S3 buckets and decrypt permissions for dynamic configuration.
*   **Secret Management & Rotation**:
    *   All passwords, Database URLs, and JWT secrets are stored in AWS Secrets Manager.
    *   The PostgreSQL credential string is automatically rotated every 30 days via a secure serverless Lambda function, updating the RDS credentials and restarting backend tasks gracefully.

---

### 2.10 Network Security Groups Matrix (Reference Specs)

Below is the concrete configuration specification for the security groups governing the Dharma Setu VPC.

| Security Group ID | Group Name | Direction | Protocol | Port Range | Source / Destination | Purpose |
|---|---|---|---|---|---|---|
| `sg-001` | `dharma-setu-alb` | Ingress | TCP | 443 | `0.0.0.0/0` | Public HTTPS traffic |
| `sg-001` | `dharma-setu-alb` | Ingress | TCP | 80 | `0.0.0.0/0` | HTTP traffic (Redirected to 443) |
| `sg-001` | `dharma-setu-alb` | Egress | TCP | 5000 | `sg-002` (Application) | Forward traffic to API Cluster |
| `sg-002` | `dharma-setu-app` | Ingress | TCP | 5000 | `sg-001` (ALB) | Inbound traffic from load balancer |
| `sg-002` | `dharma-setu-app` | Ingress | TCP | 22 | `sg-004` (VPN SG) | Optional debugging from VPN |
| `sg-002` | `dharma-setu-app` | Egress | TCP | 5432 | `sg-003` (Postgres RDS) | Read/write database transactions |
| `sg-002` | `dharma-setu-app` | Egress | TCP | 443 | `0.0.0.0/0` (via NAT) | Access Gemini, Groq, OAuth APIs |
| `sg-003` | `dharma-setu-db` | Ingress | TCP | 5432 | `sg-002` (Application) | Database access only from API instances |
| `sg-003` | `dharma-setu-db` | Egress | ALL | ALL | `0.0.0.0/0` | Block all outbound DB egress |
