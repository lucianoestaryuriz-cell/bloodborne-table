
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

const PATHS = ["memoria", "medo", "vontade", "vazio", "vida"];

const responseSchema = {
  type: "OBJECT",
  properties: {
    caminhoPrincipal: {
      type: "STRING",
      enum: PATHS,
    },
    caminhoSecundario: {
      type: "STRING",
      nullable: true,
      enum: PATHS,
    },
    justificativaPrincipal: {
      type: "STRING",
    },
    justificativaSecundaria: {
      type: "STRING",
    },
    leituraPersonagem: {
      type: "STRING",
    },
    observacoes: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
  },
  required: [
    "caminhoPrincipal",
    "caminhoSecundario",
    "justificativaPrincipal",
    "justificativaSecundaria",
    "leituraPersonagem",
    "observacoes",
  ],
};

const systemPrompt = `
Você é um consultor narrativo do RPG Bloodborne Table,
ambientado no mundo de Eryndor.

Sua tarefa é analisar histórias de personagens e identificar
afinidade narrativa com os cinco Caminhos Arcanos.

REGRAS:
- Analise motivações, valores, decisões, conflitos e experiências.
- Não escolha caminhos apenas por palavras-chave.
- Não invente um sexto caminho.
- Não trate afinidade como destino obrigatório.
- O segundo caminho pode ser null quando não houver
  uma segunda afinidade suficientemente relevante.
- Explique as escolhas usando elementos da história.
- Não conceda poderes, magias ou habilidades.
- Não decida raça, classe ou elegibilidade para magia.
- A decisão final pertence ao jogador e ao mestre.

OS CINCO CAMINHOS:

MEMÓRIA:
"O que já existiu nunca desaparece completamente."
Ligado a lembranças, acontecimentos, registros e vestígios
do passado. Investiga ecos, revela conhecimentos esquecidos
e recupera memórias.

MEDO:
"Aquilo que a mente não consegue compreender."
Ligado a instintos, percepções, inseguranças e reações
profundas da consciência. Influencia percepções, provoca
hesitação e explora temores.

VONTADE:
"A força que resiste à realidade."
Representa determinação, resistência mental e imposição
da própria existência. Fortalece a si mesmo e resiste
a influências externas.

VAZIO:
"Aquilo que existe onde nada deveria existir."
Representa ausência, silêncio, ocultação e distorção.
Oculta manifestações e manipula aspectos imperceptíveis.

VIDA:
"A força que mantém a existência."
Relacionada à vitalidade, transformação, recuperação
e processos que sustentam os seres vivos.

A análise deve ser cuidadosa, específica e coerente
com a história apresentada.
`;

export default {
  fetch: withSupabase(
    { auth: ["publishable", "secret"] },
    async (req, _ctx) => {
      if (req.method !== "POST") {
        return Response.json(
          { error: "Método não permitido." },
          { status: 405 },
        );
      }

      const apiKey = Deno.env.get("GEMINI_API_KEY");

      if (!apiKey) {
        return Response.json(
          { error: "A IA não está configurada no servidor." },
          { status: 500 },
        );
      }

      let body: { historia?: unknown };

      try {
        body = await req.json();
      } catch {
        return Response.json(
          { error: "O corpo da solicitação é inválido." },
          { status: 400 },
        );
      }

      if (typeof body.historia !== "string") {
        return Response.json(
          { error: "Envie a história do personagem." },
          { status: 400 },
        );
      }

      const historia = body.historia.trim();

      if (historia.length < 80) {
        return Response.json(
          { error: "A história precisa ter pelo menos 80 caracteres." },
          { status: 400 },
        );
      }

      if (historia.length > 12000) {
        return Response.json(
          { error: "A história ultrapassou o limite de 12.000 caracteres." },
          { status: 400 },
        );
      }

      try {
        const response = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: systemPrompt }],
              },
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text: `Analise esta história:\n\n${historia}`,
                    },
                  ],
                },
              ],
              generationConfig: {
                responseMimeType: "application/json",
                responseSchema,
                temperature: 0.4,
              },
            }),
          },
        );

        if (!response.ok) {
          const errorData = await response.json().catch(() => null);

console.error(
  "Erro na API Gemini:",
  response.status,
  errorData?.error?.status ?? "UNKNOWN",
  errorData?.error?.message ?? "Sem detalhes adicionais",
);

          return Response.json(
            { error: "Não foi possível concluir a análise da história." },
            { status: 502 },
          );
        }

        const data = await response.json();

        const text = data.candidates?.[0]?.content?.parts
          ?.map((part: { text?: string }) => part.text ?? "")
          .join("");

        if (!text) {
          return Response.json(
            { error: "A IA não retornou uma análise válida." },
            { status: 502 },
          );
        }

        const analysis = JSON.parse(text);

        if (
          !PATHS.includes(analysis.caminhoPrincipal) ||
          (
            analysis.caminhoSecundario !== null &&
            !PATHS.includes(analysis.caminhoSecundario)
          )
        ) {
          return Response.json(
            { error: "A análise retornou um caminho inválido." },
            { status: 502 },
          );
        }

        return Response.json({ analysis });
      } catch (error) {
        console.error("Erro interno na análise:", error);

        return Response.json(
          { error: "Ocorreu um erro ao analisar o personagem." },
          { status: 500 },
        );
      }
    },
  ),
};
