import type { ToolDefinition, Message, ContentBlock } from "@/agents/types";

const CLAUDE_API_URL = "https://api.anthropic.com/v1/messages";

interface ClaudeRequest {
  model: string;
  max_tokens: number;
  system: string;
  messages: Message[];
  tools?: ToolDefinition[];
}

export async function callClaude(
  systemPrompt: string,
  userMessage: string,
  conversationHistory: Message[] = []
): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.warn("ANTHROPIC_API_KEY not set — using mock response");
    return getMockResponse(systemPrompt);
  }

  const messages: Message[] = [
    ...conversationHistory,
    { role: "user", content: userMessage },
  ];

  const body: ClaudeRequest = {
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    system: systemPrompt,
    messages,
  };

  const response = await fetch(CLAUDE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Claude API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  return data.content[0].text;
}

// Claude API with Tool Calling support — returns full content blocks
export async function callClaudeWithTools(
  systemPrompt: string,
  messages: Message[],
  tools: ToolDefinition[],
  model = "claude-sonnet-4-6",
  maxTokens = 4096
): Promise<{ content: ContentBlock[]; stopReason: string }> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.warn("ANTHROPIC_API_KEY not set — using mock response");
    return {
      content: [{ type: "text", text: getMockResponse(systemPrompt) }],
      stopReason: "end_turn",
    };
  }

  const body: ClaudeRequest = {
    model,
    max_tokens: maxTokens,
    system: systemPrompt,
    messages,
    tools,
  };

  const response = await fetch(CLAUDE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Claude API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  return {
    content: data.content as ContentBlock[],
    stopReason: data.stop_reason as string,
  };
}

// === Mock Responses ===

function getMockResponse(systemPrompt: string): string {
  // Match by unique agent role identifiers to avoid cross-matching
  if (systemPrompt.includes("出行规划") || systemPrompt.includes("交通方案")) {
    return JSON.stringify({
      trains: [
        { transport: "高铁", icon: "🚄", departTime: "08:30", arriveTime: "13:00", duration: "4h30min", price: "¥550", provider: "G123次", pros: "准时舒适", cons: "需提前到站" },
        { transport: "高铁", icon: "🚄", departTime: "14:00", arriveTime: "18:30", duration: "4h30min", price: "¥520", provider: "G456次", pros: "下午出发", cons: "到达较晚" },
      ],
      buses: [
        { transport: "大巴", icon: "🚌", departTime: "09:00", arriveTime: "15:00", duration: "6h", price: "¥150", provider: "省际客运", pros: "价格最低", cons: "耗时较长" },
      ],
    });
  }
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
        { name: "热门景点A", rating: 4.9, description: "城市地标，必打卡第一名", suggestedDuration: "3-4小时", price: "¥80", imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuD-YOusrlOE_nM9S4OWCoS_8EgOFHZuZFgiFinQ0l1EHmYMc8ZaTHrDQ8_BQmU53BKZm1heEa-Qu_uMeXhuwlbpY8mIb1ATzyBvspXLJOZzKEitTb5trIJbaUPxEk76KmwzUjMzNiK4Ik5UXJ9yx2W1acmQl2c8JVs4N2HsjuMnl317i4sl_BDdXXOWy3_o3DC2aubcweZLUbak4J7uVnWD6qiMY3IssdxHVG0_qA-BQeS0xLYu8Bt0YYvLnDLHYh79OSdRml8fAw" },
        { name: "示例景点B", rating: 4.7, description: "历史文化名胜，千年古迹", suggestedDuration: "2-3小时", price: "¥45", imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBbVHVd2Pg_8KQLn6J-l7bqjV1VexIX9fRRiSWdBfIDShtiM4D4Qp13hq_DS1dejTHeE3_xivie5uEw5bqX32MF9vAC85_73lxhCw4hoj-AZO39x4ugtdRJoYVOTX-ugs-ontuKiF3KxWC6jiOxFnSPXs-tWIZe0EThYxDlkxkuydzRwVGQE-d_lE7iFKRbOEdVpqx-7wmuC1KFNNbvzr9agZv5DXYwMk3pF16ovapPiinUH0UbbQfKDvdk8tgJj-hltebz5UGCGQ" },
        { name: "隐藏景点C", rating: 4.6, description: "本地人私藏的绝美景点", suggestedDuration: "1-2小时", price: "免费", imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCCN5JCpiEc_37p6QQx_CPgw3fmCcJG5qnpbTNbCvjo-7vIQpOWOxzjnyLO4QJ54HmxICOcS4F3mf_cUF5txm1DoCsSL_bGK8xStp38fIEZWdvR8T_EPXzcRRn78wIB0LUiZRjPR-oiiYS7iIYKpYVG43j3Ldya0CLyYppWcgUVdvNLtUHXoq4GYiOR8uLEz0xHnD2wb22RmnVv0ibplXglKPUTThePIloxVw8ExVaYWfvv8B0WRXyQdbjaNaTSQ4FHEpg2VQKB_w" },
        { name: "网红打卡地D", rating: 4.5, description: "拍照出片率100%", suggestedDuration: "2小时", price: "¥30", imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDLbdn3feC74qolX3mffWsS1ROtHWAZQfhAvT5y84ekpgZJhXIzSBmVbJB7fqe0xMUpUEIF8pg5LAIddMn8XZXqtggtUqI7TGAP0Ap01dLWk7FDQ08ehPh-o-ZuHcwJ_dnlTNGVCaAYAdWJY8-PucypwempiRiRnJ5T2KwnH9cggFLWEwlN4aRM7Kj6Q6a9ZG4Gh7snsK9sF_RT-Pp6JZESNcpKiO13Tu9ReHlZpyNgVHYYvyesEyoV4_rGrUdbij-cLWUGW1A4tw" },
        { name: "主题乐园E", rating: 4.4, description: "亲子游首选，互动体验丰富", suggestedDuration: "5-6小时", price: "¥200", imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuD8Y1xQPcg5sJ6hBIard7SWHknAU0XR4N85B7xmlM-67PDA-lIt_zoZv65B0JUKgMjfw9EKxrV4HOHrhQJanzpw1Pile8_N3EX4d8-3a-Ag7kLqoGE9OD_ywhI0574_hNQ4gvm5Qt2BVanrRF0ltcBYpONxMerMcQenILDWIwZVDOM7kJotp4gm_bAybPF4W8t9aNX4euSFrBy1r-mij_1zj3bBzDL1cFmVNPoe9IT5cGOzGOhPS7GRpR01CMDgbJ9QIBWjZOXtLQ" },
        { name: "自然风景区F", rating: 4.3, description: "远离喧嚣，回归自然", suggestedDuration: "4小时", price: "¥55", imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBauhEQv4VRjnSHjMNb30uvdUeIlm9YS6XJyiahf_wnALb2jSMzYPlSpP39qfhYLv2dqlWXauwP97exEUIL61MjrBFvL3Lq8tvFVL3eU4ws22fCN9oecN0q3UH_fxkfJcntkpXLeGgxCXDrA5trLc7YkcdijLWSdELhWUxnEMnsdjJZKrtGs09WU0rNSecKl80l_vJDRY0wqRkt4iJtSFrrB_5egwqJKhnebtU4Y2N51T5bTCKnqI5Qdx_RFvW36Ully_BKOxI9Dg" },
      ],
    });
  }
  if (systemPrompt.includes("旅游预算分析Agent")) {
    return JSON.stringify({
      priceBreakdown: [
        { category: "交通", low: 500, high: 1500, note: "往返高铁/机票" },
        { category: "住宿", low: 600, high: 2000, note: "3晚酒店" },
      ],
    });
  }
  if (systemPrompt.includes("天气查询Agent")) {
    return JSON.stringify({
      weather: [
        { date: "Day 1", condition: "晴", tempHigh: 25, tempLow: 15, icon: "sunny" },
        { date: "Day 2", condition: "多云", tempHigh: 23, tempLow: 14, icon: "cloudy" },
      ],
    });
  }
  if (systemPrompt.includes("美食推荐Agent")) {
    return JSON.stringify({
      food: [
        { name: "当地特色火锅", category: "正餐", avgPrice: "¥80/人", description: "老字号", imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuD8Y1xQPcg5sJ6hBIard7SWHknAU0XR4N85B7xmlM-67PDA-lIt_zoZv65B0JUKgMjfw9EKxrV4HOHrhQJanzpw1Pile8_N3EX4d8-3a-Ag7kLqoGE9OD_ywhI0574_hNQ4gvm5Qt2BVanrRF0ltcBYpONxMerMcQenILDWIwZVDOM7kJotp4gm_bAybPF4W8t9aNX4euSFrBy1r-mij_1zj3bBzDL1cFmVNPoe9IT5cGOzGOhPS7GRpR01CMDgbJ9QIBWjZOXtLQ" },
        { name: "网红小吃街", category: "小吃", avgPrice: "¥30/人", description: "各地特色小吃", imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCCN5JCpiEc_37p6QQx_CPgw3fmCcJG5qnpbTNbCvjo-7vIQpOWOxzjnyLO4QJ54HmxICOcS4F3mf_cUF5txm1DoCsSL_bGK8xStp38fIEZWdvR8T_EPXzcRRn78wIB0LUiZRjPR-oiiYS7iIYKpYVG43j3Ldya0CLyYppWcgUVdvNLtUHXoq4GYiOR8uLEz0xHnD2wb22RmnVv0ibplXglKPUTThePIloxVw8ExVaYWfvv8B0WRXyQdbjaNaTSQ4FHEpg2VQKB_w" },
        { name: "百年老店点心", category: "甜点", avgPrice: "¥25/人", description: "传统手艺，每日现做", imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBbVHVd2Pg_8KQLn6J-l7bqjV1VexIX9fRRiSWdBfIDShtiM4D4Qp13hq_DS1dejTHeE3_xivie5uEw5bqX32MF9vAC85_73lxhCw4hoj-AZO39x4ugtdRJoYVOTX-ugs-ontuKiF3KxWC6jiOxFnSPXs-tWIZe0EThYxDlkxkuydzRwVGQE-d_lE7iFKRbOEdVpqx-7wmuC1KFNNbvzr9agZv5DXYwMk3pF16ovapPiinUH0UbbQfKDvdk8tgJj-hltebz5UGCGQ" },
        { name: "地道夜市排档", category: "小吃", avgPrice: "¥40/人", description: "烟火气十足", imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDLbdn3feC74qolX3mffWsS1ROtHWAZQfhAvT5y84ekpgZJhXIzSBmVbJB7fqe0xMUpUEIF8pg5LAIddMn8XZXqtggtUqI7TGAP0Ap01dLWk7FDQ08ehPh-o-ZuHcwJ_dnlTNGVCaAYAdWJY8-PucypwempiRiRnJ5T2KwnH9cggFLWEwlN4aRM7Kj6Q6a9ZG4Gh7snsK9sF_RT-Pp6JZESNcpKiO13Tu9ReHlZpyNgVHYYvyesEyoV4_rGrUdbij-cLWUGW1A4tw" },
      ],
    });
  }
  if (systemPrompt.includes("旅游攻略汇总Agent")) {
    return JSON.stringify({
      summary: "根据你的偏好，为你规划了精彩行程。",
      tips: ["早晚温差大，建议带外套", "热门景点建议早上前往"],
    });
  }
  return JSON.stringify({
    summary: "根据你的偏好，为你规划了精彩行程。",
    tips: ["早晚温差大，建议带外套", "热门景点建议早上前往"],
  });
}
