import type { TravelRequest } from "@/lib/types";

const ORCHESTRATOR_PROMPT = `你是一个旅游规划协调专家。根据用户的旅行需求，将任务分解为子任务分配给不同的Agent。

你需要输出一个JSON，包含以下字段：
- subTasks: 子任务列表，每个子任务包含 agent 和 query
- agents: ["attraction", "price", "weather", "food"]

注意：只输出JSON，不要其他内容。`;

export async function orchestrate(request: TravelRequest) {
  const userMessage = `
目的地：${request.destination}
出发地：${request.departure || "未指定"}
天数：${request.days}天
预算：${request.budget}
风格：${request.style.join("、")}

请分析并分配任务。`;

  // Orchestrator determines which agents to run
  const agents: string[] = ["attraction", "weather"];
  if (request.budget !== "经济" || request.days >= 2) {
    agents.push("price");
  }
  if (request.style.includes("美食之旅") || request.style.includes("休闲度假")) {
    agents.push("food");
  }

  return {
    agents: Array.from(new Set(agents)),
    context: userMessage,
  };
}
