export default async (req) => {
  try {
    const SUPABASE_URL = Netlify.env.get("SUPABASE_URL");
    const SUPABASE_KEY = Netlify.env.get("SUPABASE_ANON_KEY");

    // Busca candidatos ordenados por data de criação (mais recentes primeiro)
    const resCand = await fetch(
      `${SUPABASE_URL}/rest/v1/candidatos?select=*&order=created_at.desc&limit=200`,
      {
        headers: {
          "apikey": SUPABASE_KEY,
          "Authorization": `Bearer ${SUPABASE_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    if (!resCand.ok) {
      const err = await resCand.text();
      return new Response(JSON.stringify({ error: "Erro ao buscar candidatos", detail: err }), {
        status: 500, headers: { "Content-Type": "application/json" }
      });
    }

    const candidatos = await resCand.json();

    // Para cada candidato, busca empresas e cursos
    const resultado = await Promise.all(candidatos.map(async (c) => {
      const [resEmp, resCur] = await Promise.all([
        fetch(`${SUPABASE_URL}/rest/v1/empresas?candidato_id=eq.${c.id}&order=ordem.asc`, {
          headers: { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${SUPABASE_KEY}` }
        }),
        fetch(`${SUPABASE_URL}/rest/v1/cursos?candidato_id=eq.${c.id}&order=ordem.asc`, {
          headers: { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${SUPABASE_KEY}` }
        })
      ]);

      const empresas = resEmp.ok ? await resEmp.json() : [];
      const cursos   = resCur.ok ? await resCur.json() : [];

      return { ...c, empresas, cursos };
    }));

    return new Response(JSON.stringify({ status: "ok", candidatos: resultado }), {
      status: 200, headers: { "Content-Type": "application/json" }
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { "Content-Type": "application/json" }
    });
  }
};

export const config = {
  path: "/api/buscar-candidatos"
};
