import { callClaude } from "@/lib/claude";
import type { Attraction, PriceBreakdown, WeatherInfo, FoodRecommendation } from "@/lib/types";

const SYSTEM_PROMPT = `你是一个旅游攻略汇总Agent。综合各Agent的分析结果，生成一份完整的旅行攻略。

你必须返回严格符合以下格式的JSON：
{
  "summary": "综合攻略摘要，200字以内，用中文",
  "tips": ["实用建议1", "建议2", "建议3"]
}
只输出JSON，不要其他内容。`;

export async function runSummaryAgent(
  destination: string,
  attractions: Attraction[],
  priceBreakdown: PriceBreakdown[],
  weather: WeatherInfo[],
  food: FoodRecommendation[]
) {
  const userMessage = `
目的地：${destination}

景点推荐：${JSON.stringify(attractions, null, 2)}

预算分析：${JSON.stringify(priceBreakdown, null, 2)}

天气预报：${JSON.stringify(weather, null, 2)}

美食推荐：${JSON.stringify(food, null, 2)}

请综合以上信息，生成最终攻略。`;

  const result = await callClaude(SYSTEM_PROMPT, userMessage);
  return JSON.parse(result);
}
