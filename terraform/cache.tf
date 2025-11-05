# Main cache module

module "cache" {
  source = "./modules/cache"

  node_type              = var.redis_node_type
  engine                 = var.redis_engine
  engine_version         = var.redis_engine_version
  port                   = var.redis_port
  parameter_group_name   = var.redis_parameter_group_name
  subnet_ids             = module.networking.private_subnet_ids
  vpc_security_group_ids = [module.networking.app_sg_id]
  project_name           = var.project_name
  environment            = var.environment
  node_count             = var.redis_node_count
  maintenance_window     = var.redis_maintenance_window
  snapshot_window        = var.redis_snapshot_window
}