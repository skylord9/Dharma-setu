# =====================================================================
# Dharma Setu — Web Application Firewall (WAF) Config
# =====================================================================

# regional WAF WebACL associated with the public ALB
resource "aws_wafv2_web_acl" "waf" {
  name        = "dharma-waf-web-acl"
  description = "Protects ALB from common OWASP exploits, bad bots, and floods"
  scope       = "REGIONAL"
  default_action {
    allow {}
  }

  visibility_config {
    cloudwatch_metrics_enabled = true
    metric_name                = "DharmaWafMetrics"
    sampled_requests_enabled   = true
  }

  # Rule 1: OWASP Core Rule Set (CRS) Managed Rules
  rule {
    name     = "AWS-AWSManagedRulesCommonRuleSet"
    priority = 10

    override_action {
      none {}
    }

    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesCommonRuleSet"
        vendor_name = "AWS"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "AWSCommonRuleSetMetric"
      sampled_requests_enabled   = true
    }
  }

  # Rule 2: Known Bad Inputs Rule Set
  rule {
    name     = "AWS-AWSManagedRulesKnownBadInputsRuleSet"
    priority = 20

    override_action {
      none {}
    }

    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesKnownBadInputsRuleSet"
        vendor_name = "AWS"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "AWSBadInputsMetric"
      sampled_requests_enabled   = true
    }
  }

  # Rule 3: Custom Global Rate Limiting Rule (Edge rate control)
  rule {
    name     = "GlobalRateLimitRule"
    priority = 30

    action {
      block {}
    }

    statement {
      rate_based_statement {
        limit              = var.waf_global_rate_limit
        aggregate_key_type = "IP"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "GlobalRateLimitMetric"
      sampled_requests_enabled   = true
    }
  }

  # Rule 4: Custom Auth Ingress Rate Limiting Rule (Protect Login/Register routes)
  rule {
    name     = "AuthRateLimitRule"
    priority = 40

    action {
      block {}
    }

    statement {
      rate_based_statement {
        limit              = var.waf_auth_rate_limit
        aggregate_key_type = "IP"

        scope_down_statement {
          byte_match_statement {
            search_string = "/api/auth/"
            field_to_match {
              uri_path {}
            }
            text_transformation {
              priority = 0
              type     = "NONE"
            }
            positional_constraint = "STARTS_WITH"
          }
        }
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "AuthRateLimitMetric"
      sampled_requests_enabled   = true
    }
  }
}

# Associate the WAF WebACL with the ALB
resource "aws_wafv2_web_acl_association" "alb_association" {
  resource_arn = aws_lb.main.arn
  web_acl_arn  = aws_wafv2_web_acl.waf.arn
}
