<template>
  <div class="session-page">
    <div
      style="
        display: flex;
        flex-direction: column;
        gap: 8px;
        position: absolute;
        left: 32px;
        top: 32px;
      "
    >
      <a-button type="default" @click="onExitGame">退出游戏</a-button>
    </div>
    <a-card v-if="background" class="card">
      <h3>背景设定</h3>
      <div>{{ background }}</div>
    </a-card>
    <a-card v-else class="card">
      <h3>请输入背景设定</h3>
      <a-input v-model:value="inputBackground" placeholder="输入背景" />
      <a-button type="primary" @click="submitBackground" style="margin-top: 8px"
        >提交</a-button
      >
    </a-card>
    <div v-for="item in historyCards" :key="item.key" class="card">
      <a-card>
        <div>{{ item.description }}</div>
        <div style="margin-top: 8px; color: #888">
          你选择了：{{ item.choiceName }}
        </div>
      </a-card>
    </div>
    <a-card v-if="generateInProgress" class="card">
      <h3>正在生成下一场景...</h3>
    </a-card>
    <a-card v-if="currentScenario.description" class="card">
      <h3>{{ currentScenario.description }}</h3>
      <a-space direction="vertical" style="width: 100%">
        <a-button
          v-if="currentScenario"
          v-for="choice in currentScenario.choice_list"
          :key="choice.name"
          block
          @click="() => onMakeChoice(currentScenario.description, choice)"
          :title="choice.description"
        >
          {{ choice.name }}
        </a-button>
        <a-button
          type="dashed"
          block
          @click="showCustomChoiceModal = true"
          style="margin-top: 8px"
          >自定义选项</a-button
        >
      </a-space>
      <a-modal
        v-model:visible="showCustomChoiceModal"
        title="自定义选项"
        @ok="submitCustomChoice"
        @cancel="showCustomChoiceModal = false"
      >
        <a-input
          v-model:value="customChoiceName"
          placeholder="选项名称"
          style="margin-bottom: 8px"
        />
        <a-input v-model:value="customChoiceDesc" placeholder="选项描述" />
      </a-modal>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  getSession,
  getFirstScenario,
  makeChoice,
  getNextScenario,
} from "@/api/index.js";
import { message } from "ant-design-vue";
import { Choice, Scenario } from "@/types/index.js";

const route = useRoute();
const router = useRouter();
const session_uk = route.params.session_uk as string;
const background = ref("");
const inputBackground = ref("");
const historyCards = ref<any[]>([]);
const currentScenario = ref<Scenario>({
  description: "",
  choice_list: [],
});
const generateInProgress = ref(false);
const showCustomChoiceModal = ref(false);
const customChoiceName = ref("");
const customChoiceDesc = ref("");

const submitCustomChoice = async () => {
  if (!customChoiceName.value.trim() || !customChoiceDesc.value.trim()) {
    message.warning("请填写名称和描述");
    return;
  }
  showCustomChoiceModal.value = false;
  const customChoice = {
    name: customChoiceName.value,
    description: customChoiceDesc.value,
  };
  customChoiceName.value = "";
  customChoiceDesc.value = "";
  await onMakeChoice(currentScenario.value?.description || "", customChoice);
};

const fetchSession = async () => {
  try {
    const session = await getSession(session_uk);
    background.value = session.background || "";
    historyCards.value = (session.history || []).map(
      (item: any, idx: number) => ({
        key: idx,
        description: item.description,
        choiceName: item.choice?.name || item.choice || "无",
      }),
    );
  } catch (error) {
    message.error("获取会话失败");
  }

  setTimeout(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  }, 300);

  if (!currentScenario.value.description) {
    if (background.value) {
      generateInProgress.value = true;
      if (historyCards.value.length === 0) {
        try {
          const scenario = await getFirstScenario(session_uk, background.value);
          currentScenario.value = scenario;
        } catch (error) {
          message.error("获取初始场景失败");
        }
      } else {
        try {
          const scenario = await getNextScenario(session_uk);
          currentScenario.value = scenario;
        } catch (error) {
          message.error("获取当前场景失败");
        }
      }
      generateInProgress.value = false;
    } else {
      message.info("请先输入背景设定");
    }
  }
};

const onExitGame = () => {
  // 可根据需求跳转或清空状态
  message.info("已退出游戏");
  router.push("/");
};

const submitBackground = async () => {
  if (!inputBackground.value.trim()) {
    message.warning("请输入背景设定");
    return;
  }
  try {
    generateInProgress.value = true;
    const scenario = await getFirstScenario(session_uk, inputBackground.value);
    currentScenario.value = scenario;
  } catch (error) {
    message.error("提交背景失败");
  } finally {
    generateInProgress.value = false;
  }
};

const onMakeChoice = async (scenario_description: string, choice: Choice) => {
  try {
    generateInProgress.value = true;
    currentScenario.value = null; // 先清空当前场景，等待新场景加载
    await makeChoice(session_uk, scenario_description, choice);
    const nextScenario = getNextScenario(session_uk);
    historyCards.value.push({
      key: historyCards.value.length,
      description: scenario_description,
      choiceName: choice.name,
    });
    currentScenario.value = await nextScenario;
  } catch (error) {
    message.error("提交选择失败");
  } finally {
    // 滚动到页面底部，显示最新的场景和选择
    setTimeout(() => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    }, 300);
    generateInProgress.value = false;
  }
};

onMounted(fetchSession);
</script>

<style scoped>
.session-page {
  max-width: 700px;
  margin: 32px auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.card {
  width: 100%;
}
</style>
