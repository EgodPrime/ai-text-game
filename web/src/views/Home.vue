<template>
  <div class="home">
    <h1>会话列表</h1>
    <ul>
      <li v-for="session in sessions" :key="session._id">
        {{ session.name }}
      </li>
    </ul>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { onUnmounted } from 'vue';
import { listSessions } from '@/api/index.js';
import { message } from 'ant-design-vue';

const sessions = ref<any[]>([]);

const fetchSessions = async () => {
    try {
        const response = await listSessions();
        sessions.value = response.data;
    } catch (error) {
        message.error('获取会话列表失败');
    }
};

let timer: ReturnType<typeof setInterval>|null = null;

onMounted(() => {
  fetchSessions();
  timer = setInterval(fetchSessions, 5000);
});

onUnmounted(() => {
    if (timer) {
        clearInterval(timer);
    }
});


</script>

<style scoped>
.home {
  max-width: 600px;
  margin: 0 auto;
}
</style>
