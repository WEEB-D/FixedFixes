// Gemini API client for FixedFixes.
// Sends the user's description (+ optional photo) to Gemini and asks for a
// structured repair estimate as JSON. Falls back to the local mock estimator
// if the network/API fails, so live demos never hard-break.
import { GEMINI_API_KEY, GEMINI_MODEL, PLATFORM } from './config';
import { buildEstimate as buildMockEstimate } from './estimator';
import { SERVICES } from './data';

const ENDPOINT =
  `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

const SERVICE_LIST = SERVICES.filter((s) => s.id !== 'more')
  .map((s) => `${s.id} (${s.name}: ${s.desc})`)
  .join(', ');

// Strip a leading data URL prefix if present ("data:image/png;base64,....").
function toBase64Payload(dataUrl) {
  if (!dataUrl) return null;
  const comma = dataUrl.indexOf(',');
  if (dataUrl.startsWith('data:') && comma !== -1) {
    const mimeMatch = /^data:([^;]+);base64,/.exec(dataUrl);
    return { mime: mimeMatch ? mimeMatch[1] : 'image/jpeg', data: dataUrl.slice(comma + 1) };
  }
  // Already raw base64 (no prefix) — assume jpeg.
  return { mime: 'image/jpeg', data: dataUrl };
}

function buildPrompt({ text, serviceId }) {
  const pre = serviceId ? `Layanan yang dipilih pengguna: ${serviceId}. ` : '';
  return (
    `Kamu adalah estimator biaya untuk FixedFixes, aplikasi jasa perbaikan rumah di Indonesia. ` +
    `${pre}Pengguna menjelaskan kerusakan di rumahnya. ` +
    `Analisa deskripsi dan foto (jika ada), lalu perkirakan biaya perbaikan dalam Rupiah (IDR).\n\n` +
    `Daftar layanan: ${SERVICE_LIST}.\n\n` +
    `Deskripsi pengguna: "${text || '(tidak ada teks, lihat foto)'}"\n\n` +
    `Jawab HANYA dengan JSON valid (tanpa markdown, tanpa penjelasan tambahan) dengan bentuk:\n` +
    `{\n` +
    `  "serviceId": "<salah satu id layanan>",\n` +
    `  "diagnosis": "<1-2 kalimat diagnosa singkat dalam Bahasa Indonesia>",\n` +
    `  "severity": "ringan" | "sedang" | "berat",\n` +
    `  "labor": <angka biaya jasa tukang IDR>,\n` +
    `  "material": <angka estimasi material IDR>,\n` +
    `  "hours": <perkiraan jam pengerjaan, angka>,\n` +
    `  "confidence": <0..1>\n` +
    `}`
  );
}

function extractJson(textOut) {
  if (!textOut) return null;
  // Remove code fences if present.
  let t = textOut.replace(/```json/gi, '').replace(/```/g, '').trim();
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(t.slice(start, end + 1));
  } catch (e) {
    return null;
  }
}

// Turn Gemini's raw numbers into the full estimate object the UI renders,
// applying FixedFixes margin + buffer + base fee consistently.
function finalizeEstimate(ai, { hadImage }) {
  const service =
    SERVICES.find((s) => s.id === ai.serviceId) || SERVICES.find((s) => s.id === 'all-fix');

  const labor = Math.max(0, Number(ai.labor) || 0);
  const material = Math.max(0, Number(ai.material) || 0);
  const subtotal = labor + material;
  const margin = subtotal * PLATFORM.marginRate;
  const buffer = subtotal * PLATFORM.bufferRate;
  const total = subtotal + margin + buffer + PLATFORM.baseServiceFee;

  let confidence = Number(ai.confidence);
  if (!(confidence >= 0 && confidence <= 1)) confidence = hadImage ? 0.85 : 0.75;

  return {
    service,
    diagnosis: ai.diagnosis || '',
    severityLabel: ai.severity || 'sedang',
    labor: Math.round(labor),
    material: Math.round(material),
    margin: Math.round(margin),
    buffer: Math.round(buffer),
    baseFee: PLATFORM.baseServiceFee,
    subtotal: Math.round(subtotal),
    total: Math.round(total),
    rangeLow: Math.round(total * 0.92),
    rangeHigh: Math.round(total * 1.08),
    confidence,
    hours: Number(ai.hours) || 2,
    marginRate: PLATFORM.marginRate,
    bufferRate: PLATFORM.bufferRate,
    hadImage: !!hadImage,
    source: 'ai',
  };
}

// Main entry: returns an estimate object. `imageDataUrl` is optional (base64/data URL).
export async function estimateWithGemini({ text, serviceId, imageDataUrl }) {
  const parts = [{ text: buildPrompt({ text, serviceId }) }];
  const img = toBase64Payload(imageDataUrl);
  if (img) {
    parts.push({ inline_data: { mime_type: img.mime, data: img.data } });
  }

  const body = {
    contents: [{ parts }],
    generationConfig: { temperature: 0.4, maxOutputTokens: 512 },
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 40000);
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = await res.json();
    const textOut =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text).filter(Boolean).join('\n') || '';
    const ai = extractJson(textOut);
    if (!ai) throw new Error('Gemini returned unparseable output');

    return finalizeEstimate(ai, { hadImage: !!img });
  } catch (err) {
    // Graceful fallback to the deterministic local mock.
    const mock = buildMockEstimate({ serviceId, text, hasImage: !!imageDataUrl });
    return {
      ...mock,
      baseFee: PLATFORM.baseServiceFee,
      total: mock.total + PLATFORM.baseServiceFee,
      rangeLow: Math.round((mock.total + PLATFORM.baseServiceFee) * 0.92),
      rangeHigh: Math.round((mock.total + PLATFORM.baseServiceFee) * 1.08),
      diagnosis: 'Estimasi dihitung secara lokal (koneksi AI tidak tersedia).',
      source: 'fallback',
      fallbackReason: String(err.message || err),
    };
  }
}
