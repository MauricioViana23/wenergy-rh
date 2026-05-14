export default async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const d = await req.json();
    const SUPABASE_URL = Netlify.env.get("SUPABASE_URL");
    const SUPABASE_KEY = Netlify.env.get("SUPABASE_ANON_KEY");

    // 1. Salva candidato principal
    const resCand = await fetch(`${SUPABASE_URL}/rest/v1/candidatos`, {
      method: "POST",
      headers: {
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify({
        id: d.id,
        data: d.data,
        nome: d.nome,
        idade: d.idade,
        tel: d.tel,
        bairro: d.bairro,
        cidade: d.cidade,
        como_soube: d.como_soube,
        exp_hidro: d.exp_hidro,
        anos_exp: d.anos_exp,
        servicos: d.servicos,
        dia_a_dia: d.dia_a_dia,
        vazamento: d.vazamento,
        ref_nome: d.ref_nome,
        ref_tel: d.ref_tel,
        escolaridade: d.escolaridade,
        cursos: d.cursos,
        cnh: d.cnh,
        veiculo: d.veiculo,
        disponibilidade: d.disponibilidade,
        pretensao: d.pretensao,
        status_rh: "⏳ Aguardando triagem"
      })
    });

    if (!resCand.ok) {
      const err = await resCand.text();
      return new Response(JSON.stringify({ error: "Erro ao salvar candidato", detail: err }), {
        status: 500, headers: { "Content-Type": "application/json" }
      });
    }

    // 2. Salva empresas
    const empresas = d.empresas || [];
    for (let i = 0; i < empresas.length; i++) {
      const e = empresas[i];
      if (!e.empresa) continue;
      await fetch(`${SUPABASE_URL}/rest/v1/empresas`, {
        method: "POST",
        headers: {
          "apikey": SUPABASE_KEY,
          "Authorization": `Bearer ${SUPABASE_KEY}`,
          "Content-Type": "application/json",
          "Prefer": "return=minimal"
        },
        body: JSON.stringify({
          candidato_id: d.id,
          ordem: i + 1,
          empresa: e.empresa,
          cargo: e.cargo,
          entrada: e.entrada,
          saida: e.saida,
          motivo: e.motivo
        })
      });
    }

    // 3. Salva cursos
    const cursosArr = d.cursosArr || [];
    for (let i = 0; i < cursosArr.length; i++) {
      const nome = cursosArr[i];
      if (!nome) continue;
      await fetch(`${SUPABASE_URL}/rest/v1/cursos`, {
        method: "POST",
        headers: {
          "apikey": SUPABASE_KEY,
          "Authorization": `Bearer ${SUPABASE_KEY}`,
          "Content-Type": "application/json",
          "Prefer": "return=minimal"
        },
        body: JSON.stringify({
          candidato_id: d.id,
          ordem: i + 1,
          nome_curso: nome
        })
      });
    }

    return new Response(JSON.stringify({ status: "ok", id: d.id }), {
      status: 200, headers: { "Content-Type": "application/json" }
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { "Content-Type": "application/json" }
    });
  }
};

export const config = {
  path: "/api/salvar-candidato"
};
