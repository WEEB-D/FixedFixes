// ---------------------------------------------------------------------------
// FixedFixes configuration.
//
// ⚠️  SECURITY NOTE (read me):
// This is a *static* web demo. Anything in this file — including the API key
// below — is shipped to the browser and is therefore PUBLIC. Anyone who opens
// the site can read this key. That is an accepted tradeoff for a throwaway
// pitch demo ONLY.
//
//   • Treat this key as disposable.
//   • DELETE or rotate it at https://aistudio.google.com/ when the demo is done.
//   • For production you must move AI calls behind a small backend/proxy so the
//     key never reaches the browser.
// ---------------------------------------------------------------------------

export const GEMINI_API_KEY = 'AQ.Ab8RN6LP7FZHM5s9yLr4NYV0_A9vBGoyRm4ZujUoKzdoHocLOQ';

// Model confirmed working (text + vision) for this key.
export const GEMINI_MODEL = 'gemini-3.5-flash-lite';

// Platform economics used by the estimator (your revenue model).
export const PLATFORM = {
  marginRate: 0.2, // 20% platform margin — FixedFixes revenue
  bufferRate: 0.1, // 10% safety buffer for unforeseen work
  // Flat booking/base fee FixedFixes charges per connected job (your "base rate").
  baseServiceFee: 15000,
};
