// src/features/infrastructure/todoApi.js
// 할 일 텍스트를 카테고리로 분류한다 (Google Gemini API 무료 티어)
// - 키: EXPO_PUBLIC_GEMINI_API_KEY (선택: EXPO_PUBLIC_GEMINI_MODEL)
// - 키가 없거나 호출이 실패하면 키워드 기반 분류로 대체
// - 응답이 카테고리 목록 밖이면 미분류
// 주의: EXPO_PUBLIC_ 값은 앱 번들에 그대로 들어가서 배포된 웹에서 누구나 볼 수 있다.
//       공개 배포에는 사용량 제한을 건 전용 키만 쓴다.
import {
  CATEGORIES,
  DEFAULT_CATEGORY,
  classifyByKeyword,
} from "@/src/features/todo/domain/category";

const DEFAULT_MODEL = "gemini-2.5-flash-lite";
const TIMEOUT_MS = 6000;

function buildPrompt(text) {
  return [
    "다음 할 일을 아래 카테고리 중 정확히 하나로 분류해.",
    `카테고리: ${CATEGORIES.join(", ")}`,
    "카테고리 이름 한 단어만 답하고 다른 말은 하지 마.",
    `할 일: ${text}`,
  ].join("\n");
}

// 모델 응답 → 카테고리. 따옴표/마침표/공백만 정리하고, 목록과 정확히 같지 않으면 미분류
export function parseCategory(raw) {
  if (typeof raw !== "string") return DEFAULT_CATEGORY;
  const cleaned = raw.trim().replace(/^["'“”‘’`*\s]+|["'“”‘’`*.\s]+$/g, "");
  return CATEGORIES.includes(cleaned) ? cleaned : DEFAULT_CATEGORY;
}

async function requestGemini(text, apiKey, model, fetchFn) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), TIMEOUT_MS) : null;
  try {
    const res = await fetchFn(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: buildPrompt(text) }] }],
          generationConfig: { temperature: 0 },
        }),
        signal: controller?.signal,
      }
    );
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = await res.json();
    const answer = data?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("");
    if (!answer) throw new Error("Gemini 응답이 비어 있음");
    return parseCategory(answer);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// 할 일 텍스트 → 카테고리 (항상 CATEGORIES 중 하나를 돌려주고, 실패해도 throw하지 않음)
export async function classifyTodo(
  text,
  {
    apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY,
    model = process.env.EXPO_PUBLIC_GEMINI_MODEL || DEFAULT_MODEL,
    fetchFn = typeof fetch !== "undefined" ? fetch : undefined,
  } = {}
) {
  if (!apiKey || !fetchFn) return classifyByKeyword(text);
  try {
    return await requestGemini(text, apiKey, model, fetchFn);
  } catch (e) {
    console.warn("AI 분류 실패, 키워드 분류로 대체", e?.message ?? e);
    return classifyByKeyword(text);
  }
}
