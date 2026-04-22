export interface HistoryItem {
  expression: string;
  result: string;
  timestamp: number;
}

export type Operation = '+' | '-' | '*' | '/' | '%' | '^';
