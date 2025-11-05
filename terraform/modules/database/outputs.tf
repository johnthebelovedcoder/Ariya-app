output "db_endpoint" {
  description = "Database endpoint"
  value       = aws_db_instance.main.endpoint
}

output "db_reader_endpoint" {
  description = "Database reader endpoint"
  value       = aws_db_instance.main.reader_endpoint
}

output "db_port" {
  description = "Database port"
  value       = aws_db_instance.main.port
}

output "db_username" {
  description = "Database username"
  value       = aws_db_instance.main.username
}

output "db_generated_password" {
  description = "Generated database password"
  value       = random_password.db_password.result
  sensitive   = true
}