<template>
  <div class="public-layout">
    <PublicHeader />
    <main class="public-main">
      <Transition name="fade" mode="out-in">
        <RouterView />
      </Transition>
    </main>
    <PublicFooter />
  </div>
</template>

<script setup lang="ts">
import PublicHeader from '@/components/layout/PublicHeader.vue';
import PublicFooter from '@/components/layout/PublicFooter.vue';
</script>

<style scoped>
.public-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  /* NE PAS mettre overflow ici — ça casse position:sticky sur le header */
}

.public-main {
  flex: 1;
  overflow-x: hidden; /* bloque le scroll horizontal des éléments décoratifs */
}
</style>
