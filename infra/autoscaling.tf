# resource "aws_appautoscaling_target" "app" {
#   max_capacity       = 10
#   min_capacity       = 1
#   resource_id        = "service/${aws_ecs_cluster.main.name}/${aws_ecs_service.app.name}"
#   scalable_dimension = "ecs:service:DesiredCount"
#   service_namespace  = "ecs"
# }

# resource "aws_appautoscaling_policy" "app_cpu" {
#   name               = "${local.name}-cpu-scaling"
#   policy_type        = "TargetTrackingScaling"
#   resource_id        = aws_appautoscaling_target.app.resource_id
#   scalable_dimension = aws_appautoscaling_target.app.scalable_dimension
#   service_namespace  = aws_appautoscaling_target.app.service_namespace

#   target_tracking_scaling_policy_configuration {
#     target_value       = 60.0
#     scale_in_cooldown  = 120
#     scale_out_cooldown = 30

#     predefined_metric_specification {
#       predefined_metric_type = "ECSServiceAverageCPUUtilization"
#     }
#   }
# }