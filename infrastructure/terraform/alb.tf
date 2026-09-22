# =====================================================================
# Dharma Setu — Load Balancer Config (Perimeter Routing)
# =====================================================================

# Application Load Balancer in Public Subnets
resource "aws_lb" "main" {
  name               = "dharma-alb"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets            = aws_subnet.public[*].id

  enable_deletion_protection = false # Set to true in real production

  tags = {
    Name = "dharma-alb"
  }
}

# Target Group routing traffic to private ECS tasks
resource "aws_lb_target_group" "app" {
  name        = "dharma-tg-app"
  port        = 5000
  protocol    = "HTTP"
  vpc_id      = aws_vpc.main.id
  target_type = "ip" # Required for Fargate task integration

  health_check {
    enabled             = true
    path                = "/api/health" # Deployment verification endpoint
    port                = "5000"
    protocol            = "HTTP"
    interval            = 30
    timeout             = 5
    healthy_threshold   = 3
    unhealthy_threshold = 3
    matcher             = "200-299"
  }

  tags = {
    Name = "dharma-tg-app"
  }
}

# Listener HTTP: Redirect all ingress traffic to HTTPS (port 443)
resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.main.arn
  port              = "80"
  protocol          = "HTTP"

  default_action {
    type = "redirect"

    redirect {
      port        = "443"
      protocol    = "HTTPS"
      status_code = "HTTP_301"
    }
  }
}

# Create a self-signed cert for configuration placeholder (replace with ACM Certificate ARN in real ACM setup)
resource "tls_private_key" "example" {
  algorithm = "RSA"
}

resource "tls_self_signed_cert" "example" {
  private_key_pem = tls_private_key.example.private_key_pem

  subject {
    common_name  = "api.dharmasetu.org"
    organization = "Dharma Setu DPI"
  }

  validity_period_hours = 8760 # 1 year

  allowed_uses = [
    "key_encipherment",
    "digital_signature",
    "server_auth",
  ]
}

resource "aws_acm_certificate" "cert" {
  private_key      = tls_private_key.example.private_key_pem
  certificate_body = tls_self_signed_cert.example.cert_pem

  tags = {
    Name = "dharma-alb-cert"
  }
}

# Listener HTTPS: Direct traffic to the ECS target group
resource "aws_lb_listener" "https" {
  load_balancer_arn = aws_lb.main.arn
  port              = "443"
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-2021-06" # Modern secure TLS rules
  certificate_arn   = aws_acm_certificate.cert.arn

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.app.arn
  }
}
