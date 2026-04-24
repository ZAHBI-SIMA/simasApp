<script setup lang="ts">
import { useAuthStore } from '@/stores/auth.store';
import { useRouter } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();

const logout = () => {
  auth.logout();
  router.push('/');
};
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <header class="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <img src="@/assets/logo_sim.webp" alt="Logo SIM Assurances" class="h-8 w-auto" />
      <div class="flex items-center gap-4">
        <span class="text-sm text-gray-600">Bonjour, {{ auth.user?.name }}</span>
        <button
          @click="logout"
          class="text-sm text-gray-500 hover:text-red-600 transition-colors"
        >
          Déconnexion
        </button>
      </div>
    </header>

    <main class="max-w-4xl mx-auto py-12 px-6">
      <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
        <div class="text-5xl mb-4">
          SimasApp
        </div>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Bienvenue sur SimasApp</h2>
        <p class="text-gray-500">Vous êtes connecté en tant que <strong>{{ auth.user?.email }}</strong></p>
      </div>
    </main>
  </div>
</template>
