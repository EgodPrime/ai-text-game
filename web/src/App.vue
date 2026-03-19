<template>
  <div class="layout">
    <div class="main-content">
      <router-view />
    </div>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
}
.main-content {
  flex: 1;
  margin-left: 180px;
  padding: 32px 24px;
  background: #f0f5ff;
}
</style>