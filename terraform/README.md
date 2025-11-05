# Terraform Infrastructure for Ariya Event Planning Platform

This directory contains the Terraform configuration for provisioning the infrastructure for the Ariya Event Planning Platform.

## Overview

The infrastructure is organized into the following modules:

1. **Networking** - VPC, subnets, security groups, and routing
2. **Kubernetes** - EKS cluster and node groups
3. **Database** - RDS PostgreSQL instance
4. **Cache** - ElastiCache Redis instance

## Prerequisites

- Terraform >= 1.0
- AWS CLI configured with appropriate credentials
- kubectl (for Kubernetes management)

## Modules

### Networking Module

Provisions the VPC with public and private subnets across multiple availability zones.

### Kubernetes Module

Creates an EKS cluster with managed node groups for running the application.

### Database Module

Sets up a PostgreSQL RDS instance for data persistence.

### Cache Module

Deploys a Redis ElastiCache cluster for caching and session storage.

## Usage

1. Initialize Terraform:
   ```bash
   terraform init
   ```

2. Plan the infrastructure:
   ```bash
   terraform plan
   ```

3. Apply the infrastructure:
   ```bash
   terraform apply
   ```

4. Destroy the infrastructure (when no longer needed):
   ```bash
   terraform destroy
   ```

## Variables

See `variables.tf` for all configurable variables and their descriptions.

## Outputs

After applying the configuration, Terraform will output important information such as:
- VPC ID
- Subnet IDs
- EKS cluster endpoint
- RDS endpoint
- Redis endpoint

These outputs can be used to configure the application to connect to the provisioned infrastructure.