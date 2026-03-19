import express from "express";
import sessionRoutes from "./routes/sessionRoutes";
import scenarioRoutes from "./routes/scenarioRoutes";
import userRoutes from "./routes/userRoutes";

const app = express();
app.use(express.json());

app.use("/sessions", sessionRoutes);
app.use("/scenarios", scenarioRoutes);
app.use("/users", userRoutes);

app.get("/", (req, res) => {
  res.send("欢迎来到文本冒险游戏API！");
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
