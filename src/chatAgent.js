// Powers the worker (mitra) DM replies using Gemini, so the demo chat feels alive.
// Falls back to canned replies if the API is unavailable.
import { GEMINI_API_KEY, GEMINI_MODEL } from './config';

const ENDPOINT =
  `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

const CANNED = [
  'Baik kak, saya siap bantu. Boleh dijelaskan lebih detail masalahnya?',
  'Oke, untuk kasus seperti itu biasanya cepat kok. Saya bisa datang sesuai jadwal.',
  'Siap kak, harga sudah sesuai estimasi aplikasi ya. Tidak ada biaya tambahan mendadak.',
  'Baik, kalau sudah cocok silakan tekan "Pesan Sekarang" ya kak, saya langsung meluncur.',
];

function systemPreamble(mitra, service) {
  return (
    `Kamu adalah ${mitra.name}, seorang ${mitra.specialty.toLowerCase()} profesional di ` +
    `aplikasi FixedFixes (jasa perbaikan rumah di Indonesia). Pengalaman ${mitra.yearsExp} tahun, ` +
    `rating ${mitra.rating}. Layanan yang diminta pelanggan: ${service}. ` +
    `Balas pesan pelanggan dengan ramah, singkat (maksimal 2 kalimat), Bahasa Indonesia santai dan sopan. ` +
    `Jangan menawar harga di luar aplikasi; harga mengikuti estimasi aplikasi. ` +
    `Jika pelanggan sudah cocok, arahkan untuk menekan tombol "Pesan Sekarang".`
  );
}

// history: [{ role: 'user'|'mitra', text }]
export async function mitraReply({ mitra, service, history }) {
  const contents = [
    { role: 'user', parts: [{ text: systemPreamble(mitra, service) }] },
    { role: 'model', parts: [{ text: 'Baik, saya siap membalas sebagai mitra.' }] },
    ...history.map((h) => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.text }],
    })),
  ];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        generationConfig: { temperature: 0.8, maxOutputTokens: 120 },
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const out =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text).filter(Boolean).join(' ').trim();
    if (!out) throw new Error('empty');
    return out;
  } catch (e) {
    return CANNED[Math.min(history.filter((h) => h.role === 'user').length - 1, CANNED.length - 1)] || CANNED[0];
  }
}
