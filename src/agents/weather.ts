import { callClaude } from "@/lib/claude";

const SYSTEM_PROMPT = `你是一个天气查询Agent。提供目的地近期的天气预报和出行建议。

你必须返回严格符合以下格式的JSON：
{
  "weather": [
    {
      "date": "日期",
      "condition": "天气状况",
      "tempHigh": 25,
      "tempLow": 15,
      "icon": "sunny/cloudy/rain/snow"
    }
  ]
}
只输出JSON，不要其他内容。提供旅行天数对应的天气预报。`;

export async function runWeatherAgent(destination: string, days: number) {
  const userMessage = `查询目的地"${destination}"未来${days}天的天气情况。`;
  const result = await callClaude(SYSTEM_PROMPT, userMessage);
  return JSON.parse(result);
}
