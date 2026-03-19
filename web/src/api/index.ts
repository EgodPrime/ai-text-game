import { Choice, Scenario, Session } from "@/types/index.js";
import { message } from "ant-design-vue";
import axios from "axios";

// 自动在请求头中添加 Token
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 统一处理 401 错误，自动跳转到登录页
axios.interceptors.response.use(
  (response) => response, // 成功直接返回
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token 过期或无效
      message.error("登录状态错误，请尝试重新登录");

      // 清除无效 Token
      localStorage.removeItem("token");
      localStorage.removeItem("username");

      // 跳转到登录页
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

// ========== 用户相关 ==========
export async function register(username: string, password: string) {
  return axios.post("/api/users/register", { username, password });
}

export async function login(
  username: string,
  password: string,
): Promise<{ token: string }> {
  const res = await axios.post("/api/users/login", { username, password });
  return res.data;
}

// ========== 会话相关 ==========
export async function createSession(
  name: string,
): Promise<{ session_uk: string }> {
  const res = await axios.post("/api/sessions/create", { name });
  return res.data;
}

export async function listSessions(): Promise<Session[]> {
  const res = await axios.get("/api/sessions/list");
  return res.data;
}

export async function getSession(session_uk: string): Promise<Session> {
  const res = await axios.get(`/api/sessions/get_session/${session_uk}`);
  return res.data;
}

export async function deleteSession(
  session_uk: string,
): Promise<{ message: string }> {
  const res = await axios.post(`/api/sessions/delete/${session_uk}`);
  return res.data;
}

// ========== 场景相关 ==========
/**  // background 作为请求体参数
  const { background } = req.body;
  if (!background) {
    return res.status(400).json({ error: 'Background is required' });
  } */
export async function getFirstScenario(
  session_uk: string,
  background: string,
): Promise<Scenario> {
  const res = await axios.post(`/api/scenarios/first/${session_uk}`, {
    background,
  });
  return res.data;
}

export async function makeChoice(
  session_uk: string,
  scenario_description: string,
  choice: Choice,
): Promise<{ message: string }> {
  const res = await axios.post(`/api/scenarios/choice/${session_uk}`, {
    scenario_description,
    choice,
  });
  return res.data;
}

export async function getNextScenario(session_uk: string): Promise<Scenario> {
  const res = await axios.get(`/api/scenarios/next/${session_uk}`);
  return res.data;
}
