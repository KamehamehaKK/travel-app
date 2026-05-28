import { chatCompletion, type Message } from "@/lib/llm";

// === Tool ===
export interface Tool {
  name: string;
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, { type: string; description: string }>;
    required: string[];
  };
  execute: (input: Record<string, unknown>) => Promise<string>;
}

// === Agent ===
export interface Agent {
  name: string;
  run(userInput: string): Promise<string>;
  getMemory(): Array<{ role: string; content: string }>;
  clearMemory(): void;
}

// === create_agent ===
export function create_agent(config: {
  name: string;
  model: string;
  systemPrompt: string;
  tools?: Tool[];
  memory?: boolean;
  maxTokens?: number;
}): Agent {
  const conversation: Message[] = [];
  const max_tokens = config.maxTokens || 4096;
  const tools = config.tools || [];
  const useMemory = config.memory !== false;

  const toolDefs = tools.map((t) => ({
    type: "function" as const,
    function: {
      name: t.name,
      description: t.description,
      parameters: t.parameters,
    },
  }));

  async function run(userInput: string): Promise<string> {
    if (useMemory) {
      conversation.push({ role: "user", content: userInput });
    }

    const messages: Message[] = [{ role: "system", content: config.systemPrompt }];
    for (const m of useMemory ? conversation : [{ role: "user" as const, content: userInput }]) {
      messages.push(m);
    }

    // Tool calling loop — max 5 rounds
    for (let round = 0; round < 5; round++) {
      const res = await chatCompletion(
        config.model,
        messages,
        tools.length > 0 ? toolDefs : undefined,
        max_tokens
      );

      // Model returned text → done
      if (res.finishReason === "stop" || res.finishReason === "length") {
        const text = res.content || "";
        if (useMemory) conversation.push({ role: "assistant", content: text, reasoning_content: res.reasoning_content });
        return text;
      }

      // Model wants to call tools
      if (res.finishReason === "tool_calls" && res.toolCalls.length > 0) {
        // Build assistant message WITH tool_calls and reasoning_content (required by DeepSeek)
        const assistantMsg: Message = {
          role: "assistant",
          content: res.content || "",
          tool_calls: res.toolCalls.map((tc) => ({
            id: tc.id,
            type: "function" as const,
            function: { name: tc.name, arguments: tc.arguments },
          })),
          reasoning_content: res.reasoning_content,
        };
        messages.push(assistantMsg);
        if (useMemory) conversation.push(assistantMsg);

        // Execute tools and push result messages
        for (const tc of res.toolCalls) {
          const tool = tools.find((t) => t.name === tc.name);
          let result: string;
          if (tool) {
            try {
              const args = typeof tc.arguments === "string"
                ? JSON.parse(tc.arguments)
                : tc.arguments;
              result = await tool.execute(args);
            } catch (err) {
              result = `Tool error: ${err}`;
            }
          } else {
            result = `Unknown tool: ${tc.name}`;
          }

          const toolMsg: Message = {
            role: "tool",
            content: result,
            tool_call_id: tc.id,
          };
          messages.push(toolMsg);
          if (useMemory) conversation.push(toolMsg);
        }
        continue;
      }

      break;
    }

    return "";
  }

  function getMemory() {
    return conversation.map((m) => ({ role: m.role, content: m.content }));
  }

  function clearMemory() {
    conversation.length = 0;
  }

  return { name: config.name, run, getMemory, clearMemory };
}
