import { Router } from "express";
import { GoogleGenAI, Type } from "@google/genai";
import { BakeryRow, getBakeriesByIds, searchBakeries } from "./bakeries.js";
import { rateLimit } from "./rateLimit.js";

// Gemini free tier. Model can be overridden with GEMINI_MODEL.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const QUOTA_MESSAGE = "지금 AI 빵비서를 찾는 분이 많아요. 1~2분 뒤에 다시 시도해 주세요.";
const isQuotaError = (err: any) =>
  err?.status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(String(err?.message ?? ""));

// ------------------------------------------------------------------ grounding
const STOPWORDS = new Set(["추천", "추천해줘", "알려줘", "맛집", "빵집", "베이커리", "근처", "주변", "어디", "좋은", "가볼만한", "코스", "투어"]);

/** Pull place/bread keywords out of free text and find matching bakeries in the catalog. */
async function findCandidates(text: string, extraIds: string[] = [], limit = 30): Promise<BakeryRow[]> {
  const tokens = Array.from(
    new Set(
      text
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .split(/\s+/)
        .map((t) => t.replace(/(에서|으로|로|에|의|을|를|이|가|은|는|랑|하고)$/u, ""))
        .filter((t) => t.length >= 2 && !STOPWORDS.has(t))
    )
  ).slice(0, 6);

  const byId = new Map<string, BakeryRow>();
  for (const t of tokens) {
    // "망원동" also matches "망원로" addresses; "성수" matches "성수동"
    const stem = t.length >= 3 ? t.replace(/(동|역|구|시)$/u, "") : t;
    for (const row of await searchBakeries(stem, 40)) byId.set(row.id, row);
  }
  for (const row of await getBakeriesByIds(extraIds.slice(0, 20))) byId.set(row.id, row);
  return Array.from(byId.values()).slice(0, limit);
}

const describe = (rows: BakeryRow[]) =>
  rows.map((b) => `- ${b.id} | ${b.name} | ${b.road_address ?? b.address ?? ""} | ${b.category ?? ""}`).join("\n");

// ------------------------------------------------------------------ geo
function distanceKm(a: BakeryRow, b: BakeryRow) {
  const R = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLng = ((b.longitude - a.longitude) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.latitude * Math.PI) / 180) * Math.cos((b.latitude * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Greedy nearest-neighbour order starting from the first stop. */
function orderByProximity(stops: BakeryRow[]): BakeryRow[] {
  if (stops.length <= 2) return stops;
  const rest = stops.slice(1);
  const ordered = [stops[0]];
  while (rest.length) {
    const last = ordered[ordered.length - 1];
    rest.sort((a, b) => distanceKm(last, a) - distanceKm(last, b));
    ordered.push(rest.shift()!);
  }
  return ordered;
}

// ------------------------------------------------------------------ routes
export const aiRouter = Router();
aiRouter.use(rateLimit({ windowMs: 60_000, max: 8 }));

const TONE = `말투: 친근하지만 담백하게, 존댓말로 답하세요. 과장된 수식어("극강", "찐", "인생")와 이모지는 쓰지 마세요.
사실: 아래 [빵집 목록]에 있는 정보(이름, 주소, 분류)만 사실로 말하세요. 메뉴, 가격, 영업시간, 맛 평가처럼 목록에 없는 정보는 지어내지 말고, 필요하면 "가게 정보에서 확인해 보세요"라고 안내하세요.`;

// POST /api/ai/recommend  { nickname, preferredBread, savedBakeryIds, chatHistory, userMessage }
aiRouter.post("/recommend", async (req, res) => {
  const { nickname, preferredBread = [], savedBakeryIds = [], chatHistory = [], userMessage = "" } = req.body ?? {};
  if (typeof userMessage !== "string" || !userMessage.trim() || userMessage.length > 500) {
    return res.status(400).json({ error: "메시지는 1~500자로 입력해 주세요." });
  }

  try {
    const candidates = await findCandidates(`${userMessage} ${preferredBread.join(" ")}`, savedBakeryIds);

    const system = `당신은 빵집 탐색 서비스 'Bbang Zip'의 AI 빵비서입니다. 사용자(${nickname || "손님"}, 선호 빵: ${preferredBread.join(", ") || "없음"})의 질문에 답하세요.
${TONE}
추천: 질문과 관련된 빵집을 목록에서 최대 4곳 골라, 이름과 주소를 들고 왜 골랐는지(위치, 이름에 드러난 전문 빵 종류 등 목록에서 알 수 있는 근거) 한두 문장으로 설명하세요. 목록에 맞는 곳이 없으면 아직 해당 지역 정보가 없다고 솔직하게 말하세요.
형식: 짧은 문단과 글머리 기호(•)를 쓰고 마크다운 제목(#)은 쓰지 마세요.

[빵집 목록]
${describe(candidates) || "(검색된 빵집 없음)"}`;

    const contents: { role: "user" | "model"; parts: { text: string }[] }[] = [];
    for (const msg of Array.isArray(chatHistory) ? chatHistory.slice(-10) : []) {
      const role = msg?.role === "user" ? "user" : "model";
      if (contents.length === 0 && role === "model") continue; // must start with a user turn
      contents.push({ role, parts: [{ text: String(msg?.content ?? "").slice(0, 2000) }] });
    }
    contents.push({ role: "user", parts: [{ text: userMessage }] });

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        systemInstruction: system,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING },
            bakeryIds: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["answer", "bakeryIds"],
        },
      },
    });

    const parsed = JSON.parse(response.text ?? "{}");
    const validIds = new Set(candidates.map((c) => c.id));
    res.json({
      answer: String(parsed.answer ?? ""),
      // Only ids we actually supplied — never trust the model to invent one
      bakeryIds: (parsed.bakeryIds ?? []).filter((id: string) => validIds.has(id)),
    });
  } catch (err) {
    console.error("AI recommend failed:", err);
    if (isQuotaError(err)) return res.status(429).json({ error: QUOTA_MESSAGE });
    res.status(500).json({ error: "AI 빵비서 응답 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." });
  }
});

// POST /api/ai/course  { theme, preferredBread }
aiRouter.post("/course", async (req, res) => {
  const { theme = "", preferredBread = [] } = req.body ?? {};
  if (typeof theme !== "string" || !theme.trim() || theme.length > 100) {
    return res.status(400).json({ error: "코스 테마는 1~100자로 입력해 주세요." });
  }

  try {
    const candidates = await findCandidates(theme, [], 30);
    if (candidates.length < 2) {
      return res.status(404).json({ error: "이 지역은 아직 빵집 정보가 충분하지 않아요. 다른 동네로 시도해 주세요." });
    }

    const system = `당신은 빵지순례 코스를 짜는 도우미입니다. 테마 "${theme}"(선호 빵: ${preferredBread.join(", ") || "없음"})에 맞게 [빵집 목록]에서 걸어서 함께 돌기 좋은, 서로 가까운 빵집 2~4곳을 고르세요.
${TONE}
title은 20자 이내의 담백한 코스 이름, description은 코스를 고른 이유를 1~2문장으로 쓰세요.

[빵집 목록]
${describe(candidates)}`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: "테마에 맞는 코스를 골라 주세요.",
      config: {
        systemInstruction: system,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            bakeryIds: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["title", "description", "bakeryIds"],
        },
      },
    });

    const parsed = JSON.parse(response.text ?? "{}");
    const byId = new Map(candidates.map((c) => [c.id, c]));
    const picked = Array.from(new Set<string>(parsed.bakeryIds ?? []))
      .map((id) => byId.get(id))
      .filter((b): b is BakeryRow => !!b)
      .slice(0, 4);
    if (picked.length < 2) {
      return res.status(502).json({ error: "코스를 만들지 못했어요. 테마를 조금 바꿔서 다시 시도해 주세요." });
    }

    // Distance/time are computed from real coordinates, not by the model.
    // Straight-line distance × 1.3 approximates walking routes; 4 km/h walking pace.
    const ordered = orderByProximity(picked);
    let km = 0;
    for (let i = 1; i < ordered.length; i++) km += distanceKm(ordered[i - 1], ordered[i]) * 1.3;

    res.json({
      title: String(parsed.title ?? theme),
      description: String(parsed.description ?? ""),
      theme,
      totalDistance: Math.round(km * 10) / 10,
      totalDuration: Math.max(5, Math.round((km / 4) * 60)),
      bakeryIds: ordered.map((b) => b.id),
    });
  } catch (err) {
    console.error("AI course failed:", err);
    if (isQuotaError(err)) return res.status(429).json({ error: QUOTA_MESSAGE });
    res.status(500).json({ error: "코스 추천 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." });
  }
});
