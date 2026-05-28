import { NextRequest, NextResponse } from "next/server";
import { runFoodAgent } from "@/agents/food";

export async function POST(request: NextRequest) {
  try {
    const { city } = await request.json();
    if (!city) {
      return NextResponse.json({ error: "请提供城市名称" }, { status: 400 });
    }

    const result = await runFoodAgent(city);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Food agent error:", error);
    return NextResponse.json({ error: "获取美食推荐失败" }, { status: 500 });
  }
}
