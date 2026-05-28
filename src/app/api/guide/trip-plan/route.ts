import { NextRequest, NextResponse } from "next/server";
import { runTripPlanAgent } from "@/agents/trip-plan";

export async function POST(request: NextRequest) {
  try {
    const { city, days, attractions, foods } = await request.json();

    if (!city || !days || !attractions || !foods) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    const result = await runTripPlanAgent(city, days, attractions, foods);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Trip plan agent error:", error);
    return NextResponse.json({ error: "生成行程失败" }, { status: 500 });
  }
}
