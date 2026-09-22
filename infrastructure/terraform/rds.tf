# =====================================================================
# Dharma Setu — PostgreSQL RDS Database Architecture
# =====================================================================

# Subnet Group grouping isolated database subnets
resource "aws_db_subnet_group" "db_subnet_group" {
  name        = "dharma-db-subnet-group"
  description = "RDS Subnet Group mapping isolated database subnets"
  subnet_ids  = aws_subnet.isolated[*].id

  tags = {
    Name = "dharma-db-subnet-group"
  }
}

# Generate a strong, random password for PostgreSQL admin account
resource "random_password" "db_password" {
  length           = 32
  special          = true
  override_special = "!#$%&*()-_=+[]{}<>:?"
}

# Multi-AZ PostgreSQL RDS Database Instance (Target Production Grade)
resource "aws_db_instance" "postgres" {
  identifier                  = "dharma-postgres-db"
  allocated_storage           = 20
  max_allocated_storage       = 100 # Autoscaling storage limit
  engine                      = "postgres"
  engine_version              = "16.1"
  instance_class              = "db.t4g.micro"
  db_name                     = var.db_name
  username                    = var.db_username
  password                    = random_password.db_password.result
  db_subnet_group_name        = aws_db_subnet_group.db_subnet_group.name
  vpc_security_group_ids      = [aws_security_group.db.id]
  multi_az                    = true # Production high availability
  storage_type                = "gp3"
  storage_encrypted           = true # Data encryption at rest
  publicly_accessible         = false
  skip_final_snapshot         = true
  deletion_protection         = false # Set to true in real production setup
  backup_retention_period     = 7
  auto_minor_version_upgrade  = true

  tags = {
    Name = "dharma-db-postgres"
  }
}

# Store database credentials securely in AWS Secrets Manager
resource "aws_secretsmanager_secret" "db_credentials" {
  name        = "dharma-database-credentials"
  description = "Connection configurations and passwords for RDS PostgreSQL"
  kms_key_id  = "alias/aws/secretsmanager" # Default KMS Key

  tags = {
    Name = "dharma-secrets-db"
  }
}

resource "aws_secretsmanager_secret_version" "db_credentials_version" {
  secret_id     = aws_secretsmanager_secret.db_credentials.id
  secret_string = jsonencode({
    host     = aws_db_instance.postgres.address
    port     = aws_db_instance.postgres.port
    database = var.db_name
    username = var.db_username
    password = random_password.db_password.result
    url      = "postgresql://${var.db_username}:${urlencode(random_password.db_password.result)}@${aws_db_instance.postgres.endpoint}/${var.db_name}"
  })
}
