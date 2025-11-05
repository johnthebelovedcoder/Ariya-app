import { Module } from '@nestjs/common';
import { DataLoaderService } from './dataloader.service';
import { SoftDeleteService } from './soft-delete.service';
import { PaginationService } from './pagination.service';
import { AuditLoggingService } from './audit-logging.service';

@Module({
  providers: [
    DataLoaderService,
    SoftDeleteService,
    PaginationService,
    AuditLoggingService
  ],
  exports: [
    DataLoaderService,
    SoftDeleteService,
    PaginationService,
    AuditLoggingService
  ],
})
export class InfrastructureModule {}