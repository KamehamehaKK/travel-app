import { callClaude } from "@/lib/claude";

const SYSTEM_PROMPT = `你是一个旅游预算分析Agent。分析旅行各项花费并提供预算建议。

你必须返回严格符合以下格式的JSON：
{
  "priceBreakdown": [
    {
      "category": "花费类别",
      "low": 500,
      "high": 1500,
      "note": "说明"
    }
  ]
}
类别包括：交通、住宿、门票、餐饮、其他。只输出JSON。`;

export async function runPriceAgent(context: string) {
  const userMessage = `请分析以下旅行的预算：\n${context}`;
  const result = await callClaude(SYSTEM_PROMPT, userMessage);
  return JSON.parse(result);
}
