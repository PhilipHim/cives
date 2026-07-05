export type LanguageCode = 'de' | 'en' | 'tr' | 'ar' | 'ua';

export type UrgencyLevel = 'high' | 'medium' | 'low';

export interface BureaucraticTerm {
  term: string;
  simple_explanation: string;
}

export interface LetterAnalysis {
  summary: string;
  deadline: string | null;
  urgency: UrgencyLevel;
  required_actions: string[];
  required_documents: string[];
  consequences: string;
  department: string;
  bureaucratic_terms: BureaucraticTerm[];
}

export interface StoredAnalysis {
  id: string;
  title: string;
  date: string;
  urgency: UrgencyLevel;
  result: LetterAnalysis;
  checkedActions: boolean[];
}

export interface AuthorityResult {
  name: string;
  address_hint: string;
  website: string;
}

export type SituationId =
  | 'kuendigung'
  | 'ummeldung'
  | 'bafoeg'
  | 'krankenversicherung'
  | 'fuehrerschein'
  | 'steuererklaerung';

export interface ChatResponse {
  answer: string;
  steps: string[];
  documents: string[];
  tip: string;
}

export interface ChatMessage {
  id: string;
  question: string;
  response: ChatResponse | null;
  error: boolean;
  timestamp: string;
}

export interface UsageData {
  month: string;
  analyses: number;
  questions: number;
}

export const FREE_ANALYSES_LIMIT = 3;
export const FREE_QUESTIONS_LIMIT = 5;
