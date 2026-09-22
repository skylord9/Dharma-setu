# =====================================================================
# Dharma Setu — Multi-AZ VPC Network Architecture
# =====================================================================

# Fetch available Availability Zones in the region
data "aws_availability_zones" "available" {
  state = "available"
}

# The Virtual Private Cloud (VPC)
resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name = "dharma-vpc"
  }
}

# Internet Gateway for Public Tier routing
resource "aws_vpc_ipam_pool" "unused" {} # Placeholder if needed, unused here

resource "aws_internet_gateway" "igw" {
  vpc_id = aws_vpc.main.id

  tags = {
    Name = "dharma-igw"
  }
}

# --- Subnets ---

# Public Subnets (ALB, VPN, NAT)
resource "aws_subnet" "public" {
  count                   = length(var.public_subnet_cidrs)
  vpc_id                  = aws_vpc.main.id
  cidr_block              = var.public_subnet_cidrs[count.index]
  availability_zone       = data.aws_availability_zones.available.names[count.index]
  map_public_ip_on_launch = true

  tags = {
    Name = "dharma-subnet-public-${count.index + 1}"
    Tier = "Public"
  }
}

# Private Subnets (Backend App tier)
resource "aws_subnet" "private" {
  count                   = length(var.private_subnet_cidrs)
  vpc_id                  = aws_vpc.main.id
  cidr_block              = var.private_subnet_cidrs[count.index]
  availability_zone       = data.aws_availability_zones.available.names[count.index]
  map_public_ip_on_launch = false

  tags = {
    Name = "dharma-subnet-private-${count.index + 1}"
    Tier = "Private"
  }
}

# Isolated Subnets (RDS Database tier - No internet routes)
resource "aws_subnet" "isolated" {
  count                   = length(var.isolated_subnet_cidrs)
  vpc_id                  = aws_vpc.main.id
  cidr_block              = var.isolated_subnet_cidrs[count.index]
  availability_zone       = data.aws_availability_zones.available.names[count.index]
  map_public_ip_on_launch = false

  tags = {
    Name = "dharma-subnet-isolated-${count.index + 1}"
    Tier = "Isolated"
  }
}

# --- NAT Gateways ---

# EIPs for NAT Gateways
resource "aws_eip" "nat" {
  count  = length(var.public_subnet_cidrs)
  domain = "vpc"

  tags = {
    Name = "dharma-nat-eip-${count.index + 1}"
  }
}

# NAT Gateways in Public Subnets to give Private subnets egress access
resource "aws_nat_gateway" "nat" {
  count         = length(var.public_subnet_cidrs)
  allocation_id = aws_eip.nat[count.index].id
  subnet_id     = aws_subnet.public[count.index].id

  tags = {
    Name = "dharma-nat-${count.index + 1}"
  }

  depends_on = [aws_internet_gateway.igw]
}

# --- Route Tables ---

# Route Table for Public Subnets (direct route to Internet Gateway)
resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.igw.id
  }

  tags = {
    Name = "dharma-rt-public"
  }
}

# Route Tables for Private Subnets (outbound route to local NAT Gateway)
resource "aws_route_table" "private" {
  count  = length(var.private_subnet_cidrs)
  vpc_id = aws_vpc.main.id

  route {
    cidr_block     = "0.0.0.0/0"
    nat_gateway_id = aws_nat_gateway.nat[count.index].id
  }

  tags = {
    Name = "dharma-rt-private-${count.index + 1}"
  }
}

# Route Table for Isolated Subnets (No default gateway routes to NAT/IGW)
resource "aws_route_table" "isolated" {
  vpc_id = aws_vpc.main.id

  tags = {
    Name = "dharma-rt-isolated"
  }
}

# --- Route Table Associations ---

resource "aws_route_table_association" "public" {
  count          = length(var.public_subnet_cidrs)
  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

resource "aws_route_table_association" "private" {
  count          = length(var.private_subnet_cidrs)
  subnet_id      = aws_subnet.private[count.index].id
  route_table_id = aws_route_table.private[count.index].id
}

resource "aws_route_table_association" "isolated" {
  count          = length(var.isolated_subnet_cidrs)
  subnet_id      = aws_subnet.isolated[count.index].id
  route_table_id = aws_route_table.isolated.id
}

# --- VPC Endpoints (PrivateLink) for secure AWS service connections ---

resource "aws_security_group" "vpc_endpoints" {
  name        = "dharma-sg-vpc-endpoints"
  description = "Security Group for private VPC endpoint interfaces"
  vpc_id      = aws_vpc.main.id

  ingress {
    description = "Allow inbound HTTPS from Private Subnet app tasks"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = var.private_subnet_cidrs
  }

  egress {
    description = "Allow outbound to VPC CIDR"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = [var.vpc_cidr]
  }

  tags = {
    Name = "dharma-sg-vpc-endpoints"
  }
}

# Interface Endpoints (ECR, Secrets Manager, CloudWatch Logs)
resource "aws_vpc_endpoint" "ecr_api" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.ecr.api"
  vpc_endpoint_type   = "Interface"
  private_dns_enabled = true
  security_group_ids  = [aws_security_group.vpc_endpoints.id]
  subnet_ids          = aws_subnet.private[*].id

  tags = {
    Name = "dharma-vpce-ecr-api"
  }
}

resource "aws_vpc_endpoint" "ecr_dkr" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.ecr.dkr"
  vpc_endpoint_type   = "Interface"
  private_dns_enabled = true
  security_group_ids  = [aws_security_group.vpc_endpoints.id]
  subnet_ids          = aws_subnet.private[*].id

  tags = {
    Name = "dharma-vpce-ecr-dkr"
  }
}

resource "aws_vpc_endpoint" "secretsmanager" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.secretsmanager"
  vpc_endpoint_type   = "Interface"
  private_dns_enabled = true
  security_group_ids  = [aws_security_group.vpc_endpoints.id]
  subnet_ids          = aws_subnet.private[*].id

  tags = {
    Name = "dharma-vpce-secrets"
  }
}

resource "aws_vpc_endpoint" "logs" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.logs"
  vpc_endpoint_type   = "Interface"
  private_dns_enabled = true
  security_group_ids  = [aws_security_group.vpc_endpoints.id]
  subnet_ids          = aws_subnet.private[*].id

  tags = {
    Name = "dharma-vpce-logs"
  }
}

# Gateway Endpoint (S3 for ECR layers caching)
resource "aws_vpc_endpoint" "s3" {
  vpc_id            = aws_vpc.main.id
  service_name      = "com.amazonaws.${var.aws_region}.s3"
  vpc_endpoint_type = "Gateway"
  route_table_ids   = concat(aws_route_table.private[*].id, [aws_route_table.isolated.id])

  tags = {
    Name = "dharma-vpce-s3"
  }
}
