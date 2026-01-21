import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { ItemsModule } from './items/items.module';
import { RedisModule } from './redis/redis.module';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      subscriptions: {
        'graphql-ws': true,
        'subscriptions-transport-ws': true,
      },
      playground: true,
      formatError: (error) => {
        console.error('GraphQL Error:', JSON.stringify(error, null, 2));
        return {
          message: error.message,
          code: error.extensions?.code,
          path: error.path,
          extensions: error.extensions,
        };
      },
    }),
    RedisModule,
    ItemsModule,
  ],
})
export class AppModule {}
