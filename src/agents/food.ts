import { callDeepSeek } from "@/lib/llm";
import { searchFood } from "@/lib/amap";
import type { ScoredPOI } from "@/lib/amap";

const SYSTEM_PROMPT = `你是一个美食推荐Agent。你会收到高德地图POI搜索返回的真实餐厅/美食数据（含名称、地址、评分、照片数等）。

你的任务：
1. 根据你对当地美食的了解，按口碑和人气从高到低重新排序
2. 对当地标志性老字号和网红餐厅，应排在前面
3. 为每家店补充一句30字以内的中文推荐理由
4. 判断餐厅类别（正餐/小吃/甜点/饮品等）
5. 估计人均价格
6. 从photos数组中选一张最合适的作为imageUrl。如果该POI没有照片，imageUrl留空字符串""

必须返回严格符合以下格式的JSON：
{
  "food": [
    {
      "name": "餐厅/美食名称",
      "category": "正餐/小吃/甜点/饮品",
      "avgPrice": "¥80/人",
      "description": "简短推荐理由，30字以内",
      "imageUrl": "图片URL"
    }
  ]
}
只输出JSON，不要其他内容。返回6-8个美食推荐。`;

export async function runFoodAgent(destination: string) {
  // Step 1: Fetch real POI data from Amap
  let pois: ScoredPOI[] = [];
  try {
    pois = await searchFood(destination);
  } catch (err) {
    console.warn("Amap food search failed, falling back to pure LLM mode:", err);
  }

  // Step 2: Build user message
  const poiList = pois.map((p, i) =>
    `${i + 1}. ${p.name} | 评分:${p.rating || "无"} | 照片数:${p.photos.length} | 地址:${p.address} | 类型:${p.rawType} | 评分:${p.score.toFixed(1)}` +
    (p.photos.length > 0 ? ` | 图片:${p.photos.slice(0, 2).map((ph) => ph.url).join(" ; ")}` : "")
  ).join("\n");

  const userMessage = `
目的地：${destination}

高德地图餐饮POI搜索结果（已按综合评分预排序）：
${poiList || "（无POI数据，请根据你的知识推荐）"}

请根据以上真实数据，结合你对当地美食的了解，按口碑人气重新排序并推荐。`;

  // Step 3: Claude ranks and polishes
  const result = await callDeepSeek(SYSTEM_PROMPT, userMessage);
  return JSON.parse(result);
}
