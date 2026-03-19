import { Router } from 'express';
import { hash_password, verify_password, generate_token } from '../utils';

import { db } from '../models/mongo_helper';
import { User, newUser } from '../models/types';
const router = Router();

router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const users = db.collection('users');

  // 检查用户名是否已存在
  const existingUser = await users.findOne({ username });
  if (existingUser) {
    return res.status(400).json({ error: '用户已存在' });
  }
  // 创建新用户
  const password_hash = hash_password(password);
  const user: User = newUser(username, password_hash);
  await users.insertOne(user);

  res.status(201).json({ message: '注册成功' });

});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const users = db.collection('users');

  // 查找用户
  const user = await users.findOne({ username });
  if (!user) {
    return res.status(400).json({ error: '用户不存在' });
  }

  // 验证密码
  const isValid = verify_password(password, user.password_hash);
  if (!isValid) {
    return res.status(400).json({ error: '密码错误' });
  }

  // 生成永久JWT
  const token = generate_token(user.unique_key);
  res.json({ token });
});


export default router;
