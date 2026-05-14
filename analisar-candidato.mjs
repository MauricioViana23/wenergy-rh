export default async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const dados = await req.json();
    const apiKey = Netlify.env.get("OPENAI_API_KEY");

    if (!apiKey) {
      return new Response(JSON.stringify({ error: "API key não configurada" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const prompt = `Você é especialista em RH da W-Energy, empresa de hidráulica e caça-vazamentos que atende clientes corporativos e industriais em campo.

Analise este candidato para a vaga de Técnico de Campo. Seja direto e objetivo — use os critérios da empresa.

CRITÉRIOS W-ENERGY:
- Experiência real em campo vale mais que certificado
- Respostas comportamentais vagas = sinal negativo
- Culpar exclusivamente terceiros = sinal negativo
- Histórico consistente na área = sinal positivo
- Referência fornecida = sinal positivo
- Assumir erros com aprendizado = sinal positivo

DADOS DO CANDIDATO:
Nome: ${dados.nome || "—"}
Idade: ${dados.idade || "—"} anos
Cidade: ${dados.bairro || "—"}, ${dados.cidade || "—"}
Experiência hidráulica: ${dados.exp_hidro || "—"}
Anos de experiência: ${dados.anos_exp || "—"}
Serviços executados: ${dados.servicos || "—"}
Dia a dia no último emprego: ${dados.dia_a_dia || "—"}
Experiência com caça-vazamento: ${dados.vazamento || "—"}

HISTÓRICO PROFISSIONAL:
${dados.empresa1 ? `Empresa 1: ${dados.empresa1} | Cargo: ${dados.cargo1} | Período: ${dados.entrada1} → ${dados.saida1} | Motivo: ${dados.motivo1}` : "—"}
${dados.empresa2 ? `Empresa 2: ${dados.empresa2} | Cargo: ${dados.cargo2} | Período: ${dados.entrada2} → ${dados.saida2} | Motivo: ${dados.motivo2}` : ""}
${dados.empresa3 ? `Empresa 3: ${dados.empresa3} | Cargo: ${dados.cargo3} | Período: ${dados.entrada3} → ${dados.saida3} | Motivo: ${dados.motivo3}` : ""}
Referência: ${dados.ref_nome || "—"} (${dados.ref_tel || "—"})

FORMAÇÃO:
Escolaridade: ${dados.escolaridade || "—"}
Cursos: ${dados.cursos || "—"}

DISPONIBILIDADE:
CNH: ${dados.cnh || "—"} | Veículo: ${dados.veiculo || "—"}
Disponibilidade: ${dados.disponibilidade || "—"}
Pretensão: ${dados.pretensao || "—"}

Responda APENAS em JSON válido, sem markdown, sem texto fora do JSON:
{
  "decisao": "GO" ou "ATENCAO" ou "NO-GO",
  "score_experiencia": número de 0 a 10,
  "score_comportamental": número de 0 a 10,
  "score_consistencia": número de 0 a 10,
  "pontos_positivos": ["ponto 1", "ponto 2", "ponto 3"],
  "pontos_atencao": ["ponto 1", "ponto 2"],
  "alertas": ["alerta 1"],
  "resumo": "2-3 frases diretas sobre o candidato",
  "proxima_acao": "ação recomendada para a recrutadora"
}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
        max_tokens: 800,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return new Response(JSON.stringify({ error: "OpenAI error", detail: err }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const result = await response.json();
    const text = result.choices[0].message.content.trim().replace(/```json|```/g, "");
    const analise = JSON.parse(text);

    return new Response(JSON.stringify({ status: "ok", analise }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const config = {
  path: "/api/analisar-candidato",
};
