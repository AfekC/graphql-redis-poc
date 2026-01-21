<template>
  <div class="min-h-screen py-8 px-4">
    <div class="max-w-4xl mx-auto">
      <header class="mb-8 text-center">
        <h1 class="text-4xl font-bold text-gray-800 mb-2">
          Real-time Redis Sync
        </h1>
        <p class="text-gray-600">
          GraphQL + Redis + WebSocket Subscriptions
        </p>
      </header>

      <ItemsList />
    </div>
  </div>
</template>

<script setup>
import ItemsList from './components/ItemsList.vue';
</script>
