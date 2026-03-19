import { Router } from "express";

import { ChoiceRequest, newHistoryItem, Session } from "../models/types";
import { db } from "../models/mongo_helper";
import { get_user_uk_from_request } from "../utils";
import {
  generate_next_scenario,
  generate_first_scenario,
  summarize_session,
} from "../lib/llm";

const router = Router();

router.post("/first/:session_uk", async (req, res) => {
  let user_uk: string;
  try {
    user_uk = get_user_uk_from_request(req);
  } catch (error) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { session_uk } = req.params;

  // background 作为请求体参数
  const { background } = req.body;
  if (!background) {
    return res.status(400).json({ error: "Background is required" });
  }

  const sessions = db.collection("sessions");
  let session_doc = await sessions.findOne({ unique_key: session_uk });
  if (!session_doc) {
    return res.status(404).json({ error: "无此游戏会话" });
  }
  if (session_doc.user_uk !== user_uk) {
    return res.status(403).json({ error: "您没有权限访问此游戏会话" });
  }

  // 如果 session 没有 background，则更新它
  if (!session_doc.background) {
    await sessions.updateOne(
      { unique_key: session_uk },
      { $set: { background } },
    );
  }

  try {
    const scenario = await generate_first_scenario(session_doc as Session);
    return res.json(scenario);
  } catch (error) {
    return res.status(500).json({ error: "生成初始场景失败" });
  }
});

router.post("/choice/:session_uk", async (req, res) => {
  let user_uk: string;
  try {
    user_uk = get_user_uk_from_request(req);
  } catch (error) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { session_uk } = req.params;
  const { scenario_description, choice } = req.body as ChoiceRequest;
  if (!scenario_description || !choice) {
    return res.status(400).json({ error: "场景描述和选择是必需的" });
  }

  const sessions = db.collection("sessions");
  let session_doc = await sessions.findOne({ unique_key: session_uk });
  if (!session_doc) {
    return res.status(404).json({ error: "无此游戏会话" });
  }
  if (session_doc.user_uk !== user_uk) {
    return res.status(403).json({ error: "您没有权限访问此游戏会话" });
  }

  session_doc.history.push(newHistoryItem(scenario_description, choice));

  await sessions.updateOne(
    { unique_key: session_uk },
    { $set: { history: session_doc.history } },
  );

  await summarize_session(session_doc as Session);

  res.json({ message: "已记录玩家选择" });
});

router.get("/next/:session_uk", async (req, res) => {
  let user_uk: string;
  try {
    user_uk = get_user_uk_from_request(req);
  } catch (error) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { session_uk } = req.params;

  const sessions = db.collection("sessions");
  let session_doc = await sessions.findOne({ unique_key: session_uk });
  if (!session_doc) {
    return res.status(404).json({ error: "无此游戏会话" });
  }
  if (session_doc.user_uk !== user_uk) {
    return res.status(403).json({ error: "您没有权限访问此游戏会话" });
  }

  try {
    const scenario = await generate_next_scenario(session_doc as Session);
    return res.json(scenario);
  } catch (error) {
    return res.status(500).json({ error: "生成下一个场景失败" });
  }
});

export default router;
