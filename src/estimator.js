// Small LOCAL mock "AI" estimator for FixedFixes.
// No network / no external model — deterministic logic so the demo is free to run
// and always produces a sensible fixed-price breakdown (base + material + margin + buffer).
import { SERVICES, KEYWORD_MAP, SEVERITY_WORDS } from './data';

const MARGIN_RATE = 0.2; // 20% platform margin (FixedFixes revenue)
const BUFFER_RATE = 0.1; // 10% safety buffer for unforeseen work

function findService(serviceId) {
  return SERVICES.find((s) => s.id === serviceId) || SERVICES[0];
}

// Detect which service a free-text description best matches + a complexity score.
export function analyzeText(text) {
  const t = (text || '').toLowerCase();
  let best = null;
  let bestScore = 0;

  for (const entry of KEYWORD_MAP) {
    let hits = 0;
    for (const w of entry.words) {
      if (t.includes(w)) hits += 1;
    }
    const score = hits * entry.weight;
    if (score > bestScore) {
      bestScore = score;
      best = entry.service;
    }
  }

  // Severity multiplier from keywords.
  let severity = 1.0;
  let severityLabel = 'ringan';
  if (SEVERITY_WORDS.high.some((w) => t.includes(w))) {
    severity = 1.6;
    severityLabel = 'berat';
  } else if (SEVERITY_WORDS.medium.some((w) => t.includes(w))) {
    severity = 1.25;
    severityLabel = 'sedang';
  }

  // Longer descriptions tend to describe bigger jobs — small nudge.
  const lengthFactor = Math.min(1 + t.length / 600, 1.3);

  return {
    matchedService: best,
    matchStrength: bestScore,
    severity,
    severityLabel,
    lengthFactor,
  };
}

// Produce the full estimate object consumed by the chat UI.
// serviceId: optional service the user pre-selected (from Home).
// text: the user's typed description.
// hasImage: whether a photo was attached (adds confidence + a small inspection factor).
export function buildEstimate({ serviceId, text, hasImage }) {
  const analysis = analyzeText(text);

  // Prefer the matched service from text; fall back to the pre-selected one.
  const resolvedId =
    analysis.matchedService && analysis.matchStrength >= 1
      ? analysis.matchedService
      : serviceId || analysis.matchedService || 'all-fix';

  const service = findService(resolvedId);

  // Labor base scaled by severity + description length.
  const labor = service.basePrice * analysis.severity * analysis.lengthFactor;

  // Rough material estimate as a fraction of labor, bumped a bit for heavier jobs.
  const material = labor * (0.35 + (analysis.severity - 1) * 0.3);

  const subtotal = labor + material;
  const margin = subtotal * MARGIN_RATE;
  const buffer = subtotal * BUFFER_RATE;
  const total = subtotal + margin + buffer;

  // Fixed quote with a small +/- range shown to the user for honesty.
  const rangeLow = total * 0.92;
  const rangeHigh = total * 1.08;

  // Confidence: text match + whether a photo was supplied.
  let confidence = 0.55;
  if (analysis.matchStrength >= 1) confidence += 0.2;
  if (analysis.matchStrength >= 2) confidence += 0.08;
  if (hasImage) confidence += 0.12;
  confidence = Math.min(confidence, 0.95);

  // Time estimate heuristic.
  const hours = Math.max(1, Math.round(analysis.severity * (hasImage ? 1.4 : 1.2) * 2) / 2);

  return {
    service,
    severityLabel: analysis.severityLabel,
    labor: Math.round(labor),
    material: Math.round(material),
    margin: Math.round(margin),
    buffer: Math.round(buffer),
    subtotal: Math.round(subtotal),
    total: Math.round(total),
    rangeLow: Math.round(rangeLow),
    rangeHigh: Math.round(rangeHigh),
    confidence,
    hours,
    marginRate: MARGIN_RATE,
    bufferRate: BUFFER_RATE,
    hadImage: !!hasImage,
  };
}

// A short, friendly Indonesian summary line for the chat bubble.
export function estimateIntro(estimate) {
  const conf = Math.round(estimate.confidence * 100);
  return (
    `Berdasarkan deskripsi${estimate.hadImage ? ' dan foto' : ''} kamu, ini perkiraan untuk ` +
    `layanan ${estimate.service.name} (tingkat kerusakan: ${estimate.severityLabel}). ` +
    `Tingkat keyakinan estimasi: ${conf}%.`
  );
}
