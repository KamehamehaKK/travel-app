// === Tool Definition ===
export interface ToolParameter {
  type: string;
  description: string;
  required?: string[];
  properties?: Record<string, { type: string; description: string }>;
}

export interface ToolDefinition {
  name: string;
  description: string;
  input_schema: {
    type: "object";
    properties: Record<string, { type: string; description: string }>;
    required: string[];
  };
}

export interface ToolCall {
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export interface ToolResult {
  tool_use_id: string;
  content: string;
}

// === Memory ===
export interface Message {
  role: "user" | "assistant";
  content: string | ContentBlock[];
}

export interface ContentBlock {
  type: "text" | "tool_use" | "tool_result";
  text?: string;
  id?: string;
  name?: string;
  input?: Record<string, unknown>;
  tool_use_id?: string;
  content?: string;
}

// === Agent Config ===
export interface AgentConfig {
  name: string;
  systemPrompt: string;
  tools?: ToolDefinition[];
  model?: string;
  maxTokens?: number;
}
