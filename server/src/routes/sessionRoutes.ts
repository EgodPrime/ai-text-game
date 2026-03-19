import { Router } from "express";
import { newSession } from "../models/types";
import { db } from "../models/mongo_helper";
import { get_user_uk_from_request } from "../utils";
import { Session } from "openai/resources/beta/realtime.js";
const router = Router();

router.post("/create", async (req, res) => {
  let user_uk: string;
  try {
    user_uk = get_user_uk_from_request(req);
  } catch (error) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  let { name } = req.body;
  if (!name) {
    name = "未命名会话";
  }
  const session = newSession(user_uk, name);
  const sessions = db.collection("sessions");
  try {
    await sessions.insertOne(session);
    res.json({ session_uk: session.unique_key });
  } catch (error) {
    res.status(500).json({ error: "创建游戏会话失败" });
  }
});

router.get("/list", async (req, res) => {
  let user_uk: string;
  try {
    user_uk = get_user_uk_from_request(req);
  } catch (error) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const sessions = db.collection("sessions");
  const sessionList = await sessions.find({ user_uk }).toArray();
  res.json(sessionList as Session[]);
});

router.get("/get_session/:session_uk", async (req, res) => {
  const user_uk = get_user_uk_from_request(req);
  const { session_uk } = req.params;
  const sessions = db.collection("sessions");
  const session = await sessions.findOne({ unique_key: session_uk });
  if (!session) {
    return res.status(404).json({ error: "该游戏会话不存在" });
  }
  if (session.user_uk !== user_uk) {
    return res.status(403).json({ error: "您没有权限访问该游戏会话" });
  }
  res.json(session);
});

router.post("/delete/:session_uk", async (req, res) => {
  const user_uk = get_user_uk_from_request(req);
  const { session_uk } = req.params;
  const sessions = db.collection("sessions");
  const session = await sessions.findOne({ unique_key: session_uk });
  if (!session) {
    return res.status(404).json({ error: "该游戏会话不存在" });
  }
  if (session.user_uk !== user_uk) {
    return res.status(403).json({ error: "您没有权限删除该游戏会话" });
  }
  await sessions.deleteOne({ unique_key: session_uk });
  res.json({ message: "游戏会话已删除" });
});

export default router;
