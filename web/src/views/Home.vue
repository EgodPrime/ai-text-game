<template>
  <div class="home">
    <div class="header">
      <a-button type="primary" @click="showCreateModal">新建会话</a-button>
    </div>
    <a-table
      :data-source="sessions"
      :columns="columns"
      rowKey="unique_key"
      bordered
      style="width: 100vw"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'actions'">
          <a-space>
            <a-button type="primary" @click="enterSession(record)"
              >进入</a-button
            >
            <a-button type="danger" @click="deleteSession(record)"
              >删除</a-button
            >
          </a-space>
        </template>
      </template>
    </a-table>
    <a-modal
      v-model:visible="createVisible"
      title="新建会话"
      @ok="handleCreate"
    >
      <a-input v-model:value="createName" placeholder="请输入会话名称" />
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from "vue";
import {
  listSessions,
  createSession,
  deleteSession as apiDeleteSession,
} from "@/api/index.js";
import { message, Modal } from "ant-design-vue";
import { useRouter } from "vue-router";

const sessions = ref<any[]>([]);
const router = useRouter();

const columns = [
  { title: "会话ID", dataIndex: "unique_key", key: "unique_key" },
  {
    title: "名称",
    dataIndex: "name",
    key: "name",
    customRender: ({ record }: any) => record.name || "无名称",
  },
  {
    title: "背景",
    dataIndex: "background",
    key: "background",
    customRender: ({ record }: any) => record.background || "暂无背景",
  },
  { title: "操作", key: "actions" },
];

const fetchSessions = async () => {
  try {
    const data = await listSessions();
    sessions.value = Array.isArray(data) ? data : [];
  } catch (error) {
    message.error("获取会话列表失败");
  }
};

const createVisible = ref(false);
const createName = ref("");

const showCreateModal = () => {
  createVisible.value = true;
  createName.value = "";
};

const handleCreate = async () => {
  if (!createName.value.trim()) {
    message.warning("请输入会话名称");
    return false;
  }
  try {
    await createSession(createName.value);
    message.success("创建成功");
    createVisible.value = false;
    fetchSessions();
  } catch (error) {
    message.error("创建会话失败");
  }
};

const enterSession = (record: any) => {
  router.push({ path: `/session/${record.unique_key}` });
};

const deleteSession = async (record: any) => {
  Modal.confirm({
    title: "确认删除",
    content: "确定要删除该会话吗？",
    onOk: async () => {
      try {
        await apiDeleteSession(record.unique_key);
        message.success("删除成功");
        fetchSessions();
      } catch (error) {
        message.error("删除失败");
      }
    },
  });
};

let timer: ReturnType<typeof setInterval> | null = null;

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
  width: 100vw;
  min-width: 100vw;
  margin: 0;
  background: #fff;
  padding: 24px 0;
  border-radius: 8px;
  box-shadow: 0 2px 8px #f0f1f2;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.header {
  width: 100vw;
  display: flex;
  justify-content: flex-start;
  margin-bottom: 16px;
  padding-left: 24px;
}
</style>
