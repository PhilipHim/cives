import { GoogleGenerativeAI } from '@google/generative-ai';
import type { LanguageCode } from '@/src/types';
import { GEMINI_LANGUAGE_NAMES } from '@/src/i18n';
import { parseJsonFromText, validateChatResponse, validateLetterAnalysis, validateAuthorityResults } from '@/src/lib/validate';
import type { AuthorityResult, ChatResponse, LetterAnalysis } from '@/src/types';

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '';
const TIMEOUT_MS = 45000;
const MODEL = process.env.EXPO_PUBLIC_GEMINI_MODEL ?? 'gemini-2.5-flash';

function letterSystemPrompt(language: LanguageCode): string {
  const lang = GEMINI_LANGUAGE_NAMES[language];
  return `You are a German bureaucracy expert. Analyze this government document and return ONLY a valid JSON object with these fields: summary (2-3 sentences in simple everyday language, no bureaucratic terms), deadline (ISO date string or null), urgency ("high"/"medium"/"low"), required_actions (array of max 5 concrete actionable steps), required_documents (array of documents needed), consequences (what happens if ignored, 1-2 sentences), department (which authority sent this), bureaucratic_terms (array of objects with term and simple_explanation for any complex bureaucratic words found in the document). Always respond in ${lang}, not German unless ${lang} is German. Return only JSON, no markdown.`;
}

function chatSystemPrompt(language: LanguageCode): string {
  const lang = GEMINI_LANGUAGE_NAMES[language];
  return `You are a German bureaucracy expert. Answer this question about German bureaucracy and return ONLY a valid JSON with: answer (2-3 sentences simple explanation), steps (array of concrete steps if applicable), documents (array of needed documents if applicable), tip (one practical insider tip). Always respond in ${lang}. Return only JSON, no markdown.`;
}

function assertApiKey(): void {
  if (!API_KEY || API_KEY.includes('dein_')) {
    throw new Error('api_key_missing');
  }
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
  ]);
}

export async function analyzeLetter(
  base64Image: string,
  language: LanguageCode,
  mimeType = 'image/jpeg',
): Promise<LetterAnalysis> {
  assertApiKey();

  const genAI = new GoogleGenerativeAI(API_KEY);
  const model = genAI.getGenerativeModel({
    model: MODEL,
    generationConfig: { responseMimeType: 'application/json' },
  });

  try {
    const result = await withTimeout(
      model.generateContent([
        letterSystemPrompt(language),
        { inlineData: { mimeType, data: base64Image } },
      ]),
      TIMEOUT_MS,
    );

    const text = result.response.text();
    const parsed = parseJsonFromText(text);
    const validated = validateLetterAnalysis(parsed);
    if (!validated) throw new Error('invalid_response');
    return validated;
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'api_key_missing') throw err;
      if (err.message === 'timeout') throw new Error('timeout');
      if (err.message === 'invalid_response' || err.message === 'invalid_json') {
        throw new Error('invalid_response');
      }
    }
    throw new Error('network_error');
  }
}

export async function askBureaucracyQuestion(
  question: string,
  language: LanguageCode,
): Promise<ChatResponse> {
  assertApiKey();

  const genAI = new GoogleGenerativeAI(API_KEY);
  const model = genAI.getGenerativeModel({
    model: MODEL,
    generationConfig: { responseMimeType: 'application/json' },
  });

  try {
    const result = await withTimeout(
      model.generateContent([
        chatSystemPrompt(language),
        `Question: ${question}`,
      ]),
      TIMEOUT_MS,
    );

    const text = result.response.text();
    const parsed = parseJsonFromText(text);
    const validated = validateChatResponse(parsed);
    if (!validated) throw new Error('invalid_response');
    return validated;
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'api_key_missing') throw err;
      if (err.message === 'timeout') throw new Error('timeout');
      if (err.message === 'invalid_response' || err.message === 'invalid_json') {
        throw new Error('invalid_response');
      }
    }
    throw new Error('network_error');
  }
}

const WIDERSPRUCH_PROMPT =
  'Based on this government document analysis, generate a formal German Widerspruch (objection letter) template. Include: date placeholder, sender address placeholder, recipient authority, reference number placeholder, formal objection statement, legal basis where applicable, and closing. Return as plain formatted text, not JSON.';

export async function generateWiderspruch(analysis: LetterAnalysis): Promise<string> {
  assertApiKey();

  const genAI = new GoogleGenerativeAI(API_KEY);
  const model = genAI.getGenerativeModel({ model: MODEL });

  try {
    const result = await withTimeout(
      model.generateContent([
        WIDERSPRUCH_PROMPT,
        `Analysis:\n${JSON.stringify(analysis, null, 2)}`,
      ]),
      TIMEOUT_MS,
    );

    const text = result.response.text().trim();
    if (!text) throw new Error('invalid_response');
    return text;
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'api_key_missing') throw err;
      if (err.message === 'timeout') throw new Error('timeout');
      if (err.message === 'invalid_response') throw new Error('invalid_response');
    }
    throw new Error('network_error');
  }
}

export async function findAuthorities(plz: string): Promise<AuthorityResult[]> {
  assertApiKey();

  const genAI = new GoogleGenerativeAI(API_KEY);
  const model = genAI.getGenerativeModel({
    model: MODEL,
    generationConfig: { responseMimeType: 'application/json' },
  });

  const prompt = `For PLZ ${plz} in Germany, provide the most relevant local authorities with their official website URLs: Einwohnermeldeamt, Finanzamt, Jobcenter, Ausländerbehörde, KFZ-Zulassungsstelle. Return as JSON array with name, address_hint, and website fields.`;

  try {
    const result = await withTimeout(model.generateContent(prompt), TIMEOUT_MS);
    const text = result.response.text();
    const parsed = parseJsonFromText(text);
    const validated = validateAuthorityResults(parsed);
    if (!validated) throw new Error('invalid_response');
    return validated;
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'api_key_missing') throw err;
      if (err.message === 'timeout') throw new Error('timeout');
      if (err.message === 'invalid_response' || err.message === 'invalid_json') {
        throw new Error('invalid_response');
      }
    }
    throw new Error('network_error');
  }
}

export function mapGeminiError(code: string): 'api_key_missing' | 'timeout' | 'invalid_response' | 'network_error' {
  if (code === 'api_key_missing' || code === 'timeout' || code === 'invalid_response') {
    return code;
  }
  return 'network_error';
}
