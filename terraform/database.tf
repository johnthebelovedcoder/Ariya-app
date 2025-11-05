# Main database module

module "database" {
  source = "./modules/database"

  subnet_ids              = module.networking.private_subnet_ids
  vpc_security_group_ids  = [module.networking.app_sg_id]
  project_name            = var.project_name
  environment             = var.environment
  db_username             = var.db_username
  db_password             = var.db_password
  db_name                 = var.db_name
  db_instance_class       = var.db_instance_class
  db_allocated_storage    = var.db_allocated_storage
  multi_az                = var.multi_az
  backup_retention_period = var.backup_retention_period
  deletion_protection     = var.deletion_protection
}