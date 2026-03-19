// 数据模型，参考 frontend/src/types/index.ts
import { ObjectId } from "mongodb";

export interface Choice {
  name: string;
  description: string;
}

export interface Scenario {
  description: string;
  choice_list: Choice[];
}

export interface HistoryItem {
  description: string;
  choice: Choice;
  created_at: string;
}

export function newHistoryItem(
  description: string,
  choice: Choice,
): HistoryItem {
  return {
    description,
    choice,
    created_at: new Date().toISOString(),
  };
}

export interface MongoObject {
  _id?: ObjectId;
  // 基于uuid4自动生成的唯一标识符
  unique_key: string;
  created_at: string;
}

export interface User extends MongoObject {
  username: string;
  password_hash: string;
  last_login_at?: string;
}

export function newUser(username: string, password_hash: string): User {
  return {
    unique_key: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    username,
    password_hash,
  };
}

export interface Session extends MongoObject {
  user_uk: string;
  name?: string;
  background?: string;
  history: HistoryItem[];
  history_summary?: string;
}

export function newSession(user_uk: string, name?: string): Session {
  return {
    unique_key: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    user_uk,
    name,
    history: [],
    history_summary: undefined,
  };
}

export function dumpSessionHistory(session: Session): string {
  let text = `游戏背景: ${session.background}\n\n`;
  session.history.forEach((item, index) => {
    text += `场景 ${index + 1}:\n`;
    text += `${item.description}\n`;
    text += `玩家选择: ${item.choice.name} - ${item.choice.description}\n\n`;
  });
  return text;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface ChoiceRequest {
  scenario_description: string;
  choice: Choice;
}
