// === User Input ===
export interface TravelRequest {
  destination: string;
  departure: string;
  days: number;
  budget: string;
  style: string[];
}

// === Agent Results ===
export interface AgentStatus {
  agentName: string;
  status: "pending" | "running" | "completed" | "error";
  summary?: string;
}

export interface Attraction {
  name: string;
  rating: number;
  description: string;
  imageUrl?: string;
  suggestedDuration: string;
  price: string;
}

export interface FoodRecommendation {
  name: string;
  category: string;
  avgPrice: string;
  description: string;
  imageUrl?: string;
}

export interface PriceBreakdown {
  category: string;
  low: number;
  high: number;
  note: string;
}

export interface WeatherInfo {
  date: string;
  condition: string;
  tempHigh: number;
  tempLow: number;
  icon: string;
}

// === Trip Plan ===
export interface PlanItem {
  type: "attraction" | "food";
  name: string;
  description: string;
  timeOfDay: "上午" | "中午" | "下午" | "晚上";
}

export interface DayPlan {
  day: number;
  items: PlanItem[];
}

// === Summary ===
export interface TravelStrategy {
  attractions: Attraction[];
  priceBreakdown: PriceBreakdown[];
  weather: WeatherInfo[];
  food: FoodRecommendation[];
  summary: string;
  tips: string[];
}

// === API Response ===
export interface StrategyResponse {
  strategy: TravelStrategy;
  agentStatuses: AgentStatus[];
}
