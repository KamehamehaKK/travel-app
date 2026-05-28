import { NextRequest, NextResponse } from "next/server";
import { orchestrate } from "@/agents/orchestrator";
import { runAttractionAgent } from "@/agents/attraction";
import { runPriceAgent } from "@/agents/price";
import { runWeatherAgent } from "@/agents/weather";
import { runFoodAgent } from "@/agents/food";
import { runSummaryAgent } from "@/agents/summary";
import type { TravelRequest, StrategyResponse, AgentStatus } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body: TravelRequest = await request.json();

    // Step 1: Orchestrate
    const { agents, context } = await orchestrate(body);

    const agentStatuses: AgentStatus[] = agents.map((name) => ({
      agentName: name,
      status: "running",
    }));

    // Step 2: Run agents in parallel
    const agentPromises: Promise<unknown>[] = [];
    const agentNames: string[] = [];

    // Attraction agent
    if (agents.includes("attraction")) {
      agentNames.push("attraction");
      agentPromises.push(
        runAttractionAgent(body.destination, context).then((r) => ({ key: "attraction", result: r }))
      );
    }

    // Price agent
    if (agents.includes("price")) {
      agentNames.push("price");
      agentPromises.push(
        runPriceAgent(context).then((r) => ({ key: "price", result: r }))
      );
    }

    // Weather agent
    if (agents.includes("weather")) {
      agentNames.push("weather");
      agentPromises.push(
        runWeatherAgent(body.destination, body.days).then((r) => ({ key: "weather", result: r }))
      );
    }

    // Food agent
    if (agents.includes("food")) {
      agentNames.push("food");
      agentPromises.push(
        runFoodAgent(body.destination).then((r) => ({ key: "food", result: r }))
      );
    }

    const results = await Promise.all(
      agentPromises.map((p, i) =>
        p.then((result) => {
          agentStatuses[i].status = "completed";
          return result;
        }).catch((err) => {
          agentStatuses[i].status = "error";
          agentStatuses[i].summary = String(err);
          return null;
        })
      )
    );

    // Extract results
    const resultMap: Record<string, unknown> = {};
    for (const r of results) {
      if (r && typeof r === "object" && "key" in r) {
        const typed = r as { key: string; result: unknown };
        resultMap[typed.key] = typed.result;
      }
    }

    const attractions = (resultMap.attraction as { attractions: never })?.attractions || [];
    const priceBreakdown = (resultMap.price as { priceBreakdown: never })?.priceBreakdown || [];
    const weather = (resultMap.weather as { weather: never })?.weather || [];
    const food = (resultMap.food as { food: never })?.food || [];

    // Step 3: Summary
    const summaryResult = await runSummaryAgent(
      body.destination,
      attractions,
      priceBreakdown,
      weather,
      food
    );

    agentStatuses.push({ agentName: "summary", status: "completed" });

    const response: StrategyResponse = {
      strategy: {
        attractions,
        priceBreakdown,
        weather,
        food,
        summary: summaryResult.summary,
        tips: summaryResult.tips,
      },
      agentStatuses,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Agent pipeline error:", error);
    return NextResponse.json(
      { error: "生成攻略失败，请稍后重试" },
      { status: 500 }
    );
  }
}
