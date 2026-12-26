/* Camada de dados: modo local (localStorage) ou Supabase (online). */
window.DB = (() => {
  const C = window.APP_CONFIG;
  const TABLES = ["contatos", "orcamentos", "ordens", "pagamentos", "servicos", "avisos", "despesas", "equipe"];
  const OPCIONAIS = ["equipe"]; // se a tabela ainda não existir no banco, o sistema segue funcionando
  const mode = C.SUPABASE_URL && C.SUPABASE_ANON_KEY ? "supabase" : "local";
  const KEY = (t) => "ax_" + t;
  const cache = Object.fromEntries(TABLES.map((t) => [t, []]));
  let sb = null;

  const uid = () =>
    crypto.randomUUID
      ? crypto.randomUUID()
      : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0;
          return (c === "x" ? r : (r & 3) | 8).toString(16);
        });

  async function init() {
    if (mode !== "supabase") return;
    if (!window.supabase) throw new Error("Não foi possível carregar a biblioteca do Supabase. Verifique a internet.");
    sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
  }

  async function getUser() {
    if (mode === "local") return null;
    const { data } = await sb.auth.getSession();
    return data.session?.user || null;
  }

  async function signIn(email, password) {
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.user;
  }

  async function signOut() {
    if (sb) await sb.auth.signOut();
  }

  async function loadAll() {
    if (mode === "local") {
      TABLES.forEach((t) => {
        try { cache[t] = JSON.parse(localStorage.getItem(KEY(t)) || "[]"); }
        catch { cache[t] = []; }
      });
      return;
    }
    const res = await Promise.all(TABLES.map((t) => sb.from(t).select("id,data")));
    res.forEach((r, i) => {
      if (r.error && OPCIONAIS.includes(TABLES[i])) { cache[TABLES[i]] = []; return; }
      if (r.error) throw r.error;
      cache[TABLES[i]] = r.data.map((x) => ({ ...x.data, id: x.id }));
    });
  }

  const persist = (t) => localStorage.setItem(KEY(t), JSON.stringify(cache[t]));
  const all = (t) => cache[t];
  const get = (t, id) => cache[t].find((x) => x.id === id);

  async function save(t, obj) {
    const now = new Date().toISOString();
    const rec = { ...obj, id: obj.id || uid(), created_at: obj.created_at || now, updated_at: now };
    if (mode === "supabase") {
      const { error } = await sb.from(t).upsert({ id: rec.id, data: rec, updated_at: now });
      if (error) throw error;
    }
    const i = cache[t].findIndex((x) => x.id === rec.id);
    if (i >= 0) cache[t][i] = rec; else cache[t].push(rec);
    if (mode === "local") persist(t);
    return rec;
  }

  async function remove(t, id) {
    if (mode === "supabase") {
      const { error } = await sb.from(t).delete().eq("id", id);
      if (error) throw error;
    }
    cache[t] = cache[t].filter((x) => x.id !== id);
    if (mode === "local") persist(t);
  }

  function exportAll() {
    return {
      app: "assessoria",
      versao: 1,
      exportado_em: new Date().toISOString(),
      dados: Object.fromEntries(TABLES.map((t) => [t, cache[t]])),
    };
  }

  async function importAll(obj) {
    const d = obj.dados || obj;
    for (const t of TABLES) {
      if (!Array.isArray(d[t])) continue;
      if (OPCIONAIS.includes(t) && !d[t].length) continue;
      const rows = d[t].map((r) => ({ ...r, id: r.id || uid() }));
      if (mode === "supabase") {
        const del = await sb.from(t).delete().not("id", "is", null);
        if (del.error) throw del.error;
        if (rows.length) {
          const ins = await sb.from(t).insert(rows.map((r) => ({ id: r.id, data: r })));
          if (ins.error) throw ins.error;
        }
      }
      cache[t] = rows;
      if (mode === "local") persist(t);
    }
  }

  return { mode, TABLES, init, getUser, signIn, signOut, loadAll, all, get, save, remove, exportAll, importAll, uid };
})();
