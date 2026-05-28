import { NextRequest, NextResponse } from "next/server";
import { runAttractionAgent } from "@/agents/attraction";

export async function POST(request: NextRequest) {
  try {
    const { city } = await request.json();
    if (!city) {
      return NextResponse.json({ error: "请提供城市名称" }, { status: 400 });
    }

    const context = `目的地：${city}\n请推荐当地TOP排名的景点，按热度从高到低排列。`;
    const result = await runAttractionAgent(city, context);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Attraction agent error:", error);
    return NextResponse.json({ error: "获取景点推荐失败" }, { status: 500 });
  }
}
