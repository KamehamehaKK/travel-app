// === LLM Client — DeepSeek (OpenAI 兼容) ===

export interface ToolDef {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export interface Message {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  tool_call_id?: string;
  tool_calls?: Array<{
    id: string;
    type: "function";
    function: { name: string; arguments: string };
  }>;
  // DeepSeek thinking mode: must pass back reasoning_content verbatim
  reasoning_content?: string;
}

export interface LLMResponse {
  content: string | null;
  toolCalls: Array<{ id: string; name: string; arguments: string }>;
  finishReason: "stop" | "tool_calls" | "length";
  reasoning_content?: string;
}

export async function chatCompletion(
  model: string,
  messages: Message[],
  tools?: ToolDef[],
  maxTokens = 4096
): Promise<LLMResponse> {
  const apiKey = process.env.DEEPSEEK_API_KEY || process.env.ANTHROPIC_API_KEY;
  const baseUrl = process.env.LLM_BASE_URL || "https://api.deepseek.com";

  if (!apiKey) {
    console.warn("No API key — using mock");
    return mockResponse(messages);
  }

  const body: Record<string, unknown> = {
    model,
    messages,
    max_tokens: maxTokens,
    temperature: 0.7,
  };
  if (tools?.length) { body.tools = tools; }

  const res = await fetch(`${baseUrl}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`LLM error ${res.status}: ${err}`);
  }

  const data = await res.json();
  const msg = data.choices[0].message;

  const rawToolCalls = (msg.tool_calls || []).map(
    (tc: { id: string; function: { name: string; arguments: string } }) => ({
      id: tc.id,
      name: tc.function.name,
      arguments: tc.function.arguments,
    })
  );

  return {
    content: msg.content || null,
    toolCalls: rawToolCalls,
    finishReason: (msg.finish_reason || data.choices[0].finish_reason || "stop") as "stop" | "tool_calls" | "length",
    reasoning_content: msg.reasoning_content || undefined,
  };
}

// === DeepSeek simple call (mirrors callClaude interface) ===
export async function callDeepSeek(systemPrompt: string, userMessage: string): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    console.warn("DEEPSEEK_API_KEY not set — using mock response");
    return getDeepSeekMock(systemPrompt);
  }

  try {
    const res = await chatCompletion("deepseek-v4-pro", [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ]);
    return res.content || "";
  } catch (err) {
    console.error("DeepSeek API error, falling back to mock:", err);
    return getDeepSeekMock(systemPrompt);
  }
}

// === Mock ===
const MOCK_IMG = "https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=800&h=1000&fit=crop";

function getDeepSeekMock(systemPrompt: string): string {
  if (systemPrompt.includes("行程规划Agent")) {
    return JSON.stringify({
      days: [
        { day: 1, items: [
          { type: "attraction", name: "热门景点A", description: "早上人少适合拍照", timeOfDay: "上午" },
          { type: "food", name: "当地特色火锅", description: "午餐品尝地道美食", timeOfDay: "中午" },
          { type: "attraction", name: "示例景点B", description: "下午文化之旅", timeOfDay: "下午" },
          { type: "food", name: "网红小吃街", description: "晚餐逛吃夜市", timeOfDay: "晚上" },
        ]},
        { day: 2, items: [
          { type: "attraction", name: "示例景点A", description: "清晨登山看日出", timeOfDay: "上午" },
          { type: "food", name: "百年老店点心", description: "午餐品尝老字号", timeOfDay: "中午" },
          { type: "attraction", name: "隐藏景点C", description: "下午深度探索", timeOfDay: "下午" },
          { type: "food", name: "地道夜市排档", description: "晚餐体验当地夜生活", timeOfDay: "晚上" },
        ]},
      ],
    });
  }
  if (systemPrompt.includes("旅游景点推荐Agent")) {
    return JSON.stringify({
      attractions: [
        { name: "热门景点A", rating: 4.9, description: "城市地标，必打卡第一名", suggestedDuration: "3-4小时", price: "¥80", imageUrl: MOCK_IMG },
        { name: "示例景点B", rating: 4.7, description: "历史文化名胜，千年古迹", suggestedDuration: "2-3小时", price: "¥45", imageUrl: MOCK_IMG },
        { name: "隐藏景点C", rating: 4.6, description: "本地人私藏的绝美景点", suggestedDuration: "1-2小时", price: "免费", imageUrl: MOCK_IMG },
        { name: "网红打卡地D", rating: 4.5, description: "拍照出片率100%", suggestedDuration: "2小时", price: "¥30", imageUrl: MOCK_IMG },
        { name: "主题乐园E", rating: 4.4, description: "亲子游首选，互动体验丰富", suggestedDuration: "5-6小时", price: "¥200", imageUrl: MOCK_IMG },
        { name: "自然风景区F", rating: 4.3, description: "远离喧嚣，回归自然", suggestedDuration: "4小时", price: "¥55", imageUrl: MOCK_IMG },
      ],
    });
  }
  if (systemPrompt.includes("美食推荐Agent")) {
    return JSON.stringify({
      food: [
        { name: "当地特色火锅", category: "正餐", avgPrice: "¥80/人", description: "老字号", imageUrl: MOCK_IMG },
        { name: "网红小吃街", category: "小吃", avgPrice: "¥30/人", description: "各地特色小吃", imageUrl: MOCK_IMG },
        { name: "百年老店点心", category: "甜点", avgPrice: "¥25/人", description: "传统手艺，每日现做", imageUrl: MOCK_IMG },
        { name: "地道夜市排档", category: "小吃", avgPrice: "¥40/人", description: "烟火气十足", imageUrl: MOCK_IMG },
      ],
    });
  }
  return JSON.stringify({ summary: "mock fallback", tips: [] });
}

function mockResponse(messages: Message[]): LLMResponse {
  const systemMsg = messages.find((m) => m.role === "system")?.content || "";
  const mockContent = getDeepSeekMock(systemMsg);
  return { content: mockContent, toolCalls: [], finishReason: "stop" };
}
