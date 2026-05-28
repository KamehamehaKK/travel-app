import { callDeepSeek } from "@/lib/llm";
import type { Attraction, FoodRecommendation, DayPlan } from "@/lib/types";

const SYSTEM_PROMPT = `你是一个专业的行程规划Agent。根据用户选择的景点、美食和天数，规划每天的具体行程。

你必须返回严格符合以下格式的JSON：
{
  "days": [
    {
      "day": 1,
      "items": [
        { "type": "attraction", "name": "景点名称", "description": "安排理由", "timeOfDay": "上午" },
        { "type": "food", "name": "美食名称", "description": "安排理由", "timeOfDay": "中午" },
        { "type": "attraction", "name": "景点名称", "description": "安排理由", "timeOfDay": "下午" },
        { "type": "food", "name": "美食名称", "description": "安排理由", "timeOfDay": "晚上" }
      ]
    }
  ]
}

规划原则：
- 每天安排2-3个景点 + 1-2个美食，合理搭配
- 考虑地理位置邻近性，避免来回奔波
- 每天最早从上午开始，最晚到晚上
- timeOfDay 只能取 "上午"、"中午"、"下午"、"晚上"
- 每个景点/美食都要有简短的安排理由

只输出JSON，不要其他内容。`;

export async function runTripPlanAgent(
  destination: string,
  days: number,
  attractions: Attraction[],
  foods: FoodRecommendation[]
): Promise<{ days: DayPlan[] }> {
  const userMessage = `
目的地：${destination}
天数：${days}天

用户收藏的景点：
${JSON.stringify(attractions, null, 2)}

用户收藏的美食：
${JSON.stringify(foods, null, 2)}

请根据以上信息规划${days}天的详细行程。`;

  const result = await callDeepSeek(SYSTEM_PROMPT, userMessage);
  return JSON.parse(result);
}
