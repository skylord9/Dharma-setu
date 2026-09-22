# =====================================================================
# Dharma Setu — AWS Client VPN for Operator Sessions
# =====================================================================

# Server certificate for Client VPN endpoint termination
resource "tls_private_key" "vpn_server" {
  algorithm = "RSA"
}

resource "tls_self_signed_cert" "vpn_server" {
  private_key_pem = tls_private_key.vpn_server.private_key_pem

  subject {
    common_name  = "vpn.dharmasetu.org"
    organization = "Dharma Setu DPI"
  }

  validity_period_hours = 8760 # 1 year

  allowed_uses = [
    "key_encipherment",
    "digital_signature",
    "server_auth",
  ]
}

resource "aws_acm_certificate" "vpn_server" {
  private_key      = tls_private_key.vpn_server.private_key_pem
  certificate_body = tls_self_signed_cert.vpn_server.cert_pem

  tags = {
    Name = "dharma-vpn-server-cert"
  }
}

# Client certificate for user authentication (placeholder setup)
resource "tls_private_key" "vpn_client" {
  algorithm = "RSA"
}

resource "tls_self_signed_cert" "vpn_client" {
  private_key_pem = tls_private_key.vpn_client.private_key_pem

  subject {
    common_name  = "operator.dharmasetu.org"
    organization = "Dharma Setu DPI"
  }

  validity_period_hours = 8760 # 1 year

  allowed_uses = [
    "key_encipherment",
    "digital_signature",
    "client_auth",
  ]
}

resource "aws_acm_certificate" "vpn_client" {
  private_key      = tls_private_key.vpn_client.private_key_pem
  certificate_body = tls_self_signed_cert.vpn_client.cert_pem

  tags = {
    Name = "dharma-vpn-client-cert"
  }
}

# CloudWatch Log Group for VPN audit logs
resource "aws_cloudwatch_log_group" "vpn" {
  name              = "/aws/vpn/dharma-client-vpn"
  retention_in_days = 30
}

resource "aws_cloudwatch_log_stream" "vpn" {
  name           = "vpn-connection-logs"
  log_group_name = aws_cloudwatch_log_group.vpn.name
}

# Client VPN Endpoint
resource "aws_ec2_client_vpn_endpoint" "vpn" {
  description            = "Dharma Setu Operators VPN Gateway"
  server_certificate_arn = aws_acm_certificate.vpn_server.arn
  client_cidr_block      = var.vpn_client_cidr
  security_group_ids     = [aws_security_group.vpn.id]
  vpc_id                 = aws_vpc.main.id

  authentication_options {
    type                           = "certificate-authentication"
    root_certificate_chain_arn     = aws_acm_certificate.vpn_client.arn
  }

  connection_log_options {
    enabled               = true
    cloudwatch_log_group  = aws_cloudwatch_log_group.vpn.name
    cloudwatch_log_stream = aws_cloudwatch_log_stream.vpn.name
  }

  tags = {
    Name = "dharma-client-vpn"
  }
}

# Network Associations to bind VPN to target Subnets
resource "aws_ec2_client_vpn_network_association" "private" {
  count                  = length(aws_subnet.private)
  client_vpn_endpoint_id = aws_ec2_client_vpn_endpoint.vpn.id
  subnet_id              = aws_subnet.private[count.index].id
}

# Authorization Rules routing traffic to VPC network targets
resource "aws_ec2_client_vpn_authorization_rule" "vpc_auth" {
  client_vpn_endpoint_id = aws_ec2_client_vpn_endpoint.vpn.id
  target_network_cidr    = var.vpc_cidr
  authorize_all_groups   = true
  description            = "Allow VPN sessions to traverse the primary VPC network block"
}
