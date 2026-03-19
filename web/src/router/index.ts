import { createRouter, createWebHistory, RouteRecordRaw } from "vue-router";

import Login from "@/views/Login.vue";

import Home from "@/views/Home.vue";
import Session from "@/views/Session.vue";

const routes: RouteRecordRaw[] = [
  { path: "/login", name: "Login", component: Login },
  { path: "/", name: "Home", component: Home, meta: { requiresAuth: true } },
  {
    path: "/session/:session_uk",
    name: "Session",
    component: Session,
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token");

  // 1. 如果目标页面需要认证，且没 Token -> 去登录页
  if (to.meta.requiresAuth && !token) {
    next({ path: "/login", query: { redirect: to.fullPath } });
  }
  // 2. 如果目标页面是登录页，但已经有 Token -> 踢回首页 (避免重复登录)
  else if (to.path === "/login" && token) {
    next("/");
  }
  // 3. 其他情况放行
  else {
    next();
  }
});

export default router;
