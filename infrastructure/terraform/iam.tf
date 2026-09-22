# =====================================================================
# Dharma Setu — Least-Privilege IAM & Service Roles
# =====================================================================

# Generate a strong, random password for JWT signing secret
resource "random_password" "jwt_secret" {
  length           = 64
  special          = true
  override_special = "!#$%&*()-_=+[]{}<>:?"
}

# Store JWT secret securely in AWS Secrets Manager
resource "aws_secretsmanager_secret" "jwt_secret" {
  name        = "dharma-jwt-secrets"
  description = "Encryption and signature verification key for Auth tokens"
  kms_key_id  = "alias/aws/secretsmanager"

  tags = {
    Name = "dharma-secrets-jwt"
  }
}

resource "aws_secretsmanager_secret_version" "jwt_secret_version" {
  secret_id     = aws_secretsmanager_secret.jwt_secret.id
  secret_string = jsonencode({
    secret = random_password.jwt_secret.result
  })
}

# ECS Workload Execution Role (Role assumed by ECS agent to boot containers)
resource "aws_iam_role" "ecs_execution_role" {
  name = "dharma-ecs-execution-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "ecs-tasks.amazonaws.com"
        }
      }
    ]
  })

  tags = {
    Name = "dharma-iam-ecs-execution"
  }
}

# Standard policy for pulling ECR images and writing CloudWatch streams
resource "aws_iam_role_policy_attachment" "ecs_execution_policy" {
  role       = aws_iam_role.ecs_execution_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

# Custom policy for decypting secrets from AWS Secrets Manager
resource "aws_iam_policy" "ecs_secrets_access" {
  name        = "dharma-ecs-secrets-policy"
  description = "Allows ECS agent to read Secrets Manager strings on boot"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "secretsmanager:GetSecretValue"
        ]
        Resource = [
          aws_secretsmanager_secret.db_credentials.arn,
          aws_secretsmanager_secret.jwt_secret.arn
        ]
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "ecs_secrets_attachment" {
  role       = aws_iam_role.ecs_execution_role.name
  policy_arn = aws_iam_policy.ecs_secrets_access.arn
}

# ECS Task Role (Role assumed by the running Express Application workload itself)
resource "aws_iam_role" "ecs_task_role" {
  name = "dharma-ecs-task-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "ecs-tasks.amazonaws.com"
        }
      }
    ]
  })

  tags = {
    Name = "dharma-iam-ecs-task"
  }
}

# Custom policy for running tasks (e.g. read static images, upload to S3, call AI API metrics)
resource "aws_iam_policy" "ecs_task_custom" {
  name        = "dharma-ecs-task-policy"
  description = "Grants Express App access to runtime cloud resources"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "s3:GetObject",
          "s3:PutObject"
        ]
        Resource = [
          "arn:aws:s3:::dharma-public-assets/*"
        ]
      },
      {
        Effect = "Allow"
        Action = [
          "cloudwatch:PutMetricData"
        ]
        Resource = "*"
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "ecs_task_attachment" {
  role       = aws_iam_role.ecs_task_role.name
  policy_arn = aws_iam_policy.ecs_task_custom.arn
}
