import { getEntityRoute } from "./router";

export interface Relation {
  id: string;
  name: string;
  type: 'komponen' | 'bahan' | 'banten';
  level: number;
  parent_name?: string;
  notes?: string;
}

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
  relations: Relation[];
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
 * Normalizes relation items from backend
 */
function parseRelations(response: any): Relation[] {
  const rawRelations =
    response?.relations ||
    response?.data?.relations ||
    response?.relasi ||
    response?.data?.relasi ||
    [];

  if (!Array.isArray(rawRelations)) return [];

  return rawRelations.map((item: any) => ({
    id: String(item.id || item.uuid || item.entity_id || ''),
    name: String(item.name || item.label || item.title || ''),
    type: (item.type || item.category || 'komponen').toLowerCase() as 'komponen' | 'bahan' | 'banten',
    level: typeof item.level === 'number' ? item.level : 1,
    parent_name: item.parent_name || item.parentName || undefined,
    notes: item.notes || item.description || undefined,
  })).filter(r => r.id && r.name);
}

/**
 * Parses backend chat response for entities, disambiguation options, relations, and guardrail status.
 */
export function parseEntityResponse(response: any): EntityParserResult {
  // Check options from various possible fields from backend response
  let rawOptions: any[] = [];
  if (Array.isArray(response?.options)) {
    rawOptions = response.options;
  } else if (Array.isArray(response?.data?.options)) {
    rawOptions = response.data.options;
  } else if (Array.isArray(response?.disambiguation)) {
    rawOptions = response.disambiguation;
  } else if (Array.isArray(response?.data?.disambiguation)) {
    rawOptions = response.data.disambiguation;
  } else if (Array.isArray(response?.choices)) {
    rawOptions = response.choices;
  } else if (typeof response?.options === 'string') {
    try {
      const parsedOpt = JSON.parse(response.options);
      if (Array.isArray(parsedOpt)) rawOptions = parsedOpt;
    } catch {}
  }

  const isAmbiguous =
    Boolean(response?.ambiguous) ||
    Boolean(response?.is_ambiguous) ||
    rawOptions.length > 0;

  const options: DisambiguationOption[] = rawOptions.map((opt: any) => {
    if (typeof opt === 'string') {
      return { label: opt };
    }
    const optType = (opt.type || opt.category || opt.entity_type || '').toLowerCase();
    const optId = opt.id || opt.uuid || opt.entity_id || opt._id;
    const optRoute = opt.route || (optId && optType ? getEntityRoute(optType, String(optId)) : undefined);
    const optLabel = opt.label || opt.name || opt.title || opt.text || (optType ? `${optType}` : 'Pilihan');

    return {
      id: optId,
      label: optLabel,
      type: optType,
      route: optRoute,
      ...opt,
    };
  });

  const relations = parseRelations(response);

  const textContent =
    response?.answer ||
    response?.response ||
    response?.content ||
    response?.message ||
    response?.text ||
    '';

  const { entities, cleanText } = parseEntitiesFromText(textContent);
  const isRefusal = isGuardrailRefusal(textContent, response);

  return {
    entities,
    options,
    relations,
    isAmbiguous,
    cleanContent: cleanText,
    isRefusal,
  };
}
