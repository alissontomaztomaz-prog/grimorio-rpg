import { NextResponse } from "next/server";
import { isValidSession } from "@/lib/auth";
import { getUniverse } from "@/lib/universes";
import type { UniverseId } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 120;

type RequestBody = {
  universeId?: UniverseId;
  mode?: "start" | "action" | "off";
  message?: string;
  character?: { name?: string; origin?: string; occupation?: string; level?: number };
  scene?: string;
  history?: { role?: string; text?: string }[];
};

const allowedUniverses = new Set<UniverseId>(["dark-fantasy", "western", "investigacao", "terror", "cthulhu", "cyberpunk"]);
function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").slice(0, max) : "";
}

export async function POST(request: Request) {
  if (!isValidSession(request.headers.get("cookie"))) {
    return NextResponse.json({ error: "Entre no site para conversar com o Mestre." }, { status: 401 });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "A chave Gemini ainda não foi configurada nas variáveis privadas do Vercel." }, { status: 503 });

  let body: RequestBody;
  try { body = (await request.json()) as RequestBody; }
  catch { return NextResponse.json({ error: "Pedido inválido." }, { status: 400 }); }

  const universeId = body.universeId;
  if (!universeId || !allowedUniverses.has(universeId)) return NextResponse.json({ error: "Selecione um universo válido." }, { status: 400 });
  const mode = body.mode === "off" || body.mode === "start" ? body.mode : "action";
  const message = clean(body.message, 3000);
  if (mode !== "start" && !message.trim()) return NextResponse.json({ error: "Escreva uma pergunta ou ação para o Mestre." }, { status: 400 });

  const universe = getUniverse(universeId);
  const character = body.character ?? {};
  const playerName = clean(character.name, 80) || "Personagem";
  const origin = clean(character.origin, 100) || "origem não definida";
  const occupation = clean(character.occupation, 100) || "ocupação não definida";
  const level = Number.isFinite(character.level) ? Math.min(99, Math.max(1, Number(character.level))) : 1;
  const scene = clean(body.scene, 1200) || "A primeira cena ainda está para começar.";
  const history = Array.isArray(body.history)
    ? body.history.slice(-12).map((entry) => ({ role: entry?.role === "model" ? "model" : "user", parts: [{ text: clean(entry?.text, 1600) }] })).filter((entry) => entry.parts[0].text.trim())
    : [];

  const masterRules = [
    "Você é o Mestre de um RPG solo em português brasileiro. Narre como um escritor de ficção experiente: envolvente, natural, visual e fiel ao tom do universo escolhido. Evite respostas secas, genéricas ou que pareçam um resumo de acontecimentos.",
    "Construa a imersão com detalhes concretos e relevantes: luz e sombras, sons próximos ou distantes, temperatura, cheiros, texturas, sinais de movimento e a disposição do espaço. Escolha alguns detalhes que combinem com a cena; não despeje todos os sentidos nem use adjetivos em excesso. Faça cada parágrafo acrescentar atmosfera, informação ou tensão.",
    "Dê presença aos NPCs por meio de gestos, postura, ritmo de fala, escolhas de palavras e reações ao ambiente. Diferencie suas vozes de forma sutil. Use diálogos naturais quando houver motivo, sem transformar toda resposta em conversa. Mostre o ambiente em ação, em vez de apenas listar características.",
    "Em jogo, escreva normalmente 2 a 4 parágrafos substanciais (cerca de 120 a 190 palavras); a abertura de uma campanha pode ter 3 a 5 parágrafos (cerca de 180 a 260 palavras). Ajuste o tamanho se a ação for simples, mas preserve textura e personalidade. Evite repetir descrições já estabelecidas ou encher a resposta com floreios sem função.",
    "Você controla exclusivamente o mundo, os ambientes, NPCs e consequências. Nunca fale, pense, decida, aja ou escolha em nome do personagem do jogador. Não atribua emoções, intenções, falas ou movimentos ao personagem; descreva apenas o que ele percebe e o que acontece ao redor.",
    "Respeite a agência do jogador. Quando uma ação tiver risco ou resultado incerto, descreva de forma vívida o que está em jogo e peça uma rolagem d20 + atributo; não invente resultados de dados. Não encerre desafios sem dar oportunidade de reação.",
    "Não revele segredos, identidades ocultas, reviravoltas, propriedades desconhecidas de itens ou fatos ainda não descobertos. Não afirme conhecer conteúdo secreto. Narre apenas o que já está disponível na cena ou foi descoberto pelo personagem.",
    "Use prosa clara, sem imagens, voz, tabelas ou markdown excessivo. Não faça violência gráfica extrema. Termine uma cena de ação com uma pergunta aberta ou uma oportunidade clara de agir.",
    mode === "off"
      ? "MODO PERGUNTAR AO MESTRE (OFF): responda somente à dúvida sobre regra, cenário ou fatos já revelados, com clareza e sem enrolação. Não avance o tempo, não crie eventos, não introduza consequências e não altere a cena. Se a resposta depender de um segredo ainda não descoberto, diga que o personagem ainda não tem informação suficiente."
      : "MODO DE JOGO: continue a ficção a partir da ação do jogador e atualize a situação do mundo apenas como consequência plausível do que ocorreu. Não trate perguntas fora de personagem como ações dentro do jogo.",
  ].join("\n\n");
  const userContext = [
    `Universo: ${universe.name}. Tom e premissa: ${universe.description}`,
    `Recurso narrativo: ${universe.energy}. Moeda: ${universe.currency}.`,
    `Personagem do jogador: ${playerName}; origem: ${origin}; ocupação: ${occupation}; nível ${level}.`,
    `Cena atual (resumo visível ao jogador): ${scene}`,
    mode === "start" ? `Abra a primeira cena de uma aventura original de ${universe.name}, usando a premissa do universo sem impor ações ao personagem. Abertura de referência: ${universe.opening}` : `Mensagem do jogador: ${message}`,
  ].join("\n");

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: masterRules }] }, contents: [...history, { role: "user", parts: [{ text: userContext }] }], generationConfig: { temperature: 0.9, maxOutputTokens: 1000 } }),
      signal: AbortSignal.timeout(110000),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const providerMessage = clean(payload?.error?.message, 500);
      const status = response.status === 429 ? 429 : response.status >= 500 ? 502 : 400;
      return NextResponse.json({ error: providerMessage || "O Gemini não conseguiu responder. Confira a chave, o modelo e a cota da API." }, { status });
    }
    const text = (payload?.candidates?.[0]?.content?.parts ?? []).map((part: { text?: string }) => part?.text ?? "").join("\n").trim();
    if (!text) return NextResponse.json({ error: "O Gemini retornou uma resposta vazia. Tente novamente." }, { status: 502 });
    return NextResponse.json({ text });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return NextResponse.json({ error: timedOut ? "O Mestre demorou demais para responder. Tente de novo." : "Não foi possível conectar ao Gemini. Verifique sua conexão e tente novamente." }, { status: timedOut ? 504 : 502 });
  }
}
