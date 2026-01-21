import { Module, Global } from '@nestjs/common';
import { RedisService } from './redis.service';
import { RedisPubSub } from 'graphql-redis-subscriptions';
import * as Redis from 'ioredis';

@Global()
@Module({
  providers: [
    RedisService,
    {
      provide: 'REDIS_CLIENT',
      useFactory: () => {
        return new Redis.Redis({
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379'),
          retryStrategy: (times) => {
            const delay = Math.min(times * 50, 2000);
            return delay;
          },
        });
      },
    },
    {
      provide: 'REDIS_PUBSUB',
      useFactory: (redisClient: Redis.Redis) => {
        return new RedisPubSub({
          publisher: redisClient,
          subscriber: new Redis.Redis({
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379'),
          }),
        });
      },
      inject: ['REDIS_CLIENT'],
    },
  ],
  exports: [RedisService, 'REDIS_CLIENT', 'REDIS_PUBSUB'],
})
export class RedisModule {}
