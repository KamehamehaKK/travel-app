import { NextRequest, NextResponse } from "next/server";
import { planTrip } from "@/agents/travel-planner";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { departure, destination, departDate } = body;

    if (!departure || !destination) {
      return NextResponse.json({ error: "出发地和目的地不能为空" }, { status: 400 });
    }

    const date = departDate || new Date().toISOString().slice(0, 10);
    const options = await planTrip(departure, destination, date);

    return NextResponse.json({ options, source: "ai-estimate" });
  } catch (error) {
    console.error("Travel options error:", error);
    return NextResponse.json({ error: "获取出行方案失败" }, { status: 500 });
  }
}
