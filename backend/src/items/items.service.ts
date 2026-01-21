import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';
import { RedisPubSub } from 'graphql-redis-subscriptions';
import { Item } from './item.entity';
import { v4 as uuidv4 } from 'uuid';

const ITEMS_KEY_PREFIX = 'item:';
const ITEMS_LIST_KEY = 'items:list';

@Injectable()
export class ItemsService implements OnModuleInit {
  constructor(
    private readonly redisService: RedisService,
    @Inject('REDIS_PUBSUB') private readonly pubSub: RedisPubSub,
  ) {}

  async onModuleInit() {
    // Seed initial data
    await this.seedData();
  }

  private async seedData() {
    const exists = await this.redisService.exists(ITEMS_LIST_KEY);
    
    if (!exists) {
      const sampleItems: Omit<Item, 'updatedAt'>[] = [
        { id: uuidv4(), name: 'Task 1', status: 'pending' },
        { id: uuidv4(), name: 'Task 2', status: 'in-progress' },
        { id: uuidv4(), name: 'Task 3', status: 'completed' },
        { id: uuidv4(), name: 'Task 4', status: 'pending' },
        { id: uuidv4(), name: 'Task 5', status: 'in-progress' },
      ];

      for (const item of sampleItems) {
        const itemWithTimestamp: Item = {
          ...item,
          updatedAt: new Date().toISOString(),
        };
        await this.saveItem(itemWithTimestamp);
      }
      console.log('✅ Seeded 5 sample items');
    }
  }

  private async saveItem(item: Item): Promise<void> {
    const key = `${ITEMS_KEY_PREFIX}${item.id}`;
    await this.redisService.set(key, JSON.stringify(item));
    await this.redisService.set(ITEMS_LIST_KEY, '1'); // Marker that items exist
  }

  async getAllItems(): Promise<Item[]> {
    const keys = await this.redisService.getAllKeys(`${ITEMS_KEY_PREFIX}*`);
    const items: Item[] = [];

    for (const key of keys) {
      const itemJson = await this.redisService.get(key);
      if (itemJson) {
        items.push(JSON.parse(itemJson));
      }
    }

    return items.sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async updateItem(id: string, name?: string, status?: string): Promise<Item> {
    const key = `${ITEMS_KEY_PREFIX}${id}`;
    const itemJson = await this.redisService.get(key);

    if (!itemJson) {
      throw new Error(`Item with id ${id} not found`);
    }

    const item: Item = JSON.parse(itemJson);
    
    if (name !== undefined) {
      item.name = name;
    }
    if (status !== undefined) {
      item.status = status;
    }
    
    item.updatedAt = new Date().toISOString();
    
    await this.saveItem(item);

    // Publish update event
    await this.pubSub.publish('ITEM_UPDATED', { itemUpdated: item });

    return item;
  }
}
