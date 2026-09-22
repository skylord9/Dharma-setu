# =====================================================================
# Dharma Setu — Threat Monitoring & CloudWatch Alarms
# =====================================================================

# Enable AWS GuardDuty for continuous threat detection
resource "aws_guardduty_detector" "detector" {
  enable = true

  datasources {
    s3_logs {
      enable = true
    }
    kubernetes {
      audit_logs {
        enable = false
      }
    }
    malware_protection {
      scan_ec2_instance_with_findings {
        ebs_volumes {
          enable = true
        }
      }
    }
  }

  tags = {
    Name = "dharma-guardduty"
  }
}

# CloudWatch Alarm: High CPU Utilization on ECS Service
resource "aws_cloudwatch_metric_alarm" "ecs_high_cpu" {
  alarm_name          = "dharma-alarm-ecs-high-cpu"
  comparison_operator = "GreaterThanOrEqualToThreshold"
  evaluation_periods  = "2"
  metric_name         = "CPUUtilization"
  namespace           = "AWS/ECS"
  period              = "300" # 5 mins
  statistic           = "Average"
  threshold           = "80" # 80% limit
  alarm_description   = "Triggered if CPU utilization exceeds 80% for two consecutive 5-minute periods"

  dimensions = {
    ClusterName = aws_ecs_cluster.main.name
    ServiceName = aws_ecs_service.app.name
  }

  tags = {
    Name = "dharma-alarm-ecs-cpu"
  }
}

# CloudWatch Alarm: High Memory Utilization on ECS Service
resource "aws_cloudwatch_metric_alarm" "ecs_high_mem" {
  alarm_name          = "dharma-alarm-ecs-high-mem"
  comparison_operator = "GreaterThanOrEqualToThreshold"
  evaluation_periods  = "2"
  metric_name         = "MemoryUtilization"
  namespace           = "AWS/ECS"
  period              = "300"
  statistic           = "Average"
  threshold           = "85" # 85% limit
  alarm_description   = "Triggered if Memory utilization exceeds 85% for two consecutive 5-minute periods"

  dimensions = {
    ClusterName = aws_ecs_cluster.main.name
    ServiceName = aws_ecs_service.app.name
  }

  tags = {
    Name = "dharma-alarm-ecs-mem"
  }
}

# CloudWatch Alarm: High HTTP 5XX Rates on Application Load Balancer
resource "aws_cloudwatch_metric_alarm" "alb_high_5xx" {
  alarm_name          = "dharma-alarm-alb-high-5xx"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "1"
  metric_name         = "HTTPCode_Target_5XX_Count"
  namespace           = "AWS/ApplicationELB"
  period              = "60" # 1 min check
  statistic           = "Sum"
  threshold           = "10" # Alert if > 10 internal server errors/min
  alarm_description   = "Triggers when the target app returns more than 10 5XX internal server errors inside 1 minute"

  dimensions = {
    LoadBalancer = aws_lb.main.arn_suffix
  }

  tags = {
    Name = "dharma-alarm-alb-5xx"
  }
}
