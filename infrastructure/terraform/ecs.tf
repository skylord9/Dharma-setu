# =====================================================================
# Dharma Setu — ECS Fargate Container Service Setup
# =====================================================================

# ECS Cluster
resource "aws_ecs_cluster" "main" {
  name = "dharma-ecs-cluster"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

# CloudWatch Log Group for container logs
resource "aws_cloudwatch_log_group" "ecs" {
  name              = "/ecs/dharma-backend"
  retention_in_days = 30

  tags = {
    Name = "dharma-ecs-loggroup"
  }
}

# ECS Task Definition (Fargate Deployment Mode)
resource "aws_ecs_task_definition" "app" {
  family                   = "dharma-task-family"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "256" # 0.25 vCPU
  memory                   = "512" # 512 MB
  execution_role_arn       = aws_iam_role.ecs_execution_role.arn
  task_role_arn            = aws_iam_role.ecs_task_role.arn

  container_definitions = jsonencode([
    {
      name      = "dharma-api"
      image     = "${aws_ecr_repository.app_repo.repository_url}:latest"
      essential = true
      portMappings = [
        {
          containerPort = 5000
          hostPort      = 5000
          protocol      = "tcp"
        }
      ]
      environment = [
        { name = "NODE_ENV", value = var.environment },
        { name = "PORT", value = "5000" },
        { name = "FRONTEND_URL", value = "https://dharmasetu.com" }
      ]
      secrets = [
        {
          name      = "DATABASE_URL"
          valueFrom = "${aws_secretsmanager_secret.db_credentials.arn}:url::"
        },
        {
          name      = "JWT_SECRET"
          valueFrom = "${aws_secretsmanager_secret.jwt_secret.arn}:secret::"
        }
      ]
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          "awslogs-group"         = aws_cloudwatch_log_group.ecs.name
          "awslogs-region"        = var.aws_region
          "awslogs-stream-prefix" = "api"
        }
      }
    }
  ])

  tags = {
    Name = "dharma-task-definition"
  }
}

# ECS Service deploying Fargate Tasks in Private Subnets
resource "aws_ecs_service" "app" {
  name            = "dharma-service"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.app.arn
  desired_count   = 2
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = aws_subnet.private[*].id
    security_groups  = [aws_security_group.app.id]
    assign_public_ip = false # Securely isolated: NAT translation handles egress
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.app.arn
    container_name   = "dharma-api"
    container_port   = 5000
  }

  depends_on = [
    aws_lb_listener.https,
    aws_iam_role.ecs_execution_role
  ]

  tags = {
    Name = "dharma-ecs-service"
  }
}

# ECR Repository to host application images
resource "aws_ecr_repository" "app_repo" {
  name                 = "dharma-setu-app"
  image_tag_mutability = "MUTABLE"

  image_scanning_configuration {
    scan_on_push = true # Vulnerability checking
  }

  encryption_configuration {
    encryption_type = "KMS"
  }

  tags = {
    Name = "dharma-ecr-repo"
  }
}
