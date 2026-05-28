import { callDeepSeek } from "@/lib/llm";
import { searchAttractions } from "@/lib/amap";
import type { ScoredPOI } from "@/lib/amap";

const SYSTEM_PROMPT = `你是一个专业的旅游景点推荐Agent。你会收到高德地图POI搜索返回的真实景点数据（含名称、地址、评分、照片数等）。

⚠️ 核心规则：严格只从提供的POI数据中选择景点，不要推荐其他城市的景点！即使用户的目的地是高知名度旅游城市，也只能使用提供的POI数据。如果POI数据为空，则根据你的知识推荐该城市的景点。

你的任务：
1. 从POI数据中筛选出真正的旅游景点，排除小区/办公楼/公交站/停车场等
2. 按游客欢迎度从高到低排序（地标性景点优先）
3. 为每个景点补充一句30字以内的中文描述
4. 建议合理的游玩时长和门票价格
5. 从photos数组中选一张最合适的作为imageUrl。如果该POI没有照片，imageUrl留空字符串""

必须返回严格符合以下格式的JSON：
{
  "attractions": [
    {
      "name": "景点名称",
      "rating": 4.8,
      "description": "简短中文描述，30字以内",
      "suggestedDuration": "2-3小时",
      "price": "¥60",
      "imageUrl": "图片URL"
    }
  ]
}
只输出JSON，不要其他内容。返回6-8个景点。`;

export async function runAttractionAgent(destination: string, context: string) {
  // Step 1: Fetch real POI data from Amap
  let pois: ScoredPOI[] = [];
  try {
    pois = await searchAttractions(destination);
  } catch (err) {
    console.warn("Amap POI search failed, falling back to pure LLM mode:", err);
  }

  // Step 2: Build user message
  const poiList = pois.map((p, i) =>
    `${i + 1}. ${p.name} | 评分:${p.rating || "无"} | 照片数:${p.photos.length} | 地址:${p.address} | 类型:${p.rawType} | 评分:${p.score.toFixed(1)}` +
    (p.photos.length > 0 ? ` | 图片:${p.photos.slice(0, 2).map((ph) => ph.url).join(" ; ")}` : "")
  ).join("\n");

  const userMessage = `
目的地：${destination}
${context}

高德地图POI搜索结果（已按综合评分预排序）：
${poiList || "（无POI数据，请根据你的知识推荐）"}

请根据以上真实数据，结合你的旅游知识，按游客欢迎度重新排序并推荐。`;

  // Step 3: Claude ranks and polishes
  const result = await callDeepSeek(SYSTEM_PROMPT, userMessage);
  return JSON.parse(result);
}
