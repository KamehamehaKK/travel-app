import { create_agent, type Agent } from "./base";
import { searchFlights } from "@/lib/aviationstack";

export interface TravelOption {
  id: string;
  transport: string;
  icon: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  price: string;
  provider: string;
  source: "api" | "ai-estimate";
  pros: string;
  cons: string;
  departAirport?: string;
  arriveAirport?: string;
  departTerminal?: string;
  arriveTerminal?: string;
}

const SYSTEM_PROMPT = `你是"智选出行Agent"，专业的出行规划助手。

## 任务
根据用户提供的出发地和目的地，生成高铁和大巴出行方案。

## 规则
- 只生成高铁/火车和大巴方案，绝对不要生成任何航班数据
- 高铁方案基于中国铁路网络知识生成（source="ai-estimate"），2-3个
- 大巴方案仅短途推荐（source="ai-estimate"），1-2个
- 距离 > 800km 不推荐大巴
- 时刻和价格合理估算

## 输出格式（只返回 JSON）
{
  "options": [
    { "transport": "飞机", "icon": "✈️", "departTime": "...", "arriveTime": "...", "duration": "...", "price": "...", "provider": "...", "source": "api", "pros": "速度最快", "cons": "需提前到机场" }
  ]
}
只返回 JSON，不要其他文字。`;

let agent: Agent | null = null;

function getAgent(): Agent {
  if (!agent) {
    agent = create_agent({
      name: "智选出行Agent",
      model: process.env.LLM_MODEL || "deepseek-chat",
      systemPrompt: SYSTEM_PROMPT,
      memory: false,
      maxTokens: 4096,
    });
  }
  return agent;
}

function extractJSON(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("{")) return trimmed;
  const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (match) return match[1].trim();
  const braceMatch = trimmed.match(/\{[\s\S]*\}/);
  if (braceMatch) return braceMatch[0];
  return trimmed;
}

export async function planTrip(
  departure: string,
  destination: string,
  date: string
): Promise<TravelOption[]> {
  const results: TravelOption[] = [];

  // 1. 获取真实航班（直接保留，不经过 AI）
  try {
    const flights = await searchFlights(departure, destination, date);
    for (const f of flights) {
      results.push({
        id: f.id,
        transport: f.transport,
        icon: f.icon,
        departTime: f.departTime,
        arriveTime: f.arriveTime,
        duration: f.duration,
        price: f.price,
        provider: `${f.airline} ${f.flightNumber}`,
        source: "api",
        pros: "速度最快",
        cons: "需提前到机场",
        departAirport: f.departAirport,
        arriveAirport: f.arriveAirport,
        departTerminal: f.departTerminal,
        arriveTerminal: f.arriveTerminal,
      });
    }
  } catch (err) {
    console.error("Flight search failed:", err);
  }

  // 2. DeepSeek 生成高铁+大巴（不含航班）
  const agent = getAgent();
  agent.clearMemory();

  const flightSummary = results.length > 0
    ? `\n注意：已通过API获取到${results.length}个真实航班，你只需要生成高铁和大巴方案。绝对不要生成任何航班数据。`
    : "\n注意：未获取到航班数据。你只需要生成高铁和大巴方案。绝对不要生成任何航班数据。";

  const result = await agent.run(
    `出发地：${departure}，目的地：${destination}，日期：${date}。${flightSummary}`
  );

  // 3. 解析 AI 生成的地面交通方案
  try {
    const json = extractJSON(result);
    const parsed = JSON.parse(json);
    const raw: unknown[] = parsed.options || [];
    let id = results.length + 1;
    for (const o of raw) {
      const opt = o as Record<string, string>;
      results.push({
        id: String(id++),
        transport: opt.transport || "未知",
        icon: opt.icon || "🚗",
        departTime: opt.departTime || "",
        arriveTime: opt.arriveTime || "",
        duration: opt.duration || "",
        price: opt.price || "",
        provider: opt.provider || "",
        source: "ai-estimate",
        pros: opt.pros || "",
        cons: opt.cons || "",
      });
    }
  } catch (err) {
    console.error("Failed to parse AI response:", err);
  }

  return results;
}
