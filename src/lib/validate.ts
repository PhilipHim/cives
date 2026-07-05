import type { ChatResponse, LetterAnalysis, UrgencyLevel } from '@/src/types';
import type { AuthorityResult } from '@/src/types';

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}

function isUrgency(value: unknown): value is UrgencyLevel {
  return value === 'high' || value === 'medium' || value === 'low';
}

export function parseJsonFromText(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() ?? trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1));
    }
    throw new Error('invalid_json');
  }
}

export function validateLetterAnalysis(data: unknown): LetterAnalysis | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;

  if (!isString(obj.summary)) return null;
  if (obj.deadline !== null && !isString(obj.deadline)) return null;
  if (!isUrgency(obj.urgency)) return null;
  if (!isStringArray(obj.required_actions)) return null;
  if (!isStringArray(obj.required_documents)) return null;
  if (!isString(obj.consequences)) return null;
  if (!isString(obj.department)) return null;
  if (!Array.isArray(obj.bureaucratic_terms)) return null;

  const terms = obj.bureaucratic_terms
    .filter((t): t is Record<string, unknown> => !!t && typeof t === 'object')
    .map((t) => ({
      term: isString(t.term) ? t.term : '',
      simple_explanation: isString(t.simple_explanation) ? t.simple_explanation : '',
    }))
    .filter((t) => t.term && t.simple_explanation);

  return {
    summary: obj.summary,
    deadline: obj.deadline as string | null,
    urgency: obj.urgency,
    required_actions: obj.required_actions.slice(0, 5),
    required_documents: obj.required_documents,
    consequences: obj.consequences,
    department: obj.department,
    bureaucratic_terms: terms,
  };
}

export function validateChatResponse(data: unknown): ChatResponse | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;

  if (!isString(obj.answer)) return null;
  if (!isString(obj.tip)) return null;

  const steps = isStringArray(obj.steps) ? obj.steps : [];
  const documents = isStringArray(obj.documents) ? obj.documents : [];

  return {
    answer: obj.answer,
    steps,
    documents,
    tip: obj.tip,
  };
}

export function daysUntilDeadline(deadline: string | null): number | null {
  if (!deadline) return null;
  const target = new Date(deadline);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  const diff = target.getTime() - now.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

export type DeadlineUrgency = 'critical' | 'warning' | 'safe';

export function deadlineUrgency(days: number): DeadlineUrgency {
  if (days <= 7) return 'critical';
  if (days <= 30) return 'warning';
  return 'safe';
}

export function validateAuthorityResults(data: unknown): AuthorityResult[] | null {
  if (!Array.isArray(data)) return null;
  const results: AuthorityResult[] = [];

  for (const item of data) {
    if (!item || typeof item !== 'object') return null;
    const obj = item as Record<string, unknown>;
    if (!isString(obj.name) || !isString(obj.address_hint) || !isString(obj.website)) {
      return null;
    }
    results.push({
      name: obj.name,
      address_hint: obj.address_hint,
      website: obj.website,
    });
  }

  return results.length > 0 ? results : null;
}
