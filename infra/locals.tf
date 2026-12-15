data "aws_availability_zones" "available" {
  state = "available"
}

locals {
  aws_region = "us-east-1"
  name       = "order-api-${var.environment}"
  azs        = slice(data.aws_availability_zones.available.names, 0, 2)
  common_tags = {
    Project     = "resilient-order-platform"
    Environment = var.environment
    Service     = "order-api"
  }
}
