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

export interface Session extends MongoObject {
  user_uk: string;
  name?: string;
  background?: string;
  history: HistoryItem[];
  history_summary?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface ChoiceRequest {
  scenario_description: string;
  choice: Choice;
}
