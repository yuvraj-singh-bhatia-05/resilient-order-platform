# resource "aws_ecs_cluster" "main" {
#   name = "${local.name}-cluster"
# }

# resource "aws_ecs_task_definition" "app" {
#   family                   = local.name
#   network_mode             = "awsvpc"
#   requires_compatibilities = ["FARGATE"]
#   cpu                      = "512"
#   memory                   = "1024"
#   execution_role_arn       = aws_iam_role.execution.arn
#   task_role_arn            = aws_iam_role.task.arn

#   runtime_platform {
#     operating_system_family = "LINUX"
#     cpu_architecture        = "X86_64"
#   }

#   container_definitions = jsonencode([
#     {
#       name      = "order-api"
#       image     = "${aws_ecr_repository.app.repository_url}:latest"
#       essential = true

#       portMappings = [
#         {
#           containerPort = 3000
#           hostPort      = 3000
#           protocol      = "tcp"
#         }
#       ]

#       environment = [
#         { name = "NODE_ENV", value = "production" },
#         { name = "PORT", value = "3000" },
#         { name = "LOG_LEVEL", value = "info" }
#       ]

#       logConfiguration = {
#         logDriver = "awslogs"
#         options = {
#           awslogs-group         = aws_cloudwatch_log_group.app.name
#           awslogs-region        = "us-east-1"
#           awslogs-stream-prefix = "ecs"
#         }
#       }
#     }
#   ])
# }

# resource "aws_ecs_service" "app" {
#   name            = local.name
#   cluster         = aws_ecs_cluster.main.id
#   task_definition = aws_ecs_task_definition.app.arn
#   desired_count   = 1
#   launch_type     = "FARGATE"

#   health_check_grace_period_seconds = 15

#   deployment_circuit_breaker {
#     enable   = true
#     rollback = true
#   }

#   network_configuration {
#     subnets          = aws_subnet.public[*].id
#     security_groups  = [aws_security_group.ecs.id]
#     assign_public_ip = true
#   }

#   load_balancer {
#     target_group_arn = aws_lb_target_group.app.arn
#     container_name   = "order-api"
#     container_port   = 3000
#   }

#   lifecycle {
#     ignore_changes = [desired_count]
#   }

#   depends_on = [aws_lb_listener.http]
# }
