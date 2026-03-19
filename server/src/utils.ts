// project_root/src/utils.ts
import bcrypt from "bcrypt-ts";
import jwt from "jsonwebtoken";
import toml from "@iarna/toml";
import * as fs from "fs";

import * as path from "path";

const PROJECT_ROOT = path.resolve(__dirname, "..");
const CONFIG_PATH = path.join(PROJECT_ROOT, "config.toml");

export function hash_password(password: string) {
  password = bcrypt.hashSync(password, 5);
  return password;
}

export function verify_password(password: string, password_hash: string) {
  return bcrypt.compareSync(password, password_hash);
}

export function generate_token(user_uk: string) {
  const secretKey = "kb310";
  const token = jwt.sign({ user_id: user_uk }, secretKey, {
    algorithm: "HS256",
  });
  return token;
}

export function get_token_from_request(req: any) {
  const token = req.headers["authorization"];
  if (!token) {
    throw new Error("Authorization token is missing");
  }
  return token.replace("Bearer ", "");
}

export function get_user_uk_from_token(token: string) {
  try {
    const payload = jwt.verify(token, "kb310", { algorithms: ["HS256"] }) as {
      user_id: string;
    };
    return payload.user_id;
  } catch (error) {
    throw new Error("Invalid token");
  }
}

export function get_user_uk_from_request(req: any) {
  try {
    const token = get_token_from_request(req);
    return get_user_uk_from_token(token);
  } catch (error) {
    throw new Error("Invalid request");
  }
}

export function get_config() {
  const configContent = fs.readFileSync(CONFIG_PATH, "utf-8");
  const config = toml.parse(configContent);
  return config;
}
