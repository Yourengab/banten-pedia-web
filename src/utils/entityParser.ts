import { getEntityRoute } from "./router";

export interface ParsedEntity {
  id: string;
  type: 'banten' | 'komponen' | 'bahan' | string;
  raw: string;
  route: string;
}

export interface DisambiguationOption {
  id?: string;
  label: string;
  type?: 'banten' | 'komponen' | 'bahan' | string;
  route?: string;
  [key: string]: unknown;
}

export interface EntityParserResult {
  entities: ParsedEntity[];
  options: DisambiguationOption[];
  isAmbiguous: boolean;
  cleanContent: string;
  isRefusal?: boolean;
}

// Patterns commonly returned when the domain guardrail refuses out-of-domain or unavailable topics
const REFUSAL_PATTERNS = [
  /maaf.*informasi.*belum tersedia/i,
  /maaf.*hanya dapat menjawab.*banten/i,
  /maaf.*topik.*di luar.*banten/i,
  /tidak dapat menemukan informasi.*banten/i,
  /di luar konteks banten/i,
  /saya hanya dapat membantu.*seputar.*banten/i,
];

/**
 * Detects whether the response represents a domain guardrail refusal or out-of-scope question.
 */
export function isGuardrailRefusal(text: string, response?: any): boolean {
  if (response?.search_performed === false && text) {
    return true;
  }
  if (!text) return false;
  return REFUSAL_PATTERNS.some((pattern) => pattern.test(text));
}

/**
 * Parses entity links formatted as `ID: <uuid> | Type: '<type>'`
 * Supporting banten, komponen, bahan, etc.
 */
export function parseEntitiesFromText(text: string): { entities: ParsedEntity[]; cleanText: string } {
  if (!text) {
    return { entities: [], cleanText: '' };
  }

  // Regex pattern matching: ID: <uuid/id> | Type: '<type>' (or Type: <type>)
  // Case-insensitive, captures 'banten', 'komponen', 'bahan', etc.
  const entityRegex = /ID:\s*([a-zA-Z0-9_-]+)\s*\|\s*Type:\s*['"]?([a-zA-Z0-9_-]+)['"]?/gi;

  const entities: ParsedEntity[] = [];
  let match: RegExpExecArray | null;

  while ((match = entityRegex.exec(text)) !== null) {
    const raw = match[0];
    const id = match[1];
    const type = match[2].toLowerCase();

    entities.push({
      id,
      type,
      raw,
      route: getEntityRoute(type, id),
    });
  }

  return {
    entities,
    cleanText: text,
  };
}

/**
 * Parses backend chat response for entities, disambiguation options, and guardrail status.
 */
export function parseEntityResponse(response: any): EntityParserResult {
  const rawOptions = response?.options || [];
  const isAmbiguous = Boolean(response?.ambiguous) || (Array.isArray(rawOptions) && rawOptions.length > 0);

  const options: DisambiguationOption[] = Array.isArray(rawOptions)
    ? rawOptions.map((opt: any) => {
        if (typeof opt === 'string') {
          return { label: opt };
        }
        const optType = (opt.type || opt.category || '').toLowerCase();
        const optId = opt.id || opt.uuid || opt.entity_id;
        return {
          id: optId,
          label: opt.label || opt.name || opt.title || 'Pilihan',
          type: optType,
          route: optId ? getEntityRoute(optType, optId) : undefined,
          ...opt,
        };
      })
    : [];

  const textContent =
    response?.response ||
    response?.content ||
    response?.answer ||
    response?.message ||
    '';

  const { entities, cleanText } = parseEntitiesFromText(textContent);
  const isRefusal = isGuardrailRefusal(textContent, response);

  return {
    entities,
    options,
    isAmbiguous,
    cleanContent: cleanText,
    isRefusal,
  };
}
