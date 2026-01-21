<template>
  <div class="bg-white rounded-lg shadow-lg p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-semibold text-gray-800">Items</h2>
      <div v-if="loading" class="text-sm text-gray-500">Loading...</div>
      <div v-else class="text-sm text-gray-500">
        {{ items.length }} item(s)
      </div>
    </div>

    <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
      Error: {{ error.message }}
    </div>

    <div v-if="!loading && items.length === 0" class="text-center py-8 text-gray-500">
      No items found
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="item in items"
        :key="item.id"
        class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
      >
        <div v-if="editingId !== item.id" class="flex items-center justify-between">
          <div class="flex-1">
            <h3 class="text-lg font-medium text-gray-800 mb-1">
              {{ item.name }}
            </h3>
            <div class="flex items-center gap-3">
              <span
                :class="getStatusClass(item.status)"
                class="px-3 py-1 rounded-full text-xs font-semibold"
              >
                {{ item.status }}
              </span>
              <span class="text-xs text-gray-500">
                Updated: {{ formatDate(item.updatedAt) }}
              </span>
            </div>
          </div>
          <button
            @click="startEdit(item)"
            class="ml-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            Edit
          </button>
        </div>

        <div v-else class="space-y-3">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              v-model="editForm.name"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              @keyup.enter="saveEdit(item.id)"
              @keyup.esc="cancelEdit"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              v-model="editForm.status"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div class="flex gap-2">
            <button
              @click="saveEdit(item.id)"
              class="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
            >
              Save
            </button>
            <button
              @click="cancelEdit"
              class="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useQuery, useMutation, useSubscription } from '@vue/apollo-composable';
import gql from 'graphql-tag';

const GET_ALL_ITEMS = gql`
  query GetAllItems {
    getAllItems {
      id
      name
      status
      updatedAt
    }
  }
`;

const UPDATE_ITEM = gql`
  mutation UpdateItem($id: String!, $name: String, $status: String) {
    updateItem(id: $id, name: $name, status: $status) {
      id
      name
      status
      updatedAt
    }
  }
`;

const ITEM_UPDATED_SUBSCRIPTION = gql`
  subscription ItemUpdated {
    itemUpdated {
      id
      name
      status
      updatedAt
    }
  }
`;

const { result, loading, error, refetch } = useQuery(GET_ALL_ITEMS);
const { mutate: updateItem, loading: updating } = useMutation(UPDATE_ITEM);

const editingId = ref(null);
const editForm = ref({ name: '', status: '' });

const items = computed(() => result.value?.getAllItems || []);

// Subscribe to item updates
const { onResult: onSubscriptionResult } = useSubscription(ITEM_UPDATED_SUBSCRIPTION);

onSubscriptionResult((subscriptionData) => {
  if (subscriptionData.data?.itemUpdated) {
    // Refetch items to get the updated list
    refetch();
  }
});

onMounted(() => {
  refetch();
});

const startEdit = (item) => {
  editingId.value = item.id;
  editForm.value = {
    name: item.name,
    status: item.status,
  };
};

const cancelEdit = () => {
  editingId.value = null;
  editForm.value = { name: '', status: '' };
};

const saveEdit = async (id) => {
  try {
    // Always send both name and status since we're editing them
    const variables = {
      id,
      name: editForm.value.name.trim(),
      status: editForm.value.status.trim(),
    };
    
    console.log('Sending mutation with variables:', variables);
    
    const result = await updateItem(variables);
    console.log('Mutation result:', result);
    
    editingId.value = null;
    // The subscription will handle the UI update
  } catch (err) {
    console.error('Error updating item:', err);
    if (err.graphQLErrors) {
      console.error('GraphQL Errors:', err.graphQLErrors);
      err.graphQLErrors.forEach((e, i) => {
        console.error(`  Error ${i + 1}:`, JSON.stringify(e, null, 2));
      });
    }
    if (err.networkError) {
      console.error('Network Error:', err.networkError);
      if (err.networkError.result) {
        console.error('Network Error Result:', JSON.stringify(err.networkError.result, null, 2));
        if (err.networkError.result.errors) {
          console.error('Errors in result:', JSON.stringify(err.networkError.result.errors, null, 2));
          err.networkError.result.errors.forEach((e, i) => {
            console.error(`  Error ${i + 1}:`, JSON.stringify(e, null, 2));
          });
        }
      }
      if (err.networkError.statusCode) {
        console.error('Status Code:', err.networkError.statusCode);
      }
    }
  }
};

const getStatusClass = (status) => {
  const classes = {
    pending: 'bg-yellow-100 text-yellow-800',
    'in-progress': 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
  };
  return classes[status] || 'bg-gray-100 text-gray-800';
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleString();
};
</script>
