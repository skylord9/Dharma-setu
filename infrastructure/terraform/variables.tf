# =====================================================================
# Dharma Setu — Terraform Variable Declarations
# =====================================================================

variable "aws_region" {
  description = "The target AWS Region for deployment"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  description = "Application deployment environment"
  type        = string
  default     = "production"
}

variable "vpc_cidr" {
  description = "The network CIDR block allocated to the VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "public_subnet_cidrs" {
  description = "CIDR blocks for the public tier (Load Balancers, VPN gateways)"
  type        = list(string)
  default     = ["10.0.1.0/24", "10.0.2.0/24"]
}

variable "private_subnet_cidrs" {
  description = "CIDR blocks for the private app tier (Express API tasks)"
  type        = list(string)
  default     = ["10.0.3.0/24", "10.0.4.0/24"]
}

variable "isolated_subnet_cidrs" {
  description = "CIDR blocks for the isolated data tier (PostgreSQL RDS)"
  type        = list(string)
  default     = ["10.0.5.0/24", "10.0.6.0/24"]
}

variable "db_name" {
  description = "The database name for the primary application schema"
  type        = string
  default     = "dharmasetu"
}

variable "db_username" {
  description = "The root username for the PostgreSQL database RDS instances"
  type        = string
  default     = "dharma_admin"
}

variable "waf_global_rate_limit" {
  description = "Maximum requests allowed per client IP within 5 minutes at WAF edge"
  type        = number
  default     = 1000
}

variable "waf_auth_rate_limit" {
  description = "Maximum requests allowed per client IP within 5 minutes on login/register"
  type        = number
  default     = 100
}

variable "vpn_client_cidr" {
  description = "The network range from which Client VPN connections will receive IPs"
  type        = string
  default     = "172.16.0.0/22"
}
