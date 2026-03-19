import OpenAI from "openai";
import { get_config } from "../utils";
import { Scenario, Session, dumpSessionHistory } from "../models/types";

const config = get_config();
const llmConfig = config.llm as {
  model: string;
  base_url: string;
  api_key: string;
};
const model = config.model as string;

const openai = new OpenAI({
  baseURL: llmConfig.base_url as string,
  apiKey: llmConfig.api_key as string,
});

const OUTPUT_CONSTRAINTS = `## 输出约束
你的输出应该是一个JSON对象，包含以下字段：
{
    "description": "场景的详细描述，应该生动有趣，能够吸引玩家的兴趣。",
    "choice_list": [
        {
            "name": "选项的名称，应该简短有力，能够吸引玩家的注意。",
            "description": "选项的描述，应该简要说明这个选项会带来什么样的结果或后果。"
        },
        ...
    ]
}

**请确保你的输出严格遵守上述格式要求，输出必须是一个合法的JSON对象，不能包含任何多余的文本或格式。
`;

export async function generate_response(prompt: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model,
    messages: [{ role: "user", content: prompt }],
  });
  const res = response.choices[0].message.content;
  if (!res) {
    throw new Error("No response from LLM");
  }
  return res;
}

async function generate_scenario(prompt: string): Promise<Scenario> {
  while (true) {
    try {
      const response = await generate_response(prompt);
      const scenario = JSON.parse(response);
      return scenario as Scenario;
    } catch (e) {
      console.error(`生成场景失败，错误信息：${e}，正在重试...`);
    }
  }
}

export async function generate_first_scenario(
  session: Session,
): Promise<Scenario> {
  const prompt = `
    ## 任务
    你是一个游戏设计师，负责为一个基于文本的冒险游戏生成场景。你需要基于玩家提供的背景生成一个有趣的初始场景描述，并提供多个选项，每个选项都应该有一个名称和一个简短的描述。请确保场景描述生动有趣，选项具有吸引力。
    
    ${OUTPUT_CONSTRAINTS}

    ## 输入
    游戏的背景是：${session.background}
    `;

  return await generate_scenario(prompt);
}

export async function generate_next_scenario(
  session: Session,
): Promise<Scenario> {
  const prompt = `
    ## 任务
    你是一个游戏设计师，负责为一个基于文本的冒险游戏生成场景。你需要基于玩家提供的游戏历史生成一个有趣的后续场景描述，并提供多个选项，每个选项都应该有一个名称和一个简短的描述。请确保场景描述生动有趣，选项具有吸引力。
    
    ${OUTPUT_CONSTRAINTS}

    ## 输入
    游戏的背景是：${session.background}
    游戏的历史是：${session.history_summary}
    最新的事件是: ${session.history[session.history.length - 1].description}，玩家选择了${session.history[session.history.length - 1].choice.name}
    `;

  return await generate_scenario(prompt);
}

export async function summarize_session(session: Session): Promise<string> {
  const prompt = `
    ## 任务
    你是一个游戏设计师，负责为一个基于文本的冒险游戏生成一个摘要。请根据玩家提供的游戏历史生成一个简短的摘要，概括玩家在游戏中经历的主要事件和做出的关键选择。请确保摘要清晰、简洁，并能够准确反映玩家的游戏经历。

    ## 输出约束
    你的输出应该是一个字符串，包含游戏的摘要。请确保输出不包含任何多余的文本或格式。

    ## 输入
    游戏的历史是：${dumpSessionHistory(session)}
    `;

  return await generate_response(prompt);
}
