import { Resolver, Query, Mutation, Args, Subscription } from '@nestjs/graphql';
import { ItemsService } from './items.service';
import { Item, UpdateItemInput } from './item.entity';
import { Inject } from '@nestjs/common';
import { RedisPubSub } from 'graphql-redis-subscriptions';

@Resolver(() => Item)
export class ItemsResolver {
  constructor(
    private readonly itemsService: ItemsService,
    @Inject('REDIS_PUBSUB') private readonly pubSub: RedisPubSub,
  ) {}

  @Query(() => [Item], { name: 'getAllItems' })
  async getAllItems(): Promise<Item[]> {
    return this.itemsService.getAllItems();
  }

  @Mutation(() => Item, { name: 'updateItem' })
  async updateItem(
    @Args('id', { type: () => String }) id: string,
    @Args('name', { nullable: true, type: () => String }) name?: string,
    @Args('status', { nullable: true, type: () => String }) status?: string,
  ): Promise<Item> {
    try {
      console.log('Updating item:', { id, name, status });
      const result = await this.itemsService.updateItem(id, name, status);
      console.log('Update successful:', result);
      return result;
    } catch (error) {
      console.error('Error in updateItem resolver:', error);
      throw error;
    }
  }

  @Subscription(() => Item, {
    name: 'itemUpdated',
    filter: (payload, variables) => {
      // Can filter by item id if needed
      return true;
    },
  })
  itemUpdated() {
    return this.pubSub.asyncIterator('ITEM_UPDATED');
  }
}
