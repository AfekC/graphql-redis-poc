# Real-time Redis Sync POC

A full-stack Proof of Concept demonstrating real-time data synchronization using NestJS (GraphQL), Redis, and Vue.js with WebSocket subscriptions.

## Architecture

- **Backend**: NestJS with GraphQL (Apollo Driver)
- **Data Store**: Redis (ioredis)
- **Real-time**: GraphQL Subscriptions with Redis Pub/Sub
- **Frontend**: Vue 3 with Apollo Client
- **Styling**: Tailwind CSS

## Features

- ✅ Query all items from Redis via GraphQL
- ✅ Update items with GraphQL mutations
- ✅ Real-time updates via GraphQL subscriptions (WebSocket)
- ✅ Auto-refresh UI when items are updated
- ✅ Seed data on startup (5 sample items)

## Prerequisites

- Node.js 18+ 
- Docker and Docker Compose
- npm or yarn

## Getting Started

### 1. Start Redis

```bash
docker-compose up -d
```

This will start Redis on port 6379.

### 2. Install and Start Backend

```bash
cd backend
npm install
npm run start:dev
```

The backend will run on `http://localhost:3000/graphql` and automatically seed 5 sample items on first startup.

### 3. Install and Start Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:5173`.

### 4. Test the Application

1. Open `http://localhost:5173` in your browser
2. You should see 5 sample items
3. Click "Edit" on any item to modify it
4. Changes will be automatically reflected in real-time across all connected clients (open multiple browser tabs to test)

## Project Structure

```
graphql-redis-poc/
├── backend/
│   ├── src/
│   │   ├── items/          # Items module (Resolver, Service, Entity)
│   │   ├── redis/          # Redis module (Service, Configuration)
│   │   ├── app.module.ts   # Main application module
│   │   └── main.ts         # Application entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── ItemsList.vue  # Main component with list, edit, subscription
│   │   ├── App.vue
│   │   ├── main.js         # Apollo Client setup
│   │   └── style.css       # Tailwind CSS
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml      # Redis configuration
└── README.md
```

## GraphQL Schema

### Query

```graphql
query GetAllItems {
  getAllItems {
    id
    name
    status
    updatedAt
  }
}
```

### Mutation

```graphql
mutation UpdateItem($id: ID!, $name: String, $status: String) {
  updateItem(id: $id, name: $name, status: $status) {
    id
    name
    status
    updatedAt
  }
}
```

### Subscription

```graphql
subscription ItemUpdated {
  itemUpdated {
    id
    name
    status
    updatedAt
  }
}
```

## Technology Stack

### Backend
- NestJS 10
- @nestjs/graphql 12
- Apollo Server
- ioredis 5
- graphql-redis-subscriptions

### Frontend
- Vue 3
- Vite
- @apollo/client 3
- @vue/apollo-composable
- Tailwind CSS 3

## Notes

- Redis data persists in a Docker volume
- GraphQL Playground is available at `http://localhost:3000/graphql`
- WebSocket subscriptions use the `graphql-ws` protocol
- Seed data is only created on first startup (checks if items exist)

## Troubleshooting

1. **Redis connection error**: Make sure Docker Compose is running and Redis is healthy
2. **Subscription not working**: Check that WebSocket connections are allowed (CORS)
3. **Port conflicts**: Change ports in `docker-compose.yml` and update backend/frontend configs accordingly
