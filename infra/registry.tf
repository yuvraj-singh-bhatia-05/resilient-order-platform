# resource "aws_ecr_repository" "app" {
#   name                 = local.name
#   image_tag_mutability = "MUTABLE"
#   force_delete         = true
#   tags                 = local.common_tags
# }

# resource "aws_cloudwatch_log_group" "app" {
#   name              = "/ecs/${local.name}"
#   retention_in_days = 3
#   tags              = local.common_tags
# }