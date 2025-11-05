# Main Kubernetes module

module "kubernetes" {
  source = "./modules/kubernetes"

  vpc_id             = module.networking.vpc_id
  private_subnet_ids = module.networking.private_subnet_ids
  project_name       = var.project_name
  environment        = var.environment
  cluster_version    = var.cluster_version
  instance_types     = var.instance_types
  desired_capacity   = var.desired_capacity
  max_capacity       = var.max_capacity
  min_capacity       = var.min_capacity
}