# =====================================================================
# Dharma Setu — Stateful Security Groups (Firewalls)
# =====================================================================

# Load Balancer Security Group
resource "aws_security_group" "alb" {
  name        = "dharma-sg-alb"
  description = "Controls traffic ingress to the Application Load Balancer"
  vpc_id      = aws_vpc.main.id

  ingress {
    description = "HTTPS ingress from public web"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "HTTP redirection ingress from public web"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    description = "Forward requests to app cluster on port 5000"
    from_port   = 5000
    to_port     = 5000
    protocol    = "tcp"
    security_groups = [] # Will add app reference via rule to avoid cyclic dependencies
  }

  tags = {
    Name = "dharma-sg-alb"
  }
}

# Application Task Security Group
resource "aws_security_group" "app" {
  name        = "dharma-sg-app"
  description = "Controls ingress and egress for Express API Containers"
  vpc_id      = aws_vpc.main.id

  # Ingress allowed only from the Load Balancer
  ingress {
    description     = "Allow port 5000 ingress from ALB"
    from_port       = 5000
    to_port         = 5000
    protocol        = "tcp"
    security_groups = [aws_security_group.alb.id]
  }

  ingress {
    description     = "Allow debugging tunnel from VPN security group"
    from_port       = 22
    to_port         = 22
    protocol        = "tcp"
    security_groups = [aws_security_group.vpn.id]
  }

  # Egress limits to Database and public APIs (via NAT)
  egress {
    description = "Outbound to PostgreSQL RDS Database"
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    security_groups = [] # Add RDS security group association rule dynamically
  }

  egress {
    description = "Allow outbound to public web for AI SDKs (Gemini, Groq, OAuth)"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "dharma-sg-app"
  }
}

# Database Security Group
resource "aws_security_group" "db" {
  name        = "dharma-sg-db"
  description = "Restricts PostgreSQL Database access to backend app tier"
  vpc_id      = aws_vpc.main.id

  # Ingress strictly allowed only from the Application Task Security Group
  ingress {
    description     = "Allow PostgreSQL traffic only from the app container tasks"
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.app.id]
  }

  # Database is isolated: zero internet egress allowed
  egress {
    description = "Deny all egress traffic out of PostgreSQL tier"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/32"] # Null route / effectively block egress
  }

  tags = {
    Name = "dharma-sg-db"
  }
}

# VPN Security Group
resource "aws_security_group" "vpn" {
  name        = "dharma-sg-vpn"
  description = "Allows Client VPN connections to communicate with backend targets"
  vpc_id      = aws_vpc.main.id

  ingress {
    description = "Client VPN UDP tunnel ingress"
    from_port   = 443
    to_port     = 443
    protocol    = "udp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    description = "Forward client sessions into private subnets"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = var.private_subnet_cidrs
  }

  tags = {
    Name = "dharma-sg-vpn"
  }
}

# --- Dynamic Link Rules to avoid cycles ---

resource "aws_security_group_rule" "alb_egress_to_app" {
  type                     = "egress"
  from_port                = 5000
  to_port                  = 5000
  protocol                 = "tcp"
  security_group_id        = aws_security_group.alb.id
  source_security_group_id = aws_security_group.app.id
}

resource "aws_security_group_rule" "app_egress_to_db" {
  type                     = "egress"
  from_port                = 5432
  to_port                  = 5432
  protocol                 = "tcp"
  security_group_id        = aws_security_group.app.id
  source_security_group_id = aws_security_group.db.id
}
