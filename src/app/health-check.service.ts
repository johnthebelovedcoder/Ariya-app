import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { DataSource } from 'typeorm';

@Injectable()
export class HealthCheckService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private dataSource: DataSource,
  ) {}

  async checkHealth(): Promise<any> {
    const healthCheck = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      checks: {
        database: await this.checkDatabase(),
        memory: this.checkMemory(),
        disk: this.checkDisk(),
      }
    };

    // Determine overall status based on individual checks
    const allChecksOk = Object.values(healthCheck.checks).every(check => check.status === 'ok');
    healthCheck.status = allChecksOk ? 'ok' : 'error';

    return healthCheck;
  }

  private async checkDatabase(): Promise<any> {
    try {
      // Simple query to check database connectivity
      const userCount = await this.userRepository.count();
      return {
        status: 'ok',
        details: {
          connected: true,
          userCount
        }
      };
    } catch (error) {
      return {
        status: 'error',
        details: {
          connected: false,
          error: error.message
        }
      };
    }
  }

  private checkMemory(): any {
    const used = process.memoryUsage();
    const heapUsedInMB = Math.round(used.heapUsed / 1024 / 1024);
    const heapTotalInMB = Math.round(used.heapTotal / 1024 / 1024);
    
    return {
      status: heapUsedInMB < 500 ? 'ok' : 'warning', // Warning if using more than 500MB
      details: {
        heapUsed: `${heapUsedInMB} MB`,
        heapTotal: `${heapTotalInMB} MB`,
        rss: `${Math.round(used.rss / 1024 / 1024)} MB`
      }
    };
  }

  private checkDisk(): any {
    // In a real implementation, you would check actual disk usage
    // For now, we'll just return a placeholder
    return {
      status: 'ok',
      details: {
        // This would be populated with actual disk usage data in a real implementation
        availableSpace: 'N/A in this implementation',
        warningThreshold: '90%'
      }
    };
  }
}