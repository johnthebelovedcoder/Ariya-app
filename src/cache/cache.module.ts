import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import * as redisStore from 'cache-manager-redis-store';

@Module({
  imports: [
    CacheModule.register({
      store: redisStore,
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT) || 6379,
      ttl: parseInt(process.env.CACHE_TTL) || 300, // 5 minutes default
      max: parseInt(process.env.CACHE_MAX) || 1000, // Max 1000 items
    }),
  ],
  exports: [CacheModule],
})
export class CustomCacheModule {}