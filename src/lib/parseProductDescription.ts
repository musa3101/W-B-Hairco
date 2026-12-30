export interface ParsedDescription {
  intro: string[];
  benefits: string[];
  usage: string[];
  notes: string[];
}

function normalizeCmp(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isSectionHeading(line: string): 'desc' | 'benefits' | 'usage' | 'notes' | null {
  const clean = line.replace(/[:.\-–—]+$/g, '').trim();
  const norm = normalizeCmp(clean);
  if (!norm || clean.length > 48) return null;

  if (
    norm === 'descripcion' ||
    norm === 'descripcion del producto' ||
    norm === 'sobre el producto'
  ) {
    return 'desc';
  }
  if (
    norm === 'beneficios' ||
    norm === 'beneficios clave' ||
    norm === 'caracteristicas' ||
    norm === 'propiedades'
  ) {
    return 'benefits';
  }
  if (
    norm === 'modo de uso' ||
    norm === 'ritual de uso' ||
    norm === 'modo de aplicacion' ||
    norm === 'como usar' ||
    norm === 'aplicacion' ||
    norm.startsWith('modo de uso ') ||
    norm.startsWith('metodo tradicional') ||
    norm.startsWith('metodo de aplicacion')
  ) {
    return 'usage';
  }
  if (
    norm === 'ingredientes' ||
    norm === 'ingredientes clave' ||
    norm === 'precauciones' ||
    norm.startsWith('peso / contenido') ||
    norm.startsWith('contenido')
  ) {
    return 'notes';
  }
  return null;
}

export function parseProductDescription(
  fullDescription: string,
  shortDescription?: string
): ParsedDescription {
  const raw = (fullDescription || shortDescription || '').trim();
  const result: ParsedDescription = {
    intro: [],
    benefits: [],
    usage: [],
    notes: [],
  };

  if (!raw) return result;

  const lines = raw.split(/\r?\n/);
  let current: keyof ParsedDescription = 'intro';
  const seen = new Set<string>();

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const heading = isSectionHeading(trimmed);
    if (heading) {
      current = heading === 'desc' ? 'intro' : heading;
      continue;
    }

    const bulletCleaned = trimmed.replace(/^[•●▪︎\-–\*]+\s*/, '').trim();
    if (!bulletCleaned) continue;

    const cmp = normalizeCmp(bulletCleaned);
    // Evitar párrafos duplicados heredados de WordPress
    if (cmp.length > 25 && seen.has(cmp)) continue;
    if (cmp.length > 25) seen.add(cmp);

    result[current].push(bulletCleaned);
  }

  // Si intro quedó vacío pero hay shortDescription, usarlo
  if (result.intro.length === 0 && shortDescription?.trim()) {
    result.intro.push(shortDescription.trim());
  }

  return result;
}
