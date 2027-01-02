(() => {
"use strict";
const C = window.APP_CONFIG;

/* ---------- utilitários ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = (v) => (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const pad = (n) => String(n).padStart(2, "0");
const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayISO = () => isoOf(new Date());
const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return isoOf(d); };
const diffDays = (iso) => Math.round((new Date(iso + "T12:00:00") - new Date(todayISO() + "T12:00:00")) / 864e5);
const fmtDate = (iso) => iso ? new Date(iso + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "") : "—";
const fmtDateFull = (iso) => iso ? new Date(iso + "T12:00:00").toLocaleDateString("pt-BR") : "—";
const fmtDateTime = (s) => s ? new Date(s).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).replace(".", "") : "";
const sum = (arr, f) => arr.reduce((a, x) => a + (Number(f(x)) || 0), 0);
const T = (t) => DB.all(t);

/* ---------- ícones ---------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20c-.3-2.6-1.8-4.4-4-5.1"/>',
  repeat: '<path d="M20 12a8 8 0 1 1-2.4-5.7L20 8.5"/><path d="M20 3.5v5h-5"/>',
  file: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5M8.5 13h7M8.5 17h4.5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  money: '<circle cx="12" cy="12" r="9"/><path d="M15 9.3c-.5-.9-1.6-1.4-3-1.4-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v1.9M12 16v2"/>',
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chat: '<path d="M4 20l1.4-4A8 8 0 1 1 8.5 19z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4M12 17v.3"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  down: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  up: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
  print: '<path d="M7 9V3h10v6M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2"/><path d="M7 14h10v7H7z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  sort: '<path d="M7 4v16M3.5 7.5 7 4l3.5 3.5M17 20V4M13.5 16.5 17 20l3.5-3.5"/>',
  chev: '<path d="m7 10 5 5 5-5"/>',
  logout: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h10"/>',
  swap: '<path d="M7 4 4 7l3 3M4 7h13M17 20l3-3-3-3M20 17H7"/>',
  thumb: '<path d="M7 11v9H4v-9zM7 11l4-7a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.3 20H7"/>',
  inbox: '<path d="M3 13h5l1.5 3h5L16 13h5M5 5h14l2 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>',
  filter: '<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>',
};
const ic = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ""}</svg>`;

/* ---------- vocabulário ---------- */
const ST = {
  contato: { "Novo": "violet", "Em atendimento": "green", "Aguardando informações": "amber", "Orçamento enviado": "blue", "Fechado": "green", "Perdido": "gray" },
  orcamento: { "Rascunho": "gray", "Enviado": "blue", "Sem retorno": "dark", "Aceito": "green", "Recusado": "red" },
  os: { "Aguardando pagamento de entrada": "blue", "Aguardando início": "gray", "Em produção": "violet", "Em revisão": "amber", "Pausado": "red", "Aguardando pagamento": "teal", "Finalizado": "green" },
};
ST.situacao = { Estudando: "green", Formado: "violet", Inativo: "gray" };
const SITUACOES = Object.keys(ST.situacao);
const pill = (txt, group) => `<span class="pill pill-${(ST[group] || {})[txt] || "gray"}">${esc(txt)}</span>`;
const pessoaIdx = (n) => Math.max(0, C.EQUIPE.indexOf(n));
const avatar = (n) => n ? `<span class="av av-${pessoaIdx(n) % 3}" title="${esc(n)}">${esc(n[0])}</span>` : "";
const pessoa = (n) => n ? `<span class="who">${avatar(n)}${esc(n)}</span>` : '<span class="muted">—</span>';
const ORIGENS = ["WhatsApp", "Instagram", "Indicação", "Site", "Outro"];
const FORMAS = ["PIX", "Cartão de crédito", "Boleto", "Transferência", "Dinheiro"];

// O.S. já produzida (entregue ao cliente): o prazo de produção não conta mais como atraso
const entregueOS = (o) => ["Aguardando pagamento", "Finalizado"].includes(o.status);
// O.S. pausada: o prazo fica suspenso enquanto espera o aluno
const MOTIVOS_PAUSA = ["Aguardando informações", "Aguardando material do aluno", "Pausado a pedido do aluno", "Aguardando pagamento", "Outro"];
// dia em que o aluno fechou o serviço (aceite da proposta); usado nos relatórios de pedidos
const fechamentoOS = (o) => o.data_fechamento || (o.orcamento_id && DB.get("orcamentos", o.orcamento_id)?.aceito_em) || (o.created_at || "").slice(0, 10);
const semAtraso = (o) => entregueOS(o) || o.status === "Pausado";
const prazoOS = (o) => {
  if (o.status === "Pausado") return `<span class="due due-pausa" title="${esc([o.pausa_motivo, o.pausa_detalhe].filter(Boolean).join(" · "))}">⏸ ${esc(o.pausa_motivo || "Pausado")}${o.pausado_em ? ` · desde ${fmtDate(o.pausado_em)}` : ""}</span>`;
  const tag = { "Aguardando pagamento": "Link enviado", "Finalizado": "Entregue" }[o.status];
  return tag ? `<span class="due due-ok">${ic("check", "sm")}${tag}${o.prazo ? ` · ${fmtDate(o.prazo)}` : ""}</span>` : prazoBadge(o.prazo);
};
function prazoBadge(iso, done) {
  if (!iso) return '<span class="muted">—</span>';
  if (done) return `<span class="due">${fmtDate(iso)}</span>`;
  const d = diffDays(iso);
  if (d < 0) return `<span class="due due-late">${ic("alert", "sm")}${fmtDate(iso)} · ${-d}d atraso</span>`;
  if (d === 0) return `<span class="due due-today">${ic("clock", "sm")}Hoje</span>`;
  if (d === 1) return `<span class="due due-soon">Amanhã</span>`;
  if (d <= 7) return `<span class="due due-soon">${fmtDate(iso)} · em ${d}d</span>`;
  return `<span class="due">${fmtDate(iso)}</span>`;
}
function waLink(tel, txt = "") {
  const n = String(tel || "").replace(/\D/g, "");
  if (!n) return null;
  return `https://wa.me/${n.length <= 11 ? "55" + n : n}${txt ? "?text=" + encodeURIComponent(txt) : ""}`;
}
const waBtn = (tel, txt) => {
  const l = waLink(tel, txt);
  return l ? `<a class="icon-btn wa" href="${l}" target="_blank" rel="noopener" data-stop title="Abrir WhatsApp">${ic("chat")}</a>` : `<span class="icon-btn disabled" title="Sem telefone">${ic("chat")}</span>`;
};
function gcalLink(o) {
  const d = todayISO();
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `Produção ${o.numero || ""} · ${o.servico || ""} (${o.cliente || ""})`,
    dates: `${d.replace(/-/g, "")}/${addDays(d, 1).replace(/-/g, "")}`,
    details: `Entrega para o cliente: ${fmtDateFull(o.prazo)}\n${o.obs || ""}`,
  });
  return "https://calendar.google.com/calendar/render?" + p;
}
const nextNum = (t, prefix, start) => {
  const n = Math.max(start, ...T(t).map((x) => parseInt(String(x.numero || "").replace(/\D/g, "")) || 0));
  return `${prefix}-${n + 1}`;
};

/* ---------- estado ---------- */
const S = {
  route: "inicio",
  user: { nome: C.EQUIPE[0] },
  tabs: {},
  q: {},
  f: { prodEtapa: "abertas", prodResp: "", prodServ: "", prodPrazo: "", prodPag: "", prodView: localStorage.getItem("ax_prodview") || "tabela" },
  cal: null,
};
const M = (list) => list; // sistema único: TA e TCC.360 juntas
const ativo = (c) => !["Fechado", "Perdido"].includes(c.status);
const PROP_ABERTAS = ["Enviado", "Sem retorno"];
const retornoDe = (o) => o.proximo_retorno || addDays((o.enviado_em || o.created_at || todayISO()).slice(0, 10), 2);
const followups = () => M(T("orcamentos")).filter((o) => PROP_ABERTAS.includes(o.status)).map((o) => ({ ...o, proximo_retorno: retornoDe(o) }));
const telKey = (t) => { let d = String(t || "").replace(/\D/g, ""); if (d.length >= 12 && d.startsWith("55")) d = d.slice(2); return d; };
// telefone para exibir: (xx) xxxxx-xxxx ou (xx) xxxx-xxxx; formatos fora do padrão ficam como foram digitados
const fmtTel = (t) => { const d = telKey(t); if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`; if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`; return String(t || "").trim(); };
// máscara enquanto digita
const maskTel = (v) => { const d = telKey(v).slice(0, 11); if (!d) return ""; if (d.length <= 2) return `(${d}`; if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`; if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`; return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`; };
const mesmoTel = (a, b) => { const x = telKey(a), y = telKey(b); return x.length >= 10 && y.length >= 10 && x.slice(0, 2) === y.slice(0, 2) && x.slice(-8) === y.slice(-8); };
const osAbertas = () => M(T("ordens")).filter((o) => o.status !== "Finalizado");
const parcSt = (p) => (p.pago_em ? "Pago" : diffDays(p.vencimento) < 0 ? "Atrasado" : "Pendente");

/* ---------- toast / modal ---------- */
function toast(msg, kind = "ok") {
  const t = $("#toast");
  t.innerHTML = `<div class="toast toast-${kind}">${kind === "ok" ? ic("check") : ic("alert")}<span>${esc(msg)}</span></div>`;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (t.innerHTML = ""), 3200);
}
function openModal(html, size = "") {
  $("#modal-root").innerHTML = `<div class="overlay" data-act="close-modal-bg"><div class="modal ${size}" role="dialog" aria-modal="true">${html}</div></div>`;
  setTimeout(() => $("#modal-root input:not([type=hidden]), #modal-root textarea")?.focus(), 30);
}
const closeModal = () => ($("#modal-root").innerHTML = "");

const CHECK_OS = [["trello", "Cadastrado no Trello"], ["pasta", "Abertura de pasta"], ["cronograma", "Cadastrado no cronograma"], ["prazo_aluno", "Prazo de entrega enviado ao aluno"]];
const checkFeitos = (o) => CHECK_OS.filter(([k]) => (o.checklist || {})[k]).length;
function field(f, v) {
  if (f.type === "html") return `<div class="full">${f.html}</div>`;
  if (f.type === "sec") return `<h4 class="sec-t form-sec">${f.label}${f.hint ? ` <small>${f.hint}</small>` : ""}</h4>`;
  const val = f.name === "telefone" ? fmtTel(v ?? f.default ?? "") : v ?? f.default ?? "";
  let input;
  if (f.type === "checklist") {
    const ck = v || {};
    return `<div class="field full"><span>${f.label} <em class="ck-count">${CHECK_OS.filter(([k]) => ck[k]).length}/${CHECK_OS.length}</em></span><div class="checklist">${CHECK_OS.map(([k, l]) => `<label class="ck-item ${ck[k] ? "on" : ""}"><input type="checkbox" name="ck_${k}" data-ck="${k}" ${ck[k] ? "checked" : ""}><span>${l}</span>${ck[k]?.em ? `<small>${esc(ck[k].por || "")} · ${fmtDate(ck[k].em)}</small>` : ""}</label>`).join("")}</div></div>`;
  }
  if (f.type === "select") {
    input = `<select name="${f.name}">${f.options.map((o) => {
      const [ov, ol] = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(ov)}" ${String(ov) === String(val) ? "selected" : ""}>${esc(ol)}</option>`;
    }).join("")}</select>`;
  } else if (f.type === "textarea") {
    input = `<textarea name="${f.name}" rows="${f.rows || 3}" placeholder="${esc(f.ph || "")}">${esc(val)}</textarea>`;
  } else {
    input = `<input name="${f.name}" type="${f.type || "text"}" value="${esc(val)}" ${f.type === "number" ? 'step="0.01" min="0"' : ""} ${f.required ? "required" : ""} ${f.list ? `list="${f.list}"` : ""} placeholder="${esc(f.ph || "")}">`;
  }
  return `<label class="field ${f.full ? "full" : ""}"${f.show ? ` data-show="${esc(f.show)}"` : ""}><span>${f.label}</span>${input}</label>`;
}
const datalists = () => `
  <datalist id="dl-servicos">${T("servicos").map((s) => `<option value="${esc(s.nome)}">`).join("")}</datalist>
  <datalist id="dl-clientes">${[...new Set(T("contatos").map((c) => c.nome))].map((n) => `<option value="${esc(n)}">`).join("")}</datalist>`;

function formModal({ title, fields, data = {}, onSave, extra = "", saveLabel = "Salvar", onDelete, size = "" }) {
  openModal(`<form class="modal-form" novalidate>
    <div class="modal-head"><h3>${title}</h3><button type="button" class="icon-btn" data-act="close-modal" aria-label="Fechar">${ic("x")}</button></div>
    <div class="modal-body"><div class="grid-form">${fields.map((f) => field(f, data[f.name])).join("")}</div>${extra}${datalists()}</div>
    <div class="modal-foot">${onDelete ? `<button type="button" class="btn btn-ghost danger" id="mDel">${ic("trash")}Excluir</button>` : ""}<span class="spacer"></span>
      <button type="button" class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary">${saveLabel}</button></div>
  </form>`, size);
  const form = $("#modal-root form");
  form.onsubmit = async (e) => {
    e.preventDefault();
    const req = fields.find((f) => f.required && !form.elements[f.name].value.trim());
    if (req) { toast(`Preencha: ${req.label}`, "err"); form.elements[req.name].focus(); return; }
    const fd = Object.fromEntries(new FormData(form));
    fields.forEach((f) => { if (f.type === "number" && fd[f.name] !== undefined) fd[f.name] = fd[f.name] === "" ? "" : Number(fd[f.name]); });
    const btn = form.querySelector(".btn-primary"); btn.disabled = true;
    try { await onSave({ ...data, ...fd }); closeModal(); render(); toast("Salvo!"); }
    catch (err) { console.error(err); toast("Não foi possível salvar: " + err.message, "err"); btn.disabled = false; }
  };
  if (onDelete) $("#mDel").onclick = async () => {
    if (!confirm("Excluir este registro? Essa ação não pode ser desfeita.")) return;
    try { await onDelete(); closeModal(); render(); toast("Excluído"); } catch (err) { toast(err.message, "err"); }
  };
  return form;
}

/* ---------- formulários ---------- */
const F = {
  contato: () => [
    { name: "data_cadastro", label: "Data de cadastro", type: "date" },
    { name: "situacao", label: "Status do cliente", type: "select", options: SITUACOES },
    { name: "nome", label: "Nome (como chamamos)", required: true },
    { name: "telefone", label: "Telefone (WhatsApp)", ph: "(11) 91234-5678" },
    { name: "nome_completo", label: "Nome completo do aluno", ph: "Preenchido ao fechar o serviço" },
    { name: "pagador", label: "Quem paga", ph: "Ex.: Maria Souza (mãe)" },
    { name: "curso", label: "Curso", ph: "Ex.: Enfermagem" },
    { name: "instituicao", label: "Instituição", ph: "Ex.: UNIP" },
  ],
  os: () => [
    { name: "numero", label: "Nº da OS" },
    { name: "cliente", label: "Cliente", required: true, list: "dl-clientes" },
    { name: "telefone", label: "WhatsApp" },
    { name: "nome_completo", label: "Nome completo do aluno" },
    { name: "pagador", label: "Quem paga" },
    { name: "servico", label: "Serviço", required: true, list: "dl-servicos" },
    { name: "responsavel", label: "Responsável", type: "select", options: C.EQUIPE },
    { name: "data_fechamento", label: "Data de fechamento", type: "date" },
    { name: "prazo", label: "Prazo de entrega", type: "date", required: true },
    { name: "status", label: "Etapa", type: "select", options: Object.keys(ST.os) },
    { name: "valor", label: "Valor (R$)", type: "number" },
    { name: "instituicao", label: "Instituição", ph: "Ex.: UNIP, Cruzeiro do Sul" },
    { name: "curso", label: "Curso", ph: "Ex.: Enfermagem" },
    { name: "link_visualizacao", label: "Link de visualização (quando concluir)", full: true, ph: "https://…" },
    { name: "checklist", label: "Checklist", type: "checklist" },
    { name: "obs", label: "Observações / orientações", type: "textarea", full: true },
  ],
  pag: () => [
    { name: "cliente", label: "Cliente", required: true, list: "dl-clientes" },
    { name: "descricao", label: "Descrição", ph: "Ex.: OS-1050 · parcela 1/2" },
    { name: "valor", label: "Valor (R$)", type: "number", required: true },
    { name: "vencimento", label: "Vencimento", type: "date", required: true },
    { name: "pago_em", label: "Pago em", type: "date" },
    { name: "forma", label: "Forma", type: "select", options: FORMAS },
    { name: "telefone", label: "WhatsApp" },
  ],
  servico: () => [
    { name: "nome", label: "Serviço", required: true },
    { name: "cobranca", label: "Forma de cobrança", type: "select", options: [["fixo", "Valor fixo"], ["pagina", "Por página"], ["unidade", "Por unidade (ex.: cada apresentação)"]] },
    { name: "valor", label: "Valor (R$) — por página ou por unidade, se for o caso", type: "number", required: true },
    { name: "unidade", label: "Nome da unidade (ex.: apresentações, semestres)" },
    { name: "qtd_padrao", label: "Nº de páginas padrão (só para cobrança por página)", type: "number" },
    { name: "trabalho_escrito", label: "É trabalho escrito?", type: "select", options: [["sim", "Sim — inclui ABNT/Vancouver, correção, relatório de IA e plágio"], ["nao", "Não"]] },
    { name: "prazo_dias", label: "Prazo médio (dias)", type: "number" },
    { name: "inclusos", label: "O que está incluso (um item por linha)", type: "textarea", full: true, rows: 6 },
  ],
};

/* ---------- ajustes automáticos em dados antigos ---------- */
const CRUZEIRO = [
  { nome: "Projeto de Extensão – Cruzeiro do Sul (DreamShaper)", cobranca: "fixo", valor: 300, trabalho_escrito: "nao", prazo_dias: 15,
    inclusos: "Desenvolvimento do projeto na plataforma DreamShaper\nOrganização da documentação para envio" },
  { nome: "Projeto de Extensão – Cruzeiro do Sul (relatório)", cobranca: "unidade", unidade: "relatórios", valor: 120, qtd_padrao: 1, trabalho_escrito: "nao", prazo_dias: 10,
    inclusos: "Elaboração do relatório no formato exigido pela instituição\nOrganização da documentação para postagem" },
];
async function migrar() {
  if (!localStorage.getItem("ax_mig_cruzeiro") && T("servicos").length) {
    for (const sv of CRUZEIRO) if (!servDef(sv.nome)) await DB.save("servicos", sv);
    localStorage.setItem("ax_mig_cruzeiro", "1");
  }
  if (DB.mode === "local" && !localStorage.getItem("ax_mig_desp") && !T("despesas").length && T("ordens").length) {
    const dia = (n) => addDays(todayISO(), n);
    const ex = [
      { descricao: "Canva Pro", categoria: "Serviços e ferramentas", fornecedor: "Canva", valor: 34.9, vencimento: dia(3), recorrencia: "Mensal", forma: "Cartão de crédito" },
      { descricao: "Google Workspace", categoria: "Serviços e ferramentas", fornecedor: "Google", valor: 32, vencimento: dia(-4), pago_em: dia(-4), recorrencia: "Mensal", forma: "Cartão de crédito" },
      { descricao: "Contador / MEI (DAS)", categoria: "Impostos e taxas", valor: 76.6, vencimento: dia(-1), recorrencia: "Mensal", forma: "Boleto" },
      { descricao: "Turbinar post – vagas TCC", categoria: "Tráfego pago", plataforma: "Instagram – turbinar post", perfil: "Instagram TCC.360", valor: 60, inicio: dia(-9), fim: dia(-3), vencimento: dia(-3), pago_em: dia(-9), forma: "Cartão de crédito", alcance: 4200, mensagens: 14, clientes: 2, vendas: 1125, recorrencia: "Não repete" },
    ];
    for (const d of ex) await DB.save("despesas", { ...d, exemplo: true });
    localStorage.setItem("ax_mig_desp", "1");
  }
  if (!localStorage.getItem("ax_mig_entrada")) {
    for (const o of T("ordens")) if (o.status === "Aguardando início" && !T("pagamentos").some((p) => p.ordem_id === o.id && p.pago_em) && T("pagamentos").some((p) => p.ordem_id === o.id))
      await DB.save("ordens", { ...o, status: "Aguardando pagamento de entrada" });
    localStorage.setItem("ax_mig_entrada", "1");
  }
  for (const c of T("contatos")) if (!c.situacao || (!c.curso && /\s[·–-]\s/.test(c.instituicao || ""))) {
    const partes = !c.curso && /\s[·–-]\s/.test(c.instituicao || "") ? c.instituicao.split(/\s[·–-]\s/) : null;
    await DB.save("contatos", { ...c, situacao: c.situacao || (c.status === "Perdido" ? "Inativo" : "Estudando"), ...(partes ? { curso: partes[0].trim(), instituicao: partes.slice(1).join(" – ").trim() } : {}) });
  }
  for (const c of T("contatos")) if (c.status === "Pronto p/ orçamento") await DB.save("contatos", { ...c, status: "Em atendimento" });
  const ANT = "Projeto de Extensão – UNIP, Unicesumar e Uniasselvi", UNIP = "Projeto de Extensão – UNIP", OUT = "Projeto de Extensão – Unicesumar e Uniasselvi";
  const velho = T("servicos").find((x) => x.nome === ANT);
  if (velho) {
    await DB.save("servicos", { ...velho, nome: UNIP, valor: 1.5 });
    if (!servDef(OUT)) { const { id, created_at, updated_at, ...resto } = velho; await DB.save("servicos", { ...resto, nome: OUT, valor: 1.8 }); }
    for (const o of T("orcamentos")) if ((o.itens || []).some((i) => i.servico === ANT) || o.servico === ANT)
      await DB.save("orcamentos", { ...o, servico: o.servico === ANT ? UNIP : o.servico, itens: (o.itens || []).map((i) => i.servico === ANT ? { ...i, servico: UNIP, unit: Number(i.unit) === 1.85 ? 1.5 : i.unit } : i) });
    for (const t of ["ordens", "contatos"]) for (const r of T(t)) if (r.servico === ANT) await DB.save(t, { ...r, servico: UNIP });
  }
}

/* ---------- navegação (dois níveis) ---------- */
const NAV = [
  { id: "inicio", label: "Início", icon: "home" },
  { id: "avisos", label: "Avisos da equipe", icon: "chat", badge: () => notificacoes().length },
  { group: "comercial", label: "Comercial", icon: "users", items: [
    { id: "contatos", label: "Clientes cadastrados" },
    { id: "followup", label: "Follow-up" },
  ] },
  { group: "orcamentos", label: "Orçamentos", icon: "file", items: [
    { act: "novo-orc", label: "Novo orçamento" },
    { id: "orcamentos", label: "Acompanhar propostas" },
  ] },
  { group: "os", label: "Ordens de serviço", icon: "layers", items: [
    { act: "nova-os", label: "Nova ordem de serviço" },
    { id: "producao", label: "Todas as ordens" },
    { id: "posvenda", label: "Pós-venda" },
    { id: "agenda", label: "Agenda de entregas" },
    { id: "osrel", label: "Relatório de pedidos" },
  ] },
  { group: "financeiro", label: "Financeiro", icon: "money", items: [
    { id: "fingeral", label: "Visão geral" },
    { id: "receber", label: "Contas a receber" },
    { id: "recebimentos", label: "Recebimentos" },
    { id: "pagar", label: "Contas a pagar" },
    { id: "trafego", label: "Tráfego pago" },
    { id: "investimentos", label: "Investimentos futuros" },
    { id: "fluxo", label: "Fluxo de caixa" },
  ] },
  { group: "cadastros", label: "Cadastros", icon: "inbox", items: [
    { id: "clientes", label: "Clientes" },
    { id: "servicos", label: "Serviços e preços" },
  ] },
  { group: "config", label: "Configurações", icon: "settings", items: [
    { id: "backup", label: "Backup" },
    { id: "integracoes", label: "Integrações" },
    { id: "equipe", label: "Equipe e acessos" },
  ] },
];
const TITLES = {};
NAV.forEach((n) => { if (n.id) TITLES[n.id] = [n.label]; (n.items || []).forEach((i) => { if (i.id) TITLES[i.id] = [n.label, i.label]; }); });
const ROTAS_ANTIGAS = { financeiro: "receber", config: "servicos" };
const navAberto = () => { try { return JSON.parse(localStorage.getItem("ax_nav") || "{}"); } catch { return {}; } };
function renderNav() {
  const aberto = navAberto();
  return NAV.map((n) => {
    if (!n.items) { const b = n.badge ? n.badge() : 0; return `<a href="#/${n.id}" class="nav-item ${S.route === n.id ? "active" : ""}">${ic(n.icon)}<span>${n.label}</span>${b ? `<em class="nav-badge">${b}</em>` : ""}</a>`; }
    const temAtivo = n.items.some((i) => i.id === S.route);
    const open = aberto[n.group] === true || (temAtivo && aberto[n.group] !== false);
    const total = sum(n.items, (i) => (i.badge ? i.badge() : 0));
    return `<div class="nav-sec ${open ? "open" : ""} ${temAtivo ? "has-active" : ""}">
      <button class="nav-item nav-parent" data-act="nav-toggle" data-v="${n.group}" aria-expanded="${open}">${ic(n.icon)}<span>${n.label}</span>${!open && total ? `<em class="nav-badge">${total}</em>` : ""}${ic("chev", "sm chev")}</button>
      <div class="nav-sub">${n.items.map((i) => {
        if (i.act) return `<button class="nav-subitem act" data-act="${i.act}">${ic("plus", "sm")}<span>${i.label}</span></button>`;
        const b = i.badge ? i.badge() : 0;
        return `<a href="#/${i.id}" class="nav-subitem ${S.route === i.id ? "active" : ""}"><span>${i.label}</span>${b ? `<em class="nav-badge">${b}</em>` : ""}</a>`;
      }).join("")}</div>
    </div>`;
  }).join("");
}

function shell() {
  const hoje = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).replace(".", "");
  $("#app").innerHTML = `
  <aside class="sidebar">
    <div class="brand" id="profileBox"></div>
    <nav id="nav"></nav>
    <div class="side-foot">
      <a class="side-link" href="https://calendar.google.com" target="_blank" rel="noopener">${ic("calendar")}<span>Google Agenda</span>${ic("ext", "sm")}</a>
      <div id="userBox"></div>
    </div>
  </aside>
  <div class="scrim" data-act="menu"></div>
  <div class="main-wrap">
    <header class="topbar">
      <button class="icon-btn menu-btn" data-act="menu" aria-label="Menu">${ic("menu")}</button>
      <h1 id="pageTitle"></h1>
      <div class="top-date">${ic("calendar")}${hoje}</div>
      <button class="btn btn-primary" data-act="novo-orc">${ic("plus")}<span>Novo orçamento</span></button>
    </header>
    <main id="main"></main>
  </div>
  <div id="modal-root"></div><div id="toast" aria-live="polite"></div>`;
}
function renderChrome() {
  $("#nav").innerHTML = renderNav();
  const perfil = (C.PERFIS || {})[S.user.nome] || {};
  const nomeCompleto = perfil.nome || S.user.nome;
  const iniciais = nomeCompleto.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  $("#profileBox").innerHTML = `<div class="brand-mark">${esc(iniciais)}</div><div><b>${esc(nomeCompleto)}</b><small>${esc(perfil.cargo || "Equipe")}</small></div>`;
  $("#userBox").innerHTML = `<button class="side-link side-btn" data-act="${DB.mode === "local" ? "switch-user" : "logout"}">${ic(DB.mode === "local" ? "swap" : "logout")}<span>${DB.mode === "local" ? "Trocar usuário (modo local)" : "Sair"}</span></button>`;
  const tt = TITLES[S.route] || ["Início"];
  $("#pageTitle").innerHTML = tt.length > 1 ? `<span class="crumb">${esc(tt[0])}</span> / ${esc(tt[1])}` : esc(tt[0]);
}
function render() {
  const ae = document.activeElement;
  const keep = ae && ae.id && $("#main")?.contains(ae) ? { id: ae.id, s: ae.selectionStart, e: ae.selectionEnd } : null;
  renderChrome();
  $("#main").innerHTML = `<div class="page page-${S.route}">${(PAGES[S.route] || PAGES.inicio)()}</div>`;
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.focus(); try { el.setSelectionRange(keep.s, keep.e); } catch {} } }
}

/* ---------- componentes ---------- */
const kpi = (icon, label, value, tone = "violet", sub = "", act = "") =>
  `<div class="kpi ${act ? "clickable" : ""}" ${act}><div class="kpi-ic tone-${tone}">${ic(icon)}</div><div><span>${label}</span><b>${value}</b>${sub ? `<small>${sub}</small>` : ""}</div></div>`;
const tabs = (page, items, cur) =>
  `<div class="tabs">${items.map(([k, l, n]) => `<button class="tab ${cur === k ? "on" : ""}" data-act="tab" data-page="${page}" data-v="${esc(k)}">${l}${n !== undefined ? ` <em>${n}</em>` : ""}</button>`).join("")}</div>`;
const searchBox = (key, ph) =>
  `<label class="search">${ic("search")}<input id="q-${key}" data-q="${key}" value="${esc(S.q[key] || "")}" placeholder="${ph}"></label>`;
const empty = (msg, icon = "inbox") => `<div class="empty">${ic(icon)}<p>${msg}</p></div>`;
const match = (obj, key, fields) => { const q = (S.q[key] || "").trim().toLowerCase(); const qd = /[a-z]/.test(q) ? "" : q.replace(/\D/g, ""); return !q || fields.some((f) => String(obj[f] || "").toLowerCase().includes(q) || (qd.length >= 3 && String(obj[f] || "").replace(/\D/g, "").includes(qd))); };
const sel = (id, label, opts, cur) =>
  `<label class="fsel"><span>${label}</span><select data-chg="filtro" data-k="${id}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${cur === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;

/* ================= PÁGINAS ================= */
const PAGES = {};

/* ----- Início ----- */
PAGES.inicio = () => {
  const now = new Date();
  const h = now.getHours();
  const saud = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
  const nome = S.user.nome;
  const dl = now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const dataLonga = dl[0].toUpperCase() + dl.slice(1);
  const pct = Math.min(100, Math.max(0, Math.round(((h * 60 + now.getMinutes()) - 8 * 60) / (10 * 60) * 100)));

  const fu = followups();
  const fuHoje = fu.filter((c) => diffDays(c.proximo_retorno) <= 0);
  const abertas = osAbertas();
  const emProd = abertas.filter((o) => !entregueOS(o));
  const semana = emProd.filter((o) => o.prazo && diffDays(o.prazo) >= 0 && diffDays(o.prazo) <= 7);
  const atrasadas = emProd.filter((o) => o.prazo && diffDays(o.prazo) < 0 && !semAtraso(o));
  const minhas = abertas.filter((o) => o.responsavel === nome);
  const pags = M(T("pagamentos"));
  const mes = todayISO().slice(0, 7);
  const aReceber = pags.filter((p) => !p.pago_em && p.vencimento && p.vencimento.slice(0, 7) <= mes);
  const recebido = sum(pags.filter((p) => p.pago_em?.startsWith(mes)), (p) => p.valor);
  const vencidas = pags.filter((p) => (parcSt(p) === "Atrasado" || (!p.pago_em && diffDays(p.vencimento) === 0)) && !prometidoOk(p));
  const entregasHoje = emProd.filter((o) => o.prazo === todayISO()).length;

  // Foco de hoje
  const pvFoco = chamados().filter((c) => c.status !== "Resolvido").sort((a, b) => (a.prazo || "9").localeCompare(b.prazo || "9"));
  const itens = [
    ...atrasadas.map((o) => ({ ord: 0, html: focoOS(o, "late") })),
    ...emProd.filter((o) => o.prazo && diffDays(o.prazo) >= 0 && diffDays(o.prazo) <= 1).map((o) => ({ ord: 1, html: focoOS(o) })),
    ...fuHoje.sort((a, b) => a.proximo_retorno.localeCompare(b.proximo_retorno)).map((o) => ({ ord: 2, html: focoFU(o) })),
    ...vencidas.map((p) => ({ ord: 3, html: focoPag(p) })),
    ...pvFoco.map((c) => ({ ord: pvAtrasado(c) ? 0 : 1, html: focoPV(c) })),
  ].sort((a, b) => a.ord - b.ord);

  const frase = [];
  if (entregasHoje) frase.push(`<b>${entregasHoje}</b> entrega${entregasHoje > 1 ? "s" : ""} hoje`);
  if (fuHoje.length) frase.push(`<b>${fuHoje.length}</b> retorno${fuHoje.length > 1 ? "s" : ""} para fazer`);
  if (pvFoco.length) frase.push(`<b>${pvFoco.length}</b> chamado${pvFoco.length > 1 ? "s" : ""} de pós-venda`);
  if (atrasadas.length) frase.push(`<b>${atrasadas.length}</b> entrega${atrasadas.length > 1 ? "s" : ""} atrasada${atrasadas.length > 1 ? "s" : ""}`);
  const resumo = frase.length ? `Hoje você tem ${frase.join(", ").replace(/, ([^,]*)$/, " e $1")}.` : "Nada urgente por aqui. Bom momento para adiantar a produção ✨";

  const prox = emProd.filter((o) => o.prazo && diffDays(o.prazo) >= 0).sort((a, b) => a.prazo.localeCompare(b.prazo)).slice(0, 6);
  const maxFin = Math.max(recebido, sum(aReceber, (p) => p.valor), 1);

  return `
  <section class="hello">
    <div class="hello-text">
      <span class="hello-date">${dataLonga}</span>
      <h2>${saud}, ${esc(nome)}</h2>
      <p>${resumo}</p>
      <div class="dayline"><span>Seu dia até agora</span><div class="bar"><i style="width:${pct}%"></i></div><span>${pct}%</span></div>
    </div>
    <svg class="hello-art" viewBox="0 0 120 120" aria-hidden="true"><path d="M66 18a40 40 0 1 0 34 64A33 33 0 0 1 66 18z"/><path d="M88 30l2.6 7.4L98 40l-7.4 2.6L88 50l-2.6-7.4L78 40l7.4-2.6z"/><path d="M104 62l1.4 3.6L109 67l-3.6 1.4L104 72l-1.4-3.6L99 67l3.6-1.4z"/></svg>
    <div class="quick">
      <button data-act="novo-contato">${ic("users")}Novo contato</button>
      <button data-act="novo-orc">${ic("file")}Novo orçamento</button>
      <button data-act="nova-os">${ic("layers")}Nova ordem de serviço</button>
      <button data-act="novo-pag">${ic("money")}Lançar recebimento</button>
    </div>
  </section>

  <section class="kpis">
    ${kpi("repeat", "Retornos para hoje", fuHoje.length, fuHoje.some((c) => diffDays(c.proximo_retorno) < 0) ? "red" : "violet", fuHoje.filter((c) => diffDays(c.proximo_retorno) < 0).length ? `${fuHoje.filter((c) => diffDays(c.proximo_retorno) < 0).length} atrasado(s)` : "em dia", 'data-act="go" data-v="followup"')}
    ${kpi("calendar", "Entregas em 7 dias", semana.length, "violet", atrasadas.length ? `${atrasadas.length} atrasada(s)` : "nenhuma atrasada", 'data-act="go" data-v="agenda"')}
    ${kpi("layers", "Minhas demandas", minhas.length, "teal", `${abertas.length} abertas na equipe`, 'data-act="go-minhas"')}
    ${kpi("money", "A receber no mês", money(sum(aReceber, (p) => p.valor)), "green", `${money(recebido)} já recebido`, 'data-act="go" data-v="receber"')}
  </section>

  <section class="home-grid">
    <div class="card">
      <div class="card-head"><h3>Foco de hoje</h3><span class="muted">${itens.length} ${itens.length === 1 ? "item" : "itens"}</span></div>
      <div class="foco">${itens.length ? itens.map((i) => i.html).join("") : empty("Tudo em dia! Nenhum retorno, entrega ou cobrança pendente para hoje.", "check")}</div>
    </div>
    <div class="col">
      ${avisosWidget()}
      <div class="card">
        <div class="card-head"><h3>Próximas entregas</h3><a href="#/agenda" class="link">Ver agenda</a></div>
        ${prox.length ? `<ul class="mini-list">${prox.map((o) => `
          <li data-act="edit-os" data-id="${o.id}">
            <div class="ml-date"><b>${new Date(o.prazo + "T12:00").getDate()}</b><span>${new Date(o.prazo + "T12:00").toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}</span></div>
            <div class="ml-main"><b>${esc(o.cliente)}</b><span>${esc(o.servico)}</span></div>
            ${avatar(o.responsavel)}
          </li>`).join("")}</ul>` : empty("Nenhuma entrega programada.")}
      </div>
      <div class="card">
        <div class="card-head"><h3>Financeiro do mês</h3><a href="#/receber" class="link">Abrir</a></div>
        <div class="finbars">
          <div><span>Recebido</span><div class="fb"><i class="g" style="width:${(recebido / maxFin) * 100}%"></i></div><b>${money(recebido)}</b></div>
          <div><span>A receber</span><div class="fb"><i class="v" style="width:${(sum(aReceber, (p) => p.valor) / maxFin) * 100}%"></i></div><b>${money(sum(aReceber, (p) => p.valor))}</b></div>
        </div>
      </div>
    </div>
  </section>
  ${backupLembrete()}`;
};
function focoOS(o, late) {
  return `<div class="foco-item" data-act="edit-os" data-id="${o.id}">
    <div class="fi-ic ${late ? "tone-red" : "tone-violet"}">${ic(late ? "alert" : "layers")}</div>
    <div class="fi-main"><b>${late ? "Entrega atrasada" : "Entrega"} · ${esc(o.cliente)}</b><span>${esc(o.servico)} · ${esc(o.numero || "")}</span></div>
    <div class="fi-meta">${prazoBadge(o.prazo)}${avatar(o.responsavel)}</div>
  </div>`;
}
function focoPV(c) {
  const late = pvAtrasado(c);
  return `<div class="foco-item" data-act="pv-abrir" data-oid="${c.o.id}" data-id="${c.id}">
    <div class="fi-ic tone-red">${ic("repeat")}</div>
    <div class="fi-main"><b>Pós-venda${late ? " atrasado" : ""} · ${esc(c.o.cliente)}</b><span>${esc(c.numero)} · ${esc(c.o.numero || "")} · ${esc(c.tipo)} · ${esc(c.status)}</span></div>
    <div class="fi-meta">${prazoBadge(c.prazo)}${avatar(c.responsavel)}</div>
  </div>`;
}
function focoFU(o) {
  return `<div class="foco-item" data-act="edit-orc" data-id="${o.id}">
    <div class="fi-ic tone-amber">${ic("repeat")}</div>
    <div class="fi-main"><b>Retorno de proposta · ${esc(o.cliente)}</b><span>${esc(o.numero || "")} · ${esc(tituloOrc(o))} · ${money(totalOrc(o))}</span></div>
    <div class="fi-meta">${prazoBadge(o.proximo_retorno)}${waBtn(o.telefone)}<button class="icon-btn" data-act="retorno-orc" data-id="${o.id}" title="Registrar retorno">${ic("check")}</button></div>
  </div>`;
}
function focoPag(p) {
  return `<div class="foco-item" data-act="edit-pag" data-id="${p.id}">
    <div class="fi-ic tone-green">${ic("money")}</div>
    <div class="fi-main"><b>Cobrança · ${esc(p.cliente)}</b><span>${money(p.valor)} · ${esc(p.descricao || "")}</span>${resumoCob(cobDe(p))}</div>
    <div class="fi-meta">${prazoBadge(p.vencimento)}${waBtn(p.telefone, cobrancaTxt(p))}<button class="icon-btn" data-act="cob-add" data-pid="${p.id}" title="Registrar no histórico (cobrança)">${ic("edit")}</button><button class="icon-btn" data-act="pagar" data-id="${p.id}" title="Marcar como pago">${ic("check")}</button></div>
  </div>`;
}
const cobrancaTxt = (p) => `Olá, ${String(p.cliente || "").split(" ")[0]}! Tudo bem? Passando para lembrar do pagamento de ${money(p.valor)} (${p.descricao || "serviço"}), com vencimento em ${fmtDateFull(p.vencimento)}. Qualquer dúvida, estou à disposição!`;
function backupLembrete() {
  const last = localStorage.getItem("ax_last_backup");
  const dias = last ? -diffDays(last.slice(0, 10)) : null;
  if (dias !== null && dias < 7) return "";
  return `<div class="notice">${ic("down")}<span>${last ? `Seu último backup foi há ${dias} dias.` : "Você ainda não fez nenhum backup."} Faça a cópia semanal no HD externo.</span><button class="btn btn-ghost sm" data-act="backup">Baixar backup agora</button></div>`;
}

/* ----- Avisos da equipe ----- */
const PRIOR = { normal: ["Normal", "gray"], importante: ["Importante", "amber"], urgente: ["Urgente", "red"] };
const tempoAtras = (iso) => {
  const min = Math.round((Date.now() - new Date(iso)) / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "ontem" : d < 7 ? `há ${d} dias` : fmtDateTime(iso);
};
const lido = (a) => a.por === S.user.nome || (a.lido_por || []).includes(S.user.nome);
const paraMim = (a) => !a.para || a.para === "Todos" || a.para === S.user.nome || a.por === S.user.nome;
const avisosVisiveis = () => T("avisos").filter(paraMim).sort((a, b) => (b.fixado ? 1 : 0) - (a.fixado ? 1 : 0) || (b.created_at || "").localeCompare(a.created_at || ""));
const resolvido = (a) => !!a.resolvido_em;
const statusAviso = (a) => resolvido(a) ? "Resolvido" : a.status === "Aguardando informações" ? "Aguardando informações" : "Pendente";
const avisosAbertos = () => avisosVisiveis().filter((a) => !resolvido(a));
const naoLidos = () => avisosAbertos().filter((a) => !lido(a));
// notificações: avisos que esperam resposta minha. Saem da contagem quando o aviso é resolvido,
// quando eu respondo (a última mensagem passa a ser minha) ou quando fica "Aguardando informações"
const ultimoAutor = (a) => (a.respostas || []).slice(-1)[0]?.por || a.por;
const precisaResposta = (a) => !resolvido(a) && a.status !== "Aguardando informações" && ultimoAutor(a) !== S.user.nome;
const notificacoes = () => avisosAbertos().filter(precisaResposta);

function avisoHTML(a, completo) {
  const [pl, pc] = PRIOR[a.prioridade] || PRIOR.normal;
  const resp = a.respostas || [];
  const meu = a.por === S.user.nome;
  if (resolvido(a)) return `<div class="aviso resolvido">
    ${avatar(a.por)}
    <div class="av-body">
      <div class="av-meta"><b>${esc(a.por)}</b>${a.para && a.para !== "Todos" ? `<span class="muted">→ ${esc(a.para)}</span>` : ""}<span class="muted">· ${tempoAtras(a.created_at)}</span>
        <span class="pill pill-green">${ic("check", "sm")}Resolvido por ${esc(a.resolvido_por || "")} · ${tempoAtras(a.resolvido_em)}</span></div>
      <p>${esc(a.texto).replace(/\n/g, "<br>")}</p>
      ${a.resolucao ? `<p class="muted small">Solução: ${esc(a.resolucao)}</p>` : ""}
      ${completo && (a.respostas || []).length ? `<div class="replies">${a.respostas.map((r) => `<div class="reply">${avatar(r.por)}<div><b>${esc(r.por)}</b> <span class="muted small">${tempoAtras(r.data)}</span><p>${esc(r.texto)}</p></div></div>`).join("")}</div>` : ""}
      <div class="av-actions">${a.pv ? `<button class="link-btn" data-act="pv-abrir" data-oid="${a.pv.oid}" data-id="${a.pv.cid}">${ic("repeat", "sm")}Abrir chamado</button>` : ""}<button class="link-btn" data-act="aviso-status" data-id="${a.id}">${ic("edit", "sm")}Marcar status</button>
        ${completo && (meu || isAdmin()) ? `<button class="link-btn danger" data-act="aviso-excluir" data-id="${a.id}">Excluir</button>` : ""}</div>
    </div>
  </div>`;
  return `<div class="aviso ${precisaResposta(a) ? "novo" : ""} ${a.fixado ? "fixo" : ""} pr-${a.prioridade || "normal"}">
    ${avatar(a.por)}
    <div class="av-body">
      <div class="av-meta"><b>${esc(a.por)}</b>${a.para && a.para !== "Todos" ? `<span class="muted">→ ${esc(a.para)}</span>` : ""}<span class="muted">· ${tempoAtras(a.created_at)}</span>
        ${a.prioridade && a.prioridade !== "normal" ? `<span class="pill pill-${pc}">${pl}</span>` : ""}${a.status === "Aguardando informações" ? '<span class="pill pill-amber">Aguardando informações</span>' : ""}${a.fixado ? `<span class="pin" title="Fixado">📌</span>` : ""}${precisaResposta(a) ? '<span class="dot-new">responder</span>' : ""}</div>
      ${a.status_nota ? `<p class="muted small">Status: ${esc(a.status_nota)}</p>` : ""}
      <p>${esc(a.texto).replace(/\n/g, "<br>")}</p>
      ${completo && resp.length ? `<div class="replies">${resp.map((r) => `<div class="reply">${avatar(r.por)}<div><b>${esc(r.por)}</b> <span class="muted small">${tempoAtras(r.data)}</span><p>${esc(r.texto)}</p></div></div>`).join("")}</div>` : !completo && resp.length ? `<a class="link small" href="#/avisos">${resp.length} resposta${resp.length > 1 ? "s" : ""}</a>` : ""}
      <div class="av-actions">
        ${a.pv ? `<button class="link-btn ok" data-act="pv-abrir" data-oid="${a.pv.oid}" data-id="${a.pv.cid}">${ic("repeat", "sm")}Abrir chamado</button>` : ""}
        ${completo ? `<button class="link-btn" data-act="aviso-responder" data-id="${a.id}">${ic("chat", "sm")}Responder</button>` : `<a class="link-btn" href="#/avisos">${ic("chat", "sm")}Responder</a>`}
        <button class="link-btn ok" data-act="aviso-status" data-id="${a.id}">${ic("edit", "sm")}Marcar status</button>
        <button class="link-btn" data-act="aviso-fixar" data-id="${a.id}">${a.fixado ? "Desafixar" : "Fixar no topo"}</button>
        ${completo && (meu || isAdmin()) ? `<button class="link-btn danger" data-act="aviso-excluir" data-id="${a.id}">Excluir</button>` : ""}
      </div>
      ${completo ? `<div class="reply-box" id="rb-${a.id}" hidden><input placeholder="Escreva uma resposta e tecle Enter" data-reply="${a.id}"><button class="btn btn-primary sm" data-act="aviso-enviar-resp" data-id="${a.id}">Enviar</button></div>` : ""}
    </div>
  </div>`;
}
const composer = (id) => `<form class="composer" data-composer="${id}">
  <textarea name="texto" rows="2" placeholder="Escreva um aviso para a equipe…"></textarea>
  <div class="comp-row">
    <select name="prioridade" aria-label="Prioridade">${Object.entries(PRIOR).map(([k, [l]]) => `<option value="${k}">${l}</option>`).join("")}</select>
    <select name="para" aria-label="Para quem">${["Todos", ...C.EQUIPE.filter((n) => n !== S.user.nome)].map((n) => `<option value="${esc(n)}">${n === "Todos" ? "Para todos" : "Para " + esc(n)}</option>`).join("")}</select>
    <span class="spacer"></span><button class="btn btn-primary sm">${ic("chat", "sm")}Publicar</button>
  </div>
</form>`;

function avisosWidget() {
  const lista = avisosAbertos();
  const nl = notificacoes().length;
  return `<div class="card avisos-w">
    <div class="card-head"><h3>Avisos da equipe ${nl ? `<em class="nav-badge">${nl}</em>` : ""}</h3><a href="#/avisos" class="link">Ver todos</a></div>
    ${composer("home")}
    <div class="avisos-list">${lista.slice(0, 4).map((a) => avisoHTML(a, false)).join("") || '<p class="muted small">Nenhum aviso em aberto. Tudo resolvido! ✨</p>'}</div>
  </div>`;
}

PAGES.avisos = () => {
  const tab = S.tabs.avisos || "todos";
  const base = avisosAbertos();
  const feitos = avisosVisiveis().filter(resolvido).sort((a, b) => b.resolvido_em.localeCompare(a.resolvido_em));
  const grupos = { resolvidos: feitos, todos: base, naolidos: base.filter(precisaResposta), fixados: base.filter((a) => a.fixado), urgentes: base.filter((a) => a.prioridade === "urgente"), aguardando: base.filter((a) => a.status === "Aguardando informações"), meus: base.filter((a) => a.por === S.user.nome) };
  const list = (grupos[tab] || base).filter((a) => match({ ...a, r: (a.respostas || []).map((r) => r.texto).join(" ") }, "avisos", ["texto", "por", "r"]));
  return `
  <div class="page-head"><div><h2>Avisos da equipe</h2><p>Recados entre a equipe. Use <b>Marcar status</b> para indicar se o caso está pendente, aguardando informações ou resolvido. O número no menu mostra os avisos esperando resposta sua: ele baixa quando você responde, marca como resolvido ou como aguardando informações.</p></div>
</div>
  <div class="card">${composer("page")}</div>
  <div class="card">
    ${tabs("avisos", [["todos", "Em aberto", base.length], ["naolidos", "Para responder", grupos.naolidos.length], ["fixados", "Fixados", grupos.fixados.length], ["urgentes", "Urgentes", grupos.urgentes.length], ["aguardando", "Aguardando informações", grupos.aguardando.length], ["meus", "Enviados por mim", grupos.meus.length], ["resolvidos", "Resolvidos"]], tab)}
    <div class="toolbar">${searchBox("avisos", "Buscar nos avisos…")}</div>
    <div class="avisos-list">${list.map((a) => avisoHTML(a, true)).join("") || empty(tab === "resolvidos" ? "Nenhum aviso resolvido ainda." : "Nenhum aviso em aberto aqui. Tudo resolvido!", "check")}</div>
  </div>`;
};

async function publicarAviso(form) {
  const texto = form.elements.texto.value.trim();
  if (!texto) return toast("Escreva o aviso", "err");
  await DB.save("avisos", { texto, prioridade: form.elements.prioridade.value, para: form.elements.para.value, por: S.user.nome, fixado: false, lido_por: [], respostas: [] });
  toast("Aviso publicado"); render();
}
async function responderAviso(id) {
  const inp = document.querySelector(`[data-reply="${id}"]`);
  const texto = inp?.value.trim();
  if (!texto) return;
  const a = DB.get("avisos", id);
  await DB.save("avisos", { ...a, respostas: [...(a.respostas || []), { por: S.user.nome, texto, data: new Date().toISOString() }], lido_por: [S.user.nome] });
  render();
}

/* ----- Clientes cadastrados ----- */
const cadastroDe = (c) => (c.data_cadastro || c.created_at || "").slice(0, 10);
function dadosCliente(c) {
  const doCli = (r) => (c.id && r.contato_id === c.id) || mesmoTel(r.telefone, c.telefone) || (r.cliente && r.cliente === c.nome);
  const props = T("orcamentos").filter(doCli);
  const enviadas = props.filter((o) => o.status !== "Rascunho");
  const ordens = T("ordens").filter((o) => doCli(o) || props.some((p) => p.id === o.orcamento_id));
  const hist = [];
  enviadas.forEach((o) => hist.push({ data: (o.enviado_em || o.created_at || "").slice(0, 10), txt: `Proposta <b>${esc(o.numero || "")}</b> emitida, investimento de <b>${money(totalOrc(o))}</b>.` }));
  ordens.forEach((os) => {
    const p = props.find((x) => x.id === os.orcamento_id);
    hist.push({ data: (os.created_at || "").slice(0, 10), txt: p ? `Proposta <b>${esc(p.numero)}</b> transformada em <b>${esc(os.numero || "O.S")}</b>, valor de <b>${money(os.valor)}</b>.` : `<b>${esc(os.numero || "O.S")}</b> aberta (${esc(os.servico || "")}), valor de <b>${money(os.valor)}</b>.` });
    const pagos = parcelasOS(os).filter((x) => x.pago_em).sort((a, b) => a.pago_em.localeCompare(b.pago_em));
    const quitado = pagOS(os).falta <= 0;
    pagos.forEach((x, k) => {
      const tipo = k === 0 && pagos.length < 2 && quitado && parcelasOS(os).length === 1 ? "Pago valor integral" : k === 0 ? "Pago entrada" : k === pagos.length - 1 && quitado ? "Pago saldo final" : "Pago parcela";
      hist.push({ data: x.pago_em, txt: `${tipo} de <b>${money(x.valor)}</b> referente à <b>${esc(os.numero || "O.S")}</b>${p ? ` e proposta <b>${esc(p.numero)}</b>` : ""}.` });
    });
    (os.chamados || []).forEach((c) => {
      hist.push({ data: (c.aberto_em || "").slice(0, 10), txt: `Chamado de pós-venda <b>${esc(c.numero)}</b> aberto para <b>${esc(os.numero || "O.S")}</b>: ${esc(c.tipo)}.` });
      if (c.resolvido_em) hist.push({ data: c.resolvido_em.slice(0, 10), txt: `Pós-venda <b>${esc(c.numero)}</b> resolvido${c.resolucao ? `: ${esc(c.resolucao)}` : "."}` });
    });
  });
  (c.historico || []).forEach((h, k) => { if (h.tipo === "manual") hist.push({ data: (h.data || "").slice(0, 10), manual: k, txt: `<span class="tag">${esc(h.tipo_inter || "Interação")}</span> ${esc(h.nota)}${h.por ? ` <span class="muted small">· ${esc(h.por)}</span>` : ""}` }); });
  hist.sort((a, b) => (b.data || "").localeCompare(a.data || ""));
  const ult = [c.ultima_interacao, ...hist.map((h) => h.data)].filter(Boolean).sort().pop() || cadastroDe(c);
  return { props, enviadas, ordens, hist, ult };
}
PAGES.contatos = () => {
  const base = M(T("contatos"));
  const sit = S.f.cliSit || "";
  const list = base
    .filter((c) => !sit || (c.situacao || "Estudando") === sit)
    .filter((c) => match(c, "contatos", ["nome", "telefone", "curso", "instituicao"]))
    .map((c) => ({ c, x: dadosCliente(c) }))
    .sort((a, b) => (b.x.ult || "").localeCompare(a.x.ult || ""));
  return `
  <div class="page-head"><div><h2>Clientes cadastrados</h2><p>Todos os clientes, com histórico de propostas, ordens de serviço e pagamentos.</p></div><button class="btn btn-primary" data-act="novo-contato">${ic("plus")}Novo cliente</button></div>
  <div class="card">
    <div class="toolbar">${searchBox("contatos", "Buscar por nome, telefone, curso ou instituição…")}
      ${sel("cliSit", "Status do cliente", [["", "Todos"], ...SITUACOES.map((x) => [x, x])], sit)}
      <span class="muted small">${list.length} cliente${list.length === 1 ? "" : "s"}</span></div>
    ${list.length ? `<div class="table-wrap"><table class="tbl">
      <thead><tr><th>Cliente</th><th>Curso</th><th>Instituição</th><th>Cadastro</th><th>Últ. interação</th><th class="r">Propostas</th><th>Status</th><th class="r"></th></tr></thead>
      <tbody>${list.map(({ c, x }) => `<tr data-act="edit-contato" data-id="${c.id}">
        <td><div class="cell-main"><b>${esc(c.nome)}</b><span>${esc(fmtTel(c.telefone))}</span></div></td>
        <td>${esc(c.curso || "—")}</td><td>${esc(c.instituicao || "—")}</td>
        <td class="nowrap">${fmtDate(cadastroDe(c))}</td><td class="nowrap">${fmtDate(x.ult)}</td>
        <td class="r">${x.enviadas.length}</td>
        <td>${pill(c.situacao || "Estudando", "situacao")}</td>
        <td class="r nowrap">${waBtn(c.telefone)}</td>
      </tr>`).join("")}</tbody></table></div>` : empty("Nenhum cliente encontrado.")}
  </div>`;
};

/* ----- Follow-up (propostas enviadas) ----- */
PAGES.followup = () => {
  const per = periodo("fu", "tudo");
  const fu = followups().filter((o) => per.dentro(dataEnvio(o)));
  const envPer = T("orcamentos").filter((o) => o.status !== "Rascunho" && per.dentro(dataEnvio(o)));
  const aceitasPer = envPer.filter((o) => o.status === "Aceito").length, recusPer = envPer.filter((o) => o.status === "Recusado").length;
  const atras = fu.filter((o) => diffDays(o.proximo_retorno) < 0);
  const hoje = fu.filter((o) => diffDays(o.proximo_retorno) === 0);
  const prox = fu.filter((o) => diffDays(o.proximo_retorno) > 0);
  const tab = S.tabs.followup || (atras.length ? "atrasados" : hoje.length ? "hoje" : "todos");
  const map = { atrasados: atras, hoje, proximos: prox, todos: fu };
  const list = (map[tab] || fu).filter((o) => match(o, "followup", ["cliente", "numero", "servico", "telefone"]))
    .sort((a, b) => a.proximo_retorno.localeCompare(b.proximo_retorno));
  return `
  <div class="page-head"><div><h2>Follow-up</h2><p>Propostas enviadas aguardando resposta. Cobre o retorno e registre a decisão do cliente.</p></div><button class="btn btn-primary" data-act="novo-orc">${ic("plus")}Novo orçamento</button></div>
  <div class="card per-bar">
    ${sel("fuPer", "Período (data de envio)", PERIODOS_ORC(), S.f.fuPer || "tudo")}
    ${S.f.fuPer === "custom" ? `<label class="fsel"><span>De</span><input type="date" data-chg="filtro" data-k="fuDe" value="${per.de}"></label><label class="fsel"><span>Até</span><input type="date" data-chg="filtro" data-k="fuAte" value="${per.ate}"></label>` : ""}
    <span class="muted small">${per.tudo ? "Todas as propostas" : `${fmtDateFull(per.de)} a ${fmtDateFull(per.ate)}`} · ${envPer.length} enviada(s): ${aceitasPer} aceita(s), ${recusPer} recusada(s), ${fu.length} em follow-up · conversão ${pct(aceitasPer, envPer.length)}%</span>
  </div>
  <section class="kpis">
    ${kpi("alert", "Retornos atrasados", atras.length, "red")}
    ${kpi("calendar", "Retornos para hoje", hoje.length, "violet")}
    ${kpi("clock", "Próximos retornos", prox.length, "amber")}
    ${kpi("money", "Em negociação", money(sum(fu, totalOrc)), "green", `${fu.length} proposta${fu.length === 1 ? "" : "s"}`)}
  </section>
  <div class="card">
    ${tabs("followup", [["atrasados", "Atrasados", atras.length], ["hoje", "Hoje", hoje.length], ["proximos", "Próximos", prox.length], ["todos", "Todas", fu.length]], tab)}
    <div class="toolbar">${searchBox("followup", "Buscar cliente, proposta ou serviço…")}</div>
    ${list.length ? `<div class="table-wrap"><table class="tbl">
      <thead><tr><th>Proposta</th><th class="r">Valor</th><th>Enviada</th><th>Retorno</th><th>Situação</th><th class="r">Ações</th></tr></thead>
      <tbody>${list.map((o) => `<tr data-act="edit-orc" data-id="${o.id}">
        <td><div class="cell-main"><b>${esc(o.cliente)}</b><span>${esc(o.numero || "")} · ${esc(tituloOrc(o))}</span></div></td>
        <td class="r"><b>${money(totalOrc(o))}</b></td>
        <td>${fmtDate((o.enviado_em || o.created_at || "").slice(0, 10))}</td>
        <td>${prazoBadge(o.proximo_retorno)}</td><td>${pill(o.status, "orcamento")}</td>
        <td class="r nowrap">${waBtn(o.telefone)}<button class="btn btn-ghost sm" data-act="retorno-orc" data-id="${o.id}">${ic("check")}Registrar retorno</button></td>
      </tr>`).join("")}</tbody></table></div>` : empty(tab === "atrasados" ? "Nenhum retorno atrasado. 👏" : "Nenhuma proposta aguardando resposta aqui.", "check")}
  </div>`;
};
function retornoModal(id) {
  const o = DB.get("orcamentos", id);
  if (!o) return;
  const hist = (o.historico || []).length ? `<div class="hist"><h4>Histórico da proposta</h4>${o.historico.map((h) => `<div class="hist-item"><i></i><div><b>${fmtDateTime(h.data)}</b> · ${esc(h.por || "")}<p>${esc(h.nota)}</p></div></div>`).join("")}</div>` : "";
  formModal({
    title: `Retorno · ${esc(o.numero || "")} · ${esc(o.cliente)}`,
    fields: [
      { name: "resposta", label: "Resposta do cliente", type: "select", full: true, options: [["aguardando", "Ainda está decidindo (agendar novo retorno)"], ["Aceito", "Aceitou a proposta"], ["Recusado", "Recusou a proposta"], ["Sem retorno", "Não respondeu"]] },
      { name: "nota", label: "O que foi conversado?", type: "textarea", full: true, rows: 3, ph: "Ex.: vai confirmar com a família até sexta" },
      { name: "dias", label: "Próximo retorno em", type: "select", options: [["1", "1 dia"], ["2", "2 dias"], ["3", "3 dias"], ["5", "5 dias"], ["7", "7 dias"]] },
    ],
    data: { resposta: "aguardando", dias: "3" },
    extra: `<div class="modal-actions">${waBtn(o.telefone)}<span class="muted small">Proposta de ${money(totalOrc(o))} enviada em ${fmtDate((o.enviado_em || o.created_at || "").slice(0, 10))}</span></div>` + hist,
    saveLabel: "Registrar",
    onSave: async (d) => {
      const nota = d.nota?.trim();
      if (d.resposta === "aguardando") return agendarRetorno(o, Number(d.dias), "", null, nota ? `Retorno da proposta ${o.numero}: ${nota}` : `Retorno da proposta ${o.numero} feito.`);
      if (nota) await agendarRetorno(o, Number(d.dias), "", null, `Retorno da proposta ${o.numero}: ${nota}`);
      setTimeout(() => decidir(o.id, d.resposta), 50);
    },
  });
}

/* ----- Orçamentos ----- */
const servDef = (nome) => T("servicos").find((s) => s.nome === nome);
const cobrancaDe = (s) => (s && s.cobranca) || "fixo";
const precoLabel = (s) => cobrancaDe(s) === "pagina" ? `${money(s.valor)} por página` : cobrancaDe(s) === "unidade" ? `${money(s.valor)} cada` : money(s.valor);
const linhas = (t) => String(t || "").split("\n").map((l) => l.replace(/^[\s•✅*\-]+/, "").trim()).filter(Boolean);
const itensOf = (o) => (Array.isArray(o.itens) && o.itens.length ? o.itens : o.servico ? [{ servico: o.servico, qtd: 1, unit: Number(o.valor) || 0 }] : []);
const subtotalOrc = (o) => sum(itensOf(o), (i) => (Number(i.qtd) || 0) * (Number(i.unit) || 0));
// taxa de urgência: percentual sobre o valor do serviço (antes do desconto)
const URG_CONDS = [
  { id: "reduzida", nome: "Antecedência reduzida", desc: "3 a 5 dias antes do prazo normal", sug: [20, 30], texto: "Entrega solicitada com antecedência reduzida em relação ao prazo padrão.", quando: "Exige apenas uma reorganização leve da agenda." },
  { id: "apertado", nome: "Prazo apertado", desc: "entrega em 24h a 48h", sug: [40, 50], texto: "Entrega solicitada em caráter prioritário, no prazo de 24 a 48 horas.", quando: "Exige prioridade imediata e pausa em outras demandas." },
  { id: "mesmodia", nome: "Mesmo dia", desc: "entrega em poucas horas", sug: [70, 100], texto: "Entrega solicitada para o mesmo dia, com dedicação exclusiva à demanda.", quando: "Exige foco exclusivo e altera toda a rotina do dia." },
  { id: "fora", nome: "Fora do horário comercial", desc: "noites, fins de semana ou feriados", sug: [50, 100], texto: "Produção realizada fora do horário comercial (noites, fins de semana ou feriados).", quando: "Compensa o período de descanso (lógica de horas extras)." },
];
const URG_PCTS = [20, 30, 40, 50, 70, 100];
const urgCond = (o) => URG_CONDS.find((c) => c.id === o.urgencia?.cond);
const taxaUrg = (o) => (o.urgencia?.pct ? Math.round(subtotalOrc(o) * Number(o.urgencia.pct)) / 100 : 0);
const brutoOrc = (o) => subtotalOrc(o) + taxaUrg(o);
const totalOrc = (o) => Math.max(0, brutoOrc(o) - (Number(o.desconto) || 0));
const tituloOrc = (o) => (o.titulo || "").trim() || itensOf(o)[0]?.servico || "Serviço";
const validadeOrc = (o) => addDays((o.created_at || todayISO()).slice(0, 10), Number(o.validade_dias) || 7);
const PADRAO_OBS = () => (C.PROPOSTA?.observacoes || []).join("\n");
function itemLabel(i) {
  const s = servDef(i.servico);
  const q = Number(i.qtd) || 1;
  let t = i.servico + (i.detalhe ? ` – ${i.detalhe}` : "");
  if (cobrancaDe(s) === "pagina") t += ` (${q} páginas)`;
  else if (cobrancaDe(s) === "unidade" && q > 1) t += ` (${q} ${s.unidade || "unidades"})`;
  else if (cobrancaDe(s) === "fixo" && q > 1) t += ` (${q}x)`;
  return t;
}
function condTxt(o, total) {
  const rod = C.PROPOSTA?.forma_pagamento || "Pagamento via Pix ou cartão de crédito.";
  if (o.condicao === "avista") return `À vista.\n${rod}`;
  if (o.condicao === "outro") return `${(o.condicao_txt || "A combinar.").trim()}\n${rod}`;
  const a = Math.round(total * 50) / 100;
  return `50% de entrada (${money(a)}) e 50% (${money(total - a)}) na entrega.\n${rod}`;
}
function propostaTxt(o) {
  const it = itensOf(o);
  const tot = totalOrc(o);
  const desc = Number(o.desconto) || 0;
  const L = [`📑 *PROPOSTA – ${tituloOrc(o).toUpperCase()}*`];
  L.push("");
  if (it.length > 1 || (it[0] && itemLabel(it[0]) !== tituloOrc(o))) {
    L.push("*Atividades contempladas:*");
    it.forEach((i) => L.push(`✅ ${itemLabel(i)}`));
    L.push("");
  }
  const inc = linhas(o.inclusos ?? o.escopo);
  if (inc.length) { L.push("*O que está incluso:*"); inc.forEach((l) => L.push(`• ${l}`)); L.push(""); }
  const tx = taxaUrg(o);
  if (tx) {
    const c = urgCond(o);
    L.push(`🧾 *Valor do serviço:* ${money(subtotalOrc(o))}`);
    L.push(`⚡ *Taxa de urgência (+${o.urgencia.pct}%):* ${money(tx)}`);
    const motivo = [c ? c.texto : "", `${(o.urgencia.prazo_padrao || "").trim() ? `Nosso prazo padrão é de ${o.urgencia.prazo_padrao.trim()} para produção, seguindo a distribuição em nossa agenda. ` : ""}Devido à urgência, é cobrado adicional.`].filter(Boolean).join(" ");
    if (motivo) L.push(motivo);
    L.push("");
  }
  L.push(desc ? `💰 *Valor do investimento:* de ~${money(brutoOrc(o))}~ por *${money(tot)}*` : `💰 *Valor do investimento:* ${money(tot)}`);
  L.push("", `📅 *Prazo de entrega:* ${o.prazo_entrega ? fmtDateFull(o.prazo_entrega) : "A combinar"}`);
  L.push("", `💳 *Condições de pagamento:*`, condTxt(o, tot));
  const obs = linhas(o.observacoes ?? PADRAO_OBS());
  if (obs.length) { L.push("", "OBSERVAÇÃO:"); obs.forEach((l) => L.push(`• ${l}`)); }
  L.push("", `⏳ Proposta válida até ${fmtDateFull(validadeOrc(o))}.`);
  return L.join("\n");
}
const waHTML = (txt) => esc(txt).replace(/\*([^*\n]+)\*/g, "<b>$1</b>").replace(/~([^~\n]+)~/g, "<s>$1</s>").replace(/\n/g, "<br>");

const MOTIVOS_PERDA = ["Preço acima do esperado", "Prazo não atendia", "Fechou com outra assessoria", "Desistiu ou adiou o trabalho", "Vai fazer sozinho(a)", "Parou de responder", "Outro"];
const PENDENTES = ["Enviado", "Sem retorno"];
const diasDesde = (iso) => (iso ? -diffDays(iso.slice(0, 10)) : 0);

const PERIODOS_ORC = () => [["tudo", "Todo o período"], ...PERIODOS];
const dataEnvio = (o) => (o.enviado_em || o.created_at || "").slice(0, 10);
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
PAGES.orcamentos = () => {
  const per = periodo("orc", "tudo");
  const base = T("orcamentos").filter((o) => per.dentro(dataEnvio(o)));
  const por = (st) => base.filter((o) => o.status === st);
  const aguard = por("Enviado"), semRet = por("Sem retorno"), rasc = por("Rascunho"), aceitos = por("Aceito"), recus = por("Recusado");
  const enviadas = base.filter((o) => o.status !== "Rascunho");
  const decididos = aceitos.length + recus.length + semRet.length;
  const conv = pct(aceitos.length, enviadas.length);
  const convValor = pct(sum(aceitos, totalOrc), sum(enviadas, totalOrc));
  // conversão por mês (quando o período tem mais de um mês)
  const mesesConv = [...new Set(enviadas.map((o) => dataEnvio(o).slice(0, 7)))].sort();
  const porMes = mesesConv.map((m) => { const e = enviadas.filter((o) => dataEnvio(o).startsWith(m)); const a = e.filter((o) => o.status === "Aceito"); return { m, e: e.length, a: a.length, v: sum(a, totalOrc) }; });
  // conversão por serviço
  const servs = [...new Set(enviadas.map(tituloOrc))];
  const porServ = servs.map((sv) => { const e = enviadas.filter((o) => tituloOrc(o) === sv); const a = e.filter((o) => o.status === "Aceito"); return { sv, e: e.length, a: a.length }; }).sort((x, y) => y.e - x.e || y.a - x.a).slice(0, 8);
  const funil = [["Enviadas", enviadas.length, sum(enviadas, totalOrc), "v"], ["Aceitas", aceitos.length, sum(aceitos, totalOrc), "g"], ["Recusadas", recus.length, sum(recus, totalOrc), "r"], ["Sem retorno", semRet.length, sum(semRet, totalOrc), "a"], ["Aguardando resposta", aguard.length, sum(aguard, totalOrc), "c"]];
  const tab = S.tabs.orcamentos || "Enviado";
  const filtros = { Enviado: aguard, "Sem retorno": semRet, Rascunho: rasc, Aceito: aceitos, Recusado: recus, todos: base };
  const list = (filtros[tab] || base).filter((o) => match({ ...o, t: tituloOrc(o) }, "orcamentos", ["cliente", "numero", "t", "motivo_perda"]))
    .sort((a, b) => PENDENTES.includes(tab) ? (a.enviado_em || a.created_at || "").localeCompare(b.enviado_em || b.created_at || "") : (b.updated_at || "").localeCompare(a.updated_at || ""));
  const motivos = MOTIVOS_PERDA.map((m) => [m, recus.filter((o) => o.motivo_perda === m).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
  const maxM = Math.max(1, ...motivos.map(([, n]) => n));
  const rel = dadosRelOrc();
  const tempoMed = rel.tempos.length ? Math.round(rel.tempos.reduce((s, x) => s + x, 0) / rel.tempos.length) : null;

  const decisao = (o) => `<div class="decide">
      <button class="dc dc-ok" data-act="decidir" data-v="Aceito" data-id="${o.id}">${ic("check", "sm")}Aceito</button>
      <button class="dc dc-no" data-act="decidir" data-v="Recusado" data-id="${o.id}">${ic("x", "sm")}Recusado</button>
      <button class="dc dc-wait ${o.status === "Sem retorno" ? "on" : ""}" data-act="decidir" data-v="Sem retorno" data-id="${o.id}">${ic("clock", "sm")}Sem retorno</button>
    </div>`;
  const linha = (o) => {
    const pend = PENDENTES.includes(o.status);
    const dias = diasDesde(o.enviado_em || o.created_at);
    let info = "";
    if (pend) info = `<span class="${dias >= 3 ? "late-txt" : "muted"}">enviado há ${dias} dia${dias === 1 ? "" : "s"}</span>`;
    else if (o.status === "Recusado") info = `<span class="perda">${esc(o.motivo_perda || "Sem motivo")}${o.perda_detalhe ? ` — ${esc(o.perda_detalhe)}` : ""}</span>`;
    else if (o.status === "Aceito") info = `<span class="muted">aceito em ${fmtDate(o.aceito_em || o.aprovado_em)}</span>`;
    else info = `<span class="muted">não enviado</span>`;
    return `<tr data-act="edit-orc" data-id="${o.id}">
      <td class="mono">${esc(o.numero)}</td>
      <td><div class="cell-main"><b>${esc(o.cliente)}</b><span>${esc(tituloOrc(o))}</span></div></td>
      <td class="r"><b>${money(totalOrc(o))}</b></td>
      <td><div class="cell-main">${pill(o.status, "orcamento")}<span>${info}</span></div></td>
      <td class="r orc-acts">${pend ? decisao(o) : o.status === "Rascunho" ? `<button class="btn btn-primary sm" data-act="edit-orc" data-id="${o.id}">${ic("chat")}Revisar e enviar</button>` : ""}
        <span class="row-tools">${waBtn(o.telefone, propostaTxt(o))}<button class="icon-btn" data-act="copiar-proposta" data-id="${o.id}" title="Copiar texto da proposta">${ic("copy")}</button></span></td>
    </tr>`;
  };

  return `
  <div class="page-head"><div><h2>Orçamentos</h2><p>Envie a proposta pelo WhatsApp e marque a resposta do cliente com um clique.</p></div><div class="head-btns"><button class="btn" data-act="orcrel-xlsx" title="Planilha Excel com a análise do período escolhido">${ic("down")}Gerar relatório</button><button class="btn btn-primary" data-act="novo-orc">${ic("plus")}Novo orçamento</button></div></div>
  <div class="card per-bar">
    ${sel("orcPer", "Período (data de envio)", PERIODOS_ORC(), S.f.orcPer || "tudo")}
    ${S.f.orcPer === "custom" ? `<label class="fsel"><span>De</span><input type="date" data-chg="filtro" data-k="orcDe" value="${per.de}"></label><label class="fsel"><span>Até</span><input type="date" data-chg="filtro" data-k="orcAte" value="${per.ate}"></label>` : ""}
    <span class="muted small">${per.tudo ? "Todas as propostas já enviadas" : `${fmtDateFull(per.de)} a ${fmtDateFull(per.ate)}`} · ${enviadas.length} proposta(s) enviada(s)</span>
  </div>
  <section class="kpis">
    ${kpi("check", "Taxa de conversão", conv + "%", "teal", `${aceitos.length} de ${enviadas.length} enviadas · ${convValor}% em valor`)}
    ${kpi("thumb", "Aceitos", aceitos.length, "green", money(sum(aceitos, totalOrc)) + (tempoMed === null ? "" : ` · aceite em ${tempoMed} dia${tempoMed === 1 ? "" : "s"} em média`), 'data-act="tab" data-page="orcamentos" data-v="Aceito"')}
    ${kpi("clock", "Aguardando resposta", aguard.length, "violet", money(sum(aguard, totalOrc)), 'data-act="tab" data-page="orcamentos" data-v="Enviado"')}
    ${kpi("repeat", "Sem retorno", semRet.length, "amber", money(sum(semRet, totalOrc)), 'data-act="tab" data-page="orcamentos" data-v="Sem retorno"')}
  </section>
  <div class="orc-grid">
    <div class="card">
      ${tabs("orcamentos", [["Enviado", "Aguardando resposta", aguard.length], ["Sem retorno", "Sem retorno", semRet.length], ["Rascunho", "Rascunhos", rasc.length], ["Aceito", "Aceitos", aceitos.length], ["Recusado", "Recusados", recus.length], ["todos", "Todos", base.length]], tab)}
      <div class="toolbar">${searchBox("orcamentos", "Buscar cliente, número, serviço ou motivo…")}</div>
      ${list.length ? `<div class="table-wrap"><table class="tbl">
        <thead><tr><th>Nº</th><th>Cliente / proposta</th><th class="r">Valor</th><th>Situação</th><th class="r">Resposta do cliente</th></tr></thead>
        <tbody>${list.map(linha).join("")}</tbody></table></div>` : empty(tab === "Enviado" ? "Nenhum orçamento aguardando resposta." : "Nada por aqui.")}
    </div>
    <div class="col-stack">
    <div class="card">
      <div class="card-head"><h3>Conversão no período</h3><span class="muted small">${decididos ? `${pct(aceitos.length, decididos)}% entre as já respondidas` : ""}</span></div>
      ${enviadas.length ? `<div class="funil">${funil.map(([l, n, v, c]) => `<div class="fn-row"><span class="fn-l">${l}</span><div class="fb"><i class="${c}" style="width:${pct(n, enviadas.length)}%"></i></div><span class="fn-n"><b>${n}</b> · ${pct(n, enviadas.length)}%</span><span class="fn-v">${money(v)}</span></div>`).join("")}</div>
        ${porMes.length > 1 ? `<h4 class="af-tit">Por mês</h4><table class="tbl mini conv-tbl"><thead><tr><th>Mês</th><th class="r">Enviadas</th><th class="r">Aceitas</th><th class="r">Conversão</th></tr></thead><tbody>${porMes.map((x) => `<tr><td>${mesCurto(x.m)}</td><td class="r">${x.e}</td><td class="r">${x.a}</td><td class="r"><b>${pct(x.a, x.e)}%</b></td></tr>`).join("")}</tbody></table>` : ""}
        ${porServ.length ? `<h4 class="af-tit">Por serviço</h4><table class="tbl mini conv-tbl"><thead><tr><th>Serviço</th><th class="r">Env.</th><th class="r">Aceitas</th><th class="r">Conv.</th></tr></thead><tbody>${porServ.map((x) => `<tr><td class="conv-serv" title="${esc(x.sv)}">${esc(x.sv)}</td><td class="r">${x.e}</td><td class="r">${x.a}</td><td class="r"><b>${pct(x.a, x.e)}%</b></td></tr>`).join("")}</tbody></table>` : ""}`
        : '<p class="muted small">Nenhuma proposta enviada neste período.</p>'}
      <p class="muted small">Conversão = propostas aceitas ÷ propostas enviadas no período (pela data de envio).</p>
    </div>
    <div class="card">
      <div class="card-head"><h3>Por que perdemos</h3><span class="muted">${recus.length}</span></div>
      ${motivos.length ? `<div class="motivos">${motivos.map(([m, n]) => `<div><span>${esc(m)}</span><div class="fb"><i class="r" style="width:${(n / maxM) * 100}%"></i></div><b>${n}</b></div>`).join("")}</div>
        <p class="muted small">Valor perdido: <b>${money(sum(recus, totalOrc))}</b></p>` : `<p class="muted small">Quando um orçamento for recusado, o motivo aparece aqui para vocês ajustarem preço, prazo ou abordagem.</p>`}
    </div>
    </div>
  </div>
  <div class="rel3">
    <div class="card"><div class="card-head"><h3>Por tipo de serviço</h3><span class="muted small">${rel.cats.length}</span></div>${tabelaConv(rel.cats, "Tipo")}</div>
    <div class="card"><div class="card-head"><h3>Por instituição</h3><span class="muted small">${rel.insts.length}</span></div>${tabelaConv(rel.insts, "Instituição")}</div>
    <div class="card"><div class="card-head"><h3>Por curso</h3><span class="muted small">${rel.cursos.length}</span></div>${tabelaConv(rel.cursos, "Curso")}</div>
  </div>`;
};

async function agendarRetorno(o, dias, motivo, status, nota) {
  const h = nota ? { data: new Date().toISOString(), nota, por: S.user.nome } : null;
  const atual = o.id ? DB.get("orcamentos", o.id) : null;
  if (atual) await DB.save("orcamentos", { ...atual, proximo_retorno: dias === null ? "" : addDays(todayISO(), dias), historico: h ? [h, ...(atual.historico || [])] : atual.historico });
  const c = T("contatos").find((x) => (o.contato_id && x.id === o.contato_id) || x.nome === o.cliente);
  if (c) await DB.save("contatos", { ...c, ...(status ? { status } : {}), ultima_interacao: todayISO(), historico: h ? [h, ...(c.historico || [])] : c.historico });
  return true;
}
async function decidir(id, v) {
  const o = DB.get("orcamentos", id);
  if (!o) return;
  if (v === "Aceito") return aprovar(id);
  if (v === "Sem retorno") {
    await DB.save("orcamentos", { ...o, status: "Sem retorno", sem_retorno_em: todayISO() });
    const c = await agendarRetorno(o, 2, `Cobrar resposta da proposta ${o.numero}`, null, `Proposta ${o.numero} marcada como sem retorno.`);
    toast(c ? "Marcado como sem retorno. Novo contato agendado no Follow-up em 2 dias." : "Marcado como sem retorno.");
    return render();
  }
  formModal({
    title: `Recusado · ${esc(o.numero)} · ${esc(o.cliente)}`,
    fields: [
      { name: "motivo_perda", label: "Motivo da perda", type: "select", options: MOTIVOS_PERDA, full: true },
      { name: "perda_detalhe", label: "Justificativa (o que o cliente disse?)", type: "textarea", full: true, required: true, rows: 3, ph: "Ex.: achou caro, fechou com outra pessoa por R$ 400…" },
    ],
    data: { motivo_perda: o.motivo_perda || MOTIVOS_PERDA[0], perda_detalhe: o.perda_detalhe || "" },
    saveLabel: "Registrar perda",
    onSave: async (d) => {
      await DB.save("orcamentos", { ...o, status: "Recusado", recusado_em: todayISO(), motivo_perda: d.motivo_perda, perda_detalhe: d.perda_detalhe });
      await agendarRetorno(o, null, "", "Perdido", `Proposta ${o.numero} recusada: ${d.motivo_perda}. ${d.perda_detalhe}`);
    },
  });
}

/* ----- Ordens de serviço (uma tela, várias visualizações) ----- */
const parcelasOS = (o) => T("pagamentos").filter((p) => p.ordem_id === o.id).sort((a, b) => (a.vencimento || "").localeCompare(b.vencimento || ""));
function pagOS(o) {
  const ps = parcelasOS(o);
  const total = Number(o.valor) || sum(ps, (p) => p.valor);
  const pago = sum(ps.filter((p) => p.pago_em), (p) => p.valor);
  const falta = Math.max(0, Math.round((total - pago) * 100) / 100);
  const fase = !total ? "Sem valor" : pago <= 0 ? "Aguardando entrada" : falta > 0 ? "Entrada paga" : "Quitado";
  return { ps, total, pago, falta, fase };
}
const FASE_COR = { "Sem valor": "gray", "Aguardando entrada": "amber", "Entrada paga": "blue", "Quitado": "green" };
const fasePill = (f) => `<span class="pill pill-${FASE_COR[f] || "gray"}">${f}</span>`;
const payBar = (pg) => `<div class="paybar" title="${money(pg.pago)} de ${money(pg.total)}"><i style="width:${pg.total ? Math.min(100, (pg.pago / pg.total) * 100) : 0}%"></i></div>`;
const ORDENS_SORT = [["prazo", "Prazo de entrega"], ["antigas", "Mais antigas primeiro"], ["novas", "Mais novas primeiro"], ["os_asc", "Nº da OS: menor → maior"], ["os_desc", "Nº da OS: maior → menor"]];
const kSorts = () => { try { return JSON.parse(localStorage.getItem("ax_ksort") || "{}"); } catch { return {}; } };
const numOS = (o) => parseInt(String(o.numero || "").replace(/\D/g, ""), 10) || 0;
function ordenarOS(list, modo) {
  const dt = (o) => o.created_at || "";
  const f = { antigas: (a, b) => dt(a).localeCompare(dt(b)) || numOS(a) - numOS(b), novas: (a, b) => dt(b).localeCompare(dt(a)) || numOS(b) - numOS(a),
    os_asc: (a, b) => numOS(a) - numOS(b), os_desc: (a, b) => numOS(b) - numOS(a) }[modo] || ((a, b) => (a.prazo || "9").localeCompare(b.prazo || "9"));
  return list.slice().sort(f);
}
const ksortSel = (key) => {
  const v = kSorts()[key] || "prazo";
  return `<span class="ksort-wrap"><button type="button" class="ksort-btn ${v !== "prazo" ? "on" : ""}" data-act="ksort-menu" data-k="${esc(key)}" title="Ordenar: ${ORDENS_SORT.find(([k]) => k === v)[1]}">${ic("sort", "sm")}</button>
    ${S.kOpen === key ? `<span class="ksort-pop">${ORDENS_SORT.map(([k, l]) => `<button type="button" class="${k === v ? "on" : ""}" data-act="ksort-set" data-k="${esc(key)}" data-v="${k}">${k === v ? ic("check", "sm") : '<i class="sp"></i>'}${l}</button>`).join("")}</span>` : ""}</span>`;
};
const ETAPA_DICA = {
  "Aguardando pagamento de entrada": "proposta aceita · falta a entrada",
  "Aguardando início": "ainda não começou",
  "Em produção": "em andamento",
  "Em revisão": "ajustes e revisão",
  "Pausado": "parado · aguardando o aluno",
  "Aguardando pagamento": "concluída · link liberado",
  "Finalizado": "quitada · arquivo liberado",
};

const dataFim = (o) => (o.finalizado_em || o.quitado_em || o.updated_at || o.prazo || todayISO()).slice(0, 10);
const semestreDe = (iso) => `${Number(iso.slice(5, 7)) <= 6 ? "01" : "02"}/${iso.slice(0, 4)}`;
const semOrd = (sm) => sm.slice(3) + sm.slice(0, 2);
const arquivada = (o) => o.status === "Finalizado" && semestreDe(dataFim(o)) !== semestreDe(todayISO()) && !(o.chamados || []).some((c) => c.status !== "Resolvido");
function osCard(o) {
  const pg = pagOS(o);
  const fin = o.status === "Finalizado";
  return `<div class="kcard ${fin ? "done" : ""}" draggable="true" data-drag="${o.id}" data-act="edit-os" data-id="${o.id}">
    <div class="kc-top"><span class="mono">${esc(o.numero || "")}</span>${avatar(o.responsavel)}</div>
    <b>${esc(o.cliente)}</b><span class="muted small">${esc(o.servico || "")}</span>${pvTag(o)}
    ${o.status !== "Finalizado" ? `<span class="kc-ck ${checkFeitos(o) === CHECK_OS.length ? "ok" : ""}" title="Checklist">${ic("check", "sm")}${checkFeitos(o)}/${CHECK_OS.length}</span>` : ""}
    <div class="kc-foot">${prazoOS(o)}${fasePill(pg.fase)}${ENTREGA_ST.includes(o.status) ? `<button class="kc-msg" data-act="msg-entrega" data-id="${o.id}" title="Mensagem de entrega para o WhatsApp">${ic("chat", "sm")}Mensagem</button>` : ""}</div>
    ${pg.total ? payBar(pg) : ""}
  </div>`;
}

/* ----- Ordens de serviço: relatório de pedidos ----- */
const catServ = (s) => String(s || "Sem serviço").split(" – ")[0].trim();
const contatoDaOS = (o) => T("contatos").find((c) => (o.contato_id && c.id === o.contato_id) || mesmoTel(c.telefone, o.telefone) || (c.nome && c.nome === o.cliente));
const legadoOS = (o) => (o.curso === undefined && o.instituicao ? String(o.instituicao).split(/\s[·–-]\s/).map((x) => x.trim()) : null);
function instDaOS(o) {
  const lg = legadoOS(o);
  if (o.curso !== undefined && o.instituicao) return o.instituicao.trim();
  if (lg && lg.length > 1) return lg.slice(1).join(" – ");
  const c = contatoDaOS(o);
  if (c?.instituicao) return c.instituicao.trim();
  const sv = String(o.servico || "");
  if (catServ(sv) === "Projeto de Extensão" && sv.includes(" – ")) return sv.split(" – ").slice(1).join(" – ").replace(/\s*\(.*\)\s*$/, "").trim();
  return "Não informada";
}
const cursoDaOS = (o) => (o.curso || "").trim() || contatoDaOS(o)?.curso?.trim() || legadoOS(o)?.[0] || "Não informado";
const SEM_INFO = ["Não informada", "Não informado"];
function rankOS(list, fn) {
  const m = new Map();
  const norm = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  list.forEach((o) => {
    const k = String(fn(o) || "—").trim(), key = norm(k);
    const e = m.get(key) || { k, n: 0, v: 0, sem: SEM_INFO.includes(k) };
    if (k === k.toUpperCase() && e.k !== e.k.toUpperCase()) e.k = k; // prefere a grafia em maiúsculas (UNIP)
    e.n++; e.v += Number(o.valor) || 0; m.set(key, e);
  });
  return [...m.values()].sort((a, b) => a.sem - b.sem || b.n - a.n || b.v - a.v);
}
function dadosRelOS() {
  const per = periodo("rel", "ano");
  const ords = T("ordens").filter((o) => per.dentro(fechamentoOS(o)));
  return { per, ords, servs: rankOS(ords, (o) => o.servico), cats: rankOS(ords, (o) => catServ(o.servico)), insts: rankOS(ords, instDaOS), cursos: rankOS(ords, cursoDaOS), resps: rankOS(ords, (o) => o.responsavel || "Sem responsável") };
}
PAGES.osrel = () => {
  const { per, ords, servs, cats, insts, cursos, resps } = dadosRelOS();
  const total = sum(ords, (o) => o.valor);
  const clientes = new Set(ords.map((o) => telKey(o.telefone) || o.cliente)).size;
  const barras = (rk, cor, lim = 8) => rk.length ? barrasLista(rk.slice(0, lim).map((x) => [x.k, x.n, `${x.n} O.S. · ${money(x.v)}`]), cor) + (rk.length > lim ? `<p class="muted small">+ ${rk.length - lim} outro(s) na planilha.</p>` : "") : '<p class="muted small">Sem pedidos no período.</p>';
  // por mês
  const meses = [];
  if (ords.length) { const ms = ords.map((o) => fechamentoOS(o).slice(0, 7)).filter(Boolean).sort(); for (let m = (per.tudo ? ms[0] : per.de.slice(0, 7)); m <= (per.tudo ? ms[ms.length - 1] : per.ate.slice(0, 7)); m = addMes(m, 1)) meses.push(m); }
  const porMes = meses.map((m) => { const os = ords.filter((o) => fechamentoOS(o).startsWith(m)); return { m, n: os.length, v: sum(os, (o) => o.valor) }; });
  const maxN = Math.max(1, ...porMes.map((x) => x.n));
  return `
  <div class="page-head"><div><h2>Relatório de pedidos</h2><p>O que mais vendemos, para quais instituições e cursos, e quem produziu. Conta as O.S. pela data de fechamento.</p></div>
    <button class="btn btn-primary" data-act="osrel-xlsx">${ic("down")}Gerar planilha Excel</button></div>
  <div class="card per-bar">
    ${sel("relPer", "Período (data de fechamento)", PERIODOS_ORC(), S.f.relPer || "ano")}
    ${S.f.relPer === "custom" ? `<label class="fsel"><span>De</span><input type="date" data-chg="filtro" data-k="relDe" value="${per.de}"></label><label class="fsel"><span>Até</span><input type="date" data-chg="filtro" data-k="relAte" value="${per.ate}"></label>` : ""}
    <span class="muted small">${per.tudo ? "Todas as O.S." : `${fmtDateFull(per.de)} a ${fmtDateFull(per.ate)}`}</span>
  </div>
  <section class="kpis">
    ${kpi("layers", "O.S. geradas", ords.length, "violet", `${clientes} cliente(s) atendido(s)`)}
    ${kpi("money", "Valor contratado", money(total), "green", `ticket médio ${money(ords.length ? total / ords.length : 0)}`)}
    ${kpi("thumb", "Mais pedido", servs[0] ? `${servs[0].n} O.S.` : "—", "teal", servs[0] ? esc(servs[0].k) : "")}
    ${(() => { const top = insts.find((x) => !x.sem); return kpi("users", "Instituição que mais atendemos", top ? `${top.n} O.S.` : "—", "amber", top ? esc(top.k) : "preencha a instituição no cadastro do cliente"); })()}
  </section>
  <div class="fin-grid">
    <div class="card"><div class="card-head"><h3>Por tipo de serviço</h3><span class="muted small">${cats.length} tipo(s)</span></div>${barras(cats, "v")}
      <p class="muted small">Agrupa variações do mesmo serviço. Ex.: todos os Projetos de Extensão (UNIP, Cruzeiro do Sul…) somam juntos.</p></div>
    <div class="card"><div class="card-head"><h3>Instituições mais atendidas</h3><span class="muted small">${insts.length}</span></div>${barras(insts, "g")}
      <p class="muted small">Vem do cadastro do cliente; nos Projetos de Extensão, também do nome do serviço.</p></div>
  </div>
  <div class="card">
    <div class="card-head"><h3>Serviços mais pedidos</h3><span class="muted small">${servs.length} serviço(s)</span></div>
    ${servs.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>#</th><th>Serviço</th><th>Tipo</th><th class="r">O.S.</th><th class="r">% dos pedidos</th><th class="r">Valor</th><th class="r">Ticket médio</th></tr></thead>
      <tbody>${servs.map((x, i) => `<tr><td class="muted">${i + 1}º</td><td><b>${esc(x.k)}</b></td><td>${esc(catServ(x.k))}</td><td class="r"><b>${x.n}</b></td><td class="r">${pct(x.n, ords.length)}%</td><td class="r">${money(x.v)}</td><td class="r">${money(x.v / x.n)}</td></tr>`).join("")}</tbody></table></div>` : empty("Nenhuma O.S. gerada neste período.")}
  </div>
  <div class="fin-grid">
    <div class="card"><div class="card-head"><h3>Cursos</h3><span class="muted small">${cursos.length}</span></div>${barras(cursos, "v")}</div>
    <div class="card"><div class="card-head"><h3>Por responsável</h3></div>${barras(resps, "g")}
      ${porMes.length > 1 ? `<h4 class="af-tit">O.S. por mês</h4><div class="pchart rel-chart">${porMes.map((x) => `<div class="pc-col" title="${mesLabel(x.m)}: ${x.n} O.S. · ${money(x.v)}"><span class="pc-n">${x.n || ""}</span><div class="pc-bar"><i style="height:${(x.n / maxN) * 100}%"></i></div><span class="pc-l">${mesCurto(x.m)}</span></div>`).join("")}</div>` : ""}
    </div>
  </div>`;
};
function planilhaRelOS() {
  const { per, ords, servs, cats, insts, cursos, resps } = dadosRelOS();
  const rk = (nome, titulo, lista) => { const f = xFolha(nome); f.congelar = 1; xTabela(f, 1, 0, [{ t: titulo, w: 34 }, { t: "O.S.", type: "int", soma: 1 }, { t: "% dos pedidos", type: "int" }, { t: "Valor", type: "money", soma: 1 }, { t: "Ticket médio", type: "money" }], lista.map((x) => [x.k, x.n, pct(x.n, ords.length), x.v, x.n ? x.v / x.n : 0])); return f; };
  const det = xFolha("Pedidos do período"); det.congelar = 1;
  xTabela(det, 1, 0, [{ t: "OS" }, { t: "Fechamento", type: "date" }, { t: "Cliente", w: 22 }, { t: "Serviço", w: 32 }, { t: "Tipo", w: 20 }, { t: "Instituição", w: 22 }, { t: "Curso", w: 20 }, { t: "Responsável" }, { t: "Etapa", w: 22 }, { t: "Valor", type: "money", soma: 1 }],
    ords.slice().sort((a, b) => numOS(a) - numOS(b)).map((o) => [o.numero || "", fechamentoOS(o), o.cliente || "", o.servico || "", catServ(o.servico), instDaOS(o), cursoDaOS(o), o.responsavel || "", o.status || "", Number(o.valor) || 0]));
  const folhas = [rk("Serviços", "Serviço", servs), rk("Tipos de serviço", "Tipo", cats), rk("Instituições", "Instituição", insts), rk("Cursos", "Curso", cursos), rk("Responsáveis", "Responsável", resps), det];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(xlsxBlob(folhas));
  a.download = per.tudo ? "relatorio-pedidos.xlsx" : `relatorio-pedidos-${per.de}-a-${per.ate}.xlsx`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  toast("Planilha do relatório gerada");
}

/* ----- Orçamentos: relatório de propostas ----- */
function instDoOrc(o) {
  const c = contatoDaOS(o);
  if (c?.instituicao) return c.instituicao.trim();
  if (o.instituicao) return String(o.instituicao).trim();
  const partes = String(o.curso || "").split(/\s[·–-]\s/);
  if (partes.length > 1) return partes.slice(1).join(" – ").trim();
  const t = tituloOrc(o);
  if (catServ(t) === "Projeto de Extensão" && t.includes(" – ")) return t.split(" – ").slice(1).join(" – ").replace(/\s*\(.*\)\s*$/, "").trim();
  return "Não informada";
}
const partesCurso = (t) => { const p = String(t || "").split(/\s[·–-]\s/); return p.length > 1 ? [p[0].trim(), p.slice(1).join(" – ").trim()] : [String(t || "").trim(), ""]; };
const cursoDoOrc = (o) => contatoDaOS(o)?.curso?.trim() || String(o.curso || "").split(/\s[·–-]\s/)[0].trim() || "Não informado";
function rankOrc(list, fn) {
  const m = new Map();
  const norm = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  list.forEach((o) => {
    const k = String(fn(o) || "—").trim(), key = norm(k);
    const e = m.get(key) || { k, e: 0, a: 0, r: 0, v: 0, va: 0, sem: SEM_INFO.includes(k) };
    if (k === k.toUpperCase() && e.k !== e.k.toUpperCase()) e.k = k;
    e.e++; e.v += totalOrc(o);
    if (o.status === "Aceito") { e.a++; e.va += totalOrc(o); }
    if (o.status === "Recusado" || o.status === "Sem retorno") e.r++;
    m.set(key, e);
  });
  return [...m.values()].sort((a, b) => a.sem - b.sem || b.e - a.e || b.a - a.a);
}
function dadosRelOrc() {
  const per = periodo("orc", "tudo");
  const env = T("orcamentos").filter((o) => o.status !== "Rascunho" && per.dentro(dataEnvio(o)));
  const ace = env.filter((o) => o.status === "Aceito");
  const tempos = ace.map((o) => o.aceito_em && dataEnvio(o) ? diffDays(o.aceito_em.slice(0, 10)) - diffDays(dataEnvio(o)) : null).filter((x) => x !== null && x >= 0);
  const motivos = MOTIVOS_PERDA.map((m) => { const l = env.filter((o) => o.status === "Recusado" && (o.motivo_perda || "Outro") === m); return { k: m, n: l.length, v: sum(l, totalOrc) }; }).filter((x) => x.n).sort((a, b) => b.n - a.n);
  return { per, env, ace, tempos, motivos, servs: rankOrc(env, tituloOrc), cats: rankOrc(env, (o) => catServ(tituloOrc(o))), insts: rankOrc(env, instDoOrc), cursos: rankOrc(env, cursoDoOrc) };
}
function tabelaConv(rk, titulo, lim = 6) {
  return rk.length ? `<div class="table-wrap"><table class="tbl mini conv-tbl"><thead><tr><th>${titulo}</th><th class="r">Env.</th><th class="r">Aceitas</th><th class="r">Conv.</th></tr></thead>
    <tbody>${rk.slice(0, lim).map((x) => `<tr><td class="conv-serv" title="${esc(x.k)}">${esc(x.k)}${x.va ? `<small class="muted rel-sub">${money(x.va)} fechados</small>` : ""}</td><td class="r">${x.e}</td><td class="r">${x.a}</td><td class="r"><b>${pct(x.a, x.e)}%</b></td></tr>`).join("")}</tbody></table></div>
    ${rk.length > lim ? `<p class="muted small">+ ${rk.length - lim} outro(s) no relatório.</p>` : ""}` : '<p class="muted small">Nenhuma proposta enviada no período.</p>';
}
function planilhaRelOrc() {
  const { per, env, ace, tempos, motivos, servs, cats, insts, cursos } = dadosRelOrc();
  const por = (st) => env.filter((o) => o.status === st);
  const rec = por("Recusado"), sem = por("Sem retorno"), agu = por("Enviado");
  const vEnv = sum(env, totalOrc), vAce = sum(ace, totalOrc), vPerd = sum(rec, totalOrc) + sum(sem, totalOrc);
  const tempoMed = tempos.length ? Math.round(tempos.reduce((s, x) => s + x, 0) / tempos.length) : null;
  const descontos = sum(ace, (o) => Number(o.desconto) || 0);
  const BASE = "Base dos gráficos";
  // ---- base dos gráficos
  const gFunil = [["Enviadas", env.length], ["Aceitas", ace.length], ["Recusadas", rec.length], ["Sem retorno", sem.length], ["Aguardando", agu.length]];
  const ms = env.map((o) => dataEnvio(o).slice(0, 7)).filter(Boolean).sort();
  const chaves = [];
  if (ms.length) { const ini = per.tudo ? ms[0] : per.de.slice(0, 7), fim = per.tudo ? ms[ms.length - 1] : per.ate.slice(0, 7); for (let m = ini; m <= fim; m = addMes(m, 1)) chaves.push(m); }
  let gMes = chaves.map((m) => { const e = env.filter((o) => dataEnvio(o).startsWith(m)); return [mesCurto(m), e.length, e.filter((o) => o.status === "Aceito").length]; });
  if (!gMes.length) gMes = [["Sem propostas", 0, 0]];
  let gTipo = cats.filter((x) => !x.sem).slice(0, 8).map((x) => [x.k, pct(x.a, x.e)]);
  if (!gTipo.length) gTipo = [["Sem propostas", 0]];
  let gMot = motivos.map((x) => [x.k, x.n]);
  if (!gMot.length) gMot = [["Nenhuma recusa no período", 0]];
  const base = xFolha(BASE, { tab: "7A8094" });
  base.set(1, 0, "Dados usados nos gráficos do Dashboard (atualizados a cada relatório gerado).", XS.note); base.row(1, 22);
  const tb = (c0, cols, rows) => xTabela(base, 3, c0, cols, rows, { totais: false, filtro: false });
  tb(0, [{ t: "Etapa", w: 16 }, { t: "Propostas", type: "int" }], gFunil);
  tb(3, [{ t: "Mês" }, { t: "Enviadas", type: "int" }, { t: "Aceitas", type: "int" }], gMes);
  tb(7, [{ t: "Tipo de serviço", w: 30 }, { t: "Conversão (%)", type: "int" }], gTipo);
  tb(10, [{ t: "Motivo", w: 30 }, { t: "Propostas", type: "int" }], gMot);
  base.widths[2] = 3; base.widths[6] = 3; base.widths[9] = 3;
  // ---- dashboard
  const dash = xFolha("Dashboard");
  dash.widths = [2.5, 13, 13, 13, 2.5, 13, 13, 13, 2.5, 13, 13, 13, 2.5, 14, 14, 19, 2.5];
  dash.row(1, 40); dash.set(1, 1, "Relatório de propostas · Assessoria", XS.title);
  dash.row(2, 20); dash.set(2, 1, `Período (data de envio): ${per.tudo ? "todo o período" : `${fmtDateFull(per.de)} a ${fmtDateFull(per.ate)}`}   ·   Gerado em ${new Date().toLocaleString("pt-BR")}`, XS.sub);
  dash.row(3, 12);
  const card = (r, c, label, valor, tipo, sub) => {
    dash.row(r, 20); dash.row(r + 1, 32); dash.row(r + 2, 20);
    [[XS.kLabel, label.toUpperCase()], [tipo === "money" ? XS.kMoney : XS.kInt, valor], [XS.kSub, sub || ""]].forEach(([s, v], k) => {
      for (let j = 0; j < 3; j++) dash.set(r + k, c + j, j ? "" : v, s);
      dash.merge(r + k, c, r + k, c + 2);
    });
  };
  card(4, 1, "Propostas enviadas", env.length, "int", `${money(vEnv)} orçados`);
  card(4, 5, "Taxa de conversão", `${pct(ace.length, env.length)}%`, "txt", `${ace.length} aceita(s) · ${pct(vAce, vEnv)}% do valor orçado`);
  card(4, 9, "Valor fechado", vAce, "money", `ticket médio ${money(ace.length ? vAce / ace.length : 0)}`);
  card(4, 13, "Valor perdido", vPerd, "money", `${rec.length} recusada(s) · ${sem.length} sem retorno`);
  dash.row(7, 12);
  card(8, 1, "Aguardando resposta", agu.length, "int", `${money(sum(agu, totalOrc))} em negociação`);
  card(8, 5, "Tempo até o aceite", tempoMed === null ? "—" : `${tempoMed} dia${tempoMed === 1 ? "" : "s"}`, "txt", "média entre envio e aceite");
  const top = servs.find((x) => !x.sem), topInst = insts.find((x) => !x.sem);
  card(8, 9, "Serviço mais orçado", top ? `${top.e} proposta${top.e === 1 ? "" : "s"}` : "—", "txt", top ? `${top.k} · ${pct(top.a, top.e)}% de conversão` : "");
  card(8, 13, "Descontos concedidos", descontos, "money", topInst ? `instituição líder: ${topInst.k}` : "nas propostas aceitas");
  dash.row(11, 14);
  const secao = (r, t) => { dash.row(r, 26); dash.set(r, 1, t, XS.section); for (let c = 2; c <= 15; c++) dash.set(r, c, "", XS.section); };
  secao(12, "Gráficos");
  const G = (titulo, tipo, de, ate, catCol, r1, cats, series, extra = {}) => dash.graficos.push({ titulo, tipo, de, ate, folha: BASE, catCol, r1, cats, series, ...extra });
  G("Funil das propostas", "barra", [14, 1], [31, 7], "A", 4, gFunil.map((x) => x[0]), [{ nome: "Propostas", col: "B", vals: gFunil.map((x) => x[1]), cor: XC.roxo, cores: [XC.roxo, XC.verde, "E06A6A", "E08A1E", XC.roxo2] }]);
  G("Enviadas x aceitas por mês", "coluna", [14, 9], [31, 15], "D", 4, gMes.map((x) => x[0]), [{ nome: "Enviadas", col: "E", vals: gMes.map((x) => x[1]), cor: XC.roxo3 }, { nome: "Aceitas", col: "F", vals: gMes.map((x) => x[2]), cor: XC.verde }]);
  G("Conversão por tipo de serviço (%)", "barra", [33, 1], [50, 7], "H", 4, gTipo.map((x) => x[0]), [{ nome: "Conversão (%)", col: "I", vals: gTipo.map((x) => x[1]), cor: XC.roxo2 }], { fmt: "0&quot;%&quot;" });
  G("Por que perdemos", "rosca", [33, 9], [50, 15], "K", 4, gMot.map((x) => x[0]), [{ nome: "Propostas", col: "L", vals: gMot.map((x) => x[1]) }], { pct: true });
  for (let r = 13; r <= 51; r++) dash.row(r, 18);
  // propostas aguardando resposta (para retorno)
  secao(52, "Propostas aguardando resposta · fazer retorno");
  dash.row(53, 10);
  const put = (r, c1, c2, v, s) => { for (let c = c1; c <= c2; c++) dash.set(r, c, c === c1 ? v : "", s); if (c2 > c1) dash.merge(r, c1, r, c2); };
  const spans = [[1, 2], [3, 7], [9, 11], [13, 13], [14, 14], [15, 15]];
  ["Nº", "Cliente", "Serviço", "Enviada em", "Valor", "Situação"].forEach((h, i) => put(54, spans[i][0], spans[i][1] + (i === 1 || i === 2 ? 1 : 0), h, XS.header));
  dash.row(54, 28);
  const pend = agu.slice().sort((a, b) => dataEnvio(a).localeCompare(dataEnvio(b)));
  if (pend.length) pend.slice(0, 30).forEach((o, i) => {
    const r = 55 + i, z = i % 2 ? 4 : 0, d = diasDesde(o.enviado_em || o.created_at);
    dash.row(r, 22);
    put(r, 1, 2, o.numero || "", XS.text + z); put(r, 3, 8, o.cliente || "", XS.text + z); put(r, 9, 12, tituloOrc(o), XS.text + z);
    put(r, 13, 13, xSerial(dataEnvio(o)), XS.date + z); put(r, 14, 14, totalOrc(o), XS.money + z);
    put(r, 15, 15, `Há ${d} dia${d === 1 ? "" : "s"}`, (d >= 3 ? XS.bad : XS.warn) + (z ? 3 : 0));
  });
  else { dash.row(55, 22); put(55, 1, 15, "Nenhuma proposta aguardando resposta neste período.", XS.text); }
  // ---- abas de dados
  const aba = (nome, cols, rows, opts = {}) => { const f = xFolha(nome); f.congelar = 1; xTabela(f, 1, 0, cols, rows, opts); return f; };
  const colsRk = (t) => [{ t, w: 34 }, { t: "Enviadas", type: "int", soma: 1 }, { t: "Aceitas", type: "int", soma: 1 }, { t: "Perdidas", type: "int", soma: 1 }, { t: "Conversão (%)", type: "int" }, { t: "Valor orçado", type: "money", soma: 1 }, { t: "Valor fechado", type: "money", soma: 1 }, { t: "Ticket médio fechado", type: "money" }];
  const linRk = (lista) => lista.map((x) => [x.k, x.e, x.a, x.r, pct(x.a, x.e), x.v, x.va, x.a ? x.va / x.a : 0]);
  const dias = (o) => o.status === "Aceito" && o.aceito_em ? diffDays(o.aceito_em.slice(0, 10)) - diffDays(dataEnvio(o)) : o.status === "Recusado" && o.recusado_em ? diffDays(o.recusado_em.slice(0, 10)) - diffDays(dataEnvio(o)) : "";
  const folhas = [
    dash,
    aba("Propostas do período", [{ t: "Nº" }, { t: "Enviada em", type: "date" }, { t: "Cliente", w: 22 }, { t: "WhatsApp", w: 15 }, { t: "Serviço", w: 32 }, { t: "Tipo", w: 20 }, { t: "Instituição", w: 22 }, { t: "Curso", w: 20 }, { t: "Valor orçado", type: "money", soma: 1 }, { t: "Desconto", type: "money", soma: 1 }, { t: "Situação", type: "status", w: 16 }, { t: "Dias até a resposta", type: "int" }, { t: "Motivo da perda", w: 26 }],
      env.slice().sort((a, b) => dataEnvio(a).localeCompare(dataEnvio(b))).map((o) => [o.numero || "", dataEnvio(o), o.cliente || "", fmtTel(o.telefone), tituloOrc(o), catServ(tituloOrc(o)), instDoOrc(o), cursoDoOrc(o), totalOrc(o), Number(o.desconto) || 0, o.status === "Enviado" ? "Aguardando" : o.status || "", dias(o), o.motivo_perda || ""]), { vazio: "Nenhuma proposta enviada no período." }),
    aba("Por serviço", colsRk("Serviço"), linRk(servs)),
    aba("Por tipo de serviço", colsRk("Tipo de serviço"), linRk(cats)),
    aba("Por instituição", colsRk("Instituição"), linRk(insts)),
    aba("Por curso", colsRk("Curso"), linRk(cursos)),
    aba("Motivos de perda", [{ t: "Motivo", w: 32 }, { t: "Propostas", type: "int", soma: 1 }, { t: "% das recusas", type: "int" }, { t: "Valor perdido", type: "money", soma: 1 }], motivos.map((x) => [x.k, x.n, pct(x.n, rec.length), x.v]), { vazio: "Nenhuma recusa no período." }),
    base,
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(xlsxBlob(folhas));
  a.download = per.tudo ? "relatorio-propostas.xlsx" : `relatorio-propostas-${per.de}-a-${per.ate}.xlsx`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  toast("Relatório de propostas gerado");
}

/* ----- Pós-venda: chamados ligados à O.S. ----- */
const PV_ST = ["Aberto", "Em andamento", "Resolvido"];
const PV_COR = { "Aberto": "red", "Em andamento": "violet", "Resolvido": "green" };
const PV_TIPOS = ["Correção pedida pelo professor", "Ajuste de formatação / normas", "Alteração de conteúdo", "Reenvio de arquivo ou link", "Dúvida do cliente", "Outro"];
const pvAbertos = (o) => (o.chamados || []).filter((c) => c.status !== "Resolvido");
const chamados = () => T("ordens").flatMap((o) => (o.chamados || []).map((c) => ({ ...c, o })));
const pvAtrasado = (c) => c.status !== "Resolvido" && c.prazo && c.prazo < todayISO();
const pvPill = (st) => `<span class="pill pill-${PV_COR[st] || "gray"}">${esc(st)}</span>`;
const PV_TAM = [["pequeno", "Ajuste pequeno · prazo mínimo de 48h"], ["maior", "Ajuste maior · prazo combinado"]];
const pvMin = () => addDays(todayISO(), 2);
const pvTag = (o) => pvAbertos(o).length ? `<span class="pv-tag" title="Chamado de pós-venda em aberto">${ic("repeat", "sm")}Pós-venda</span>` : "";
function pvNumero() {
  const n = Math.max(0, ...chamados().map((c) => Number(String(c.numero || "").replace(/\D/g, "")) || 0)) + 1;
  return "PV-" + String(n).padStart(3, "0");
}
function pvBuscar() {
  openModal(`<div class="modal-head"><h3>Abrir chamado de pós-venda</h3><button class="icon-btn" data-act="close-modal">${ic("x")}</button></div>
    <div class="modal-body">
      <p class="muted small">Encontre a ordem de serviço pelo <b>nome</b>, <b>telefone</b> do cliente ou <b>número da O.S.</b></p>
      <label class="search pv-busca">${ic("search")}<input id="pvQ" placeholder="Ex.: Beatriz, 11912345607 ou OS-1049" autocomplete="off"></label>
      <div id="pvRes" class="pv-res"></div>
    </div>`);
  const inp = $("#pvQ"), box = $("#pvRes");
  const pintar = () => {
    const q = inp.value.trim().toLowerCase(), dig = q.replace(/\D/g, "");
    const lista = T("ordens").filter((o) => !q || String(o.cliente || "").toLowerCase().includes(q) || String(o.numero || "").toLowerCase().includes(q) || (dig.length >= 4 && String(o.telefone || "").replace(/\D/g, "").includes(dig)))
      .sort((a, b) => numOS(b) - numOS(a)).slice(0, 8);
    box.innerHTML = lista.length ? lista.map((o) => `<button type="button" class="pv-op" data-act="pv-escolher" data-id="${o.id}">
        <span class="mono">${esc(o.numero || "")}</span>
        <span class="pv-op-main"><b>${esc(o.cliente)}</b><small>${esc(o.servico || "")} · ${esc(fmtTel(o.telefone) || "sem telefone")}</small></span>
        <span class="pv-op-st">${pill(o.status, "os")}${pvAbertos(o).length ? '<small class="late-txt">já tem chamado aberto</small>' : `<small class="muted">${o.status === "Finalizado" ? "finalizada em " + fmtDate(dataFim(o)) : "prazo " + (o.prazo ? fmtDate(o.prazo) : "—")}</small>`}</span>
      </button>`).join("") : '<p class="muted small">Nenhuma O.S. encontrada.</p>';
  };
  inp.addEventListener("input", pintar);
  pintar(); inp.focus();
}
function chamadoNovoModal(oid) {
  const o = DB.get("ordens", oid);
  if (!o) return;
  formModal({
    title: `Novo chamado de pós-venda · ${esc(o.numero || "")}`,
    fields: [
      { name: "tipo", label: "Motivo", type: "select", options: PV_TIPOS },
      { name: "tamanho", label: "Tamanho do ajuste", type: "select", options: PV_TAM },
      { name: "prioridade", label: "Prioridade", type: "select", options: [["normal", "Normal"], ["urgente", "Urgente"]] },
      { name: "responsavel", label: "Responsável", type: "select", options: C.EQUIPE },
      { name: "prazo", label: "Prazo para resolver", type: "date", required: true },
      { name: "descricao", label: "O que precisa ser feito", type: "textarea", required: true, full: true, rows: 4, ph: "Ex.: a professora pediu para ajustar as referências e incluir mais 2 páginas na discussão." },
    ],
    data: { tipo: PV_TIPOS[0], tamanho: "pequeno", prioridade: "normal", responsavel: o.responsavel || S.user.nome, prazo: pvMin() },
    extra: `<div class="pv-os-resumo">${ic("layers")}<div><b>${esc(o.numero || "")} · ${esc(o.cliente)}</b><span>${esc(o.servico || "")} · ${esc(o.status)}${o.link_visualizacao ? ` · <a href="${esc(o.link_visualizacao)}" target="_blank" rel="noopener">link do trabalho</a>` : ""}</span></div></div>
      <p class="pv-regra">${ic("clock", "sm")}Prazo mínimo de entrega: <b>48h</b>. Ajuste pequeno sai para ${fmtDateFull(pvMin())}; ajuste maior, combine um prazo maior com o cliente.</p>
      <p class="muted small">Ao salvar, a O.S. volta para o responsável na coluna <b>Pós-venda</b> das ordens de serviço e ele recebe um aviso no quadro da equipe.</p>`,
    saveLabel: "Abrir chamado",
    onSave: async (d) => {
      if (!d.prazo || d.prazo < pvMin()) throw new Error(`o prazo mínimo é de 48h (a partir de ${fmtDateFull(pvMin())})`);
      const agora = new Date().toISOString();
      const ch = { id: DB.uid(), numero: pvNumero(), tipo: d.tipo, tamanho: d.tamanho, prioridade: d.prioridade, responsavel: d.responsavel, prazo: d.prazo, descricao: d.descricao.trim(), status: "Aberto", aberto_em: agora, aberto_por: S.user.nome, historico: [{ em: agora, por: S.user.nome, texto: "Chamado aberto." }] };
      const atual = DB.get("ordens", oid);
      await DB.save("ordens", { ...atual, chamados: [...(atual.chamados || []), ch] });
      await DB.save("avisos", {
        texto: `🔧 Pós-venda ${ch.numero} · ${atual.numero} · ${atual.cliente}\nMotivo: ${ch.tipo} (${ch.tamanho === "maior" ? "ajuste maior" : "ajuste pequeno"})\n${ch.descricao}\nPrazo: ${fmtDateFull(ch.prazo)}`,
        prioridade: ch.prioridade === "urgente" ? "urgente" : "importante", para: ch.responsavel, por: S.user.nome, fixado: false, lido_por: [], respostas: [], created_at: agora,
        pv: { oid, cid: ch.id },
      });
      setTimeout(() => toast(`Chamado ${ch.numero} aberto · ${ch.responsavel} foi avisado(a)`), 400);
    },
  });
  const form = $("#modal-root form");
  form.elements.prazo.min = pvMin();
  form.elements.tamanho.addEventListener("change", (e) => { form.elements.prazo.value = addDays(todayISO(), e.target.value === "pequeno" ? 2 : 5); });
}
async function pvAtualizar(oid, cid, patch, texto) {
  const o = DB.get("ordens", oid);
  const ch = (o?.chamados || []).find((c) => c.id === cid);
  if (!ch) return;
  const agora = new Date().toISOString();
  const novo = { ...ch, ...patch, historico: [...(ch.historico || []), ...(texto ? [{ em: agora, por: S.user.nome, texto }] : [])] };
  await DB.save("ordens", { ...o, chamados: o.chamados.map((c) => (c.id === cid ? novo : c)) });
  const aviso = T("avisos").find((a) => a.pv?.cid === cid);
  if (patch.status === "Resolvido") {
    if (aviso && !aviso.resolvido_em) await DB.save("avisos", { ...aviso, resolvido_em: agora, resolvido_por: S.user.nome, resolucao: novo.resolucao || "" });
    if (ch.aberto_por && ch.aberto_por !== S.user.nome) await DB.save("avisos", { texto: `✅ Pós-venda ${ch.numero} resolvido · ${o.numero} · ${o.cliente}${novo.resolucao ? `\n${novo.resolucao}` : ""}`, prioridade: "normal", para: ch.aberto_por, por: S.user.nome, fixado: false, lido_por: [], respostas: [], created_at: agora, pv: { oid, cid } });
  } else if (aviso && aviso.resolvido_em && patch.status) {
    await DB.save("avisos", { ...aviso, resolvido_em: "", resolvido_por: "", resolucao: "" });
  }
}
function chamadoModal(oid, cid) {
  const o = DB.get("ordens", oid);
  const c = (o?.chamados || []).find((x) => x.id === cid);
  if (!c) return;
  const fechado = c.status === "Resolvido";
  openModal(`<div class="modal-head"><h3>${esc(c.numero)} · ${esc(o.cliente)}</h3><button class="icon-btn" data-act="close-modal">${ic("x")}</button></div>
    <div class="modal-body">
      <div class="pv-head">${pvPill(c.status)}${c.prioridade === "urgente" ? '<span class="pill pill-red">Urgente</span>' : ""}${pvAtrasado(c) ? '<span class="pill pill-red">Prazo vencido</span>' : ""}<span class="tag">${esc(c.tipo)}</span>${c.tamanho ? `<span class="tag">${c.tamanho === "maior" ? "Ajuste maior" : "Ajuste pequeno · 48h"}</span>` : ""}</div>
      <div class="pv-info">
        <div><span>Ordem de serviço</span><b>${esc(o.numero || "")} · ${esc(o.servico || "")}</b></div>
        <div><span>Responsável</span><b>${pessoa(c.responsavel)}</b></div>
        <div><span>Prazo</span><b>${fechado ? fmtDateFull(c.prazo) : prazoBadge(c.prazo)}</b></div>
        <div><span>Aberto</span><b>${fmtDate(c.aberto_em.slice(0, 10))} por ${esc(c.aberto_por || "")}</b></div>
      </div>
      <div class="pv-desc">${esc(c.descricao).replace(/\n/g, "<br>")}</div>
      ${c.resolucao ? `<div class="pv-desc ok"><b>Solução:</b> ${esc(c.resolucao)}</div>` : ""}
      <h4 class="pv-sub">Andamento</h4>
      <div class="pv-tl">${(c.historico || []).slice().reverse().map((h) => `<div class="pv-tl-i">${avatar(h.por)}<div><b>${esc(h.por)}</b> <span class="muted small">${fmtDateTime(h.em)}</span><p>${esc(h.texto)}</p></div></div>`).join("")}</div>
      <div class="pv-upd">
        <textarea id="pvNota" rows="2" placeholder="${fechado ? "Escreva o motivo para reabrir (opcional)…" : "Escreva uma atualização ou, ao resolver, o que foi feito…"}"></textarea>
        <div class="pv-upd-row">
          <button type="button" class="btn btn-ghost sm" data-act="pv-nota" data-oid="${oid}" data-id="${cid}">${ic("chat", "sm")}Registrar atualização</button>
          <span class="spacer"></span>
          ${fechado ? `<button type="button" class="btn btn-ghost sm" data-act="pv-status" data-oid="${oid}" data-id="${cid}" data-v="Aberto">${ic("repeat", "sm")}Reabrir</button>`
            : `${c.status === "Aberto" ? `<button type="button" class="btn btn-ghost sm" data-act="pv-status" data-oid="${oid}" data-id="${cid}" data-v="Em andamento">${ic("clock", "sm")}Iniciar atendimento</button>` : ""}<button type="button" class="btn btn-primary sm" data-act="pv-status" data-oid="${oid}" data-id="${cid}" data-v="Resolvido">${ic("check", "sm")}Marcar como resolvido</button>`}
        </div>
      </div>
    </div>
    <div class="modal-foot"><button type="button" class="btn btn-ghost sm" data-act="pv-abrir-os" data-id="${oid}">${ic("layers")}Abrir O.S.</button>${o.link_visualizacao ? `<a class="btn btn-ghost sm" href="${esc(o.link_visualizacao)}" target="_blank" rel="noopener">${ic("ext")}Link do trabalho</a>` : ""}${waBtn(o.telefone)}<span class="spacer"></span><button type="button" class="btn btn-ghost" data-act="close-modal">Fechar</button></div>`, "lg");
}
PAGES.posvenda = () => {
  const todos = chamados();
  const resp = S.f.pvResp || "";
  const q = (S.q.posvenda || "").trim().toLowerCase();
  const list = todos.filter((c) => !resp || c.responsavel === resp)
    .filter((c) => !q || [c.numero, c.o.numero, c.o.cliente, c.o.telefone, c.tipo, c.descricao].some((v) => String(v || "").toLowerCase().includes(q)));
  const mes = todayISO().slice(0, 7);
  const resolvMes = todos.filter((c) => c.status === "Resolvido" && (c.resolvido_em || "").startsWith(mes));
  const tempos = todos.filter((c) => c.resolvido_em).map((c) => Math.max(0, Math.round((new Date(c.resolvido_em) - new Date(c.aberto_em)) / 864e5)));
  const card = (c) => `<div class="kcard pv-card ${c.prioridade === "urgente" ? "urg" : ""}" data-act="pv-abrir" data-oid="${c.o.id}" data-id="${c.id}">
      <div class="kc-top"><span class="mono">${esc(c.numero)}</span>${c.prioridade === "urgente" ? '<span class="pill pill-red">Urgente</span>' : ""}${avatar(c.responsavel)}</div>
      <b>${esc(c.o.cliente)}</b><span class="muted small">${esc(c.o.numero || "")} · ${esc(c.o.servico || "")}</span>
      <span class="tag">${esc(c.tipo)}</span>
      <p class="pv-trecho">${esc(c.descricao)}</p>
      <div class="kc-foot">${c.status === "Resolvido" ? `<span class="muted small">${ic("check", "sm")}resolvido ${fmtDate((c.resolvido_em || "").slice(0, 10))}</span>` : prazoBadge(c.prazo)}<span class="muted small">${(c.historico || []).length} registro(s)</span></div>
    </div>`;
  return `
  <div class="page-head"><div><h2>Pós-venda</h2><p>Correções e ajustes pedidos depois da entrega. Cada chamado fica ligado à O.S., volta para o responsável e só sai daqui quando for resolvido.</p></div>
    <button class="btn btn-primary" data-act="pv-novo">${ic("plus")}Abrir chamado</button></div>
  <section class="kpis">
    ${kpi("alert", "Abertos", todos.filter((c) => c.status === "Aberto").length, "red", "aguardando o responsável")}
    ${kpi("clock", "Em andamento", todos.filter((c) => c.status === "Em andamento").length, "violet")}
    ${kpi("calendar", "Com prazo vencido", todos.filter(pvAtrasado).length, "amber")}
    ${kpi("check", "Resolvidos no mês", resolvMes.length, "green", tempos.length ? `média de ${Math.round(sum(tempos, (x) => x) / tempos.length)} dia(s) para resolver` : "")}
  </section>
  <div class="card">
    <div class="toolbar">${searchBox("posvenda", "Buscar cliente, telefone, O.S. ou chamado…")}${sel("pvResp", "Responsável", [["", "Toda a equipe"], ...C.EQUIPE.map((n) => [n, n])], resp)}</div>
    <div class="kanban pv-kanban">${PV_ST.map((st) => {
      let col = list.filter((c) => c.status === st);
      col = st === "Resolvido" ? col.sort((a, b) => (b.resolvido_em || "").localeCompare(a.resolvido_em || "")).slice(0, 20) : col.sort((a, b) => (b.prioridade === "urgente") - (a.prioridade === "urgente") || (a.prazo || "9").localeCompare(b.prazo || "9"));
      return `<div class="kcol"><div class="kcol-head st-${PV_COR[st]}"><b>${st}</b><span class="kh-r"><em>${list.filter((c) => c.status === st).length}</em></span><small>${{ "Aberto": "o responsável ainda não começou", "Em andamento": "sendo resolvido", "Resolvido": "últimos 20 resolvidos" }[st]}</small></div>
        <div class="kcol-body">${col.map(card).join("") || '<div class="kempty">Nenhum chamado</div>'}</div></div>`;
    }).join("")}</div>
    <p class="muted small">Enquanto o chamado estiver aberto, a O.S. aparece na coluna <b>Pós-venda</b> em Ordens de serviço (mesmo que já esteja finalizada ou arquivada) e o responsável recebe um aviso no quadro da equipe. Ao resolver, quem abriu o chamado é avisado.</p>
  </div>`;
};
const pvBoxOS = (o) => {
  const cs = (o.chamados || []).slice().reverse();
  return `<div class="pv-box"><div class="pv-box-h"><b>${ic("repeat", "sm")}Pós-venda</b><button type="button" class="btn btn-ghost sm" data-act="pv-os" data-id="${o.id}">${ic("plus", "sm")}Abrir chamado</button></div>
    ${cs.length ? cs.map((c) => `<button type="button" class="pv-linha" data-act="pv-abrir" data-oid="${o.id}" data-id="${c.id}"><span class="mono">${esc(c.numero)}</span><span>${esc(c.tipo)}</span>${pvPill(c.status)}<span class="muted small">${fmtDate(c.aberto_em.slice(0, 10))}</span></button>`).join("") : '<p class="muted small">Nenhum chamado para esta O.S.</p>'}</div>`;
};

PAGES.producao = () => {
  const f = S.f;
  const view = f.prodView || "tabela";
  const base = T("ordens");
  const etapas = Object.keys(ST.os);
  const cont = Object.fromEntries(etapas.map((e) => [e, base.filter((o) => o.status === e && !arquivada(o)).length]));
  const servicos = [...new Set(base.map((o) => o.servico).filter(Boolean))].sort();
  const semEtapa = base
    .filter((o) => !f.prodResp || o.responsavel === f.prodResp)
    .filter((o) => !f.prodServ || o.servico === f.prodServ)
    .filter((o) => !f.prodPag || pagOS(o).fase === f.prodPag)
    .filter((o) => {
      if (!f.prodPrazo) return true;
      if (!o.prazo) return false;
      const d = diffDays(o.prazo);
      return { atrasadas: d < 0 && !semAtraso(o), hoje: d === 0, semana: d >= 0 && d <= 7, mes: d >= 0 && d <= 30 }[f.prodPrazo];
    })
    .filter((o) => match(o, "producao", ["cliente", "numero", "servico", "instituicao"]));
  const list = semEtapa
    .filter((o) => !arquivada(o))
    .filter((o) => f.prodEtapa === "todas" ? true : f.prodEtapa === "abertas" ? o.status !== "Finalizado" || pvAbertos(o).length : o.status === f.prodEtapa)
    .sort((a, b) => (a.status === "Finalizado") - (b.status === "Finalizado") || (a.prazo || "9").localeCompare(b.prazo || "9"));
  const abertas = base.filter((o) => o.status !== "Finalizado");
  const ativos = [f.prodResp, f.prodServ, f.prodPrazo, f.prodPag, S.q.producao].filter(Boolean).length + (f.prodEtapa !== "abertas" ? 1 : 0);
  const recentes = (o) => !arquivada(o);

  const arquivadas = semEtapa.filter((o) => !recentes(o)).length;
  let corpo;
  if (view === "kanban") {
    const pvCol = semEtapa.filter((o) => pvAbertos(o).length).sort((a, b) => (pvAbertos(a)[0].prazo || "9").localeCompare(pvAbertos(b)[0].prazo || "9"));
    const pvCard = (o) => { const c = pvAbertos(o)[0]; return `<div class="kcard pv-card ${c.prioridade === "urgente" ? "urg" : ""}" data-act="pv-abrir" data-oid="${o.id}" data-id="${c.id}">
        <div class="kc-top"><span class="mono">${esc(o.numero || "")} · ${esc(c.numero)}</span>${avatar(c.responsavel)}</div>
        <b>${esc(o.cliente)}</b><span class="muted small">${esc(o.servico || "")}</span>
        <span class="tag">${esc(c.tipo)}</span><p class="pv-trecho">${esc(c.descricao)}</p>
        <div class="kc-foot">${prazoBadge(c.prazo)}${pvPill(c.status)}${pvAbertos(o).length > 1 ? `<span class="muted small">+${pvAbertos(o).length - 1}</span>` : ""}</div>
      </div>`; };
    corpo = `<div class="kanban">${pvCol.length ? `<div class="kcol pv-col"><div class="kcol-head st-red"><b>Pós-venda</b><span class="kh-r"><em>${pvCol.length}</em></span><small>chamados abertos · voltaram ao responsável</small></div>
        <div class="kcol-body">${pvCol.map(pvCard).join("")}<a class="arq-link" href="#/posvenda">${ic("repeat", "sm")}Ver todos os chamados</a></div></div>` : ""}${etapas.map((e) => {
      const col = ordenarOS(semEtapa.filter((o) => o.status === e && recentes(o) && !pvAbertos(o).length), kSorts()[e]);
      return `<div class="kcol" data-drop="${e}"><div class="kcol-head st-${ST.os[e]}"><b>${e}</b><span class="kh-r"><em>${col.length}</em>${ksortSel(e)}</span><small>${ETAPA_DICA[e]}</small></div>
        <div class="kcol-body">${col.map(osCard).join("") || '<div class="kempty">Arraste ordens para cá</div>'}${e === "Finalizado" && arquivadas ? `<button class="arq-link" data-act="ver-arquivadas">${ic("inbox", "sm")}Ver arquivadas (${arquivadas})</button>` : ""}</div></div>`;
    }).join("")}</div><p class="muted small">Arraste os cartões entre as colunas para mudar a etapa. As finalizadas ficam aqui até o fim do semestre (${semestreDe(todayISO())}); na virada vão sozinhas para <button class="link-btn link-inline" data-act="ver-arquivadas">Arquivadas</button>.</p>`;
  } else if (view === "pessoa") {
    corpo = `<div class="kanban">${C.EQUIPE.map((n) => {
      const col = ordenarOS(list.filter((o) => o.responsavel === n), kSorts()["p:" + n]);
      return `<div class="kcol"><div class="kcol-head"><b>${pessoa(n)}</b><span class="kh-r"><em>${col.length}</em>${ksortSel("p:" + n)}</span><small>${money(sum(col, (o) => o.valor))}</small></div>
        <div class="kcol-body">${col.map(osCard).join("") || '<div class="kempty">Nada por aqui</div>'}</div></div>`;
    }).join("")}</div>`;
  } else if (view === "arquivo") {
    const fins = semEtapa.filter((o) => o.status === "Finalizado");
    const sems = [...new Set(fins.map((o) => semestreDe(dataFim(o))))].sort((a, b) => semOrd(b).localeCompare(semOrd(a)));
    const atual = sems.includes(f.arqSem) ? f.arqSem : sems[0];
    const doSem = fins.filter((o) => semestreDe(dataFim(o)) === atual).sort((a, b) => dataFim(b).localeCompare(dataFim(a)) || numOS(b) - numOS(a));
    corpo = sems.length ? `<div class="sem-tabs">${sems.map((sm) => { const n = fins.filter((o) => semestreDe(dataFim(o)) === sm).length; return `<button class="sem-tab ${sm === atual ? "on" : ""}" data-act="arq-sem" data-v="${sm}">${ic("inbox", "sm")}${sm}<em>${n}</em></button>`; }).join("")}</div>
      <div class="sem-resumo"><b>${atual}</b> · ${atual.startsWith("01") ? "janeiro a junho" : "julho a dezembro"} de ${atual.slice(3)} · ${doSem.length} ordem(ns) · ${money(sum(doSem, (o) => o.valor))}</div>
      <div class="table-wrap"><table class="tbl">
      <thead><tr><th>OS</th><th>Cliente</th><th>Serviço</th><th>Resp.</th><th>Finalizada em</th><th class="r">Valor</th><th class="r">Ações</th></tr></thead>
      <tbody>${doSem.map((o) => `<tr data-act="edit-os" data-id="${o.id}">
        <td class="mono">${esc(o.numero || "—")}</td>
        <td><div class="cell-main"><b>${esc(o.cliente)}</b><span>${esc(o.instituicao || "")}</span></div></td>
        <td>${esc(o.servico)}</td><td>${pessoa(o.responsavel)}</td>
        <td class="nowrap">${fmtDate(dataFim(o))}</td><td class="r"><b>${money(o.valor)}</b></td>
        <td class="r nowrap">${o.link_visualizacao ? `<a class="icon-btn" data-stop href="${esc(o.link_visualizacao)}" target="_blank" rel="noopener" title="Abrir link do trabalho">${ic("ext")}</a>` : ""}${waBtn(o.telefone)}</td>
      </tr>`).join("")}</tbody></table></div>` : empty("Nenhuma ordem finalizada ainda.", "inbox");
  } else {
    corpo = list.length ? `<div class="table-wrap"><table class="tbl">
      <thead><tr><th>OS</th><th>Cliente</th><th>Serviço</th><th>Resp.</th><th>Prazo</th><th>Etapa</th><th>Pagamento</th><th class="r">Ações</th></tr></thead>
      <tbody>${list.map((o) => { const pg = pagOS(o); return `<tr data-act="edit-os" data-id="${o.id}" class="${o.status === "Finalizado" && !pvAbertos(o).length ? "done" : ""}">
        <td class="mono">${esc(o.numero || "—")}</td>
        <td><div class="cell-main"><b>${esc(o.cliente)}${pvTag(o)}</b><span>${esc(o.instituicao || "")}</span></div></td>
        <td>${esc(o.servico)}</td>
        <td>${pessoa(o.responsavel)}</td>
        <td>${prazoOS(o)}</td>
        <td><select class="status-sel sel-${ST.os[o.status] || "gray"}" data-stop data-chg="os-status" data-id="${o.id}">${etapas.map((e) => `<option ${e === o.status ? "selected" : ""}>${e}</option>`).join("")}</select></td>
        <td><div class="cell-main">${fasePill(pg.fase)}<span>${pg.total ? `${money(pg.pago)} de ${money(pg.total)}` : "—"}</span></div></td>
        <td class="r os-acts">${ENTREGA_ST.includes(o.status) ? `<button class="icon-btn" data-act="msg-entrega" data-id="${o.id}" title="Mensagem de entrega">${ic("copy")}</button>` : ""}${pg.falta > 0 ? `<button class="icon-btn" data-act="receber-os" data-id="${o.id}" title="Registrar pagamento">${ic("money")}</button>` : ""}<a class="icon-btn" data-stop href="${gcalLink(o)}" target="_blank" rel="noopener" title="Agendar produção no Google Agenda">${ic("calendar")}</a>${waBtn(o.telefone)}</td>
      </tr>`; }).join("")}</tbody></table></div>` : empty("Nenhuma ordem com esses filtros.", "filter");
  }

  return `
  <div class="page-head"><div><h2>Ordens de serviço</h2><p>Todas as ordens em um só lugar, com etapa e pagamento. Os blocos de trabalho de cada um ficam no Google Agenda.</p></div><button class="btn btn-primary" data-act="nova-os">${ic("plus")}Nova ordem de serviço</button></div>
  <div class="stagebar">
    <button class="stage ${f.prodEtapa === "abertas" ? "on" : ""}" data-act="etapa" data-v="abertas"><b>${abertas.length}</b><span>Em aberto</span></button>
    ${chamados().some((c) => c.status !== "Resolvido") ? `<a class="stage st-red stage-pv" href="#/posvenda"><b>${chamados().filter((c) => c.status !== "Resolvido").length}</b><span>Pós-venda</span></a>` : ""}
    ${etapas.map((e) => `<button class="stage st-${ST.os[e]} ${f.prodEtapa === e ? "on" : ""}" data-act="etapa" data-v="${e}"><b>${cont[e]}</b><span>${e}</span></button>`).join("")}
  </div>
  <div class="card">
    <div class="view-bar">
      <div class="seg">${[["tabela", "Tabela"], ["kanban", "Kanban por etapa"], ["pessoa", "Por responsável"], ["arquivo", "Arquivadas por semestre"]].map(([k, l]) => `<button class="${view === k ? "on" : ""}" data-act="prod-view" data-v="${k}">${l}</button>`).join("")}</div>
      <span class="result-line" ${view === "arquivo" ? "hidden" : ""}>${(view === "kanban" ? semEtapa : list).length} ordem(ns) · ${money(sum(view === "kanban" ? semEtapa : list, (o) => o.valor))}</span>
    </div>
    <div class="toolbar wrap">
      ${searchBox("producao", "Buscar cliente, OS, serviço…")}
      ${["kanban", "arquivo"].includes(view) ? "" : sel("prodEtapa", "Etapa", [["abertas", "Em aberto"], ...etapas.map((e) => [e, e]), ["todas", `Todas do semestre (${semestreDe(todayISO())})`]], f.prodEtapa)}
      ${sel("prodResp", "Responsável", [["", "Todos"], ...C.EQUIPE.map((n) => [n, n])], f.prodResp)}
      ${sel("prodServ", "Serviço", [["", "Todos"], ...servicos.map((s) => [s, s])], f.prodServ)}
      ${view === "arquivo" ? "" : sel("prodPrazo", "Prazo", [["", "Qualquer"], ["atrasadas", "Atrasadas"], ["hoje", "Vence hoje"], ["semana", "Próximos 7 dias"], ["mes", "Próximos 30 dias"]], f.prodPrazo)}
      ${view === "arquivo" ? "" : sel("prodPag", "Pagamento", [["", "Qualquer"], ...Object.keys(FASE_COR).map((k) => [k, k])], f.prodPag || "")}
      ${ativos ? `<button class="btn btn-ghost sm" data-act="limpar-filtros">${ic("x")}Limpar filtros</button>` : ""}
    </div>
    ${corpo}
  </div>`;
};

/* fluxo de etapas + pagamento */
async function mudarEtapa(id, novo) {
  const o = DB.get("ordens", id);
  if (!o || o.status === novo) return render();
  if (novo === "Aguardando pagamento") return concluirModal(o);
  if (novo === "Pausado") return pausarModal(o);
  const pg = pagOS(o);
  if (novo === "Finalizado" && pg.falta > 0 && !confirm(`Ainda falta receber ${money(pg.falta)} deste pedido.\nFinalizar e liberar o arquivo mesmo assim?`)) return render();
  try {
    await DB.save("ordens", { ...o, status: novo, ...(novo === "Finalizado" ? { finalizado_em: todayISO(), arquivo_liberado_em: todayISO() } : {}), ...(o.status === "Pausado" ? { pausa_motivo: "", pausa_detalhe: "", pausado_em: "" } : {}) });
    toast(`${o.numero || "Ordem"} → ${novo}`);
  } catch (e) { toast(e.message, "err"); }
  render();
}
function pausarModal(o) {
  formModal({
    title: `Pausar ${esc(o.numero || "ordem")} · ${esc(o.cliente || "")}`,
    fields: [
      { name: "pausa_motivo", label: "Motivo", type: "select", options: MOTIVOS_PAUSA, required: true },
      { name: "pausa_detalhe", label: "Detalhe (opcional)", full: true, ph: "Ex.: aguardando o tema e as normas da faculdade" },
    ],
    data: { pausa_motivo: "Aguardando informações" },
    extra: `<p class="muted small">Enquanto estiver pausada, a ordem não aparece como atrasada. Para retomar, é só mudar a etapa de novo.</p>`,
    saveLabel: "Pausar",
    onSave: async (d) => {
      await DB.save("ordens", { ...o, status: "Pausado", pausa_motivo: d.pausa_motivo, pausa_detalhe: d.pausa_detalhe || "", pausado_em: todayISO(), etapa_antes_pausa: o.status });
      toast(`${o.numero || "Ordem"} pausada · ${d.pausa_motivo}`);
    },
  });
}
function msgModal(titulo, txt, tel, intro = "") {
  const l = waLink(tel, txt);
  openModal(`<div class="modal-head"><h3>${titulo}</h3><button class="icon-btn" data-act="close-modal">${ic("x")}</button></div>
    <div class="modal-body">${intro}<div class="wa-chat mini"><div class="wa-bubble">${waHTML(txt)}</div></div></div>
    <div class="modal-foot"><span class="spacer"></span><button class="btn btn-ghost" id="mCopy">${ic("copy")}Copiar</button>
    ${l ? `<a class="btn btn-primary" href="${l}" target="_blank" rel="noopener" data-act="close-modal">${ic("chat")}Enviar no WhatsApp</a>` : ""}</div>`);
  $("#mCopy").onclick = async () => { try { await navigator.clipboard.writeText(txt); toast("Mensagem copiada"); } catch { toast("Não foi possível copiar", "err"); } };
}
const primeiroNome = (n) => String(n || "").trim().split(/\s+/)[0];
const msgArquivo = (o) => `Oi, ${primeiroNome(o.cliente)}! Pagamento confirmado, muito obrigada 💜\n\nSegue o *arquivo final* do seu trabalho (${o.servico}).\n\nQualquer dúvida, estamos à disposição!`;
const ENTREGA_ST = ["Aguardando pagamento", "Finalizado"];
function msgEntrega(o) {
  const quitado = pagOS(o).falta <= 0;
  return [
    `Oi, ${primeiroNome(o.cliente)}! Tudo bem? 😊`, "",
    `Sua atividade${o.servico ? ` (${o.servico})` : ""} está concluída! ✅`, "",
    `📂 Link do trabalho: ${o.link_visualizacao || "(cole o link aqui)"}`, "",
    quitado ? "🔓 Pagamento confirmado: o download dos arquivos (Word e PDF) já está liberado."
      : "🔒 Atenção: por enquanto o link é só para visualização. O download dos arquivos (Word e PDF) será liberado assim que o valor restante for quitado.", "",
    "Qualquer dúvida é só me chamar!",
  ].join("\n");
}
function msgEntregaModal(id, intro = "") {
  let o = DB.get("ordens", id);
  if (!o) return;
  openModal(`<div class="modal-head"><h3>Mensagem de entrega · ${esc(o.numero || "")}</h3><button class="icon-btn" data-act="close-modal">${ic("x")}</button></div>
    <div class="modal-body">${intro}
      <label class="field"><span>Link do trabalho</span><input id="meLink" value="${esc(o.link_visualizacao || "")}" placeholder="Cole aqui o link (Google Drive, Canva…)"></label>
      <label class="field mt"><span>Mensagem (pode editar antes de copiar)</span><textarea id="meTxt" rows="12">${esc(msgEntrega(o))}</textarea></label>
    </div>
    <div class="modal-foot"><span class="spacer"></span>
      <button class="btn btn-ghost" id="meCopy">${ic("copy")}Copiar mensagem</button>
      <button class="btn btn-primary" id="meWa">${ic("chat")}Abrir no WhatsApp</button></div>`);
  const link = $("#meLink"), txt = $("#meTxt");
  let editado = false;
  txt.oninput = () => { editado = true; };
  link.oninput = () => { if (!editado) txt.value = msgEntrega({ ...o, link_visualizacao: link.value.trim() }); else txt.value = txt.value.replace(/(📂 Link do trabalho: ).*/, `$1${link.value.trim() || "(cole o link aqui)"}`); };
  const guardarLink = async () => { const l = link.value.trim(); if (l !== (o.link_visualizacao || "")) o = await DB.save("ordens", { ...o, link_visualizacao: l }); };
  $("#meCopy").onclick = async () => { await guardarLink(); try { await navigator.clipboard.writeText(txt.value); toast("Mensagem copiada! É só colar no WhatsApp."); } catch { toast("Não foi possível copiar", "err"); } };
  $("#meWa").onclick = async () => {
    const w = waLink(o.telefone, txt.value);
    if (!w) return toast("Cliente sem WhatsApp cadastrado: use Copiar mensagem", "err");
    window.open(w, "_blank"); await guardarLink(); closeModal(); render();
  };
}
function concluirModal(o) {
  const pg = pagOS(o);
  const quitado = pg.total > 0 && pg.falta <= 0;
  formModal({
    title: `Trabalho concluído · ${esc(o.numero || "")}`,
    fields: [{ name: "link_visualizacao", label: "Link de visualização (somente leitura)", full: true, ph: "Cole aqui o link (Google Drive, Canva…)" }],
    data: { link_visualizacao: o.link_visualizacao || "" },
    extra: `<div class="pay-note ${quitado ? "ok" : ""}">${quitado
      ? `${ic("check")}<span>Pagamento já está <b>quitado</b>. Ao confirmar, a ordem é <b>finalizada</b> e o arquivo pode ser liberado.</span>`
      : `${ic("clock")}<span>Recebido ${money(pg.pago)} de ${money(pg.total)}. Falta <b>${money(pg.falta)}</b>. A ordem fica em <b>Aguardando pagamento</b> e é finalizada sozinha quando o pagamento final for registrado.</span>`}</div>`,
    saveLabel: quitado ? "Finalizar e liberar arquivo" : "Liberar link de visualização",
    onSave: async (d) => {
      const rec = await DB.save("ordens", quitado
        ? { ...o, ...d, status: "Finalizado", link_liberado_em: todayISO(), finalizado_em: todayISO(), arquivo_liberado_em: todayISO() }
        : { ...o, ...d, status: "Aguardando pagamento", link_liberado_em: todayISO() });
      setTimeout(() => msgEntregaModal(rec.id, `<div class="pay-note ok">${ic("check")}<span>${quitado ? "Ordem <b>finalizada</b>." : "Link liberado. A ordem está em <b>Aguardando pagamento</b>."} Copie a mensagem abaixo e envie ao cliente.</span></div>`), 0);
    },
  });
}
function registrarPagamento(pid) {
  const p = DB.get("pagamentos", pid);
  if (!p) return;
  formModal({
    title: `Registrar pagamento · ${esc(p.cliente)}`,
    fields: [
      { name: "valor_recebido", label: "Valor recebido (R$)", type: "number", required: true },
      { name: "pago_em", label: "Data do pagamento", type: "date", required: true },
      { name: "forma", label: "Forma", type: "select", options: FORMAS },
      { name: "obs_pag", label: "Observação (opcional)", full: true, ph: "Ex.: comprovante enviado no WhatsApp" },
    ],
    data: { valor_recebido: p.valor, pago_em: todayISO(), forma: p.forma || "PIX" },
    extra: `<p class="muted small">${esc(p.descricao || "")} · previsto ${money(p.valor)} para ${fmtDateFull(p.vencimento)}. Se receber a mais ou a menos, a diferença é abatida na próxima parcela, sem criar outra cobrança.</p>`,
    saveLabel: "Registrar",
    onSave: async (d) => {
      const rec = Math.round(Number(d.valor_recebido) * 100) / 100;
      if (!(rec > 0)) throw new Error("Informe o valor recebido");
      let dif = Math.round((Number(p.valor) - rec) * 100) / 100; // > 0 faltou; < 0 pagou a mais
      await DB.save("pagamentos", { ...p, valor: rec, pago_em: d.pago_em, forma: d.forma, obs: d.obs_pag || p.obs || "" });
      const prox = p.ordem_id ? T("pagamentos").filter((x) => x.ordem_id === p.ordem_id && x.id !== p.id && !x.pago_em).sort((a, b) => (a.vencimento || "").localeCompare(b.vencimento || "")) : [];
      const nota = (x, txt) => [x.obs, txt].filter(Boolean).join(" · ");
      if (dif > 0.009) {
        if (prox.length) { const n = prox[0]; await DB.save("pagamentos", { ...n, valor: Math.round((Number(n.valor) + dif) * 100) / 100, obs: nota(n, `inclui ${money(dif)} que faltou do pagamento de ${fmtDateFull(d.pago_em)}`) }); }
        else await DB.save("pagamentos", { ...p, id: undefined, created_at: undefined, valor: dif, pago_em: "", descricao: `${p.descricao || ""} (restante)` });
      } else if (dif < -0.009) {
        let sobra = -dif;
        for (const n of prox) {
          if (sobra <= 0.009) break;
          const abate = Math.min(sobra, Number(n.valor) || 0); sobra = Math.round((sobra - abate) * 100) / 100;
          const novo = Math.round((Number(n.valor) - abate) * 100) / 100;
          if (novo <= 0.009) await DB.remove("pagamentos", n.id);
          else await DB.save("pagamentos", { ...n, valor: novo, obs: nota(n, `abatido ${money(abate)} pago a mais em ${fmtDateFull(d.pago_em)}`) });
        }
      }
      if (p.ordem_id) setTimeout(() => posPagamento(p.ordem_id), 0);
    },
  });
}
async function posPagamento(oid) {
  let o = DB.get("ordens", oid);
  if (!o) return;
  const pg = pagOS(o);
  if (o.status === "Aguardando pagamento de entrada" && pg.pago > 0) {
    o = await DB.save("ordens", { ...o, status: "Aguardando início", entrada_paga_em: todayISO() });
    if (pg.falta > 0) { render(); return toast(`Entrada recebida! ${o.numero} foi para "Aguardando início". Falta ${money(pg.falta)}.`); }
  }
  if (pg.falta > 0) return toast(`Pagamento registrado. Falta ${money(pg.falta)} da ${o.numero}.`);
  if (o.status === "Aguardando pagamento") {
    const rec = await DB.save("ordens", { ...o, status: "Finalizado", quitado_em: todayISO(), finalizado_em: todayISO(), arquivo_liberado_em: todayISO() });
    render();
    msgEntregaModal(rec.id, `<div class="pay-note ok">${ic("check")}<span>Pagamento final registrado: a ordem foi <b>finalizada</b>. Avise o cliente que o download está liberado.</span></div>`);
  } else {
    await DB.save("ordens", { ...o, quitado_em: todayISO() });
    render();
    toast(`${o.numero} quitada. Ao concluir o trabalho, ela é finalizada direto.`);
  }
}
function receberOS(oid) {
  const o = DB.get("ordens", oid);
  const pg = pagOS(o);
  const prox = pg.ps.find((p) => !p.pago_em);
  if (prox) return registrarPagamento(prox.id);
  if (pg.falta > 0 || !pg.total) {
    return pagModal({ cliente: o.cliente, telefone: o.telefone, ordem_id: o.id, valor: pg.falta || "", descricao: `${o.numero} · ${pg.pago ? "pagamento" : "entrada"}`, vencimento: todayISO(), pago_em: todayISO(), forma: "PIX" });
  }
  toast("Esta ordem já está quitada");
}
/* ----- histórico da O.S. (anotação manual; fica na O.S. ou, sem O.S., na própria parcela) ----- */
const HIST_TIPOS = {
  "Cobrança": { cor: "amber", dica: "pagamento cobrado do aluno" },
  "Atendimento": { cor: "blue", dica: "conversa, dúvida ou contato com o aluno" },
  "Informação adicional": { cor: "violet", dica: "material, orientação ou dado novo recebido" },
  "Ajuste / alteração": { cor: "red", dica: "pedido de mudança no trabalho" },
  "Outros": { cor: "gray", dica: "qualquer outro registro" },
};
const CANAIS = ["WhatsApp", "Ligação", "E-mail", "Presencial", "Outro"];
const INFO_TIPOS = ["Material / documento recebido", "Orientação do professor", "Mudança de tema ou estrutura", "Dados do aluno ou da faculdade", "Outra informação"];
const cobAlvo = (p) => (p?.ordem_id && DB.get("ordens", p.ordem_id)) ? ["ordens", DB.get("ordens", p.ordem_id)] : ["pagamentos", p];
// "cobrancas" era o nome antigo do campo: continua sendo lido como tipo Cobrança
const histLista = (rec) => [...(rec?.historico || []), ...(rec?.cobrancas || []).map((c) => ({ tipo: "Cobrança", ...c }))]
  .sort((a, b) => (a.em || "").localeCompare(b.em || "") || (a.criado || "").localeCompare(b.criado || ""));
const cobLista = (rec) => histLista(rec).filter((x) => x.tipo === "Cobrança");
const cobDe = (p) => cobLista(cobAlvo(p)[1]);
// a última cobrança que falou de previsão vale: data prometida ou "sem data definida"
const previsaoDe = (lista) => lista.filter((x) => x.promessa || x.sem_data).pop() || null;
const promessaDe = (lista) => { const c = previsaoDe(lista); return c && !c.sem_data ? c.promessa : ""; };
// promessa ainda no prazo: a cobrança sai da lista de prioridade até a data prometida
const prometidoOk = (p) => { const pr = promessaDe(cobDe(p)); return !!pr && diffDays(pr) >= 0; };
function resumoCob(lista) {
  if (!lista.length) return "";
  const ult = lista[lista.length - 1], pr = promessaDe(lista), prev = previsaoDe(lista);
  const prTxt = pr ? (diffDays(pr) < 0 ? `<b class="late-txt">promessa vencida ${fmtDate(pr)}</b>` : `<b>prometeu para ${fmtDate(pr)}</b>`) : prev?.sem_data ? "<b>sem data definida para pagar</b>" : "";
  return `<span class="cob-res">${ic("edit", "sm")}cobrada ${lista.length}x · última ${fmtDate(ult.em)}${prTxt ? ` · ${prTxt}` : ""}</span>`;
}
// detalhes próprios de cada tipo (texto simples, também usado na planilha)
const histDetalhes = (c) => ({
  "Cobrança": [c.sem_data ? "Sem data definida para pagar" : c.promessa && `Prometeu pagar em ${fmtDateFull(c.promessa)}`, c.valor && `em aberto ${money(c.valor)}`],
  "Atendimento": [c.canal && `via ${c.canal}`, c.assunto && `Assunto: ${c.assunto}`, c.retorno && `Retornar em ${fmtDateFull(c.retorno)}`],
  "Informação adicional": [c.info_tipo, c.link && `Link: ${c.link}`],
  "Ajuste / alteração": [c.pedido && `Pedido: ${c.pedido}`, c.novo_prazo && `Novo prazo combinado: ${fmtDateFull(c.novo_prazo)}`],
}[c.tipo] || []).filter(Boolean);
const histItens = (lista, tabela, id) => lista.slice().reverse().map((c) => {
  const det = histDetalhes(c).map((t) => t.startsWith("Link: ") ? `<a href="${esc(t.slice(6))}" target="_blank" rel="noopener" data-stop>${ic("ext", "sm")}abrir link</a>` : esc(t));
  const vencida = c.tipo === "Cobrança" && c.promessa && diffDays(c.promessa) < 0;
  return `<div class="cob-item">
    <div class="cob-dt">${fmtDateFull(c.em)}<span class="pill pill-${HIST_TIPOS[c.tipo]?.cor || "gray"}">${esc(c.tipo || "Outros")}</span></div>
    <div class="cob-main">${c.nota ? `<span class="cob-nota">${esc(c.nota)}</span>` : ""}${det.length ? `<span class="cob-pr ${c.tipo === "Cobrança" ? "cob" : ""} ${vencida ? "late" : ""}">${det.join(" · ")}</span>` : ""}<span class="muted small">${esc(c.por || "")}</span></div>
    <button type="button" class="icon-btn sm" data-act="cob-del" data-t="${tabela}" data-id="${id}" data-c="${esc(c.id)}" title="Apagar este registro">${ic("trash", "sm")}</button>
  </div>`;
}).join("");
function cobBox(o) {
  const lista = histLista(o);
  return `<div class="cob-box"><div class="pay-head"><h4>Histórico</h4><button type="button" class="btn btn-ghost sm" data-act="cob-add" data-oid="${o.id}">${ic("plus")}Registrar no histórico</button></div>
    ${lista.length ? `<div class="cob-list">${histItens(lista, "ordens", o.id)}</div>` : '<p class="muted small">Nada registrado ainda: cobranças, atendimentos, informações e ajustes ficam aqui.</p>'}</div>`;
}
function cobModal({ oid, pid, tipo }) {
  const p = pid ? DB.get("pagamentos", pid) : null;
  const [tabela, rec] = oid ? ["ordens", DB.get("ordens", oid)] : cobAlvo(p);
  if (!rec) return;
  const o = tabela === "ordens" ? rec : null;
  const falta = o ? pagOS(o).falta : (p?.pago_em ? 0 : Number(p?.valor) || 0);
  const lista = histLista(rec);
  const t0 = tipo || (pid ? "Cobrança" : "Atendimento");
  const form = formModal({
    title: `Registrar no histórico · ${esc(rec.cliente || "")}`,
    fields: [
      { name: "tipo", label: "Tipo de registro", type: "select", options: Object.keys(HIST_TIPOS) },
      { name: "em", label: "Data", type: "date", required: true },
      { name: "previsao", label: "Previsão de pagamento", type: "select", options: ["Prometeu uma data", "Sem data definida"], show: "Cobrança" },
      { name: "promessa", label: "Prometeu pagar em", type: "date", show: "Cobrança" },
      { name: "canal", label: "Canal", type: "select", options: CANAIS, show: "Atendimento" },
      { name: "retorno", label: "Retornar em (opcional)", type: "date", show: "Atendimento" },
      { name: "assunto", label: "Assunto", full: true, ph: "Ex.: dúvida sobre as normas da ABNT", show: "Atendimento" },
      { name: "info_tipo", label: "O que chegou", type: "select", options: INFO_TIPOS, show: "Informação adicional" },
      { name: "link", label: "Link (opcional)", ph: "https://drive.google.com/…", show: "Informação adicional" },
      { name: "pedido", label: "O que o aluno pediu", full: true, ph: "Ex.: trocar o capítulo 2 e incluir mais referências", show: "Ajuste / alteração" },
      { name: "novo_prazo", label: "Novo prazo combinado (opcional)", type: "date", show: "Ajuste / alteração" },
      { name: "nota", label: "Descrição", type: "textarea", full: true, rows: 3, ph: "O que aconteceu, o que foi combinado, a resposta do aluno…" },
    ],
    data: { em: todayISO(), tipo: t0, canal: "WhatsApp", previsao: "Prometeu uma data" },
    extra: `<p class="muted small hist-dica"></p>
      ${lista.length ? `<h4 class="cob-tit">Registros anteriores</h4><div class="cob-list">${histItens(lista, tabela, rec.id)}</div>` : ""}`,
    saveLabel: "Registrar",
    onSave: async (d) => {
      const extras = { "Cobrança": ["promessa"], "Atendimento": ["canal", "retorno", "assunto"], "Informação adicional": ["info_tipo", "link"], "Ajuste / alteração": ["pedido", "novo_prazo"] }[d.tipo] || [];
      const item = { id: Math.random().toString(36).slice(2, 10), tipo: d.tipo, em: d.em, nota: (d.nota || "").trim(), por: S.user.nome, criado: new Date().toISOString() };
      extras.forEach((k) => { if ((d[k] || "").trim()) item[k] = d[k].trim(); });
      if (d.tipo === "Cobrança") {
        item.valor = falta;
        if (d.previsao === "Sem data definida") { delete item.promessa; item.sem_data = true; }
        else if (!item.promessa) throw new Error("Informe a data prometida ou escolha \"Sem data definida\"");
      }
      if (d.tipo !== "Outros" && !item.nota && extras.every((k) => !item[k])) throw new Error("Preencha a descrição ou algum campo do registro");
      if (d.tipo === "Outros" && !item.nota) throw new Error("Preencha a descrição");
      const atual = DB.get(tabela, rec.id);
      await DB.save(tabela, { ...atual, historico: [...(atual.historico || []), item] });
    },
  });
  const sel = form.elements.tipo;
  const atualiza = () => {
    const t = sel.value;
    form.querySelectorAll("[data-show]").forEach((el) => { el.hidden = !el.dataset.show.split("|").includes(t); });
    if (t === "Cobrança" && form.elements.previsao.value === "Sem data definida") form.elements.promessa.closest("label").hidden = true;
    const dica = form.querySelector(".hist-dica");
    dica.textContent = t === "Cobrança" ? `${o?.numero || p?.descricao || ""} · falta receber ${money(falta)}. Com data prometida, a cobrança sai da lista de prioridade e volta se a data passar sem pagamento. Sem data definida, ela continua na lista de prioridade.` : `${HIST_TIPOS[t].dica[0].toUpperCase()}${HIST_TIPOS[t].dica.slice(1)}.`;
  };
  sel.addEventListener("change", atualiza); form.elements.previsao.addEventListener("change", atualiza); atualiza();
}
async function cobApagar(d) {
  const rec = DB.get(d.t, d.id);
  if (!rec || !confirm("Apagar este registro do histórico?")) return;
  await DB.save(d.t, { ...rec, historico: (rec.historico || []).filter((c) => c.id !== d.c), cobrancas: (rec.cobrancas || []).filter((c) => c.id !== d.c) });
  closeModal(); render(); toast("Registro apagado");
}
function pagamentosBox(o) {
  const pg = pagOS(o);
  return `<div class="pay-box">
    <div class="pay-head"><h4>Pagamento</h4>${fasePill(pg.fase)}</div>
    <div class="pay-sum"><div><span>Total</span><b>${money(pg.total)}</b></div><div><span>Recebido</span><b class="g">${money(pg.pago)}</b></div><div><span>Falta</span><b class="${pg.falta ? "r" : ""}">${money(pg.falta)}</b></div></div>
    ${pg.total ? payBar(pg) : ""}
    ${pg.ps.length ? `<table class="tbl mini"><tbody>${pg.ps.map((p) => `<tr>
      <td>${esc(p.descricao || "")}</td><td class="r">${money(p.valor)}</td>
      <td>${p.pago_em ? `<span class="pill pill-green">Pago ${fmtDate(p.pago_em)}</span> <span class="muted small">${esc(p.forma || "")}</span>` : prazoBadge(p.vencimento)}</td>
      <td class="r">${p.pago_em ? "" : `<button type="button" class="btn btn-ghost sm ok" data-act="pagar" data-id="${p.id}">${ic("check")}Registrar</button>`}</td></tr>`).join("")}</tbody></table>` : `<p class="muted small">Nenhuma parcela lançada.</p>`}
    <div class="pay-steps">${["Entrada", "Concluída · link liberado", "Quitação", "Arquivo liberado"].map((s, i) => {
      const ok = [pg.pago > 0, !!o.link_liberado_em || ["Aguardando pagamento", "Finalizado"].includes(o.status), pg.total > 0 && pg.falta <= 0, o.status === "Finalizado"][i];
      return `<span class="${ok ? "ok" : ""}">${ok ? ic("check", "sm") : `<i>${i + 1}</i>`}${s}</span>`;
    }).join("")}</div>
    <div class="pay-acts">${pg.falta > 0 || !pg.ps.length ? `<button type="button" class="btn btn-ghost sm" data-act="receber-os" data-id="${o.id}">${ic("money")}${pg.ps.length ? "Registrar pagamento" : "Lançar pagamento"}</button>` : ""}
    ${ENTREGA_ST.includes(o.status) ? `<button type="button" class="btn btn-primary sm" data-act="msg-entrega" data-id="${o.id}">${ic("chat")}Mensagem de entrega</button>` : ""}</div>
  </div>`;
}

/* ----- Agenda de entregas ----- */
PAGES.agenda = () => {
  const ym = S.cal || todayISO().slice(0, 7);
  const [y, m] = ym.split("-").map(Number);
  const first = new Date(y, m - 1, 1);
  const days = new Date(y, m, 0).getDate();
  const evs = M(T("ordens")).filter((o) => o.prazo?.startsWith(ym)).filter((o) => !S.f.agResp || o.responsavel === S.f.agResp);
  const pvs = chamados().filter((c) => c.prazo?.startsWith(ym)).filter((c) => !S.f.agResp || c.responsavel === S.f.agResp);
  const hoje = todayISO();
  let cells = "";
  for (let i = 0; i < first.getDay(); i++) cells += `<div class="day out"></div>`;
  for (let d = 1; d <= days; d++) {
    const iso = `${ym}-${pad(d)}`;
    const list = evs.filter((o) => o.prazo === iso);
    const pvDia = pvs.filter((c) => c.prazo === iso);
    const dow = new Date(iso + "T12:00").getDay();
    cells += `<div class="day ${iso === hoje ? "today" : ""} ${dow === 0 || dow === 6 ? "wknd" : ""}">
      <span class="dnum">${d}</span>
      ${list.slice(0, 3).map((o) => `<button class="ev ev-${pessoaIdx(o.responsavel) % 3} ${o.status === "Finalizado" ? "done" : ""} ${!semAtraso(o) && diffDays(o.prazo) < 0 ? "late" : ""}" data-act="edit-os" data-id="${o.id}" title="${esc(`${o.numero} · ${o.cliente} · ${o.servico} · ${o.status}`)}">${esc(o.cliente.split(" ")[0])} · ${esc(o.servico)}</button>`).join("")}
      ${list.length > 3 ? `<button class="ev more" data-act="dia" data-v="${iso}">+${list.length - 3} mais</button>` : ""}
      ${pvDia.map((c) => `<button class="ev ev-pv ${c.status === "Resolvido" ? "done" : ""}" data-act="pv-abrir" data-oid="${c.o.id}" data-id="${c.id}" title="${esc(`${c.numero} · ${c.o.numero} · ${c.o.cliente} · ${c.tipo} · ${c.status}`)}">PV · ${esc(c.o.cliente.split(" ")[0])}</button>`).join("")}
    </div>`;
  }
  const rest = (7 - ((first.getDay() + days) % 7)) % 7;
  for (let i = 0; i < rest; i++) cells += `<div class="day out"></div>`;
  const t0 = first.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const titulo = t0[0].toUpperCase() + t0.slice(1);
  const doMes = evs.slice().sort((a, b) => a.prazo.localeCompare(b.prazo));
  return `
  <div class="page-head"><div><h2>Agenda de entregas</h2><p>Visão dos prazos de entrega. Os horários de produção ficam no Google Agenda de cada um.</p></div>
    <a class="btn btn-ghost" href="https://calendar.google.com" target="_blank" rel="noopener">${ic("ext")}Abrir Google Agenda</a></div>
  <div class="card">
    <div class="cal-head">
      <div class="cal-nav"><button class="icon-btn" data-act="cal" data-v="-1" aria-label="Mês anterior">${ic("left")}</button><h3>${titulo}</h3><button class="icon-btn" data-act="cal" data-v="1" aria-label="Próximo mês">${ic("right")}</button><button class="btn btn-ghost sm" data-act="cal" data-v="0">Hoje</button></div>
      <div class="legend">${C.EQUIPE.map((n, i) => `<span><i class="lg-${i % 3}"></i>${esc(n)}</span>`).join("")}<span><i class="lg-late"></i>Atrasada</span><span><i class="lg-pv"></i>Pós-venda</span><span><i class="lg-done"></i>Finalizada</span>
      ${sel("agResp", "", [["", "Toda a equipe"], ...C.EQUIPE.map((n) => [n, n])], S.f.agResp || "")}</div>
    </div>
    <div class="cal"><div class="dow">Dom</div><div class="dow">Seg</div><div class="dow">Ter</div><div class="dow">Qua</div><div class="dow">Qui</div><div class="dow">Sex</div><div class="dow">Sáb</div>${cells}</div>
  </div>
  <div class="card">
    <div class="card-head"><h3>Entregas do mês</h3><span class="muted">${doMes.length}</span></div>
    ${doMes.length ? `<div class="table-wrap"><table class="tbl"><tbody>${doMes.map((o) => `<tr data-act="edit-os" data-id="${o.id}" class="${o.status === "Finalizado" ? "done" : ""}">
      <td>${prazoOS(o)}</td><td><b>${esc(o.cliente)}</b></td><td>${esc(o.servico)}</td><td>${pessoa(o.responsavel)}</td><td>${pill(o.status, "os")}</td></tr>`).join("")}</tbody></table></div>` : empty("Sem entregas neste mês.")}
  </div>
  ${pvs.length ? `<div class="card">
    <div class="card-head"><h3>Pós-venda no mês</h3><span class="muted">${pvs.length}</span></div>
    <div class="table-wrap"><table class="tbl"><tbody>${pvs.slice().sort((a, b) => a.prazo.localeCompare(b.prazo)).map((c) => `<tr data-act="pv-abrir" data-oid="${c.o.id}" data-id="${c.id}" class="${c.status === "Resolvido" ? "done" : ""}">
      <td>${prazoBadge(c.prazo, c.status === "Resolvido")}</td><td><b>${esc(c.o.cliente)}</b> <span class="muted small">${esc(c.numero)} · ${esc(c.o.numero || "")}</span></td><td>${esc(c.tipo)}</td><td>${pessoa(c.responsavel)}</td><td>${pvPill(c.status)}</td></tr>`).join("")}</tbody></table></div>
  </div>` : ""}`;
};

/* ----- Financeiro ----- */
/* ----- Financeiro: visão geral ----- */
const PERIODOS = [["mes", "Este mês"], ["mes_ant", "Mês passado"], ["3m", "Últimos 3 meses"], ["sem", "Este semestre"], ["ano", "Este ano"], ["custom", "Personalizado"]];
function periodoFin() { return periodo("fin", "mes"); }
function periodo(k, padrao) {
  const hoje = todayISO(), ym = hoje.slice(0, 7), y = hoje.slice(0, 4);
  const fimMes = (m) => addDays(addMes(m, 1) + "-01", -1);
  const p = S.f[k + "Per"] || padrao;
  let de, ate;
  if (p === "tudo") return { de: "", ate: "", tudo: true, label: "todo o período", dentro: () => true };
  if (p === "mes") { de = ym + "-01"; ate = fimMes(ym); }
  else if (p === "mes_ant") { const m = addMes(ym, -1); de = m + "-01"; ate = fimMes(m); }
  else if (p === "mes_prox") { const m = addMes(ym, 1); de = m + "-01"; ate = fimMes(m); }
  else if (p === "3m") { de = addMes(ym, -2) + "-01"; ate = fimMes(ym); }
  else if (p === "sem") { const s1 = Number(hoje.slice(5, 7)) <= 6; de = `${y}-${s1 ? "01" : "07"}-01`; ate = `${y}-${s1 ? "06-30" : "12-31"}`; }
  else if (p === "ano") { de = `${y}-01-01`; ate = `${y}-12-31`; }
  else { de = S.f[k + "De"] || ym + "-01"; ate = S.f[k + "Ate"] || fimMes(ym); if (ate < de) [de, ate] = [ate, de]; }
  const label = p === "custom" ? `${fmtDateFull(de)} a ${fmtDateFull(ate)}` : ([...PERIODOS, ...PERIODOS_DESP].find(([x]) => x === p) || [, "período"])[1].toLowerCase();
  return { de, ate, label, dentro: (iso) => !!iso && iso.slice(0, 10) >= de && iso.slice(0, 10) <= ate };
}
function dadosFin(per) {
  const pags = T("pagamentos");
  const ordens = T("ordens");
  const fechados = ordens.filter((o) => per.dentro(fechamentoOS(o))).sort((a, b) => fechamentoOS(a).localeCompare(fechamentoOS(b)));
  const recebidos = pags.filter((p) => per.dentro(p.pago_em)).sort((a, b) => a.pago_em.localeCompare(b.pago_em));
  const aVencer = pags.filter((p) => !p.pago_em && per.dentro(p.vencimento));
  const atrasados = pags.filter((p) => parcSt(p) === "Atrasado");
  const emAberto = pags.filter((p) => !p.pago_em).sort((a, b) => (a.vencimento || "").localeCompare(b.vencimento || ""));
  const desp = T("despesas");
  const despPagas = desp.filter((d) => per.dentro(d.pago_em)).sort((a, b) => a.pago_em.localeCompare(b.pago_em));
  const despAbertas = desp.filter((d) => !d.pago_em).sort((a, b) => (a.vencimento || "").localeCompare(b.vencimento || ""));
  const trafego = desp.filter((d) => ehTrafego(d) && per.dentro(dataTraf(d)));
  // despesas fixas (contas a pagar) × variáveis (tráfego pago)
  const fixPagas = despPagas.filter((d) => !ehTrafego(d)), varPagas = despPagas.filter(ehTrafego);
  const fixAbertas = desp.filter((d) => !ehTrafego(d) && !d.pago_em && per.dentro(d.vencimento));
  const varAbertas = desp.filter((d) => ehTrafego(d) && !d.pago_em && per.dentro(dataTraf(d)));
  const fixTot = sum(fixPagas, (d) => d.valor) + sum(fixAbertas, (d) => d.valor);
  const varTot = sum(varPagas, (d) => d.valor) + sum(varAbertas, (d) => d.valor);
  return { pags, ordens, fechados, recebidos, aVencer, atrasados, emAberto, desp, despPagas, despAbertas, trafego, fixPagas, varPagas, fixAbertas, varAbertas, fixTot, varTot };
}
const cfgSis = () => T("equipe").find((r) => r.tipo === "config") || null;
const metaFat = (ano) => Number(cfgSis()?.metas?.[ano]) || 0;
PAGES.fingeral = () => {
  const per = periodoFin();
  const D = dadosFin(per);
  const hoje = todayISO();
  const avisos = D.emAberto.filter((p) => p.vencimento && diffDays(p.vencimento) <= 7);
  const avisosPg = D.despAbertas.filter((d) => d.vencimento && diffDays(d.vencimento) <= 7);
  const quando = (v) => { const d = diffDays(v); return d < 0 ? `venceu há ${-d} dia(s)` : d === 0 ? "vence hoje" : `vence em ${d} dia(s) · ${fmtDate(v)}`; };
  const cls = (v) => { const d = diffDays(v); return d < 0 ? "late" : d === 0 ? "today" : "soon"; };
  const recebido = sum(D.recebidos, (p) => p.valor), gasto = sum(D.despPagas, (d) => d.valor);
  const { fixPagas, varPagas, fixAbertas, varAbertas, fixTot, varTot } = D;
  const agrupa = (lista, chave) => { const m = new Map(); lista.forEach((d) => { const k = chave(d) || "Outros"; m.set(k, (m.get(k) || 0) + (Number(d.valor) || 0)); }); return [...m].filter(([, v]) => v).sort((a, b) => b[1] - a[1]); };
  const blocoFV = (tit, dica, cor, tot, pagas, abertas, pares, link, vazio) => `<div class="fv-bloco fv-${cor}">
      <div class="fv-top"><div><h4>${tit}</h4><span class="muted small">${dica}</span></div><a class="link small" href="${link}">ver</a></div>
      <div class="fv-tot">${money(tot)}<span class="muted small">${fixTot + varTot ? Math.round((tot / (fixTot + varTot)) * 100) : 0}% das despesas</span></div>
      <div class="fv-sub"><span>${ic("check", "sm")}Pago <b>${money(sum(pagas, (d) => d.valor))}</b></span><span>${ic("clock", "sm")}A pagar <b>${money(sum(abertas, (d) => d.valor))}</b></span></div>
      ${pares.length ? barrasLista(pares, cor === "fixa" ? "v" : "c") : `<p class="muted small">${vazio}</p>`}
    </div>`;
  // gráfico: por dia (períodos curtos) ou por mês
  const dias = diffDays(per.ate) - diffDays(per.de) + 1;
  const porDia = dias <= 45;
  const chaves = [];
  if (porDia) for (let d = per.de; d <= per.ate; d = addDays(d, 1)) chaves.push(d);
  else for (let m = per.de.slice(0, 7); m <= per.ate.slice(0, 7); m = addMes(m, 1)) chaves.push(m);
  const barras = chaves.map((k) => { const os = D.fechados.filter((o) => fechamentoOS(o).startsWith(k)); return { k, n: os.length, v: sum(os, (o) => o.valor) }; });
  const maxV = Math.max(1, ...barras.map((b) => b.v));
  const umAno = chaves[0]?.slice(0, 4) === chaves[chaves.length - 1]?.slice(0, 4);
  const rotulo = (k) => porDia ? String(Number(k.slice(8))) : umAno ? mesCurto(k).split("/")[0] : mesCurto(k);
  const fatB = chaves.map((k) => { const ps = D.recebidos.filter((p) => (p.pago_em || "").startsWith(k)); return { k, v: sum(ps, (p) => p.valor) }; });
  const maxF = Math.max(1, ...fatB.map((b) => b.v));
  const curto = (v) => (!v ? "" : v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(".", ",")} mil` : String(Math.round(v)));
  const fatMeses = fatB.filter((b) => b.v).length;
  const anoV = per.de.slice(0, 4), meta = !porDia && umAno && per.ate.slice(0, 4) === anoV ? metaFat(anoV) : 0;
  const metaM = meta / 12;
  const maxFM = Math.max(maxF, metaM * 1.08);
  let metaTxt = "";
  if (meta) {
    const feito = sum(T("pagamentos").filter((p) => (p.pago_em || "").startsWith(anoV)), (p) => p.valor);
    const falta = Math.max(0, meta - feito);
    const mesAtual = hoje.slice(0, 4) === anoV ? Number(hoje.slice(5, 7)) : hoje.slice(0, 4) < anoV ? 1 : 13;
    const restam = 13 - mesAtual;
    metaTxt = `<div class="meta-fat"><span>Meta ${anoV}: <b>${money(meta)}</b> (${money(metaM)}/mês)</span><span><b>${Math.min(100, Math.round((feito / meta) * 100))}%</b> atingido · ${money(feito)}</span>${falta ? `<span>Faltam <b>${money(falta)}</b>${restam > 1 ? ` · <b>${money(falta / restam)}</b> por mês nos ${restam} meses que restam` : restam === 1 ? " no último mês do ano" : ""}</span>` : `<span class="ok">Meta batida!</span>`}</div>`;
  }
  return `
  <div class="page-head"><div><h2>Visão geral do financeiro</h2><p>Avisos de vencimento, pedidos fechados e recebimentos do período escolhido.</p></div>
    <button class="btn btn-primary" data-act="fin-xlsx">${ic("down")}Gerar planilha Excel</button></div>
  <div class="card per-bar">
    ${sel("finPer", "Período", PERIODOS, S.f.finPer || "mes")}
    ${(S.f.finPer || "mes") === "custom" ? `<label class="fsel"><span>De</span><input type="date" data-chg="filtro" data-k="finDe" value="${per.de}"></label><label class="fsel"><span>Até</span><input type="date" data-chg="filtro" data-k="finAte" value="${per.ate}"></label>` : ""}
    <span class="muted small">${fmtDateFull(per.de)} a ${fmtDateFull(per.ate)}</span>
  </div>
  <section class="kpis">
    ${kpi("thumb", "Pedidos fechados", D.fechados.length, "violet", money(sum(D.fechados, (o) => o.valor)))}
    ${kpi("check", "Recebido no período", money(recebido), "green", `+ ${money(sum(D.aVencer, (p) => p.valor))} ainda a receber`)}
    ${kpi("down", "Despesas pagas", money(gasto), "red", `fixas ${money(sum(fixPagas, (d) => d.valor))} · variáveis ${money(sum(varPagas, (d) => d.valor))}`)}
    ${kpi("money", "Resultado do período", money(recebido - gasto), recebido - gasto < 0 ? "red" : "teal", "recebido − despesas pagas")}
  </section>
  <div class="card fv-card">
    <div class="card-head"><h3>Despesas fixas e variáveis</h3><span class="muted small">${fmtDateFull(per.de)} a ${fmtDateFull(per.ate)} · total ${money(fixTot + varTot)}</span></div>
    ${fixTot + varTot ? `<div class="fv-share" title="Fixas ${money(fixTot)} · Variáveis ${money(varTot)}"><i class="fixa" style="width:${(fixTot / (fixTot + varTot)) * 100}%"></i><i class="var" style="width:${(varTot / (fixTot + varTot)) * 100}%"></i></div>` : ""}
    <div class="fv-grid">
      ${blocoFV("Despesas fixas", "contas a pagar", "fixa", fixTot, fixPagas, fixAbertas, agrupa([...fixPagas, ...fixAbertas], (d) => d.categoria), "#/pagar", "Nenhuma conta neste período.")}
      ${blocoFV("Despesas variáveis", "tráfego pago", "var", varTot, varPagas, varAbertas, agrupa([...varPagas, ...varAbertas], (d) => d.plataforma), "#/trafego", "Nenhum investimento em tráfego neste período.")}
    </div>
  </div>
  <div class="fin-grid">
    <div class="card">
      <div class="card-head"><h3>Contas a vencer</h3><span class="muted small">atrasadas e próximos 7 dias</span></div>
      <h4 class="af-tit">A receber <a class="link" href="#/receber">ver todas</a></h4>
      ${avisos.length ? `<div class="avisos-fin">${avisos.slice(0, 10).map((p) => { const d = diffDays(p.vencimento); const cls = d < 0 ? "late" : d === 0 ? "today" : "soon"; return `<div class="af-item ${cls}" data-act="edit-pag" data-id="${p.id}">
          <div class="af-dot"></div>
          <div class="af-main"><b>${esc(p.cliente)}</b><span>${esc(p.descricao || "")}</span></div>
          <div class="af-meta"><b>${money(p.valor)}</b><span>${d < 0 ? `venceu há ${-d} dia(s)` : d === 0 ? "vence hoje" : `vence em ${d} dia(s) · ${fmtDate(p.vencimento)}`}</span></div>
          <div class="af-acts">${waBtn(p.telefone, cobrancaTxt(p))}<button class="icon-btn" data-act="pagar" data-id="${p.id}" title="Registrar pagamento">${ic("check")}</button></div>
        </div>`; }).join("")}${avisos.length > 10 ? `<p class="muted small">+ ${avisos.length - 10} outra(s) em Contas a receber.</p>` : ""}</div>` : '<p class="muted small af-vazio">Nada vencido ou vencendo nos próximos 7 dias.</p>'}
      <h4 class="af-tit">A pagar <a class="link" href="#/pagar">ver todas</a></h4>
      ${avisosPg.length ? `<div class="avisos-fin">${avisosPg.slice(0, 8).map((d) => `<div class="af-item pg ${cls(d.vencimento)}" data-act="edit-desp" data-id="${d.id}">
          <div class="af-dot"></div>
          <div class="af-main"><b>${esc(d.descricao)}</b><span>${esc(d.categoria || "")}</span></div>
          <div class="af-meta"><b>${money(d.valor)}</b><span>${quando(d.vencimento)}</span></div>
          <div class="af-acts"><button class="icon-btn" data-act="pagar-desp" data-id="${d.id}" title="Marcar como paga">${ic("check")}</button></div>
        </div>`).join("")}</div>` : '<p class="muted small af-vazio">Nenhuma conta a pagar nos próximos 7 dias.</p>'}
    </div>
    <div class="stack-col">
    <div class="card">
      <div class="card-head"><h3>Faturamento ${porDia ? "por dia" : "mensal"}</h3><span class="muted small">recebido ${money(recebido)}${!porDia && fatMeses > 1 ? ` · média ${money(recebido / fatMeses)} por mês` : ""}${!porDia && umAno ? ` · <button class="link-btn" data-act="meta-fat" data-ano="${anoV}">${meta ? "alterar meta" : "definir meta"}</button>` : ""}</span></div>
      ${metaTxt}
      ${recebido || meta ? `<div class="pchart fat-chart ${porDia && chaves.length > 20 ? "dense" : ""}">${fatB.map((b) => `<div class="pc-col ${b.k === hoje || b.k === hoje.slice(0, 7) ? "atual" : ""} ${metaM && b.v >= metaM ? "bateu" : ""}" title="${porDia ? fmtDateFull(b.k) : mesLabel(b.k)}: ${money(b.v)}${metaM ? ` · meta ${money(metaM)}` : ""}">
          <span class="pc-n">${porDia ? "" : curto(b.v)}</span><div class="pc-bar"><i style="height:${(b.v / maxFM) * 100}%"></i>${metaM ? `<b class="meta-ln" style="bottom:${(metaM / maxFM) * 100}%"></b>` : ""}</div><span class="pc-l">${rotulo(b.k)}</span></div>`).join("")}</div>${metaM ? '<p class="muted small meta-leg"><i></i>linha tracejada = meta do mês</p>' : ""}` : empty("Nenhum recebimento neste período.")}
    </div>
    <div class="card">
      <div class="card-head"><h3>Pedidos fechados ${porDia ? "por dia" : "por mês"}</h3><span class="muted small">${D.fechados.length} pedido(s) · ${money(sum(D.fechados, (o) => o.valor))}</span></div>
      ${D.fechados.length ? `<div class="pchart ${porDia && chaves.length > 20 ? "dense" : ""}">${barras.map((b) => `<div class="pc-col ${b.k === hoje || b.k === hoje.slice(0, 7) ? "atual" : ""}" title="${porDia ? fmtDateFull(b.k) : mesLabel(b.k)}: ${b.n} pedido(s) · ${money(b.v)}">
          <span class="pc-n">${b.n || ""}</span><div class="pc-bar"><i style="height:${(b.v / maxV) * 100}%"></i></div><span class="pc-l">${rotulo(b.k)}</span></div>`).join("")}</div>`
        : empty("Nenhum pedido fechado neste período.")}
    </div>
    </div>
  </div>`;
};

/* planilha .xlsx profissional (sem bibliotecas): dashboard com gráficos, filtros e formatação */
const XC = { roxo: "4C2FB0", roxo2: "8B74E8", roxo3: "C9BDF7", texto: "1F2333", cinza: "6B6F80", borda: "E4E2EE", zebra: "F7F6FC", card: "F5F3FD", totalBg: "EEEAFB", verde: "1E8E4F", vermelho: "C62828", ambar: "B26A00" };
const XL_PALETA = ["4C2FB0", "8B74E8", "1E8E4F", "E08A1E", "C62828", "2B8CC4", "B04C8F", "7A8094"];
const xEsc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
const xCol = (i) => { let s = ""; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
const xSerial = (iso) => { if (!iso) return ""; const [y, m, d] = iso.slice(0, 10).split("-").map(Number); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5); };
// índices de estilo (ver xlStyles)
const XS = { header: 1, text: 2, money: 3, date: 4, int: 5, zebra: 4, title: 10, sub: 11, kLabel: 12, kMoney: 13, kSub: 14, kInt: 15, section: 16, tLabel: 17, tMoney: 18, ok: 19, bad: 20, warn: 21, tBlank: 25, tInt: 26, note: 27 };
function xlStyles() {
  const font = (sz, color, b) => `<font>${b ? "<b/>" : ""}<sz val="${sz}"/><color rgb="FF${color}"/><name val="Calibri"/><family val="2"/></font>`;
  const fonts = [font(11, XC.texto), font(11, "FFFFFF", 1), font(20, XC.texto, 1), font(11, XC.cinza), font(9, XC.cinza, 1), font(18, XC.texto, 1), font(9, XC.cinza), font(13, XC.roxo, 1), font(11, XC.texto, 1), font(11, XC.verde, 1), font(11, XC.vermelho, 1), font(11, XC.ambar, 1), font(9, XC.cinza)];
  const fill = (c) => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`;
  const fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>', fill(XC.roxo), fill(XC.zebra), fill(XC.card), fill(XC.totalBg)];
  const side = (n, st, c) => (st ? `<${n} style="${st}"><color rgb="FF${c}"/></${n}>` : `<${n}/>`);
  const border = (l, r, t, b) => `<border>${side("left", ...(l || []))}${side("right", ...(r || []))}${side("top", ...(t || []))}${side("bottom", ...(b || []))}<diagonal/></border>`;
  const borders = [border(), border(0, 0, 0, ["thin", XC.borda]), border(0, 0, 0, ["medium", XC.roxo]), border(0, 0, ["thin", XC.roxo], ["thin", XC.roxo]), border(["thick", XC.roxo])];
  const xf = (numFmt, font, fill, border, al = "") => `<xf numFmtId="${numFmt}" fontId="${font}" fillId="${fill}" borderId="${border}" xfId="0"${numFmt ? ' applyNumberFormat="1"' : ""} applyFont="1" applyFill="1" applyBorder="1"${al ? ` applyAlignment="1"><alignment ${al}/></xf>` : "/>"}`;
  const L = 'horizontal="left" vertical="center" indent="1"', R = 'horizontal="right" vertical="center" indent="1"', C = 'horizontal="center" vertical="center"';
  const xfs = [
    xf(0, 0, 0, 0),
    xf(0, 1, 2, 0, L + ' wrapText="1"'), // 1 header
    xf(0, 0, 0, 1, L), xf(164, 0, 0, 1, R), xf(165, 0, 0, 1, C), xf(3, 0, 0, 1, C), // 2-5 corpo
    xf(0, 0, 3, 1, L), xf(164, 0, 3, 1, R), xf(165, 0, 3, 1, C), xf(3, 0, 3, 1, C), // 6-9 corpo zebrado
    xf(0, 2, 0, 0, 'vertical="center"'), xf(0, 3, 0, 0, 'vertical="center"'), // 10 título, 11 subtítulo
    xf(0, 4, 4, 4, L), xf(164, 5, 4, 4, 'horizontal="left" vertical="center" indent="1"'), xf(0, 12, 4, 4, L), xf(3, 5, 4, 4, 'horizontal="left" vertical="center" indent="1"'), // 12-15 cartões
    xf(0, 7, 0, 2, 'vertical="bottom"'), // 16 seção
    xf(0, 8, 5, 3, L), xf(164, 8, 5, 3, R), // 17-18 total
    xf(0, 9, 0, 1, L), xf(0, 10, 0, 1, L), xf(0, 11, 0, 1, L), // 19-21 status
    xf(0, 9, 3, 1, L), xf(0, 10, 3, 1, L), xf(0, 11, 3, 1, L), // 22-24 status zebrado
    xf(0, 8, 5, 3, L), xf(3, 8, 5, 3, C), // 25-26 total
    xf(0, 12, 0, 0, 'vertical="center"'), // 27 nota
  ];
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;R$&quot; #,##0.00"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/></numFmts><fonts count="${fonts.length}">${fonts.join("")}</fonts><fills count="${fills.length}">${fills.join("")}</fills><borders count="${borders.length}">${borders.join("")}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
}
function xFolha(nome, { grade = false, tab = XC.roxo } = {}) {
  const rows = new Map();
  const f = {
    nome, widths: [], merges: [], filtro: null, congelar: 0, graficos: [], tab, grade,
    row(r, ht) { if (!rows.has(r)) rows.set(r, { ht: 0, cells: new Map() }); if (ht) rows.get(r).ht = ht; return rows.get(r); },
    set(r, c, v, s = 0, kind) {
      const ref = xCol(c) + r; let x;
      if (kind === "f") x = `<c r="${ref}" s="${s}"><f>${xEsc(v)}</f></c>`;
      else if (kind === "fs") x = `<c r="${ref}" s="${s}" t="str"><f>${xEsc(v)}</f></c>`;
      else if (v === "" || v === null || v === undefined) x = `<c r="${ref}" s="${s}"/>`;
      else if (typeof v === "number" && isFinite(v)) x = `<c r="${ref}" s="${s}"><v>${v}</v></c>`;
      else x = `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xEsc(v)}</t></is></c>`;
      f.row(r).cells.set(c, x);
    },
    merge(r1, c1, r2, c2) { f.merges.push(`${xCol(c1)}${r1}:${xCol(c2)}${r2}`); },
    xml(idx, drawingRid) {
      const linhas = [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([r, o]) => `<row r="${r}"${o.ht ? ` ht="${o.ht}" customHeight="1"` : ""}>${[...o.cells.entries()].sort((a, b) => a[0] - b[0]).map(([, x]) => x).join("")}</row>`).join("");
      const pane = f.congelar ? `<pane ySplit="${f.congelar}" topLeftCell="A${f.congelar + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${f.congelar + 1}" sqref="A${f.congelar + 1}"/>` : "";
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><tabColor rgb="FF${f.tab}"/></sheetPr><sheetViews><sheetView ${f.grade ? "" : 'showGridLines="0" '}${idx === 0 ? 'tabSelected="1" ' : ""}zoomScale="100" workbookViewId="0">${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="21" customHeight="1"/>${f.widths.length ? `<cols>${f.widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>` : ""}<sheetData>${linhas}</sheetData>${f.filtro ? `<autoFilter ref="${f.filtro}"/>` : ""}${f.merges.length ? `<mergeCells count="${f.merges.length}">${f.merges.map((m) => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>` : ""}<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape"/>${drawingRid ? `<drawing r:id="${drawingRid}"/>` : ""}</worksheet>`;
    },
  };
  return f;
}
/* tabela com cabeçalho filtrável, linhas zebradas e total que respeita o filtro */
function xTabela(f, r0, c0, cols, rows, { totais = true, filtro = true, vazio = "Nenhum registro no período." } = {}) {
  cols.forEach((c, i) => {
    const amostra = rows.slice(0, 300).map((r) => { const v = r[i]; return c.type === "money" ? 14 : c.type === "date" ? 11 : String(v ?? "").length; });
    f.widths[c0 + i] = Math.max(f.widths[c0 + i] || 0, Math.min(c.max || 46, Math.max(c.w || 0, String(c.t).length + 5, ...amostra.map((n) => n + 4), c.type === "money" ? 16 : c.type === "date" ? 13 : 10)));
    f.set(r0, c0 + i, c.t, XS.header);
  });
  f.row(r0, 30);
  const last = c0 + cols.length - 1;
  if (!rows.length) {
    f.set(r0 + 1, c0, vazio, XS.text); for (let i = 1; i < cols.length; i++) f.set(r0 + 1, c0 + i, "", XS.text);
    f.row(r0 + 1, 22);
    if (filtro) f.filtro = `${xCol(c0)}${r0}:${xCol(last)}${r0 + 1}`;
    return r0 + 2;
  }
  rows.forEach((row, ri) => {
    const r = r0 + 1 + ri, z = ri % 2 ? 4 : 0;
    f.row(r, 22);
    cols.forEach((c, i) => {
      let v = row[i];
      if (c.type === "status") { const t = String(v || ""); const s = /pago|quitad|recebid|ativo|finaliz|aceit/i.test(t) ? XS.ok : /atras|venc|recus/i.test(t) ? XS.bad : XS.warn; f.set(r, c0 + i, t, s + (z ? 3 : 0)); return; }
      if (c.type === "date") v = xSerial(v);
      if ((c.type === "money" || c.type === "int") && v !== "" && v !== null && v !== undefined) v = Number(v) || 0;
      const s = { money: XS.money, date: XS.date, int: XS.int }[c.type] || XS.text;
      f.set(r, c0 + i, v, s + z);
    });
  });
  const rf = r0 + rows.length;
  if (filtro) f.filtro = `${xCol(c0)}${r0}:${xCol(last)}${rf}`;
  if (!totais) return rf + 1;
  const rt = rf + 1, A = xCol(c0);
  f.row(rt, 24);
  f.set(rt, c0, `"Total · "&SUBTOTAL(103,${A}${r0 + 1}:${A}${rf})&" registro(s)"`, XS.tLabel, "fs");
  cols.forEach((c, i) => {
    if (!i) return;
    const L = xCol(c0 + i);
    if (c.soma && c.type === "money") f.set(rt, c0 + i, `SUBTOTAL(109,${L}${r0 + 1}:${L}${rf})`, XS.tMoney, "f");
    else if (c.soma && c.type === "int") f.set(rt, c0 + i, `SUBTOTAL(109,${L}${r0 + 1}:${L}${rf})`, XS.tInt, "f");
    else f.set(rt, c0 + i, "", XS.tBlank);
  });
  return rt + 1;
}
/* gráficos (DrawingML) */
function xGrafico(g) {
  const tx = (sz, color, b) => `<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="${sz}"${b ? ' b="1"' : ""}><a:solidFill><a:srgbClr val="${color}"/></a:solidFill><a:latin typeface="Calibri"/></a:defRPr></a:pPr><a:endParaRPr lang="pt-BR"/></a:p></c:txPr>`;
  const ref = (col, r1, r2) => `'${g.folha.replace(/'/g, "''")}'!$${col}$${r1}${r2 ? `:$${col}$${r2}` : ""}`;
  const n = g.cats.length;
  const strCache = (vals) => `<c:strCache><c:ptCount val="${vals.length}"/>${vals.map((v, i) => `<c:pt idx="${i}"><c:v>${xEsc(v)}</c:v></c:pt>`).join("")}</c:strCache>`;
  const numCache = (vals) => `<c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="${vals.length}"/>${vals.map((v, i) => `<c:pt idx="${i}"><c:v>${Number(v) || 0}</c:v></c:pt>`).join("")}</c:numCache>`;
  const cat = `<c:cat><c:strRef><c:f>${xEsc(ref(g.catCol, g.r1, g.r1 + n - 1))}</c:f>${strCache(g.cats)}</c:strRef></c:cat>`;
  const fmt = g.fmt || (g.money ? "&quot;R$&quot; #,##0" : "#,##0");
  const lbls = (pos) => `<c:dLbls><c:numFmt formatCode="${g.pct ? "0%" : fmt + ";-" + fmt + ";;"}" sourceLinked="0"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>${tx(800, XC.texto)}${pos ? `<c:dLblPos val="${pos}"/>` : ""}<c:showLegendKey val="0"/><c:showVal val="${g.pct ? 0 : 1}"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="${g.pct ? 1 : 0}"/><c:showBubbleSize val="0"/></c:dLbls>`;
  const serTx = (s) => `<c:tx><c:strRef><c:f>${xEsc(ref(s.col, g.r1 - 1))}</c:f>${strCache([s.nome])}</c:strRef></c:tx>`;
  const val = (s) => `<c:val><c:numRef><c:f>${xEsc(ref(s.col, g.r1, g.r1 + n - 1))}</c:f>${numCache(s.vals)}</c:numRef></c:val>`;
  let plot;
  if (g.tipo === "rosca") {
    const s = g.series[0];
    plot = `<c:doughnutChart><c:varyColors val="1"/><c:ser><c:idx val="0"/><c:order val="0"/>${serTx(s)}${g.cats.map((_, i) => `<c:dPt><c:idx val="${i}"/><c:bubble3D val="0"/><c:spPr><a:solidFill><a:srgbClr val="${XL_PALETA[i % XL_PALETA.length]}"/></a:solidFill><a:ln w="19050"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:ln></c:spPr></c:dPt>`).join("")}${lbls("")}${cat}${val(s)}</c:ser><c:firstSliceAng val="0"/><c:holeSize val="58"/></c:doughnutChart>`;
  } else {
    const axTx = tx(900, XC.cinza);
    plot = `<c:barChart><c:barDir val="${g.tipo === "barra" ? "bar" : "col"}"/><c:grouping val="clustered"/><c:varyColors val="0"/>${g.series.map((s, i) => `<c:ser><c:idx val="${i}"/><c:order val="${i}"/>${serTx(s)}<c:spPr><a:solidFill><a:srgbClr val="${s.cor}"/></a:solidFill></c:spPr><c:invertIfNegative val="0"/>${(s.cores || []).map((c, k) => `<c:dPt><c:idx val="${k}"/><c:invertIfNegative val="0"/><c:bubble3D val="0"/><c:spPr><a:solidFill><a:srgbClr val="${c}"/></a:solidFill></c:spPr></c:dPt>`).join("")}${n <= 16 ? lbls("outEnd") : ""}${cat}${val(s)}</c:ser>`).join("")}<c:gapWidth val="${g.series.length > 1 ? 70 : 55}"/>${g.series.length > 1 ? '<c:overlap val="-8"/>' : ""}<c:axId val="5001"/><c:axId val="5002"/></c:barChart>
      <c:catAx><c:axId val="5001"/><c:scaling><c:orientation val="${g.tipo === "barra" ? "maxMin" : "minMax"}"/></c:scaling><c:delete val="0"/><c:axPos val="${g.tipo === "barra" ? "l" : "b"}"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr><a:ln w="9525"><a:solidFill><a:srgbClr val="D9D6E6"/></a:solidFill></a:ln></c:spPr>${axTx}<c:crossAx val="5002"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx>
      <c:valAx><c:axId val="5002"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="${g.tipo === "barra" ? "b" : "l"}"/><c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="ECEAF3"/></a:solidFill></a:ln></c:spPr></c:majorGridlines><c:numFmt formatCode="${fmt}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr><a:ln><a:noFill/></a:ln></c:spPr>${axTx}<c:crossAx val="5001"/><c:crosses val="autoZero"/><c:crossBetween val="between"/>${!g.money && !g.fmt && Math.max(0, ...g.series.flatMap((s) => s.vals.map(Number))) <= 10 ? '<c:majorUnit val="1"/>' : ""}</c:valAx>`;
  }
  const legenda = g.tipo === "rosca" || g.series.length > 1;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:roundedCorners val="0"/><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1200" b="1"/></a:pPr><a:r><a:rPr lang="pt-BR" sz="1200" b="1"><a:solidFill><a:srgbClr val="${XC.texto}"/></a:solidFill><a:latin typeface="Calibri"/></a:rPr><a:t>${xEsc(g.titulo)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/>${plot}<c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr></c:plotArea>${legenda ? `<c:legend><c:legendPos val="${g.tipo === "rosca" ? "r" : "b"}"/><c:overlay val="0"/>${tx(900, XC.texto)}</c:legend>` : ""}<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:ln w="9525"><a:solidFill><a:srgbClr val="${XC.borda}"/></a:solidFill></a:ln></c:spPr>${tx(900, XC.texto)}</c:chartSpace>`;
}
function xlsxBlob(folhas) {
  const enc = new TextEncoder();
  const files = [];
  const ct = [], defNames = [];
  let nChart = 0, nDraw = 0;
  folhas.forEach((f, i) => {
    let rid = "";
    if (f.graficos.length) {
      nDraw++; rid = "rId1";
      const anchors = f.graficos.map((g) => { nChart++; g.n = nChart; return g; });
      files.push([`xl/worksheets/_rels/sheet${i + 1}.xml.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing${nDraw}.xml"/></Relationships>`]);
      files.push([`xl/drawings/drawing${nDraw}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">${anchors.map((g, k) => `<xdr:twoCellAnchor editAs="oneCell"><xdr:from><xdr:col>${g.de[1]}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${g.de[0] - 1}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>${g.ate[1] + 1}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${g.ate[0]}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${k + 2}" name="Gráfico ${k + 1}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId${k + 1}"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>`).join("")}</xdr:wsDr>`]);
      files.push([`xl/drawings/_rels/drawing${nDraw}.xml.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${anchors.map((g, k) => `<Relationship Id="rId${k + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart${g.n}.xml"/>`).join("")}</Relationships>`]);
      ct.push(`<Override PartName="/xl/drawings/drawing${nDraw}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>`);
      anchors.forEach((g) => { files.push([`xl/charts/chart${g.n}.xml`, xGrafico(g)]); ct.push(`<Override PartName="/xl/charts/chart${g.n}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`); });
    }
    files.push([`xl/worksheets/sheet${i + 1}.xml`, f.xml(i, rid)]);
    ct.push(`<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`);
    if (f.filtro) { const [a, b] = f.filtro.split(":"); const abs = (x) => x.replace(/([A-Z]+)(\d+)/, "$$$1$$$2"); defNames.push(`<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${xEsc(f.nome.replace(/'/g, "''"))}'!${abs(a)}:${abs(b)}</definedName>`); }
  });
  files.unshift(
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${ct.join("")}</Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView activeTab="0"/></bookViews><sheets>${folhas.map((f, i) => `<sheet name="${xEsc(f.nome.slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets>${defNames.length ? `<definedNames>${defNames.join("")}</definedNames>` : ""}<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
    ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${folhas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${folhas.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", xlStyles()],
  );
  // zip sem compressão
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const parts = [], central = [];
  let off = 0;
  for (const [name, txt] of files) {
    const nb = enc.encode(name), data = enc.encode(txt), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true);
    h.setUint16(26, nb.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), nb, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
    c.setUint16(12, 0, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
    c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), nb);
    off += 30 + nb.length + data.length;
  }
  const csize = central.reduce((a, b) => a + b.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
function montarPlanilhaFinanceiro() {
  const per = periodoFin();
  const D = dadosFin(per);
  const hoje = todayISO();
  const osDe = (p) => DB.get("ordens", p.ordem_id)?.numero || "";
  const BASE = "Base dos gráficos";
  // ---- números do período
  const valorFechado = sum(D.fechados, (o) => o.valor), recebido = sum(D.recebidos, (p) => p.valor), gasto = sum(D.despPagas, (d) => d.valor);
  const trafInv = sum(D.trafego, (d) => d.valor), trafMsg = sum(D.trafego, (d) => d.mensagens);
  // ---- base dos gráficos
  const dias = diffDays(per.ate) - diffDays(per.de) + 1, porDia = dias <= 45;
  const chaves = [];
  if (porDia) for (let d = per.de; d <= per.ate; d = addDays(d, 1)) chaves.push(d);
  else for (let m = per.de.slice(0, 7); m <= per.ate.slice(0, 7); m = addMes(m, 1)) chaves.push(m);
  const gPed = chaves.map((k) => { const os = D.fechados.filter((o) => fechamentoOS(o).startsWith(k)); return [porDia ? k.slice(8, 10) + "/" + k.slice(5, 7) : mesCurto(k), os.length, sum(os, (o) => o.valor)]; });
  const fimM = per.ate.slice(0, 7);
  const gFlux = Array.from({ length: 6 }, (_, i) => addMes(fimM, i - 5)).map((m) => { const ent = sum(D.pags.filter((p) => p.pago_em?.startsWith(m)), (p) => p.valor); const sai = sum(D.desp.filter((d) => d.pago_em?.startsWith(m)), (d) => d.valor); return [mesCurto(m), ent, sai, ent - sai]; });
  let gCat = DESP_CATS.map((c) => [c === "Tráfego pago" ? "Tráfego pago (variável)" : c, sum(D.desp.filter((d) => d.categoria === c && per.dentro(d.pago_em || d.vencimento)), (d) => d.valor)]).filter(([, v]) => v).sort((a, b) => b[1] - a[1]);
  if (!gCat.length) gCat = [["Sem despesas no período", 0]];
  let gForma = FORMAS.map((f) => [f, sum(D.recebidos.filter((p) => (p.forma || "PIX") === f), (p) => p.valor)]).filter(([, v]) => v).sort((a, b) => b[1] - a[1]);
  if (!gForma.length) gForma = [["Sem recebimentos no período", 0]];
  const base = xFolha(BASE, { tab: "7A8094" });
  base.set(1, 0, "Dados usados nos gráficos do Dashboard (atualizados a cada planilha gerada).", XS.note); base.row(1, 22);
  const tb = (c0, cols, rows) => xTabela(base, 3, c0, cols, rows, { totais: false, filtro: false });
  tb(0, [{ t: porDia ? "Dia" : "Mês" }, { t: "Pedidos", type: "int" }, { t: "Valor fechado", type: "money" }], gPed);
  tb(4, [{ t: "Mês" }, { t: "Entradas", type: "money" }, { t: "Saídas", type: "money" }, { t: "Saldo", type: "money" }], gFlux);
  tb(9, [{ t: "Categoria", w: 26 }, { t: "Valor", type: "money" }], gCat);
  tb(12, [{ t: "Forma", w: 22 }, { t: "Valor", type: "money" }], gForma);
  base.widths[3] = 3; base.widths[8] = 3; base.widths[11] = 3;
  // ---- dashboard
  const dash = xFolha("Dashboard");
  dash.widths = [2.5, 13, 13, 13, 2.5, 13, 13, 13, 2.5, 13, 13, 13, 2.5, 14, 14, 19, 2.5];
  dash.row(1, 40); dash.set(1, 1, "Painel financeiro · Assessoria", XS.title);
  dash.row(2, 20); dash.set(2, 1, `Período: ${fmtDateFull(per.de)} a ${fmtDateFull(per.ate)}   ·   Gerado em ${new Date().toLocaleString("pt-BR")}`, XS.sub);
  dash.row(3, 12);
  const card = (r, c, label, valor, tipo, sub) => {
    dash.row(r, 20); dash.row(r + 1, 32); dash.row(r + 2, 20);
    [[XS.kLabel, label.toUpperCase()], [tipo === "int" ? XS.kInt : XS.kMoney, valor], [XS.kSub, sub || ""]].forEach(([s, v], k) => {
      for (let j = 0; j < 3; j++) dash.set(r + k, c + j, j ? "" : v, s);
      dash.merge(r + k, c, r + k, c + 2);
    });
  };
  card(4, 1, "Pedidos fechados", D.fechados.length, "int", `${money(valorFechado)} em contratos`);
  card(4, 5, "Recebido", recebido, "money", `${D.recebidos.length} recebimento(s) no período`);
  card(4, 9, "A receber no período", sum(D.aVencer, (p) => p.valor), "money", `${D.aVencer.length} parcela(s) com vencimento`);
  card(4, 13, "Em atraso", sum(D.atrasados, (p) => p.valor), "money", `${D.atrasados.length} parcela(s) vencida(s)`);
  dash.row(7, 12);
  card(8, 1, "Ticket médio", D.fechados.length ? valorFechado / D.fechados.length : 0, "money", "valor médio por pedido");
  const pctFV = (v) => D.fixTot + D.varTot ? ` · ${Math.round((v / (D.fixTot + D.varTot)) * 100)}%` : "";
  card(8, 5, `Despesas fixas${pctFV(D.fixTot)}`, D.fixTot, "money", `pago ${money(sum(D.fixPagas, (d) => d.valor))} · a pagar ${money(sum(D.fixAbertas, (d) => d.valor))}`);
  card(8, 9, `Despesas variáveis${pctFV(D.varTot)}`, D.varTot, "money", `tráfego · pago ${money(sum(D.varPagas, (d) => d.valor))} · a pagar ${money(sum(D.varAbertas, (d) => d.valor))}`);
  card(8, 13, "Resultado", recebido - gasto, "money", `recebido − despesas pagas (${money(gasto)})`);
  dash.row(11, 14);
  dash.row(12, 26); dash.set(12, 1, "Gráficos", XS.section); for (let c = 2; c <= 15; c++) dash.set(12, c, "", XS.section);
  const G = (titulo, tipo, de, ate, catCol, r1, cats, series, extra = {}) => dash.graficos.push({ titulo, tipo, de, ate, folha: BASE, catCol, r1, cats, series, money: true, ...extra });
  G(`Pedidos fechados ${porDia ? "por dia" : "por mês"} (R$)`, "coluna", [14, 1], [31, 7], "A", 4, gPed.map((x) => x[0]), [{ nome: "Valor fechado", col: "C", vals: gPed.map((x) => x[2]), cor: XC.roxo }]);
  G("Entradas x saídas · últimos 6 meses", "coluna", [14, 9], [31, 15], "E", 4, gFlux.map((x) => x[0]), [{ nome: "Entradas", col: "F", vals: gFlux.map((x) => x[1]), cor: XC.verde }, { nome: "Saídas", col: "G", vals: gFlux.map((x) => x[2]), cor: "E06A6A" }]);
  G("Despesas por categoria · fixas e variáveis", "rosca", [33, 1], [50, 7], "J", 4, gCat.map((x) => x[0]), [{ nome: "Valor", col: "K", vals: gCat.map((x) => x[1]) }], { pct: true });
  G("Recebimentos por forma de pagamento", "barra", [33, 9], [50, 15], "M", 4, gForma.map((x) => x[0]), [{ nome: "Valor", col: "N", vals: gForma.map((x) => x[1]), cor: XC.roxo2 }]);
  for (let r = 13; r <= 51; r++) dash.row(r, 18);
  // contas a vencer
  dash.row(52, 26); dash.set(52, 1, "Contas a vencer · atrasadas e próximos 7 dias", XS.section); for (let c = 2; c <= 15; c++) dash.set(52, c, "", XS.section);
  dash.row(53, 10);
  const venc = [
    ...D.emAberto.filter((p) => p.vencimento && diffDays(p.vencimento) <= 7).map((p) => ["A receber", p.cliente, p.descricao, p.vencimento, Number(p.valor) || 0, parcSt(p) === "Atrasado" ? "Atrasado" : diffDays(p.vencimento) === 0 ? "Vence hoje" : `Vence em ${diffDays(p.vencimento)} dia(s)`]),
    ...D.despAbertas.filter((d) => d.vencimento && diffDays(d.vencimento) <= 7).map((d) => ["A pagar", d.descricao, d.categoria, d.vencimento, Number(d.valor) || 0, despSt(d) === "Atrasado" ? "Atrasado" : diffDays(d.vencimento) === 0 ? "Vence hoje" : `Vence em ${diffDays(d.vencimento)} dia(s)`]),
  ].sort((a, b) => a[3].localeCompare(b[3]));
  const spans = [[1, 2], [3, 7], [9, 11], [13, 13], [14, 14], [15, 15]]; // Tipo, Nome, Descrição, Venc., Valor, Situação
  const hdr = ["Tipo", "Cliente / conta", "Descrição", "Vencimento", "Valor", "Situação"];
  const linhaDash = (r, vals, header, z) => {
    dash.row(r, header ? 28 : 22);
    const [[a1, a2], [b1, b2], [c1, c2]] = spans;
    const put = (c1x, c2x, v, s) => { for (let c = c1x; c <= c2x; c++) dash.set(r, c, c === c1x ? v : "", s); if (c2x > c1x) dash.merge(r, c1x, r, c2x); };
    if (header) { put(1, 2, hdr[0], XS.header); put(3, 8, hdr[1], XS.header); put(9, 12, hdr[2], XS.header); put(13, 13, hdr[3], XS.header); put(14, 14, hdr[4], XS.header); put(15, 15, hdr[5], XS.header); return; }
    const zz = z ? 4 : 0;
    put(1, 2, vals[0], (vals[0] === "A pagar" ? XS.bad : XS.ok) + (z ? 3 : 0));
    put(3, 8, vals[1], XS.text + zz); put(9, 12, vals[2], XS.text + zz);
    put(13, 13, xSerial(vals[3]), XS.date + zz); put(14, 14, vals[4], XS.money + zz);
    put(15, 15, vals[5], (vals[5] === "Atrasado" ? XS.bad : XS.warn) + (z ? 3 : 0));
  };
  linhaDash(54, null, true);
  if (venc.length) venc.slice(0, 30).forEach((v, i) => linhaDash(55 + i, v, false, i % 2));
  else { dash.row(55, 22); dash.set(55, 1, "Nenhuma conta atrasada ou vencendo nos próximos 7 dias.", XS.text); for (let c = 2; c <= 15; c++) dash.set(55, c, "", XS.text); dash.merge(55, 1, 55, 15); }
  // ---- abas de dados (todas com filtro no cabeçalho)
  const aba = (nome, cols, rows, opts = {}) => { const f = xFolha(nome); f.congelar = 1; xTabela(f, 1, 0, cols, rows, opts); return f; };
  const colsOS = [{ t: "OS" }, { t: "Fechamento", type: "date" }, { t: "Cliente", w: 22 }, { t: "Nome completo", w: 30 }, { t: "Quem pagou", w: 24 }, { t: "WhatsApp", w: 15 }, { t: "Serviço", w: 28 }, { t: "Responsável" }, { t: "Etapa", w: 22 }, { t: "Valor total", type: "money", soma: 1 }, { t: "Recebido", type: "money", soma: 1 }, { t: "Falta", type: "money", soma: 1 }, { t: "Fase do pagamento", type: "status", w: 20 }];
  const linhaOS = (o) => { const pg = pagOS(o); return [o.numero || "", fechamentoOS(o), o.cliente || "", nomeCompletoOS(o), pagadorOS(o), fmtTel(o.telefone), o.servico || "", o.responsavel || "", o.status || "", pg.total, pg.pago, pg.falta, pg.fase]; };
  const folhas = [
    dash,
    aba("Pedidos fechados", colsOS, D.fechados.map(linhaOS)),
    aba("Recebimentos", [{ t: "Data do pagamento", type: "date" }, { t: "Cliente", w: 22 }, { t: "Descrição", w: 32 }, { t: "OS" }, { t: "Forma", w: 18 }, { t: "Valor", type: "money", soma: 1 }], D.recebidos.map((p) => [p.pago_em, p.cliente || "", p.descricao || "", osDe(p), p.forma || "", Number(p.valor) || 0])),
    aba("Contas a receber", [{ t: "Vencimento", type: "date" }, { t: "Cliente", w: 22 }, { t: "WhatsApp", w: 15 }, { t: "Descrição", w: 32 }, { t: "OS" }, { t: "Valor", type: "money", soma: 1 }, { t: "Situação", type: "status" }, { t: "Dias para vencer", type: "int" }, { t: "Cobranças", type: "int" }, { t: "Última cobrança", type: "date" }, { t: "Prometeu pagar em", type: "date" }, { t: "Última anotação", w: 40 }], D.emAberto.map((p) => { const cs = cobDe(p), u = cs[cs.length - 1]; return [p.vencimento, p.cliente || "", fmtTel(p.telefone), p.descricao || "", osDe(p), Number(p.valor) || 0, parcSt(p) === "Pendente" ? "A receber" : parcSt(p), p.vencimento ? diffDays(p.vencimento) : "", cs.length, u?.em || "", promessaDe(cs), u?.nota || ""]; }), { vazio: "Nenhuma parcela em aberto." }),
    aba("Histórico", [{ t: "Data", type: "date" }, { t: "Tipo", w: 20 }, { t: "Cliente", w: 22 }, { t: "OS / parcela", w: 22 }, { t: "Descrição", w: 50 }, { t: "Detalhes", w: 46 }, { t: "Registrado por" }],
      [...D.ordens.map((o) => [o, o.numero || ""]), ...D.pags.filter((p) => !p.ordem_id).map((p) => [p, p.descricao || ""])].flatMap(([r, ref]) => histLista(r).map((c) => [c.em, c.tipo || "Outros", r.cliente || "", ref, c.nota || "", histDetalhes(c).join(" · "), c.por || ""])).sort((a, b) => (b[0] || "").localeCompare(a[0] || "")), { totais: false, vazio: "Nada registrado no histórico." }),
    aba("Contas a pagar", [{ t: "Vencimento", type: "date" }, { t: "Pago em", type: "date" }, { t: "Descrição", w: 30 }, { t: "Categoria", w: 22 }, { t: "Fornecedor", w: 18 }, { t: "Tipo de despesa", w: 16 }, { t: "Repetir" }, { t: "Forma", w: 18 }, { t: "Valor", type: "money", soma: 1 }, { t: "Situação", type: "status" }],
      D.desp.filter((d) => per.dentro(d.pago_em) || per.dentro(d.vencimento) || !d.pago_em).sort((a, b) => (a.vencimento || "").localeCompare(b.vencimento || "")).map((d) => [d.vencimento, d.pago_em || "", d.descricao || "", d.categoria || "", d.fornecedor || "", ehTrafego(d) ? "Variável" : "Fixa", d.recorrencia || "", d.forma || "", Number(d.valor) || 0, despSt(d)])),
    aba("Fixas x variáveis", [{ t: "Tipo de despesa", w: 22 }, { t: "Grupo", w: 30 }, { t: "Pago", type: "money", soma: 1 }, { t: "A pagar", type: "money", soma: 1 }, { t: "Total", type: "money", soma: 1 }, { t: "% das despesas", w: 16 }],
      (() => { const tt = D.fixTot + D.varTot; const rows = []; const add = (tipo, lista, chave) => { const m = new Map(); lista.forEach((d) => { const k = chave(d) || "Outros"; const x = m.get(k) || [0, 0]; x[d.pago_em ? 0 : 1] += Number(d.valor) || 0; m.set(k, x); }); [...m].sort((a, b) => (b[1][0] + b[1][1]) - (a[1][0] + a[1][1])).forEach(([k, [pg, ab]]) => rows.push([tipo, k, pg, ab, pg + ab, tt ? `${Math.round(((pg + ab) / tt) * 100)}%` : ""])); };
        add("Fixa (contas a pagar)", [...D.fixPagas, ...D.fixAbertas], (d) => d.categoria); add("Variável (tráfego pago)", [...D.varPagas, ...D.varAbertas], (d) => d.plataforma); return rows; })(), { vazio: "Nenhuma despesa no período." }),
    aba("Tráfego pago", [{ t: "Início", type: "date" }, { t: "Fim", type: "date" }, { t: "Campanha / post", w: 30 }, { t: "Plataforma", w: 26 }, { t: "Perfil", w: 18 }, { t: "Gasto", type: "money", soma: 1 }, { t: "Alcance", type: "int", soma: 1 }, ...TRAF_RES.map(([, n]) => ({ t: n, type: "int", soma: 1 })), { t: "Vendido", type: "money", soma: 1 }, { t: "Resultado principal", w: 24 }, { t: "Custo por resultado", type: "money" }, { t: "Custo por seguidor", type: "money" }, { t: "Custo por mil alcançados", type: "money" }, { t: "Link do post", w: 30 }],
      D.trafego.map((d) => { const r = resTraf(d), c2 = (v) => (v == null ? "" : Math.round(v * 100) / 100); return [d.inicio || "", d.fim || "", d.descricao || "", d.plataforma || "", d.perfil || "", Number(d.valor) || 0, d.alcance, ...TRAF_RES.map(([k]) => d[k]), Number(d.vendas) || 0, r ? r.txt : "", c2(r?.custo), nTraf(d, "seguidores") ? c2(d.valor / d.seguidores) : "", c2(cpmTraf(d)), d.link_post || ""]; })),
    aba("Todos os pedidos", colsOS, D.ordens.slice().sort((a, b) => numOS(a) - numOS(b)).map(linhaOS)),
    aba("Todas as parcelas", [{ t: "Vencimento", type: "date" }, { t: "Pago em", type: "date" }, { t: "Cliente", w: 22 }, { t: "Descrição", w: 32 }, { t: "OS" }, { t: "Forma", w: 18 }, { t: "Valor", type: "money", soma: 1 }, { t: "Situação", type: "status" }],
      D.pags.slice().sort((a, b) => (a.vencimento || "").localeCompare(b.vencimento || "")).map((p) => [p.vencimento, p.pago_em || "", p.cliente || "", p.descricao || "", osDe(p), p.forma || "", Number(p.valor) || 0, parcSt(p) === "Pendente" ? "A receber" : parcSt(p)])),
    base,
  ];
  return { blob: xlsxBlob(folhas), nome: `financeiro-${per.de}-a-${per.ate}.xlsx` };
}
function planilhaFinanceiro() {
  const { blob, nome } = montarPlanilhaFinanceiro();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = nome;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  toast("Planilha do financeiro gerada");
}

PAGES.receber = () => {
  const base = T("pagamentos");
  const mes = todayISO().slice(0, 7);
  const prox = addDays(mes + "-01", 32).slice(0, 7);
  const recebidoMes = base.filter((p) => p.pago_em?.startsWith(mes));
  const aReceberMes = base.filter((p) => !p.pago_em && p.vencimento?.startsWith(mes) && diffDays(p.vencimento) >= 0);
  const atrasados = base.filter((p) => parcSt(p) === "Atrasado");
  const proxMes = base.filter((p) => !p.pago_em && p.vencimento?.startsWith(prox));
  const view = S.f.finView || "pedidos";
  let corpo;
  if (view === "kanban") {
    const ords = T("ordens").map((o) => ({ o, pg: pagOS(o) })).filter(({ o, pg }) => pg.total > 0 && !arquivada(o))
      .filter(({ o }) => match(o, "financeiro", ["cliente", "numero", "servico"]));
    const COLS = [
      ["Aguardando entrada", "proposta aceita · sem pagamento", "blue", ({ pg }) => pg.pago <= 0 && pg.falta > 0],
      ["Entrada paga", "trabalho em andamento", "violet", ({ o, pg }) => pg.pago > 0 && pg.falta > 0 && o.status !== "Aguardando pagamento"],
      ["Aguardando quitação", "concluída · link liberado", "amber", ({ o, pg }) => pg.pago > 0 && pg.falta > 0 && o.status === "Aguardando pagamento"],
      ["Quitado", "pagamento completo neste semestre", "green", ({ pg }) => pg.falta <= 0],
    ];
    const card = ({ o, pg }) => {
      const prox = pg.ps.find((x) => !x.pago_em);
      return `<div class="kcard" data-act="edit-os" data-id="${o.id}">
        <div class="kc-top"><span class="mono">${esc(o.numero || "")}</span>${pill(o.status, "os")}</div>
        <b>${esc(o.cliente)}</b><span class="muted small">${esc(o.servico || "")}</span>
        <div class="kc-money"><span>Recebido <b>${money(pg.pago)}</b> de ${money(pg.total)}</span>${pg.falta > 0 ? `<span class="late-txt">Falta <b>${money(pg.falta)}</b></span>` : ""}</div>
        ${payBar(pg)}
        ${pg.falta > 0 ? `<div class="kc-foot">${prox?.vencimento ? prazoBadge(prox.vencimento) : ""}<span class="spacer"></span>${waBtn(o.telefone, cobrancaTxt({ cliente: o.cliente, valor: pg.falta, descricao: `${o.numero} · ${o.servico}`, vencimento: prox?.vencimento || todayISO() }))}<button class="icon-btn" data-act="receber-os" data-id="${o.id}" title="Registrar pagamento">${ic("check")}</button></div>` : ""}
      </div>`;
    };
    corpo = `<div class="toolbar">${searchBox("financeiro", "Buscar cliente, OS ou serviço…")}</div>
      <div class="kanban">${COLS.map(([t, dica, cor, fn]) => { const col = ords.filter(fn).sort((a, b) => numOS(b.o) - numOS(a.o)); return `<div class="kcol"><div class="kcol-head st-${cor}"><b>${t}</b><span class="kh-r"><em>${col.length}</em></span><small>${dica} · ${money(sum(col, (x) => t === "Quitado" ? x.pg.total : x.pg.falta))}${t === "Quitado" ? "" : " a receber"}</small></div>
        <div class="kcol-body">${col.map(card).join("") || '<div class="kempty">Nada por aqui</div>'}</div></div>`; }).join("")}</div>
      <p class="muted small">As colunas mudam sozinhas conforme os pagamentos são registrados e a O.S. avança.</p>`;
  } else if (view === "pedidos") {
    const tab = S.tabs.finPed || "abertos";
    const ords = T("ordens").map((o) => ({ o, pg: pagOS(o) })).filter(({ pg }) => pg.total > 0);
    const grupos = {
      abertos: ords.filter(({ pg }) => pg.falta > 0),
      entrada: ords.filter(({ pg }) => pg.fase === "Aguardando entrada"),
      quitar: ords.filter(({ o, pg }) => pg.falta > 0 && o.status === "Aguardando pagamento"),
      quitados: ords.filter(({ pg }) => pg.falta <= 0),
      todos: ords,
    };
    const list = (grupos[tab] || ords).filter(({ o }) => match(o, "financeiro", ["cliente", "numero", "servico"]))
      .sort((a, b) => (b.o.status === "Aguardando pagamento") - (a.o.status === "Aguardando pagamento") || (a.o.prazo || "9").localeCompare(b.o.prazo || "9"));
    corpo = `${tabs("finPed", [["abertos", "Com saldo a receber", grupos.abertos.length], ["entrada", "Aguardando entrada", grupos.entrada.length], ["quitar", "Concluídas aguardando quitação", grupos.quitar.length], ["quitados", "Quitados", grupos.quitados.length], ["todos", "Todos", ords.length]], tab)}
      <div class="toolbar">${searchBox("financeiro", "Buscar cliente, OS ou serviço…")}</div>
      ${list.length ? `<div class="table-wrap"><table class="tbl">
        <thead><tr><th>Pedido</th><th>Etapa da OS</th><th>Fase do pagamento</th><th class="r">Recebido</th><th class="r">Falta</th><th class="r">Ações</th></tr></thead>
        <tbody>${list.map(({ o, pg }) => `<tr data-act="edit-os" data-id="${o.id}">
          <td><div class="cell-main"><b>${esc(o.cliente)}</b><span>${esc(o.numero || "")} · ${esc(o.servico || "")}</span>${pg.falta > 0 ? resumoCob(cobLista(o)) : ""}</div></td>
          <td>${pill(o.status, "os")}</td>
          <td><div class="steps">${[["Entrada", pg.pago > 0], ["Quitação", pg.falta <= 0], ["Arquivo liberado", o.status === "Finalizado"]].map(([l, ok]) => `<span class="${ok ? "ok" : ""}">${ok ? ic("check", "sm") : ""}${l}</span>`).join("")}</div></td>
          <td class="r"><div class="cell-main"><b>${money(pg.pago)}</b><span>de ${money(pg.total)}</span></div></td>
          <td class="r"><b class="${pg.falta ? "late-txt" : ""}">${money(pg.falta)}</b></td>
          <td class="r nowrap">${pg.falta > 0 ? `${waBtn(o.telefone, cobrancaTxt({ cliente: o.cliente, valor: pg.falta, descricao: `${o.numero} · ${o.servico}`, vencimento: pg.ps.find((p) => !p.pago_em)?.vencimento || todayISO() }))}<button class="icon-btn" data-act="cob-add" data-oid="${o.id}" title="Registrar no histórico (cobrança)">${ic("edit")}</button><button class="btn btn-ghost sm ok" data-act="receber-os" data-id="${o.id}">${ic("check")}Registrar pagamento</button>` : '<span class="pill pill-green">Quitado</span>'}</td>
        </tr>`).join("")}</tbody></table></div>` : empty("Nenhum pedido aqui.")}`;
  } else {
    const tab = S.tabs.financeiro || "abertos";
    const filtros = { abertos: base.filter((p) => !p.pago_em), Atrasado: atrasados, Pago: base.filter((p) => p.pago_em), todos: base };
    const list = (filtros[tab] || base).filter((p) => match(p, "financeiro", ["cliente", "descricao"]))
      .sort((a, b) => tab === "Pago" ? (b.pago_em || "").localeCompare(a.pago_em || "") : (a.vencimento || "").localeCompare(b.vencimento || ""));
    corpo = `${tabs("financeiro", [["abertos", "A receber", filtros.abertos.length], ["Atrasado", "Atrasados", atrasados.length], ["Pago", "Recebidos", filtros.Pago.length], ["todos", "Todos", base.length]], tab)}
      <div class="toolbar">${searchBox("financeiro", "Buscar cliente ou descrição…")}</div>
      ${list.length ? `<div class="table-wrap"><table class="tbl">
        <thead><tr><th>Vencimento</th><th>Cliente</th><th>Descrição</th><th class="r">Valor</th><th>Status</th><th>Pago em</th><th class="r">Ações</th></tr></thead>
        <tbody>${list.map((p) => { const st = parcSt(p); return `<tr data-act="edit-pag" data-id="${p.id}">
          <td>${p.pago_em ? fmtDate(p.vencimento) : prazoBadge(p.vencimento)}</td>
          <td><b>${esc(p.cliente)}</b></td>
          <td><div class="cell-main"><span class="cm-txt">${esc(p.descricao || "—")}</span>${p.pago_em || (p.ordem_id && DB.get("ordens", p.ordem_id) && parcelasOS(DB.get("ordens", p.ordem_id)).find((x) => !x.pago_em)?.id !== p.id) ? "" : resumoCob(cobDe(p))}</div></td><td class="r"><b>${money(p.valor)}</b></td>
          <td><span class="pill pill-${st === "Pago" ? "green" : st === "Atrasado" ? "red" : "amber"}">${st}</span></td>
          <td>${p.pago_em ? `${fmtDate(p.pago_em)} <span class="muted">· ${esc(p.forma || "")}</span>` : '<span class="muted">—</span>'}</td>
          <td class="r nowrap">${p.pago_em ? "" : `${waBtn(p.telefone, cobrancaTxt(p))}<button class="icon-btn" data-act="cob-add" data-pid="${p.id}" title="Registrar no histórico (cobrança)">${ic("edit")}</button><button class="btn btn-ghost sm ok" data-act="pagar" data-id="${p.id}">${ic("check")}Registrar</button>`}</td>
        </tr>`; }).join("")}</tbody></table></div>` : empty("Nenhum lançamento aqui.")}`;
  }
  return `
  <div class="page-head"><div><h2>Contas a receber</h2><p>Acompanhe cada pedido da entrada à quitação. O pagamento final finaliza a ordem de serviço sozinho.</p></div><button class="btn btn-primary" data-act="novo-pag">${ic("plus")}Novo lançamento</button></div>
  <section class="kpis">
    ${kpi("check", "Recebido no mês", money(sum(recebidoMes, (p) => p.valor)), "green", `${recebidoMes.length} recebimento(s)`)}
    ${kpi("clock", "A receber no mês", money(sum(aReceberMes, (p) => p.valor)), "violet", `${aReceberMes.length} parcela(s)`)}
    ${kpi("alert", "Em atraso", money(sum(atrasados, (p) => p.valor)), "red", `${atrasados.length} parcela(s)`)}
    ${kpi("calendar", "Previsto próximo mês", money(sum(proxMes, (p) => p.valor)), "teal")}
  </section>
  <div class="card">
    <div class="view-bar"><div class="seg">${[["pedidos", "Por pedido"], ["kanban", "Kanban"], ["parcelas", "Parcelas"]].map(([k, l]) => `<button class="${view === k ? "on" : ""}" data-act="fin-view" data-v="${k}">${l}</button>`).join("")}</div></div>
    ${corpo}
  </div>`;
};

/* ----- Cadastros: serviços e preços ----- */
PAGES.servicos = () => `
  <div class="page-head"><div><h2>Serviços e preços</h2><p>Tabela de valores usada nos orçamentos.</p></div></div>
  <div class="card">
      <div class="card-head"><h3>Serviços e preços</h3><div class="head-actions"><button class="btn btn-ghost sm" data-act="reajuste">${ic("money")}Reajustar preços</button><button class="btn btn-primary sm" data-act="novo-servico">${ic("plus")}Novo serviço</button></div></div>
      <p class="muted small">Esta tabela alimenta os orçamentos. <b>Altere o valor direto na linha</b> (salva sozinho) ou clique no serviço para editar nome, forma de cobrança e itens inclusos. Trabalhos escritos recebem também ABNT/Vancouver, correção, relatório de IA e de plágio.</p>
      ${T("servicos").length ? `<div class="table-wrap"><table class="tbl serv-tbl"><thead><tr><th>Serviço</th><th>Cobrança</th><th>Valor (R$)</th><th>Exemplo</th><th>Trabalho escrito</th><th class="r">Ações</th></tr></thead>
      <tbody>${T("servicos").slice().sort((a, b) => a.nome.localeCompare(b.nome)).map((s) => {
        const cb = cobrancaDe(s);
        const ex = cb === "pagina" ? `${Number(s.qtd_padrao) || 15} págs = ${money((Number(s.qtd_padrao) || 15) * (Number(s.valor) || 0))}` : cb === "unidade" ? `2 ${esc(s.unidade || "unid.")} = ${money(2 * (Number(s.valor) || 0))}` : "—";
        return `<tr data-act="edit-servico" data-id="${s.id}">
        <td><div class="cell-main"><b>${esc(s.nome)}</b><span>${linhas(s.inclusos ?? s.descricao).length} itens inclusos${s.prazo_dias ? ` · ~${s.prazo_dias} dias` : ""}</span></div></td>
        <td><span class="pill pill-${cb === "fixo" ? "gray" : cb === "pagina" ? "violet" : "teal"}">${cb === "fixo" ? "Valor fixo" : cb === "pagina" ? "Por página" : "Por unidade"}</span></td>
        <td><label class="price-in" data-stop><span>R$</span><input type="number" min="0" step="0.01" value="${esc(s.valor)}" data-chg="preco" data-id="${s.id}" aria-label="Valor de ${esc(s.nome)}">${cb === "pagina" ? "<em>/pág.</em>" : cb === "unidade" ? "<em>cada</em>" : ""}</label></td>
        <td class="muted small">${ex}</td>
        <td><label class="switch" data-stop title="Inclui ABNT/Vancouver, correção, relatório de IA e de plágio"><input type="checkbox" data-chg="escrito" data-id="${s.id}" ${s.trabalho_escrito === "sim" ? "checked" : ""}><i></i></label></td>
        <td class="r nowrap"><button class="icon-btn" data-act="edit-servico" data-id="${s.id}" title="Editar">${ic("edit")}</button><button class="icon-btn" data-act="dup-servico" data-id="${s.id}" title="Duplicar">${ic("copy")}</button><button class="icon-btn" data-act="del-servico" data-id="${s.id}" title="Excluir">${ic("trash")}</button></td>
      </tr>`; }).join("")}</tbody></table></div>` : empty("Nenhum serviço cadastrado. Clique em “Novo serviço”.")}
  </div>`;

/* ----- Financeiro: recebimentos ----- */
const mesLabel = (ym) => { const t = new Date(ym + "-15T12:00").toLocaleDateString("pt-BR", { month: "long", year: "numeric" }); return t[0].toUpperCase() + t.slice(1); };
const mesCurto = (ym) => new Date(ym + "-15T12:00").toLocaleDateString("pt-BR", { month: "short" }).replace(".", "") + "/" + ym.slice(2, 4);
const addMes = (ym, n) => { const [y, m] = ym.split("-").map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };

PAGES.recebimentos = () => {
  const cur = todayISO().slice(0, 7);
  const pagos = T("pagamentos").filter((p) => p.pago_em);
  const meses = [...new Set([cur, ...pagos.map((p) => p.pago_em.slice(0, 7))])].sort().reverse();
  const m = S.f.recMes || cur;
  const list = pagos.filter((p) => p.pago_em.startsWith(m)).filter((p) => match(p, "recebimentos", ["cliente", "descricao", "forma"])).sort((a, b) => b.pago_em.localeCompare(a.pago_em));
  const total = sum(list, (p) => p.valor);
  const porForma = FORMAS.map((f) => [f, sum(list.filter((p) => (p.forma || "PIX") === f), (p) => p.valor)]).filter(([, v]) => v).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...porForma.map(([, v]) => v));
  const anterior = sum(pagos.filter((p) => p.pago_em.startsWith(addMes(m, -1))), (p) => p.valor);
  const varPct = anterior ? Math.round(((total - anterior) / anterior) * 100) : null;
  return `
  <div class="page-head"><div><h2>Recebimentos</h2><p>Tudo o que entrou, mês a mês.</p></div><button class="btn btn-primary" data-act="novo-pag">${ic("plus")}Novo lançamento</button></div>
  <section class="kpis">
    ${kpi("check", "Recebido em " + mesCurto(m), money(total), "green", varPct === null ? "" : `${varPct >= 0 ? "+" : ""}${varPct}% vs. mês anterior`)}
    ${kpi("inbox", "Recebimentos", list.length, "violet")}
    ${kpi("money", "Ticket médio", money(list.length ? total / list.length : 0), "teal")}
    ${kpi("thumb", "Forma mais usada", porForma[0]?.[0] || "—", "amber", porForma[0] ? money(porForma[0][1]) : "")}
  </section>
  <div class="orc-grid">
    <div class="card">
      <div class="toolbar">${searchBox("recebimentos", "Buscar cliente, descrição ou forma…")}
        ${sel("recMes", "Mês", meses.map((x) => [x, mesLabel(x)]), m)}</div>
      ${list.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Cliente</th><th>Descrição</th><th>Forma</th><th class="r">Valor</th></tr></thead>
      <tbody>${list.map((p) => `<tr data-act="edit-pag" data-id="${p.id}"><td>${fmtDate(p.pago_em)}</td><td><b>${esc(p.cliente)}</b></td><td>${esc(p.descricao || "—")}</td><td>${esc(p.forma || "PIX")}</td><td class="r"><b>${money(p.valor)}</b></td></tr>`).join("")}</tbody></table></div>` : empty("Nenhum recebimento neste mês.")}
    </div>
    <div class="card"><div class="card-head"><h3>Por forma de pagamento</h3></div>
      ${porForma.length ? `<div class="motivos">${porForma.map(([f, v]) => `<div><span>${esc(f)}</span><div class="fb"><i class="g" style="width:${(v / max) * 100}%"></i></div><b class="nowrap">${money(v)}</b></div>`).join("")}</div>` : '<p class="muted small">Sem dados no mês.</p>'}
    </div>
  </div>`;
};

/* ----- Financeiro: contas a pagar ----- */
const DESP_CATS = ["Serviços e ferramentas", "Tráfego pago", "Equipe / pró-labore", "Impostos e taxas", "Material e estrutura", "Outros"];
const RECORR = ["Não repete", "Quinzenal", "Mensal", "Anual", "A cada 2 anos"];
const PLATAFORMAS = ["Instagram – turbinar post", "Instagram/Facebook – Meta Ads", "Google Ads", "TikTok", "Outro"];
const despSt = (d) => d.pago_em ? "Pago" : d.vencimento && d.vencimento < todayISO() ? "Atrasado" : "A pagar";
const despPill = (d) => { const st = despSt(d); return `<span class="pill pill-${st === "Pago" ? "green" : st === "Atrasado" ? "red" : "amber"}">${st}</span>`; };
const ehTrafego = (d) => d.categoria === "Tráfego pago";
const dataTraf = (d) => d.inicio || d.vencimento || d.pago_em || (d.created_at || "").slice(0, 10);

function despModal(d = {}) {
  if (d.id && ehTrafego(d)) return trafModal(d);
  const novo = !d.id;
  formModal({
    title: novo ? "Nova conta a pagar" : "Editar conta a pagar",
    fields: [
      { name: "descricao", label: "Descrição", required: true, full: true, ph: "Ex.: Canva Pro, Google Workspace, contador…" },
      { name: "categoria", label: "Categoria", type: "select", options: DESP_CATS.filter((c) => c !== "Tráfego pago") },
      { name: "fornecedor", label: "Fornecedor / quem recebe", ph: "Opcional" },
      { name: "valor", label: "Valor (R$)", type: "number", required: true },
      { name: "vencimento", label: "Vencimento", type: "date", required: true },
      { name: "recorrencia", label: "Repetir", type: "select", options: RECORR },
      { name: "forma", label: "Forma de pagamento", type: "select", options: FORMAS },
      { name: "pago_em", label: "Pago em (deixe vazio se ainda não pagou)", type: "date" },
      { name: "obs", label: "Observação", type: "textarea", full: true, rows: 2 },
    ],
    data: novo ? { categoria: "Serviços e ferramentas", recorrencia: "Mensal", forma: "PIX", vencimento: todayISO(), ...d } : d,
    extra: '<p class="muted small">Contas que se repetem (quinzenais, mensais, anuais ou a cada 2 anos) geram sozinhas a próxima conta assim que esta for paga.</p>',
    onSave: async (x) => { const salvo = await DB.save("despesas", x); if (x.pago_em) await proximaRecorrencia(salvo); },
    onDelete: novo ? null : () => DB.remove("despesas", d.id),
  });
}
// resultados possíveis de um post/anúncio: [campo, nome, singular, plural]
const TRAF_RES = [
  ["seguidores", "Novos seguidores", "seguidor", "seguidores"],
  ["visitas", "Visitas ao perfil", "visita ao perfil", "visitas ao perfil"],
  ["cliques", "Cliques no link", "clique no link", "cliques no link"],
  ["visitas_site", "Visitas ao site", "visita ao site", "visitas ao site"],
  ["mensagens", "Conversas / mensagens", "conversa", "conversas"],
  ["clientes", "Clientes fechados", "cliente", "clientes"],
];
const nTraf = (d, k) => Number(d?.[k]) || 0;
// resultado principal: o objetivo escolhido; sem objetivo, o primeiro resultado preenchido
const resTraf = (d) => {
  const def = TRAF_RES.find(([k]) => k === d.objetivo) || TRAF_RES.find(([k]) => nTraf(d, k)) || null;
  if (!def) return null;
  const n = nTraf(d, def[0]);
  return { k: def[0], nome: def[1], n, txt: `${n} ${n === 1 ? def[2] : def[3]}`, custo: n ? (Number(d.valor) || 0) / n : null, un: def[2] };
};
const outrosRes = (d, k) => TRAF_RES.filter(([x]) => x !== k && nTraf(d, x)).map(([x, , s1, s2]) => `${nTraf(d, x)} ${nTraf(d, x) === 1 ? s1 : s2}`).join(" · ");
const cpmTraf = (d) => (nTraf(d, "alcance") ? ((Number(d.valor) || 0) / nTraf(d, "alcance")) * 1000 : null);
const trafRodando = (d) => !d.fim || d.fim > todayISO();
function trafModal(d = {}) {
  const novo = !d.id;
  formModal({
    title: novo ? "Novo investimento em tráfego" : "Editar investimento em tráfego",
    fields: [
      { name: "descricao", label: "Campanha / post", required: true, full: true, ph: "Ex.: Reel Assunto ou tema?" },
      { name: "plataforma", label: "Onde", type: "select", options: PLATAFORMAS },
      { name: "perfil", label: "Perfil / página", ph: "Ex.: Instagram TCC.360", list: "dl-perfis" },
      { name: "inicio", label: "Início", type: "date", required: true },
      { name: "fim", label: "Fim (vazio = ainda rodando)", type: "date" },
      { name: "valor", label: "Valor gasto (R$)", type: "number", required: true },
      { name: "forma", label: "Forma de pagamento", type: "select", options: FORMAS },
      { name: "link_post", label: "Link do post (opcional)", full: true, ph: "https://instagram.com/p/…" },
      { type: "sec", label: "Resultados do anúncio", hint: "copie do Instagram/Meta; deixe em branco o que não se aplica" },
      { name: "objetivo", label: "Resultado principal (objetivo)", type: "select", options: [["", "Automático"], ...TRAF_RES.map(([k, n]) => [k, n])] },
      { name: "alcance", label: "Alcance (pessoas)", type: "number" },
      ...TRAF_RES.map(([k, n]) => ({ name: k, label: n, type: "number" })),
      { name: "vendas", label: "Valor vendido com eles (R$)", type: "number" },
      { type: "sec", label: "Pagamento" },
      { name: "pago_em", label: "Pago em (vazio = ainda vai pagar)", type: "date" },
      { name: "obs", label: "Observação", type: "textarea", full: true, rows: 2 },
    ],
    data: novo ? { plataforma: PLATAFORMAS[0], forma: "Cartão de crédito", inicio: todayISO(), pago_em: todayISO(), ...d } : d,
    extra: `<datalist id="dl-perfis">${[...new Set(T("despesas").map((x) => x.perfil).filter(Boolean).concat(["Instagram TA", "Instagram TCC.360"]))].map((p) => `<option value="${esc(p)}">`).join("")}</datalist>
      <p class="muted small">Atualize os resultados ao fim da campanha: o sistema calcula o custo por resultado, por seguidor e por mil pessoas alcançadas.</p>`,
    onSave: async (x) => DB.save("despesas", { ...x, categoria: "Tráfego pago", vencimento: x.fim || x.inicio, recorrencia: "Não repete" }),
    onDelete: novo ? null : () => DB.remove("despesas", d.id),
  });
}
async function proximaRecorrencia(d) {
  if (!d || !["Quinzenal", "Mensal", "Anual", "A cada 2 anos"].includes(d.recorrencia) || !d.vencimento) return;
  const [y, m, dd] = d.vencimento.split("-").map(Number);
  let venc;
  if (d.recorrencia === "Quinzenal") venc = addDays(d.vencimento, 15);
  else {
    const alvo = d.recorrencia === "Mensal" ? new Date(y, m, 1) : new Date(y + (d.recorrencia === "A cada 2 anos" ? 2 : 1), m - 1, 1);
    const ult = new Date(alvo.getFullYear(), alvo.getMonth() + 1, 0).getDate();
    venc = `${alvo.getFullYear()}-${String(alvo.getMonth() + 1).padStart(2, "0")}-${String(Math.min(dd, ult)).padStart(2, "0")}`;
  }
  const serie = d.serie_id || d.id;
  if (!d.serie_id) await DB.save("despesas", { ...d, serie_id: serie });
  if (T("despesas").some((x) => (x.serie_id === serie || x.id === serie) && x.vencimento === venc)) return;
  const { id, created_at, updated_at, pago_em, obs_pag, ...base } = d;
  await DB.save("despesas", { ...base, serie_id: serie, vencimento: venc, pago_em: "" });
  toast(`Próxima conta criada para ${fmtDateFull(venc)}`);
}
function pagarDespesa(id) {
  const d = DB.get("despesas", id);
  if (!d) return;
  formModal({
    title: `Pagar · ${esc(d.descricao)}`,
    fields: [
      { name: "valor", label: "Valor pago (R$)", type: "number", required: true },
      { name: "pago_em", label: "Data do pagamento", type: "date", required: true },
      { name: "forma", label: "Forma", type: "select", options: FORMAS },
    ],
    data: { ...d, pago_em: todayISO(), forma: d.forma || "PIX" },
    saveLabel: "Confirmar pagamento",
    extra: `<p class="muted small">Vencimento ${fmtDateFull(d.vencimento)}${d.recorrencia && d.recorrencia !== "Não repete" ? ` · conta ${d.recorrencia.toLowerCase()}: a próxima será criada sozinha` : ""}.</p>`,
    onSave: async (x) => proximaRecorrencia(await DB.save("despesas", x)),
  });
}
const barrasLista = (pares, cor = "g") => {
  const max = Math.max(1, ...pares.map(([, v]) => v));
  return `<div class="motivos">${pares.map(([l, v, txt]) => `<div><span>${esc(l)}</span><div class="fb"><i class="${cor}" style="width:${(v / max) * 100}%"></i></div><b class="nowrap">${txt ?? money(v)}</b></div>`).join("")}</div>`;
};
const PERIODOS_DESP = [["tudo", "Todo o período"], ["mes_ant", "Mês passado"], ["mes", "Este mês"], ["mes_prox", "Próximo mês"], ["3m", "Últimos 3 meses"], ["ano", "Este ano"], ["custom", "Personalizado"]];
PAGES.pagar = () => {
  const todas = T("despesas");
  const per = periodo("desp", "tudo");
  const base = todas.filter((d) => per.dentro(d.vencimento));
  const mes = todayISO().slice(0, 7);
  const abertos = base.filter((d) => !d.pago_em);
  const atrasados = base.filter((d) => despSt(d) === "Atrasado");
  const aPagarMes = todas.filter((d) => !d.pago_em && d.vencimento?.startsWith(mes));
  const pagoMes = todas.filter((d) => d.pago_em?.startsWith(mes));
  const atrasadosTodos = todas.filter((d) => despSt(d) === "Atrasado");
  const prox7 = todas.filter((d) => !d.pago_em).filter((d) => d.vencimento && diffDays(d.vencimento) >= 0 && diffDays(d.vencimento) <= 7);
  const tab = S.tabs.pagar || "abertos";
  const cat = S.f.despCat || "";
  const grupos = { abertos, Atrasado: atrasados, Pago: base.filter((d) => d.pago_em), todos: base };
  const list = (grupos[tab] || base).filter((d) => !cat || d.categoria === cat).filter((d) => match(d, "pagar", ["descricao", "fornecedor", "categoria", "perfil"]))
    .sort((a, b) => tab === "Pago" ? (b.pago_em || "").localeCompare(a.pago_em || "") : (a.vencimento || "").localeCompare(b.vencimento || ""));
  const catBase = per.tudo ? todas.filter((d) => (d.pago_em || d.vencimento || "").startsWith(mes)) : base;
  const porCat = DESP_CATS.map((c) => [c, sum(catBase.filter((d) => d.categoria === c), (d) => d.valor)]).filter(([, v]) => v).sort((a, b) => b[1] - a[1]);
  const fixos = [...new Map(todas.filter((d) => ["Mensal", "Quinzenal"].includes(d.recorrencia)).map((d) => [d.serie_id || d.id, d])).values()];
  return `
  <div class="page-head"><div><h2>Contas a pagar</h2><p>Serviços, ferramentas, impostos e demais despesas da assessoria. Contas que se repetem (quinzenais, mensais, anuais ou a cada 2 anos) se renovam sozinhas.</p></div>
    <div class="head-actions"><button class="btn btn-ghost" data-act="novo-traf">${ic("up")}Investir em tráfego</button><button class="btn btn-primary" data-act="novo-desp">${ic("plus")}Nova conta</button></div></div>
  <section class="kpis">
    ${kpi("clock", "A pagar no mês", money(sum(aPagarMes, (d) => d.valor)), "violet", `${aPagarMes.length} conta(s)`)}
    ${kpi("alert", "Em atraso", money(sum(atrasadosTodos, (d) => d.valor)), "red", `${atrasadosTodos.length} conta(s)`)}
    ${kpi("check", "Pago no mês", money(sum(pagoMes, (d) => d.valor)), "green", `${pagoMes.length} pagamento(s)`)}
    ${kpi("repeat", "Gastos fixos por mês", money(sum(fixos, (d) => (Number(d.valor) || 0) * (d.recorrencia === "Quinzenal" ? 2 : 1))), "teal", `${fixos.length} conta(s) fixa(s) · quinzenais contam 2x`)}
  </section>
  ${prox7.length || atrasadosTodos.length ? `<div class="card alerta-pagar">${ic("alert")}<div><b>${atrasadosTodos.length ? `${atrasadosTodos.length} conta(s) em atraso` : ""}${atrasadosTodos.length && prox7.length ? " · " : ""}${prox7.length ? `${prox7.length} vencendo nos próximos 7 dias` : ""}</b><span>${[...atrasadosTodos, ...prox7].slice(0, 4).map((d) => `${esc(d.descricao)} (${fmtDate(d.vencimento)})`).join(" · ")}</span></div></div>` : ""}
  <div class="orc-grid">
    <div class="card">
      ${tabs("pagar", [["abertos", "A pagar", abertos.length], ["Atrasado", "Atrasadas", atrasados.length], ["Pago", "Pagas", grupos.Pago.length], ["todos", "Todas", base.length]], tab)}
      <div class="toolbar">${searchBox("pagar", "Buscar descrição ou fornecedor…")}${sel("despPer", "Vencimento", PERIODOS_DESP, S.f.despPer || "tudo")}${S.f.despPer === "custom" ? `<label class="fsel"><span>De</span><input type="date" data-chg="filtro" data-k="despDe" value="${per.de}"></label><label class="fsel"><span>Até</span><input type="date" data-chg="filtro" data-k="despAte" value="${per.ate}"></label>` : ""}${sel("despCat", "Categoria", [["", "Todas"], ...DESP_CATS.map((c) => [c, c])], cat)}</div>
      ${per.tudo ? "" : `<p class="muted small per-resumo">Vencimento: <b>${per.tudo ? "" : `${fmtDateFull(per.de)} a ${fmtDateFull(per.ate)}`}</b> · ${list.length} conta(s) · total ${money(sum(list, (d) => d.valor))}${list.some((d) => !d.pago_em) ? ` · falta pagar <b>${money(sum(list.filter((d) => !d.pago_em), (d) => d.valor))}</b>` : ""}</p>`}
      ${list.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Vencimento</th><th>Descrição</th><th>Categoria</th><th class="r">Valor</th><th>Status</th><th class="r">Ações</th></tr></thead>
      <tbody>${list.map((d) => `<tr data-act="edit-desp" data-id="${d.id}">
        <td class="nowrap">${d.pago_em ? fmtDate(d.vencimento) : prazoBadge(d.vencimento)}</td>
        <td><div class="cell-main"><b>${esc(d.descricao)}</b><span>${esc([d.fornecedor || d.perfil, d.recorrencia && d.recorrencia !== "Não repete" ? d.recorrencia : ""].filter(Boolean).join(" · ") || "—")}</span></div></td>
        <td>${esc(d.categoria || "Outros")}</td>
        <td class="r"><b>${money(d.valor)}</b></td>
        <td>${despPill(d)}${d.pago_em ? ` <span class="muted small nowrap">${fmtDate(d.pago_em)}</span>` : ""}</td>
        <td class="r nowrap">${d.pago_em ? "" : `<button class="btn btn-ghost sm ok" data-act="pagar-desp" data-id="${d.id}">${ic("check")}Pagar</button>`}</td>
      </tr>`).join("")}</tbody></table></div>` : empty("Nenhuma conta aqui.")}
    </div>
    <div class="card"><div class="card-head"><h3>Por categoria · ${per.tudo ? mesCurto(mes) : esc(per.label)}</h3></div>
      ${porCat.length ? barrasLista(porCat, "r") : `<p class="muted small">Sem despesas ${per.tudo ? "neste mês" : "neste período"}.</p>`}
      <p class="muted small">${per.tudo ? "Inclui as contas pagas e as que vencem no mês." : "Contas com vencimento no período escolhido, pagas ou não."}</p>
    </div>
  </div>`;
};

/* ----- Financeiro: investimentos futuros (guardados na tabela equipe com tipo "investimento") ----- */
const INV_CATS = ["Equipamento", "Software e ferramentas", "Curso e capacitação", "Marketing e marca", "Estrutura e mobiliário", "Outros"];
const INV_PRIOR = ["Alta", "Média", "Baixa"];
const INV_ST = ["Planejado", "Juntando dinheiro", "Comprado", "Desistimos"];
const invs = () => T("equipe").filter((r) => r.tipo === "investimento");
const invAberto = (i) => !["Comprado", "Desistimos"].includes(i.status);
const invCatDesp = (i) => (i.categoria === "Software e ferramentas" ? "Serviços e ferramentas" : i.categoria === "Marketing e marca" ? "Outros" : "Material e estrutura");
const mesISO = (m) => (m && m.length === 7 ? `${m}-01` : m || "");
PAGES.investimentos = () => {
  const todos = invs();
  const abertos = todos.filter(invAberto);
  const comprados = todos.filter((i) => i.status === "Comprado");
  const tab = S.tabs.investimentos || "abertos";
  const ordPrior = (i) => INV_PRIOR.indexOf(i.prioridade || "Média");
  const list = (tab === "abertos" ? abertos : tab === "Comprado" ? comprados : todos)
    .filter((i) => match(i, "inv", ["titulo", "categoria", "obs"]))
    .sort((a, b) => tab === "Comprado" ? (b.comprado_em || "").localeCompare(a.comprado_em || "") : (mesISO(a.previsao) || "9").localeCompare(mesISO(b.previsao) || "9") || ordPrior(a) - ordPrior(b));
  const totAb = sum(abertos, (i) => i.valor);
  const guard = sum(abertos, (i) => Math.min(Number(i.guardado) || 0, Number(i.valor) || 0));
  const lim = addDays(todayISO(), 92);
  const prox = abertos.filter((i) => i.previsao && mesISO(i.previsao) <= lim);
  const ano = todayISO().slice(0, 4);
  const compAno = comprados.filter((i) => (i.comprado_em || "").startsWith(ano));
  const prevTxt = (i) => {
    if (!i.previsao) return '<span class="muted">sem data</span>';
    const d = mesISO(i.previsao), dias = diffDays(d);
    return `${i.previsao.length === 7 ? mesCurto(i.previsao) : fmtDate(i.previsao)}${invAberto(i) && dias < 0 ? ' <span class="pill pill-red sm">passou</span>' : ""}`;
  };
  const priorPill = (p) => `<span class="pill sm pill-${p === "Alta" ? "red" : p === "Baixa" ? "gray" : "amber"}">${esc(p || "Média")}</span>`;
  const stPill = (s) => `<span class="pill pill-${s === "Comprado" ? "green" : s === "Desistimos" ? "gray" : s === "Juntando dinheiro" ? "violet" : "amber"}">${esc(s || "Planejado")}</span>`;
  const porCat = INV_CATS.map((c) => [c, sum(abertos.filter((i) => (i.categoria || "Outros") === c), (i) => i.valor)]).filter(([, v]) => v).sort((a, b) => b[1] - a[1]);
  return `
  <div class="page-head"><div><h2>Investimentos futuros</h2><p>O que a assessoria pretende comprar: equipamentos, ferramentas e cursos. Planeje o valor e o mês, acompanhe quanto já foi guardado e, quando comprar, lance direto em Contas a pagar.</p></div>
    <button class="btn btn-primary" data-act="novo-inv">${ic("plus")}Novo investimento</button></div>
  <section class="kpis">
    ${kpi("up", "Planejado", money(totAb), "violet", `${abertos.length} item(ns) em aberto`)}
    ${kpi("money", "Já guardado", money(guard), "green", totAb ? `${Math.round((guard / totAb) * 100)}% do planejado · faltam ${money(totAb - guard)}` : "nada planejado")}
    ${kpi("clock", "Próximos 3 meses", money(sum(prox, (i) => i.valor)), "amber", `${prox.length} item(ns) previsto(s)`)}
    ${kpi("check", `Comprado em ${ano}`, money(sum(compAno, (i) => i.valor_pago || i.valor)), "teal", `${compAno.length} item(ns)`)}
  </section>
  <div class="orc-grid">
    <div class="card">
      ${tabs("investimentos", [["abertos", "Planejados", abertos.length], ["Comprado", "Comprados", comprados.length], ["todos", "Todos", todos.length]], tab)}
      <div class="toolbar">${searchBox("inv", "Buscar item…")}</div>
      ${list.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Previsão</th><th>Item</th><th>Prioridade</th><th class="r">Valor</th><th>Guardado</th><th>Status</th><th class="r">Ações</th></tr></thead>
      <tbody>${list.map((i) => { const v = Number(i.valor) || 0, g = Math.min(Number(i.guardado) || 0, v), pc = v ? Math.round((g / v) * 100) : 0; return `<tr data-act="edit-inv" data-id="${i.id}">
        <td class="nowrap">${i.status === "Comprado" ? fmtDate(i.comprado_em) : prevTxt(i)}</td>
        <td><div class="cell-main"><b>${esc(i.titulo)}</b><span>${esc([i.categoria, i.forma ? `${i.forma}${Number(i.parcelas) > 1 ? ` em ${i.parcelas}x de ${money(v / i.parcelas)}` : ""}` : ""].filter(Boolean).join(" · "))}${i.link ? ` · <a href="${esc(i.link)}" target="_blank" rel="noopener" data-stop>ver produto</a>` : ""}</span></div></td>
        <td>${priorPill(i.prioridade)}</td>
        <td class="r nowrap"><b>${money(i.status === "Comprado" ? i.valor_pago || v : v)}</b>${i.status === "Comprado" && i.valor_pago && i.valor_pago !== v ? `<span class="muted small d-blk">previsto ${money(v)}</span>` : ""}</td>
        <td>${i.status === "Comprado" ? '<span class="muted small">—</span>' : `<div class="inv-prog"><div class="fb"><i class="g" style="width:${pc}%"></i></div><span class="muted small nowrap">${money(g)} · ${pc}%</span></div>`}</td>
        <td>${stPill(i.status)}</td>
        <td class="r nowrap">${invAberto(i) ? `<button class="btn btn-ghost sm ok" data-act="comprar-inv" data-id="${i.id}">${ic("check")}Comprei</button>` : ""}</td>
      </tr>`; }).join("")}</tbody></table></div>` : empty(tab === "Comprado" ? "Nada comprado ainda." : "Nenhum investimento planejado. Clique em “Novo investimento”.")}
    </div>
    <div class="card"><div class="card-head"><h3>Planejado por categoria</h3></div>
      ${porCat.length ? barrasLista(porCat) : '<p class="muted small">Sem itens em aberto.</p>'}
      <p class="muted small">Ao marcar “Comprei”, o valor vira conta em Contas a pagar (à vista ou parcelado) e passa a contar nas despesas.</p>
    </div>
  </div>`;
};
function invModal(i = {}) {
  const novo = !i.id;
  formModal({
    title: novo ? "Novo investimento futuro" : "Editar investimento",
    fields: [
      { name: "titulo", label: "O que vamos comprar", required: true, full: true, ph: "Ex.: Notebook, curso, cadeira…" },
      { name: "categoria", label: "Categoria", type: "select", options: INV_CATS },
      { name: "prioridade", label: "Prioridade", type: "select", options: INV_PRIOR },
      { name: "valor", label: "Valor estimado (R$)", type: "number", required: true },
      { name: "previsao", label: "Previsão de compra (mês)", type: "month" },
      { name: "forma", label: "Como pretende pagar", type: "select", options: FORMAS },
      { name: "parcelas", label: "Parcelas (1 = à vista)", type: "number" },
      { name: "guardado", label: "Já guardado para isso (R$)", type: "number" },
      { name: "status", label: "Status", type: "select", options: INV_ST },
      { name: "link", label: "Link do produto (opcional)", full: true, ph: "https://…" },
      { name: "obs", label: "Observação", type: "textarea", full: true, rows: 2 },
    ],
    data: novo ? { categoria: "Equipamento", prioridade: "Média", forma: "PIX", parcelas: 1, status: "Planejado", ...i } : i,
    extra: '<p class="muted small">Atualize o “já guardado” conforme for separando o dinheiro. Quando comprar, use o botão “Comprei” para lançar em Contas a pagar.</p>',
    onSave: async (x) => DB.save("equipe", { ...x, tipo: "investimento", parcelas: Number(x.parcelas) || 1 }),
    onDelete: novo ? null : () => DB.remove("equipe", i.id),
  });
}
function comprarInv(id) {
  const i = DB.get("equipe", id);
  if (!i) return;
  const addMes = (iso, n) => { const [y, m, d] = iso.split("-").map(Number); const a = new Date(y, m - 1 + n, 1); const ult = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate(); return `${a.getFullYear()}-${String(a.getMonth() + 1).padStart(2, "0")}-${String(Math.min(d, ult)).padStart(2, "0")}`; };
  formModal({
    title: `Comprei · ${esc(i.titulo)}`,
    fields: [
      { name: "valor_pago", label: "Valor total pago (R$)", type: "number", required: true },
      { name: "comprado_em", label: "Data da compra", type: "date", required: true },
      { name: "forma", label: "Forma de pagamento", type: "select", options: FORMAS },
      { name: "parcelas", label: "Parcelas (1 = à vista)", type: "number" },
      { name: "venc1", label: "Vencimento da 1ª parcela", type: "date", show: "parc" },
      { name: "fornecedor", label: "Onde comprou", ph: "Ex.: Kabum, Mercado Livre…" },
    ],
    data: { valor_pago: i.valor, comprado_em: todayISO(), forma: i.forma || "PIX", parcelas: i.parcelas || 1, venc1: addMes(todayISO(), 1) },
    saveLabel: "Lançar em Contas a pagar",
    extra: '<p class="muted small">À vista: entra como conta já paga na data da compra. Parcelado: cria uma conta por parcela, a vencer todo mês a partir do 1º vencimento (marque cada uma como paga quando a fatura vencer).</p>',
    onSave: async (x) => {
      const n = Math.max(1, Math.round(Number(x.parcelas) || 1)), tot = Number(x.valor_pago) || 0;
      const base = { categoria: invCatDesp(i), fornecedor: x.fornecedor || "", forma: x.forma, recorrencia: "Não repete", investimento_id: i.id };
      if (n === 1) await DB.save("despesas", { ...base, descricao: i.titulo, valor: tot, vencimento: x.comprado_em, pago_em: x.comprado_em });
      else {
        const p = Math.round((tot / n) * 100) / 100;
        for (let k = 0; k < n; k++) await DB.save("despesas", { ...base, descricao: `${i.titulo} (${k + 1}/${n})`, valor: k === n - 1 ? Math.round((tot - p * (n - 1)) * 100) / 100 : p, vencimento: addMes(x.venc1 || x.comprado_em, k), pago_em: "" });
      }
      await DB.save("equipe", { ...i, status: "Comprado", valor_pago: tot, comprado_em: x.comprado_em, forma: x.forma, parcelas: n });
      setTimeout(() => toast(n === 1 ? "Compra lançada em Contas a pagar" : `${n} parcelas lançadas em Contas a pagar`), 50);
    },
  });
  const f = $("#modal-root form");
  const sync = () => { const w = f.querySelector('[data-show="parc"]'); if (w) w.style.display = Number(f.elements.parcelas.value) > 1 ? "" : "none"; };
  f.elements.parcelas.addEventListener("input", sync); sync();
}

/* ----- Financeiro: tráfego pago ----- */
PAGES.trafego = () => {
  const per = periodoFin();
  const camps = T("despesas").filter(ehTrafego).filter((d) => per.dentro(dataTraf(d))).sort((a, b) => dataTraf(b).localeCompare(dataTraf(a)));
  const inv = sum(camps, (d) => d.valor);
  const tot = (k) => sum(camps, (d) => nTraf(d, k));
  const alc = tot("alcance"), seg = tot("seguidores"), msgs = tot("mensagens"), cli = tot("clientes"), vendas = sum(camps, (d) => d.vendas);
  const invCom = (k) => sum(camps.filter((d) => nTraf(d, k)), (d) => d.valor); // só o que foi gasto nos posts que mediram aquele resultado
  const div = (a, b) => (b ? money(a / b) : "—");
  const porPlat = PLATAFORMAS.map((p) => [p, sum(camps.filter((d) => (d.plataforma || "Outro") === p), (d) => d.valor)]).filter(([, v]) => v).sort((a, b) => b[1] - a[1]);
  // ---- análise: o que compensou
  const comSeg = camps.filter((d) => nTraf(d, "seguidores") && Number(d.valor)).map((d) => ({ d, c: d.valor / d.seguidores, porMil: nTraf(d, "alcance") ? (d.seguidores / d.alcance) * 1000 : null }));
  const medSeg = seg ? invCom("seguidores") / seg : null;
  const rankSeg = comSeg.slice().sort((a, b) => a.c - b.c);
  const comCpm = camps.filter((d) => cpmTraf(d) !== null && Number(d.valor)).map((d) => ({ d, c: cpmTraf(d) })).sort((a, b) => a.c - b.c);
  const conv = comSeg.filter((x) => x.porMil !== null).sort((a, b) => b.porMil - a.porMil);
  const nomeP = (d) => `<b>${esc(d.descricao)}</b>`;
  const pctDif = (a, b) => Math.round(Math.abs(1 - a / b) * 100);
  const ins = [];
  const rankMsg = camps.filter((d) => nTraf(d, "mensagens") && Number(d.valor) && resTraf(d)?.k === "mensagens").map((d) => ({ d, c: d.valor / d.mensagens })).sort((a, b) => a.c - b.c);
  const medMsg = rankMsg.length ? sum(rankMsg, (x) => x.d.valor) / sum(rankMsg, (x) => x.d.mensagens) : null;
  if (rankMsg.length) { const m = rankMsg[0]; ins.push(["ok", `Menor custo por conversa: ${nomeP(m.d)}, ${money(m.c)} por conversa${rankMsg.length > 1 && medMsg ? ` (${pctDif(m.c, medMsg)}% abaixo da média de ${money(medMsg)})` : ""}.`]); }
  if (rankMsg.length > 1) { const p = rankMsg[rankMsg.length - 1]; ins.push(["late", `Mais caro por conversa: ${nomeP(p.d)}, ${money(p.c)} por conversa${medMsg && p.c > medMsg ? ` (${Math.round(p.c / medMsg * 10) / 10 >= 2 ? `${String(Math.round(p.c / medMsg * 10) / 10).replace(".", ",")} vezes a média` : `${pctDif(p.c, medMsg)}% acima da média`})` : ""}.`]); }
  const semRes = camps.filter((d) => Number(d.valor) && !TRAF_RES.some(([k]) => nTraf(d, k)) && !trafRodando(d));
  if (semRes.length) ins.push(["late", `${semRes.length === 1 ? `${nomeP(semRes[0])} gastou ${money(semRes[0].valor)} e não trouxe resultado registrado` : `${semRes.length} campanhas gastaram ${money(sum(semRes, (d) => d.valor))} sem resultado registrado (${semRes.map((d) => nomeP(d)).join(", ")})`}.`]);
  if (rankSeg.length) { const m = rankSeg[0]; ins.push(["ok", `Menor custo por seguidor: ${nomeP(m.d)}, ${money(m.c)} por seguidor${rankSeg.length > 1 && medSeg ? ` (${pctDif(m.c, medSeg)}% abaixo da média de ${money(medSeg)})` : ""}.`]); }
  if (rankSeg.length > 1) { const p = rankSeg[rankSeg.length - 1]; ins.push(["late", `Mais caro por seguidor: ${nomeP(p.d)}, ${money(p.c)} por seguidor${medSeg && p.c > medSeg ? ` (${pctDif(p.c, medSeg)}% acima da média)` : ""}.`]); }
  if (conv.length > 1) ins.push(["ok", `Quem mais transformou alcance em seguidor: ${nomeP(conv[0].d)}, ${conv[0].porMil.toFixed(1).replace(".", ",")} seguidores a cada mil pessoas alcançadas.`]);
  if (comCpm.length > 1) ins.push(["", `Alcance mais barato: ${nomeP(comCpm[0].d)}, ${money(comCpm[0].c)} a cada mil pessoas. O mais caro foi ${nomeP(comCpm[comCpm.length - 1].d)} (${money(comCpm[comCpm.length - 1].c)}).`]);
  const maior = camps.slice().sort((a, b) => (b.valor || 0) - (a.valor || 0))[0];
  if (camps.length > 2 && maior && inv && maior.valor / inv >= 0.4) { const r = resTraf(maior); ins.push(["", `${nomeP(maior)} levou ${Math.round((maior.valor / inv) * 100)}% do investimento${r ? ` e trouxe ${r.txt} (${money(r.custo)} por ${r.un})` : ""}${medSeg && nTraf(maior, "seguidores") && maior.valor / maior.seguidores > medSeg ? ": gastar mais nele não baixou o custo por seguidor" : ""}.`]); }
  if (seg && !msgs && !cli) ins.push(["late", "Os anúncios trouxeram seguidores, mas nenhuma conversa ou cliente foi registrado ainda. Anote as mensagens que chegarem por causa deles para medir o retorno em vendas."]);
  const rodando = camps.filter(trafRodando).length;
  if (rodando) ins.push(["", `${rodando} campanha${rodando > 1 ? "s ainda estão" : " ainda está"} rodando: os números podem mudar até o fim.`]);
  const melhorId = rankSeg.length > 1 ? rankSeg[0].d.id : null;
  return `
  <div class="page-head"><div><h2>Investimento em tráfego pago</h2><p>Posts turbinados e anúncios: quanto foi gasto, o que cada um trouxe e quanto custou cada resultado.</p></div>
    <button class="btn btn-primary" data-act="novo-traf">${ic("plus")}Novo investimento</button></div>
  <div class="card per-bar">
    ${sel("finPer", "Período", PERIODOS, S.f.finPer || "mes")}
    ${(S.f.finPer || "mes") === "custom" ? `<label class="fsel"><span>De</span><input type="date" data-chg="filtro" data-k="finDe" value="${per.de}"></label><label class="fsel"><span>Até</span><input type="date" data-chg="filtro" data-k="finAte" value="${per.ate}"></label>` : ""}
    <span class="muted small">${fmtDateFull(per.de)} a ${fmtDateFull(per.ate)}</span>
  </div>
  <section class="kpis">
    ${kpi("up", "Investido", money(inv), "violet", `${camps.length} post(s) / campanha(s)`)}
    ${kpi("users", "Pessoas alcançadas", alc.toLocaleString("pt-BR"), "teal", alc ? `${div(invCom("alcance") * 1000, alc)} a cada mil pessoas` : "preencha o alcance")}
    ${kpi("thumb", "Novos seguidores", seg.toLocaleString("pt-BR"), "green", seg ? `custo por seguidor ${money(medSeg)}` : "preencha os seguidores")}
    ${kpi("chat", "Conversas e clientes", `${msgs} · ${cli}`, "amber", `${msgs ? `${div(invCom("mensagens"), msgs)} por conversa` : "nenhuma conversa"}${vendas ? ` · vendido ${money(vendas)}` : ""}`)}
  </section>
  <div class="card">
    <div class="card-head"><h3>Resultado por post</h3><span class="muted small">Custo por resultado = gasto ÷ resultado principal</span></div>
    ${camps.length ? `<div class="table-wrap"><table class="tbl traf-tbl"><thead><tr><th>Início</th><th>Post</th><th class="r">Gasto</th><th class="r">Alcance</th><th>Resultado do anúncio</th><th class="r">Custo por resultado</th><th class="r">Custo/seguidor</th><th class="r">Custo/mil alcançados</th><th>Pagamento</th></tr></thead>
    <tbody>${camps.map((d) => { const r = resTraf(d), o = outrosRes(d, r?.k), cpm = cpmTraf(d); return `<tr data-act="edit-desp" data-id="${d.id}">
      <td class="nowrap">${fmtDate(d.inicio || d.vencimento)}${d.fim && d.fim !== d.inicio ? `<span class="muted small d-blk">até ${fmtDate(d.fim)}</span>` : ""}${trafRodando(d) ? '<span class="traf-run d-blk">rodando</span>' : ""}</td>
      <td><div class="cell-main"><b>${esc(d.descricao)}${d.id === melhorId ? ' <span class="traf-best">melhor custo</span>' : ""}</b><span>${esc([d.plataforma, d.perfil].filter(Boolean).join(" · "))}${d.link_post ? ` · <a href="${esc(d.link_post)}" target="_blank" rel="noopener" data-stop>ver post</a>` : ""}</span></div></td>
      <td class="r nowrap"><b>${money(d.valor)}</b></td>
      <td class="r">${nTraf(d, "alcance") ? nTraf(d, "alcance").toLocaleString("pt-BR") : '<span class="muted">—</span>'}</td>
      <td>${r ? `<div class="cell-main"><b>${r.txt}</b><span>${o || ""}</span></div>` : '<span class="muted small">preencha os resultados</span>'}</td>
      <td class="r nowrap">${r?.custo != null ? `<b>${money(r.custo)}</b><span class="muted small d-blk">por ${r.un}</span>` : '<span class="muted">—</span>'}</td>
      <td class="r nowrap">${nTraf(d, "seguidores") ? money(d.valor / d.seguidores) : '<span class="muted">—</span>'}</td>
      <td class="r nowrap">${cpm != null ? money(cpm) : '<span class="muted">—</span>'}</td>
      <td>${d.pago_em ? despPill(d) : `<button class="btn btn-ghost sm ok" data-act="pagar-desp" data-id="${d.id}">${ic("check")}Pagar</button>`}</td>
    </tr>`; }).join("")}</tbody>
    <tfoot><tr><td colspan="2"><b>Total</b></td><td class="r nowrap"><b>${money(inv)}</b></td><td class="r"><b>${alc.toLocaleString("pt-BR")}</b></td><td><span class="muted small">${TRAF_RES.filter(([k]) => tot(k)).map(([k, , s1, s2]) => `${tot(k)} ${tot(k) === 1 ? s1 : s2}`).join(" · ")}</span></td><td></td><td class="r nowrap"><b>${medSeg ? money(medSeg) : "—"}</b></td><td class="r nowrap"><b>${alc ? div(invCom("alcance") * 1000, alc) : "—"}</b></td><td></td></tr></tfoot></table></div>` : empty("Nenhum investimento em tráfego neste período.")}
    <p class="muted small">Os valores entram também em Contas a pagar (categoria Tráfego pago, despesa variável) e no fluxo de caixa. Custo por mil alcançados = quanto custou mostrar o post para mil pessoas.</p>
  </div>
  <div class="fin-grid">
    <div class="card"><div class="card-head"><h3>O que compensou</h3><span class="muted small">análise automática do período</span></div>
      ${ins.length ? `<ul class="traf-ins">${ins.map(([c, t]) => `<li class="${c}">${t}</li>`).join("")}</ul>` : '<p class="muted small">Preencha alcance e resultados dos posts para ver a análise.</p>'}
      ${rankSeg.length > 1 ? `<h4 class="af-tit">Custo por seguidor (do mais barato ao mais caro)</h4>${barrasLista(rankSeg.map((x) => [x.d.descricao, x.c, money(x.c)]), "g")}` : ""}
      ${conv.length > 1 ? `<h4 class="af-tit">Seguidores a cada mil pessoas alcançadas</h4>${barrasLista(conv.map((x) => [x.d.descricao, x.porMil, x.porMil.toFixed(1).replace(".", ",")]), "v")}` : ""}
    </div>
    <div class="card"><div class="card-head"><h3>Por plataforma</h3></div>
      ${porPlat.length ? barrasLista(porPlat, "v") : '<p class="muted small">Sem dados no período.</p>'}
    </div>
  </div>`;
};

/* ----- Financeiro: fluxo de caixa ----- */
PAGES.fluxo = () => {
  const cur = todayISO().slice(0, 7);
  const pags = T("pagamentos");
  const meses = Array.from({ length: 9 }, (_, i) => addMes(cur, i - 5));
  const linhasM = meses.map((ym) => {
    const rec = sum(pags.filter((p) => p.pago_em?.startsWith(ym)), (p) => p.valor);
    const prev = sum(pags.filter((p) => !p.pago_em && p.vencimento?.startsWith(ym)), (p) => p.valor);
    const desp = T("despesas");
    const pago = sum(desp.filter((d) => d.pago_em?.startsWith(ym)), (d) => d.valor);
    const aPagar = sum(desp.filter((d) => !d.pago_em && d.vencimento?.startsWith(ym)), (d) => d.valor);
    return { ym, rec, prev, pago, aPagar, fut: ym > cur, atual: ym === cur };
  });
  const max = Math.max(1, ...linhasM.map((l) => l.rec + l.prev));
  const ano = cur.slice(0, 4);
  const recAno = sum(pags.filter((p) => p.pago_em?.startsWith(ano)), (p) => p.valor);
  const atraso = sum(pags.filter((p) => parcSt(p) === "Atrasado"), (p) => p.valor);
  const prox3 = sum(pags.filter((p) => !p.pago_em && p.vencimento && p.vencimento.slice(0, 7) > cur && p.vencimento.slice(0, 7) <= addMes(cur, 3)), (p) => p.valor);
  let acum = 0;
  return `
  <div class="page-head"><div><h2>Fluxo de caixa</h2><p>Entradas realizadas nos últimos meses e previstas para os próximos, a partir das parcelas lançadas.</p></div></div>
  <section class="kpis">
    ${kpi("check", "Recebido em " + ano, money(recAno), "green")}
    ${kpi("clock", "A receber neste mês", money(linhasM.find((l) => l.atual).prev), "violet")}
    ${kpi("calendar", "Previsto nos próximos 3 meses", money(prox3), "teal")}
    ${kpi("alert", "Em atraso", money(atraso), "red", "parcelas vencidas")}
  </section>
  <div class="card">
    <div class="card-head"><h3>Entradas por mês</h3><div class="legend"><span><i class="lg-rec"></i>Recebido</span><span><i class="lg-prev"></i>A receber</span></div></div>
    <div class="flux">${linhasM.map((l) => `<div class="fx-col ${l.atual ? "atual" : ""}">
      <span class="fx-val">${l.rec + l.prev ? money(l.rec + l.prev).replace(",00", "") : ""}</span>
      <div class="fx-bar"><i class="prev" style="height:${(l.prev / max) * 100}%"></i><i class="rec" style="height:${(l.rec / max) * 100}%"></i></div>
      <span class="fx-m">${mesCurto(l.ym)}</span></div>`).join("")}</div>
    <div class="table-wrap"><table class="tbl"><thead><tr><th>Mês</th><th class="r">Recebido</th><th class="r">A receber</th><th class="r">Saídas</th><th class="r">Saldo do mês</th><th class="r">Recebido acumulado</th></tr></thead>
    <tbody>${linhasM.map((l) => { acum += l.rec; return `<tr class="${l.atual ? "row-atual" : ""}"><td><b>${mesLabel(l.ym)}</b>${l.atual ? ' <span class="tag">atual</span>' : ""}</td><td class="r">${money(l.rec)}</td><td class="r ${!l.fut && !l.atual && l.prev ? "late-txt" : ""}">${money(l.prev)}${!l.fut && !l.atual && l.prev ? " (atrasado)" : ""}</td><td class="r">${money(l.pago + l.aPagar)}${l.aPagar ? `<br><span class="muted small">${money(l.aPagar)} a pagar</span>` : ""}</td><td class="r"><b class="${l.rec + l.prev - l.pago - l.aPagar < 0 ? "late-txt" : ""}">${money(l.rec + l.prev - l.pago - l.aPagar)}</b></td><td class="r muted">${money(acum)}</td></tr>`; }).join("")}</tbody></table></div>
    <p class="muted small">Entradas vêm de Contas a receber; saídas vêm de Contas a pagar (incluindo tráfego pago). Saldo do mês = entradas − saídas, pagas e previstas.</p>
  </div>`;
};

/* ----- Cadastros: clientes ----- */
const contatoDoNome = (n) => { const k = String(n || "").trim().toLowerCase(); return T("contatos").find((c) => String(c.nome || "").trim().toLowerCase() === k); };
const nomeCompletoOS = (o) => o.nome_completo || contatoDoNome(o.cliente)?.nome_completo || "";
const pagadorOS = (o) => o.pagador || contatoDoNome(o.cliente)?.pagador || "";
function clientesBase() {
  const map = new Map();
  const k = (n) => String(n || "").trim().toLowerCase();
  const up = (nome) => { const key = k(nome); if (!key) return null; if (!map.has(key)) map.set(key, { nome: String(nome).trim(), telefone: "", instituicao: "", nome_completo: "", pagador: "", contato: null, ordens: [], pags: [] }); return map.get(key); };
  T("contatos").forEach((c) => { const e = up(c.nome); if (e) { e.contato = c; e.telefone ||= c.telefone; e.instituicao ||= c.instituicao; e.nome_completo ||= c.nome_completo || ""; e.pagador ||= c.pagador || ""; } });
  T("ordens").forEach((o) => { const e = up(o.cliente); if (e) { e.ordens.push(o); e.telefone ||= o.telefone; e.instituicao ||= o.instituicao; e.nome_completo ||= o.nome_completo || ""; e.pagador ||= o.pagador || ""; } });
  T("pagamentos").forEach((p) => { const e = up(p.cliente); if (e) e.pags.push(p); });
  return [...map.values()].filter((e) => e.ordens.length);
}
PAGES.clientes = () => {
  const todos = clientesBase().map((e) => {
    const total = sum(e.ordens, (o) => o.valor);
    const pago = sum(e.pags.filter((p) => p.pago_em), (p) => p.valor);
    const ult = e.ordens.slice().sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""))[0];
    return { ...e, total, pago, aberto: Math.max(0, total - pago), abertas: e.ordens.filter((o) => o.status !== "Finalizado").length, ult };
  });
  const pend = todos.filter((e) => !e.nome_completo);
  const soPend = S.cliPend && pend.length;
  const list = todos.filter((e) => (!soPend || !e.nome_completo) && match(e, "clientes", ["nome", "nome_completo", "pagador", "telefone", "instituicao"])).sort((a, b) => b.total - a.total);
  return `
  <div class="page-head"><div><h2>Clientes</h2><p>Quem já contratou: ordens, valores e o que falta receber. Contatos que ainda não fecharam ficam em Leads e contatos.</p></div></div>
  <section class="kpis">
    ${kpi("users", "Clientes", todos.length, "violet")}
    ${kpi("layers", "Com ordem em aberto", todos.filter((e) => e.abertas).length, "teal")}
    ${kpi("money", "Total contratado", money(sum(todos, (e) => e.total)), "green")}
    ${kpi("clock", "Em aberto", money(sum(todos, (e) => e.aberto)), "amber")}
  </section>
  <div class="card">
    <div class="toolbar">${searchBox("clientes", "Buscar nome, nome completo, telefone ou curso…")}${pend.length ? `<button class="chip ${soPend ? "on" : ""}" data-act="cli-pend">${ic("alert", "sm")}Nome completo pendente (${pend.length})</button>` : ""}</div>
    ${list.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th>Curso / instituição</th><th>Ordens</th><th>Último serviço</th><th class="r">Contratado</th><th class="r">Em aberto</th><th class="r">Ações</th></tr></thead>
    <tbody>${list.map((e) => `<tr data-act="cliente" data-v="${esc(e.nome)}">
      <td><div class="cell-main"><b>${esc(e.nome)}</b>${e.nome_completo ? `<span class="nm-full">${esc(e.nome_completo)}</span>` : '<span class="nm-pend"><em class="pill pill-amber sm">Nome completo pendente</em></span>'}<span>${esc(fmtTel(e.telefone))}${e.pagador ? ` · ${e.pagador === PROPRIO ? "pago pelo próprio aluno" : "pago por " + esc(e.pagador)}` : ""}</span></div></td>
      <td>${esc(e.instituicao || "—")}</td>
      <td>${e.ordens.length}${e.abertas ? ` <span class="muted small">(${e.abertas} em aberto)</span>` : ""}</td>
      <td>${esc(e.ult?.servico || "—")}</td>
      <td class="r"><b>${money(e.total)}</b></td>
      <td class="r ${e.aberto ? "late-txt" : "muted"}">${money(e.aberto)}</td>
      <td class="r nowrap">${waBtn(e.telefone)}</td></tr>`).join("")}</tbody></table></div>` : empty("Os clientes aparecem aqui quando um orçamento é aceito ou uma ordem é criada.")}
  </div>`;
};
function clienteModal(nome) {
  const e = clientesBase().find((x) => x.nome === nome);
  if (!e) return;
  openModal(`<div class="modal-head"><h3>${esc(e.nome)}</h3><button class="icon-btn" data-act="close-modal">${ic("x")}</button></div>
    <div class="modal-body">
      <p>${e.nome_completo ? `Nome completo: <b>${esc(e.nome_completo)}</b>` : '<span class="pill pill-amber">Nome completo pendente</span>'}${e.pagador ? ` · Quem paga: <b>${esc(e.pagador)}</b>` : ""}</p>
      <p class="muted">${esc(fmtTel(e.telefone))}${e.instituicao ? " · " + esc(e.instituicao) : ""}</p>
      <h4 class="sec-t">Ordens de serviço</h4>
      <table class="tbl">${e.ordens.map((o) => { const pg = pagOS(o); return `<tr data-act="edit-os" data-id="${o.id}"><td class="mono">${esc(o.numero || "")}</td><td>${esc(o.servico)}</td><td>${pill(o.status, "os")}</td><td>${fasePill(pg.fase)}</td><td class="r"><b>${money(pg.total)}</b></td></tr>`; }).join("")}</table>
      ${e.contato && (e.contato.historico || []).length ? `<h4 class="sec-t">Últimas interações</h4>${e.contato.historico.slice(0, 4).map((h) => `<div class="hist-item"><i></i><div><b>${fmtDateTime(h.data)}</b> · ${esc(h.por || "")}<p>${esc(h.nota)}</p></div></div>`).join("")}` : ""}
    </div>
    <div class="modal-foot">${e.contato ? `<button class="btn btn-ghost" data-act="edit-contato" data-id="${e.contato.id}">${ic("edit")}Ficha do contato</button>` : ""}<span class="spacer"></span>
      ${waBtn(e.telefone)}${e.contato ? `<button class="btn btn-primary" data-act="novo-orc" data-contato="${e.contato.id}">${ic("file")}Novo orçamento</button>` : ""}</div>`, "lg");
}

/* ----- Configurações: backup ----- */
const backupLog = () => { try { return JSON.parse(localStorage.getItem("ax_backup_log") || "[]"); } catch { return []; } };
function logBackup(tipo, registros) {
  const log = [{ data: new Date().toISOString(), tipo, registros, por: S.user.nome }, ...backupLog()].slice(0, 60);
  localStorage.setItem("ax_backup_log", JSON.stringify(log));
  if (["Manual", "Antes de restaurar"].includes(tipo)) localStorage.setItem("ax_last_backup", log[0].data);
}
const contarRegistros = (d) => sum(DB.TABLES, (t) => (Array.isArray(d[t]) ? d[t].length : 0));
const isAdmin = () => !!((C.PERFIS || {})[S.user.nome] || {}).admin;
PAGES.backup = () => {
  const B = C.BACKUP || {};
  const log = backupLog();
  const ultManual = log.find((l) => ["Manual", "Antes de restaurar"].includes(l.tipo));
  const ultTeste = log.find((l) => l.tipo === "Teste de restauração");
  const diasManual = ultManual ? -diffDays(ultManual.data.slice(0, 10)) : null;
  const diasTeste = ultTeste ? -diffDays(ultTeste.data.slice(0, 10)) : null;
  const online = DB.mode === "supabase";
  const pol = [
    [online, "Backups guardados por 30 dias", online ? `Automático às ${B.horario || "22h"} (GitHub → Google Drive)` : "Liga quando o banco online estiver configurado"],
    [online && B.google_drive, "Backups mensais guardados por 12 meses", B.google_drive ? "Pasta “mensal” no Google Drive" : "Configure o Google Drive (veja o LEIA-ME)"],
    [true, "Backup completo antes de qualquer restauração", "Feito automaticamente pelo sistema"],
    [online, "Aviso por e-mail se o backup falhar", "O GitHub envia e-mail para a conta dona do repositório"],
    [diasTeste !== null && diasTeste <= 30, "Teste de restauração periódico (mensal)", ultTeste ? `Último teste: ${fmtDateTime(ultTeste.data)}` : "Nenhum teste feito ainda"],
    [diasManual !== null && diasManual <= 7, "Cópia semanal no HD externo", ultManual ? `Último backup manual: ${fmtDateTime(ultManual.data)}` : "Baixe o backup e copie para o HD"],
    [true, "Exportação em Excel/CSV", "Disponível a qualquer momento"],
  ];
  return `
  <div class="page-head"><div><h2>Backup</h2><p>Gerenciamento dos backups do sistema. Os registros comerciais ficam protegidos mesmo se for preciso trocar de hospedagem ou banco.</p></div></div>
  <section class="kpis">
    ${kpi("repeat", "Backup automático", online ? "Ativado" : "Desativado", online ? "green" : "amber", online ? `Às ${B.horario || "22h"}` : "Disponível com o banco online")}
    ${kpi("calendar", "Retenção", "30 dias", "violet", "diários · mensais por 12 meses")}
    ${kpi("inbox", "Destino", B.google_drive ? "Google Drive" : "GitHub", "teal", "cópia criptografada")}
    ${kpi("down", "Backup manual (HD externo)", ultManual ? (diasManual === 0 ? "Hoje" : `há ${diasManual} dia(s)`) : "Nunca", diasManual !== null && diasManual <= 7 ? "green" : "red", "recomendado: semanal")}
  </section>
  <div class="cfg-grid">
    <div class="card">
      <div class="card-head"><h3>Ações</h3></div>
      <div class="stack">
        <button class="action-row" data-act="backup">${ic("down")}<span><b>Realizar backup manual</b><small>Baixa um arquivo .json com todos os dados (copie para o HD externo)</small></span></button>
        <button class="action-row" data-act="excel">${ic("file")}<span><b>Exportar dados em Excel</b><small>Uma planilha .csv por área</small></span></button>
        <button class="action-row" data-act="testar-backup">${ic("check")}<span><b>Testar arquivo de backup</b><small>Confere se o arquivo está íntegro, sem alterar nada</small></span></button>
        <button class="action-row danger" data-act="restaurar">${ic("up")}<span><b>Restaurar backup</b><small>${isAdmin() ? "Exige confirmação de administrador" : "Somente administradores"}</small></span></button>
        ${DB.mode === "local" ? `<button class="action-row danger" data-act="zerar">${ic("trash")}<span><b>Apagar dados de exemplo</b><small>Começar do zero neste navegador</small></span></button>` : ""}
      </div>
      <input type="file" id="restoreFile" accept=".json,application/json" hidden>
    </div>
    <div class="card">
      <div class="card-head"><h3>Política de backup</h3></div>
      <ul class="policy">${pol.map(([ok, t, d]) => `<li class="${ok ? "ok" : ""}">${ic(ok ? "check" : "clock", "sm")}<div><b>${t}</b><small>${d}</small></div></li>`).join("")}</ul>
    </div>
    <div class="card span2">
      <div class="card-head"><h3>Histórico de backups</h3>${B.github_actions_url ? `<a class="link" href="${esc(B.github_actions_url)}" target="_blank" rel="noopener">Ver backups automáticos no GitHub</a>` : ""}</div>
      ${log.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Tipo</th><th class="r">Registros</th><th>Por</th></tr></thead>
      <tbody>${log.map((l) => `<tr><td>${fmtDateTime(l.data)}</td><td>${esc(l.tipo)}</td><td class="r">${l.registros ?? "—"}</td><td>${esc(l.por || "")}</td></tr>`).join("")}</tbody></table></div>` : empty("Nenhum backup manual registrado neste navegador.")}
      <p class="muted small">Este histórico mostra as ações feitas neste navegador. Os backups automáticos diários aparecem no GitHub (aba Actions) e na pasta do Google Drive.</p>
    </div>
  </div>`;
};

/* ----- Configurações: integrações ----- */
PAGES.integracoes = () => {
  const B = C.BACKUP || {};
  const online = DB.mode === "supabase";
  const itens = [
    ["inbox", "Banco de dados (Supabase)", online ? ["green", "Conectado"] : ["amber", "Modo local"], online ? "Dados online, com login da equipe." : "Os dados estão só neste navegador. Preencha SUPABASE_URL e SUPABASE_ANON_KEY no js/config.js."],
    ["calendar", "Google Agenda", ["green", "Ativo"], "Cada ordem tem o botão “Agendar produção”, que abre o Google Agenda de quem está usando o sistema."],
    ["chat", "WhatsApp", ["green", "Ativo"], "Propostas, cobranças, links de visualização e arquivo final abrem prontos no WhatsApp (app ou WhatsApp Web)."],
    ["down", "Google Drive (backup)", B.google_drive ? ["green", "Configurado"] : ["amber", "Pendente"], "Recebe a cópia criptografada diária (30 dias) e mensal (12 meses). A configuração é feita no GitHub, sem expor senhas no site."],
    ["ext", "GitHub Pages (hospedagem)", ["green", "Pronto"], "O site é publicado a partir do repositório. O backup automático também roda no GitHub."],
    ["alert", "Alerta de falha por e-mail", online ? ["green", "Ativo"] : ["gray", "Inativo"], "Se o backup automático falhar, o GitHub envia um e-mail para a conta dona do repositório."],
  ];
  return `
  <div class="page-head"><div><h2>Integrações</h2><p>Serviços conectados ao sistema.</p></div></div>
  <div class="integ">${itens.map(([i, t, [cor, st], d]) => `<div class="card integ-card"><div class="kpi-ic tone-${cor === "gray" ? "violet" : cor}">${ic(i)}</div><div><div class="integ-head"><b>${t}</b><span class="pill pill-${cor}">${st}</span></div><p class="muted small">${d}</p></div></div>`).join("")}</div>
  <p class="muted small">Os passos para ligar o banco online e o Google Drive estão no arquivo LEIA-ME.md.</p>`;
};

/* ----- Configurações: equipe e acessos ----- */
PAGES.equipe = () => {
  const emailDe = (n) => T("equipe").find((r) => r.nome === n)?.email || Object.entries(C.USUARIOS || {}).find(([, v]) => v === n)?.[0] || "";
  return `
  <div class="page-head"><div><h2>Equipe e acessos</h2><p>Quem usa o sistema e o que cada um pode fazer.</p></div></div>
  <div class="card">
    <div class="table-wrap"><table class="tbl"><thead><tr><th>Pessoa</th><th>Cargo</th><th>E-mail de login</th><th>Permissões</th></tr></thead>
    <tbody>${C.EQUIPE.map((n) => { const p = (C.PERFIS || {})[n] || {}; return `<tr>
      <td>${pessoa(p.nome || n)}</td><td>${esc(p.cargo || "Equipe")}</td>
      <td>${emailDe(n) ? esc(emailDe(n)) : `<span class="muted">${DB.mode === "supabase" ? "não vinculado" : "modo local"}</span>`}</td>
      <td>${p.admin ? '<span class="pill pill-violet">Acesso total · restaura backup</span>' : '<span class="pill pill-gray">Uso diário · sem restaurar backup</span>'}</td></tr>`; }).join("")}</tbody></table></div>
  </div>
  <div class="card">
    <div class="card-head"><h3>Como incluir ou alterar alguém</h3></div>
    <ol class="steps-list">
      <li>No Supabase, em <b>Authentication → Users → Add user</b>, crie o e-mail e a senha da pessoa.</li>
      <li>No arquivo <code>js/config.js</code>, inclua o nome em <code>EQUIPE</code> e o cargo em <code>PERFIS</code> (use <code>admin: true</code> para acesso total). O e-mail não vai nesse arquivo, que é público: ele aparece aqui sozinho no primeiro login da pessoa e fica guardado só no banco.</li>
      <li>Para remover o acesso, apague o usuário no Supabase.</li>
    </ol>
  </div>`;
};

function validarBackup(obj) {
  const d = obj?.dados || obj || {};
  const erros = [];
  if (!DB.TABLES.some((t) => Array.isArray(d[t]))) erros.push("O arquivo não tem as tabelas do sistema.");
  DB.TABLES.forEach((t) => {
    if (d[t] !== undefined && !Array.isArray(d[t])) erros.push(`“${t}” está em formato inválido.`);
    const ids = (d[t] || []).map((r) => r.id).filter(Boolean);
    if (new Set(ids).size !== ids.length) erros.push(`“${t}” tem registros duplicados.`);
  });
  (d.pagamentos || []).forEach((p, i) => { if (isNaN(Number(p.valor))) erros.push(`Pagamento ${i + 1} sem valor numérico.`); });
  return { erros: erros.slice(0, 8), total: contarRegistros(d), d };
}
function resumoBackupHTML(obj, v) {
  const nomes = { contatos: "Contatos", orcamentos: "Orçamentos", ordens: "Ordens de serviço", pagamentos: "Lançamentos financeiros", servicos: "Serviços", avisos: "Avisos da equipe" };
  return `<p><b>Arquivo de:</b> ${obj.exportado_em ? fmtDateTime(obj.exportado_em) : "data desconhecida"}</p>
    <table class="tbl mini"><thead><tr><th>Área</th><th class="r">No arquivo</th><th class="r">Atual</th></tr></thead>
    <tbody>${DB.TABLES.map((t) => `<tr><td>${nomes[t]}</td><td class="r">${(v.d[t] || []).length}</td><td class="r muted">${T(t).length}</td></tr>`).join("")}</tbody></table>
    ${v.erros.length ? `<div class="pay-note">${ic("alert")}<span>${v.erros.map(esc).join("<br>")}</span></div>` : `<div class="pay-note ok">${ic("check")}<span>Arquivo íntegro: ${v.total} registros prontos para restaurar.</span></div>`}`;
}
function escolherBackup(cb) {
  const inp = $("#restoreFile");
  inp.value = "";
  inp.onchange = async () => {
    const file = inp.files[0];
    if (!file) return;
    let obj;
    try { obj = JSON.parse(await file.text()); }
    catch { return toast("Não consegui ler o arquivo. Se for um backup automático (.enc), descriptografe antes (veja o LEIA-ME).", "err"); }
    cb(obj, validarBackup(obj));
  };
  inp.click();
}

/* ================= AÇÕES ================= */
function contatoModal(c = {}) {
  const novo = !c.id;
  const data = novo ? { data_cadastro: todayISO(), situacao: "Estudando", ...c } : { ...c, data_cadastro: cadastroDe(c), situacao: c.situacao || "Estudando" };
  let extra = "";
  if (!novo) {
    const x = dadosCliente(c);
    extra = `<div class="cli-resumo">
        <div><span>Última interação</span><b>${fmtDate(x.ult)}</b></div>
        <div><span>Propostas enviadas</span><b>${x.enviadas.length}</b></div>
        <div class="cli-acoes"><button type="button" class="btn btn-ghost sm" data-act="add-inter" data-id="${c.id}">${ic("plus")}Adicionar interação</button>${c.telefone && waLink(c.telefone) ? `<a class="btn btn-ghost sm" href="${waLink(c.telefone)}" target="_blank" rel="noopener">${ic("chat")}Abrir WhatsApp</a>` : ""}</div>
      </div>
      <div class="hist"><h4>Histórico</h4>${x.hist.length ? x.hist.map((h) => `<div class="hist-item ${h.manual !== undefined ? "manual" : ""}"><i></i><div><b>${fmtDate(h.data)}</b>${h.manual !== undefined ? `<button type="button" class="link-btn danger hist-del" data-act="del-inter" data-id="${c.id}" data-k="${h.manual}" title="Remover">${ic("x", "sm")}</button>` : ""}<p>${h.txt}</p></div></div>`).join("") : '<p class="muted small">Ainda sem propostas, ordens ou pagamentos.</p>'}</div>`;
  }
  formModal({
    title: novo ? "Novo cliente" : esc(c.nome), fields: F.contato(), data, size: "lg", extra,
    onSave: (d) => DB.save("contatos", { ...d, ultima_interacao: d.ultima_interacao || todayISO(), historico: d.historico || [] }),
    onDelete: novo ? null : () => DB.remove("contatos", c.id),
  });
}
const TIPOS_INTER = ["Mensagem enviada", "Mensagem recebida", "Ligação", "Reunião", "Outro"];
function interacaoModal(id, voltar) {
  const c = DB.get("contatos", id);
  if (!c) return;
  formModal({
    title: `Adicionar interação · ${esc(c.nome)}`,
    fields: [
      { name: "tipo_inter", label: "Tipo", type: "select", options: TIPOS_INTER },
      { name: "data", label: "Data", type: "date", required: true },
      { name: "nota", label: "Descrição", type: "textarea", full: true, required: true, rows: 3, ph: "Ex.: enviei mensagem perguntando se já tem o tema do TCC" },
    ],
    data: { tipo_inter: "Mensagem enviada", data: todayISO() },
    saveLabel: "Adicionar ao histórico",
    onSave: async (d) => {
      const atual = DB.get("contatos", id);
      await DB.save("contatos", {
        ...atual, ultima_interacao: [atual.ultima_interacao, d.data].filter(Boolean).sort().pop(),
        historico: [{ data: d.data, nota: d.nota.trim(), tipo_inter: d.tipo_inter, por: S.user.nome, tipo: "manual" }, ...(atual.historico || [])],
      });
      if (voltar) setTimeout(() => contatoModal(DB.get("contatos", id)), 0);
    },
  });
}
function orcModal(o = {}, contatoId) {
  const novo = !o.id;
  let d;
  if (novo) {
    const c = contatoId ? DB.get("contatos", contatoId) : null;
    d = { numero: nextNum("orcamentos", "PROP", 1000), responsavel: S.user.nome, status: "Rascunho", validade_dias: 7, condicao: "50/50",
      cliente: c?.nome || "", telefone: c?.telefone || "", contato_id: c?.id || "", curso: c?.curso || "", instituicao: c?.instituicao || "", desconto: "", itens: [], inclusos: "", observacoes: PADRAO_OBS() };
    const s = c && servDef(c.servico);
    if (s) { d.itens = [novoItem(s)]; d.inclusos = inclusosPadrao(s).join("\n"); }
  } else {
    d = { ...o, ...(o.instituicao === undefined ? (([curso, instituicao]) => ({ curso, instituicao }))(partesCurso(o.curso)) : {}), itens: itensOf(o).map((i) => ({ ...i })), inclusos: o.inclusos ?? o.escopo ?? "", observacoes: o.observacoes ?? PADRAO_OBS(), condicao: o.condicao || "50/50" };
  }
  const itens = d.itens;
  const incl = linhas(d.inclusos);
  const servs = T("servicos").slice().sort((a, b) => a.nome.localeCompare(b.nome));
  const f = (x, v) => field(x, v);
  openModal(`<form class="modal-form" novalidate>
    <div class="modal-head"><h3>${novo ? "Novo orçamento" : "Orçamento"} <small>${esc(d.numero)}</small></h3><button type="button" class="icon-btn" data-act="close-modal" aria-label="Fechar">${ic("x")}</button></div>
    <div class="orc-layout">
      <div class="modal-body orc-left">
        <div class="grid-form">
          ${f({ name: "telefone", label: "WhatsApp do cliente", required: true, ph: "(11) 91234-5678" }, d.telefone)}
          ${f({ name: "cliente", label: "Nome do cliente", required: true, ph: "Digite o WhatsApp primeiro" }, d.cliente)}
          <div class="cli-hint full" id="cliHint"></div>
          ${f({ name: "curso", label: "Curso (opcional)", ph: "Ex.: Educação Física" }, d.curso)}
          ${f({ name: "instituicao", label: "Faculdade / instituição (opcional)", ph: "Ex.: UNIP" }, d.instituicao)}
          ${f({ name: "titulo", label: "Título da proposta (opcional)", ph: "Usa o nome do serviço se ficar vazio", full: true }, d.titulo)}
        </div>
        <h4 class="sec-t">Serviços</h4>
        <div id="itens"></div>
        <div class="add-row"><select id="addServ" class="add-serv"><option value="">+ Adicionar serviço da tabela de valores…</option>${servs.map((s) => `<option value="${esc(s.nome)}">${esc(s.nome)} · ${precoLabel(s)}</option>`).join("")}</select>
          <button type="button" class="btn btn-ghost" id="addCustom">${ic("edit")}Item personalizado</button></div>
        <div class="grid-form mt">
          <div class="field full"><span>O que está incluso</span><div id="incl"></div></div>
          <label class="field"><span>Desconto (R$)</span><div class="desc-row"><input name="desconto" type="number" step="0.01" min="0" value="${esc(d.desconto)}"><button type="button" class="chip" data-pct="10">10%</button><button type="button" class="chip" data-pct="12">12%</button><button type="button" class="chip" data-pct="15">15%</button></div></label>
          ${f({ name: "condicao", label: "Condição de pagamento", type: "select", options: [["50/50", "50% de entrada + 50% na entrega"], ["avista", "À vista"], ["outro", "Outra condição"]] }, d.condicao)}
          ${f({ name: "condicao_txt", label: "Descreva a condição", full: true, ph: "Ex.: 3x de R$ 220,00 no cartão" }, d.condicao_txt)}
          ${f({ name: "prazo_entrega", label: "Prazo de entrega (vazio = A combinar)", type: "date" }, d.prazo_entrega)}
          ${f({ name: "validade_dias", label: "Validade da proposta (dias)", type: "number" }, d.validade_dias)}
          ${f({ name: "responsavel", label: "Responsável", type: "select", options: C.EQUIPE }, d.responsavel)}
          ${f({ name: "observacoes", label: "Observações finais (uma por linha)", type: "textarea", full: true, rows: 3 }, d.observacoes)}
        </div>
      </div>
      <aside class="orc-preview">
        <div class="wa-title">${ic("chat")}Prévia da mensagem</div>
        <div class="wa-chat"><div class="wa-bubble" id="waPrev"></div></div>
        <div class="orc-urg" id="orcUrg" hidden></div>
        <div class="orc-total"><span>Total</span><b id="orcTotal"></b></div>
      </aside>
    </div>
    <div class="modal-foot">${novo ? "" : `<button type="button" class="btn btn-ghost danger" id="mDel">${ic("trash")}Excluir</button>`}<button type="button" class="btn btn-urg" id="bUrg" title="Acrescentar taxa de urgência">⚡ <span>Taxa de urgência</span></button><span class="spacer"></span>
      <button type="button" class="btn btn-ghost" data-act="close-modal">Cancelar</button>
      ${!d.status || d.status === "Rascunho" ? `<button type="button" class="btn btn-ghost" id="bDraft">Salvar como rascunho</button>` : ""}
      <button type="button" class="btn btn-primary" id="bSave" title="Registra o orçamento como feito e já copia o texto">${ic("check")}Salvar</button>
      <button type="button" class="btn btn-ghost" id="bCopy">${ic("copy")}Copiar texto</button></div>
    <div class="urg-pop" id="urgPop" hidden></div>
    ${datalists()}
  </form>`, "xl");

  const form = $("#modal-root form");
  const el = form.elements;
  let urg = d.urgencia?.pct ? { ...d.urgencia } : null;
  const val = () => ({ ...d, ...Object.fromEntries(new FormData(form)), itens, urgencia: urg, inclusos: incl.map((l) => l.trim()).filter(Boolean).join("\n") });
  const renderIncl = () => {
    $("#incl").innerHTML = incl.map((l, i) => `<div class="inc-row"><span class="inc-ck">${ic("check", "sm")}</span><input data-inc="${i}" value="${esc(l)}" placeholder="Descreva o item incluso"><button type="button" class="icon-btn" data-rminc="${i}" title="Remover">${ic("x")}</button></div>`).join("")
      + `<button type="button" class="btn btn-ghost sm add-inc" id="addInc">${ic("plus")}Adicionar item incluso</button>`;
  };
  const mergeIncl = (lista) => lista.forEach((l) => { if (!incl.includes(l)) incl.push(l); });
  const renderItens = () => {
    $("#itens").innerHTML = itens.length ? itens.map((it, i) => {
      const s = servDef(it.servico);
      const cb = cobrancaDe(s);
      const un = cb === "pagina" ? "páginas" : cb === "unidade" ? (s.unidade || "unid.") : "qtd";
      return `<div class="item-row" data-i="${i}">
        <div class="ir-main">${it.custom ? `<input class="ir-name" data-f="servico" value="${esc(it.servico)}" placeholder="Descreva a atividade personalizada">` : `<b>${esc(it.servico)}</b>`}<input data-f="detalhe" value="${esc(it.detalhe || "")}" placeholder="Detalhe (opcional), ex.: 1º semestre"></div>
        <label class="ir-num"><input type="number" min="1" step="1" data-f="qtd" value="${esc(it.qtd)}"><span>${esc(un)}</span></label>
        <label class="ir-num"><input type="number" min="0" step="0.01" data-f="unit" value="${esc(it.unit)}"><span>${cb === "pagina" ? "R$/pág." : cb === "unidade" ? "R$ cada" : "R$"}</span></label>
        <b class="ir-sub">${money((Number(it.qtd) || 0) * (Number(it.unit) || 0))}</b>
        <button type="button" class="icon-btn" data-rm="${i}" title="Remover">${ic("x")}</button>
      </div>`;
    }).join("") : `<div class="item-empty">Escolha abaixo um serviço da tabela de valores.</div>`;
  };
  const refresh = () => {
    const v = val();
    $("#waPrev").innerHTML = waHTML(propostaTxt(v));
    $("#orcTotal").textContent = money(totalOrc(v));
    const tx = taxaUrg(v);
    $("#orcUrg").hidden = !tx;
    $("#orcUrg").innerHTML = tx ? `<span>⚡ Urgência +${urg.pct}%</span><b>+ ${money(tx)}</b>` : "";
    $("#bUrg").classList.toggle("on", !!urg);
    $("#bUrg span").textContent = urg ? `Urgência +${urg.pct}%` : "Taxa de urgência";
    el.condicao_txt.closest(".field").style.display = el.condicao.value === "outro" ? "" : "none";
  };
  renderItens(); renderIncl(); refresh();

  // formulário da taxa de urgência
  const pop = $("#urgPop");
  let tmp = null;
  const pintarUrg = () => {
    const c = URG_CONDS.find((x) => x.id === tmp.cond) || URG_CONDS[1];
    const base = subtotalOrc({ itens }), tx = Math.round(base * tmp.pct) / 100;
    pop.innerHTML = `<div class="urg-card" role="dialog" aria-label="Taxa de urgência">
      <div class="modal-head"><h3>⚡ Taxa de urgência</h3><button type="button" class="icon-btn" data-urg="fechar" aria-label="Fechar">${ic("x")}</button></div>
      <div class="urg-body">
        <p class="muted small">Use quando o cliente precisa receber antes do prazo normal. A taxa aparece separada na proposta, para o cliente entender a diferença de valor.</p>
        <h4 class="sec-t">Condição de entrega</h4>
        <div class="urg-opts">${URG_CONDS.map((x) => `<button type="button" class="urg-opt ${x.id === c.id ? "on" : ""}" data-ucond="${x.id}">
          <span class="uo-top"><b>${x.nome}</b><em>${x.sug[0]}% a ${x.sug[1]}%</em></span><small>${x.desc}</small><span class="uo-q">${x.quando}</span></button>`).join("")}</div>
        <h4 class="sec-t">Acréscimo</h4>
        <div class="urg-pcts">${URG_PCTS.map((p) => `<button type="button" class="chip ${p === tmp.pct ? "on" : ""} ${p >= c.sug[0] && p <= c.sug[1] ? "sug" : ""}" data-upct="${p}">${p}%</button>`).join("")}<span class="muted small">sugerido para esta condição: ${c.sug[0]}% a ${c.sug[1]}%</span></div>
        <label class="field urg-prazo"><span>Seu prazo padrão (aparece na proposta)</span><input id="urgPrazo" value="${esc(tmp.prazo_padrao || "")}" placeholder="Ex.: 7 dias úteis"></label>
        <div class="urg-calc"><div><span>Valor do serviço</span><b>${money(base)}</b></div><div><span>Taxa de urgência (+${tmp.pct}%)</span><b>+ ${money(tx)}</b></div><div class="t"><span>Valor com urgência</span><b>${money(base + tx)}</b></div></div>
        <p class="muted small urg-dica">Se o pedido também for mais complexo que o normal, ajuste primeiro o valor do serviço e só depois aplique a urgência. O desconto, se houver, é aplicado depois.</p>
      </div>
      <div class="modal-foot">${urg ? `<button type="button" class="btn btn-ghost danger" data-urg="remover">Remover taxa</button>` : ""}<span class="spacer"></span>
        <button type="button" class="btn btn-ghost" data-urg="fechar">Cancelar</button>
        <button type="button" class="btn btn-urg on" data-urg="aplicar">Aplicar taxa</button></div>
    </div>`;
  };
  $("#bUrg").onclick = () => {
    if (!itens.length) { toast("Adicione um serviço antes da taxa de urgência", "err"); return; }
    tmp = urg ? { ...urg } : { cond: "apertado", pct: 40, prazo_padrao: C.PROPOSTA?.prazo_padrao || "7 dias úteis" };
    pintarUrg(); pop.hidden = false;
  };
  pop.addEventListener("input", (e) => { if (e.target.id === "urgPrazo") tmp.prazo_padrao = e.target.value; });
  pop.addEventListener("click", (e) => {
    e.stopPropagation();
    const cd = e.target.closest("[data-ucond]"), pc = e.target.closest("[data-upct]"), ac = e.target.closest("[data-urg]")?.dataset.urg;
    if (cd) { tmp.cond = cd.dataset.ucond; const c = URG_CONDS.find((x) => x.id === tmp.cond); if (tmp.pct < c.sug[0] || tmp.pct > c.sug[1]) tmp.pct = c.sug[0]; pintarUrg(); }
    if (pc) { tmp.pct = Number(pc.dataset.upct); pintarUrg(); }
    if (ac === "fechar") pop.hidden = true;
    if (ac === "remover") { urg = null; pop.hidden = true; refresh(); toast("Taxa de urgência removida"); }
    if (ac === "aplicar") { urg = { ...tmp, prazo_padrao: (tmp.prazo_padrao || "").trim() }; pop.hidden = true; refresh(); }
    if (e.target === pop && downAlvo === pop) pop.hidden = true;
  });

  $("#addServ").onchange = (e) => {
    const s = servDef(e.target.value);
    e.target.value = "";
    if (!s) return;
    itens.push(novoItem(s));
    mergeIncl(inclusosPadrao(s));
    renderItens(); renderIncl(); refresh();
  };
  $("#addCustom").onclick = () => {
    itens.push({ servico: "", custom: true, detalhe: "", qtd: 1, unit: 0 });
    renderItens(); refresh();
    [...document.querySelectorAll("#itens .ir-name")].pop()?.focus();
  };
  form.addEventListener("input", (e) => {
    if (e.target.dataset.inc !== undefined) incl[e.target.dataset.inc] = e.target.value;
    const row = e.target.closest(".item-row");
    if (row && e.target.dataset.f) {
      const it = itens[row.dataset.i];
      it[e.target.dataset.f] = ["detalhe", "servico"].includes(e.target.dataset.f) ? e.target.value : Number(e.target.value);
      row.querySelector(".ir-sub").textContent = money((Number(it.qtd) || 0) * (Number(it.unit) || 0));
    }
    refresh();
  });
  form.addEventListener("change", refresh);
  form.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-rm]");
    if (rm) {
      const [tirado] = itens.splice(Number(rm.dataset.rm), 1);
      const st = !tirado.custom && servDef(tirado.servico);
      if (!itens.length) incl.length = 0;
      else if (st) {
        const ainda = new Set(itens.flatMap((x) => { const sx = !x.custom && servDef(x.servico); return sx ? inclusosPadrao(sx) : []; }));
        const sai = inclusosPadrao(st).filter((l) => !ainda.has(l));
        for (let k = incl.length - 1; k >= 0; k--) if (sai.includes(incl[k])) incl.splice(k, 1);
      }
      renderItens(); renderIncl(); refresh();
    }
    const rmi = e.target.closest("[data-rminc]");
    if (rmi) { incl.splice(Number(rmi.dataset.rminc), 1); renderIncl(); refresh(); }
    if (e.target.closest("#addInc")) { incl.push(""); renderIncl(); [...document.querySelectorAll("#incl input")].pop().focus(); }
    const pct = e.target.closest("[data-pct]");
    if (pct) { el.desconto.value = (Math.round(subtotalOrc({ itens }) * Number(pct.dataset.pct)) / 100).toFixed(2); refresh(); }
  });
  const acharCliente = (tel) => {
    const c = T("contatos").find((x) => mesmoTel(x.telefone, tel));
    if (c) return { nome: c.nome, contato: c, curso: c.curso || "", inst: c.instituicao || "" };
    const o = [...T("ordens"), ...T("orcamentos")].find((x) => mesmoTel(x.telefone, tel));
    if (!o) return null;
    const [cu, ins] = o.instituicao !== undefined && o.curso !== undefined ? [o.curso || "", o.instituicao || ""] : partesCurso(o.curso || o.instituicao);
    return { nome: o.cliente, curso: cu, inst: ins };
  };
  let autoNome = false;
  const identificar = (focar) => {
    const k = telKey(el.telefone.value);
    const hint = (cls, txt) => { $("#cliHint").className = "cli-hint full " + cls; $("#cliHint").innerHTML = txt; };
    if (k.length < 10) {
      if (autoNome) { el.cliente.value = ""; d.contato_id = ""; autoNome = false; }
      el.cliente.readOnly = !el.cliente.value;
      el.cliente.placeholder = "Digite o WhatsApp primeiro";
      hint("", "Digite o WhatsApp: o sistema verifica se a pessoa já está cadastrada.");
    } else {
      const achado = acharCliente(el.telefone.value);
      if (achado) {
        el.cliente.value = achado.nome; el.cliente.readOnly = true; autoNome = true;
        d.contato_id = achado.contato?.id || "";
        if (!el.curso.value && achado.curso) el.curso.value = achado.curso;
        if (!el.instituicao.value && achado.inst) el.instituicao.value = achado.inst;
        const n = T("orcamentos").filter((x) => x.id !== d.id && mesmoTel(x.telefone, el.telefone.value)).length;
        hint("ok", `${ic("check", "sm")}<span><b>Cliente já cadastrado.</b> ${achado.contato ? `${esc(achado.contato.situacao || "Estudando")}.` : ""} ${n ? `${n} proposta${n > 1 ? "s" : ""} anterior${n > 1 ? "es" : ""}.` : ""}</span>`);
      } else {
        if (autoNome) { el.cliente.value = ""; d.contato_id = ""; autoNome = false; }
        el.cliente.readOnly = false; el.cliente.placeholder = "Nome do cliente novo";
        hint("new", `${ic("plus", "sm")}<span><b>Cliente novo.</b> Preencha o nome: ele será cadastrado em Leads e contatos ao salvar.</span>`);
        if (focar) el.cliente.focus();
      }
    }
    refresh();
  };
  el.telefone.addEventListener("input", () => identificar(false));
  el.telefone.addEventListener("change", () => identificar(true));
  identificar(false);
  $("#bCopy").onclick = async () => { try { await navigator.clipboard.writeText(propostaTxt(val())); toast("Texto copiado! É só colar no WhatsApp."); } catch { toast("Não foi possível copiar", "err"); } };

  const salvar = async (modo) => {
    const enviar = modo !== "rascunho";
    const v = val();
    if (telKey(v.telefone).length < 10) { toast("Informe o WhatsApp do cliente com DDD", "err"); el.telefone.focus(); return; }
    if (!String(v.cliente || "").trim()) { toast("Preencha o nome do cliente", "err"); el.cliente.focus(); return; }
    if (!itens.length) { toast("Adicione ao menos um serviço", "err"); $("#addServ").focus(); return; }
    if (itens.some((i) => !String(i.servico || "").trim())) { toast("Descreva o item personalizado", "err"); return; }
    const rec = { ...v, desconto: Number(v.desconto) || 0, validade_dias: Number(v.validade_dias) || 7, itens, valor: subtotalOrc({ itens }), servico: tituloOrc(v) };
    const primeiroEnvio = enviar && (!rec.status || rec.status === "Rascunho");
    if (!enviar) rec.status = "Rascunho";
    if (primeiroEnvio) { rec.status = "Enviado"; rec.enviado_em = todayISO(); rec.created_at = new Date().toISOString(); }
    try {
      if (!rec.contato_id && !T("contatos").some((x) => mesmoTel(x.telefone, rec.telefone))) {
        const novoC = await DB.save("contatos", { nome: rec.cliente.trim(), telefone: rec.telefone, curso: (rec.curso || "").trim(), instituicao: (rec.instituicao || "").trim(), situacao: "Estudando", data_cadastro: todayISO(), servico: tituloOrc(rec), origem: "WhatsApp", status: "Em atendimento", responsavel: rec.responsavel, ultima_interacao: todayISO(), historico: [{ data: new Date().toISOString(), nota: `Cadastrado pelo orçamento ${rec.numero}.`, por: S.user.nome }] });
        rec.contato_id = novoC.id;
      } else {
        // cliente já cadastrado: completa curso e faculdade que ainda estiverem em branco
        const cc = (rec.contato_id && DB.get("contatos", rec.contato_id)) || T("contatos").find((x) => mesmoTel(x.telefone, rec.telefone));
        const falta = cc && { ...(!cc.curso && rec.curso?.trim() ? { curso: rec.curso.trim() } : {}), ...(!cc.instituicao && rec.instituicao?.trim() ? { instituicao: rec.instituicao.trim() } : {}) };
        if (falta && Object.keys(falta).length) await DB.save("contatos", { ...cc, ...falta });
      }
      const saved = await DB.save("orcamentos", rec);
      if (primeiroEnvio) await agendarRetorno(saved, 2, `Retorno da proposta ${saved.numero}`, "Orçamento enviado", `Proposta ${saved.numero} enviada (${money(totalOrc(saved))}).`);
      if (enviar) {
        let copiou = true;
        try { await navigator.clipboard.writeText(propostaTxt(saved)); } catch { copiou = false; }
        toast(copiou ? "Orçamento salvo e texto copiado: é só colar no WhatsApp" : "Orçamento salvo");
      } else toast("Rascunho salvo");
      closeModal(); render();
    } catch (err) { toast("Não foi possível salvar: " + err.message, "err"); }
  };
  $("#bSave").onclick = () => salvar("final");
  if ($("#bDraft")) $("#bDraft").onclick = () => salvar("rascunho");
  form.onsubmit = (e) => { e.preventDefault(); salvar(!d.status || d.status === "Rascunho" ? "rascunho" : "final"); };
  if (!novo) $("#mDel").onclick = async () => {
    if (!confirm("Excluir este orçamento? Essa ação não pode ser desfeita.")) return;
    await DB.remove("orcamentos", o.id); closeModal(); render(); toast("Excluído");
  };
}
function inclusosPadrao(s) {
  const escrito = s.trabalho_escrito === "sim" ? C.PROPOSTA?.inclusos_trabalho_escrito || [] : [];
  return [...linhas(s.inclusos ?? s.descricao), ...escrito];
}
function novoItem(s) {
  const cb = cobrancaDe(s);
  return { servico: s.nome, detalhe: "", qtd: Number(s.qtd_padrao) || (cb === "pagina" ? 15 : 1), unit: Number(s.valor) || 0 };
}
async function aprovar(id) {
  const o = DB.get("orcamentos", id);
  if (!o) return;
  const total = totalOrc(o);
  const meio = o.condicao === "50/50" || !o.condicao;
  const ent = Math.round(total * 50) / 100;
  const parcelas = meio
    ? [{ valor: ent, vencimento: todayISO(), d: "entrada (50%)" }, { valor: Math.round((total - ent) * 100) / 100, vencimento: o.prazo_entrega || addDays(todayISO(), 30), d: "saldo na entrega (50%)" }]
    : [{ valor: total, vencimento: todayISO(), d: o.condicao === "avista" ? "pagamento à vista" : "pagamento" }];
  const c0 = T("contatos").find((x) => x.id === o.contato_id || x.nome === o.cliente);
  formModal({
    title: `Aceitar ${esc(o.numero)} e criar O.S.`,
    saveLabel: "Confirmar e criar O.S.",
    data: { pagador: c0?.pagador === PROPRIO ? "" : c0?.pagador || "", nome_completo: c0?.nome_completo || "" },
    fields: [
      { type: "html", html: `<div class="pay-note ok">${ic("check")}<span><b>${esc(o.cliente)}</b> · ${money(total)}<br>Vai criar a demanda na Produção e ${parcelas.length === 2 ? `2 parcelas de ${money(ent)} (entrada e entrega)` : `1 lançamento de ${money(total)}`} no Financeiro.</span></div>` },
      { type: "sec", label: "Confirme os nomes", hint: "o nome curto continua o mesmo no sistema" },
      { name: "nome_completo", label: "Quem é o cliente (nome completo do aluno)", full: true, ph: "Ex.: Ana Paula Ferreira Souza" },
      { type: "html", html: `<div class="field"><span>Quem pagou</span><div class="pg-tipo">${[PROPRIO, "Outra pessoa"].map((t, i) => `<label class="chip ${(c0?.pagador && c0.pagador !== PROPRIO ? i === 1 : i === 0) ? "on" : ""}"><input type="radio" name="pagador_tipo" value="${t}" ${(c0?.pagador && c0.pagador !== PROPRIO ? i === 1 : i === 0) ? "checked" : ""}>${t}</label>`).join("")}</div></div>` },
      { name: "pagador", label: "Nome de quem pagou", ph: "Ex.: Maria Souza (mãe)" },
    ],
    onSave: (f) => criarOS(o, total, ent, parcelas, f.pagador_tipo === "Outra pessoa" ? (f.pagador || "").trim() : PROPRIO, (f.nome_completo || "").trim()),
  });
  const form = $("#modal-root form");
  const inpPag = form.elements.pagador, campo = inpPag.closest(".field");
  const sync = () => {
    const outra = form.querySelector("[name=pagador_tipo]:checked")?.value === "Outra pessoa";
    campo.hidden = !outra;
    form.querySelectorAll(".pg-tipo .chip").forEach((l) => l.classList.toggle("on", l.querySelector("input").checked));
    if (outra && document.activeElement?.name === "pagador_tipo") inpPag.focus();
  };
  form.querySelectorAll("[name=pagador_tipo]").forEach((r) => (r.onchange = sync));
  sync();
  setTimeout(() => form.elements.nome_completo.focus(), 40);
}
const PROPRIO = "O próprio aluno";
async function criarOS(o, total, ent, parcelas, pagador, nomeCompleto) {
  try {
    const os = await DB.save("ordens", {
      numero: nextNum("ordens", "OS", 1000), cliente: o.cliente, telefone: o.telefone, servico: tituloOrc(o), instituicao: contatoDaOS(o)?.instituicao || o.instituicao || "", curso: contatoDaOS(o)?.curso || o.curso || "",
      responsavel: o.responsavel || S.user.nome, data_fechamento: todayISO(), prazo: o.prazo_entrega || addDays(todayISO(), 15), status: "Aguardando pagamento de entrada",
      nome_completo: nomeCompleto, pagador, valor: total, obs: [taxaUrg(o) ? `⚡ URGENTE: ${urgCond(o)?.nome || "taxa de urgência"} (+${o.urgencia.pct}%)` : "", itensOf(o).map(itemLabel).join("\n"), linhas(o.inclusos ?? o.escopo).map((l) => "• " + l).join("\n")].filter(Boolean).join("\n\n"), orcamento_id: o.id,
    });
    for (const p of parcelas) {
      await DB.save("pagamentos", { cliente: o.cliente, telefone: o.telefone, valor: p.valor, vencimento: p.vencimento, descricao: `${os.numero} · ${p.d}`, ordem_id: os.id, forma: "PIX" });
    }
    await DB.save("orcamentos", { ...o, status: "Aceito", aceito_em: todayISO(), motivo_perda: "", perda_detalhe: "" });
    const c = T("contatos").find((x) => x.id === o.contato_id || x.nome === o.cliente);
    if (c) await DB.save("contatos", { ...c, ...(nomeCompleto ? { nome_completo: nomeCompleto } : {}), ...(pagador ? { pagador } : {}), status: "Fechado", proximo_retorno: "", ultima_interacao: todayISO(), historico: [{ data: new Date().toISOString(), nota: `Orçamento ${o.numero} aceito (${money(total)}).`, por: S.user.nome }, ...(c.historico || [])] });
    setTimeout(() => toast(`${o.numero} aceito! ${os.numero} criada na Produção e parcelas no Financeiro.`), 50);
  } catch (err) { throw err; }
}
function osModal(o = {}) {
  const novo = !o.id;
  const data = novo ? { numero: nextNum("ordens", "OS", 1000), responsavel: S.user.nome, status: "Aguardando início", data_fechamento: todayISO() } : { ...o, data_fechamento: fechamentoOS(o) };
  if (novo && !T("ordens").length) data.numero = "OS-1001";
  setTimeout(() => {
    const form = $("#modal-root form");
    form?.addEventListener("change", async (e) => {
      const k = e.target.dataset?.ck;
      if (!k) return;
      const item = e.target.closest(".ck-item");
      item.classList.toggle("on", e.target.checked);
      const n = form.querySelectorAll("[data-ck]:checked").length;
      form.querySelector(".ck-count").textContent = `${n}/${CHECK_OS.length}`;
      if (novo) return;
      const atual = DB.get("ordens", o.id);
      const ck = { ...(atual.checklist || {}) };
      if (e.target.checked) ck[k] = { em: todayISO(), por: S.user.nome }; else delete ck[k];
      await DB.save("ordens", { ...atual, checklist: ck });
      render();
    });
  }, 0);
  formModal({
    title: novo ? "Nova ordem de serviço" : `${esc(o.numero || "Demanda")} · ${esc(o.cliente)}`, fields: F.os(), data, size: "lg",
    extra: novo ? "" : `<div class="modal-actions"><a class="btn btn-ghost sm" href="${gcalLink(o)}" target="_blank" rel="noopener">${ic("calendar")}Agendar produção no Google Agenda</a>${o.link_visualizacao ? `<a class="btn btn-ghost sm" href="${esc(o.link_visualizacao)}" target="_blank" rel="noopener">${ic("ext")}Abrir link de visualização</a>` : ""}${waBtn(o.telefone)}</div>${pagamentosBox(o)}${cobBox(o)}${pvBoxOS(o)}`,
    onSave: async (d) => {
      const antes = (novo ? {} : DB.get("ordens", o.id)?.checklist) || {};
      d.checklist = Object.fromEntries(CHECK_OS.filter(([k]) => d["ck_" + k]).map(([k]) => [k, antes[k] || { em: todayISO(), por: S.user.nome }]));
      CHECK_OS.forEach(([k]) => delete d["ck_" + k]);
      if (!novo && d.status !== o.status) { await DB.save("ordens", { ...d, status: o.status }); setTimeout(() => mudarEtapa(o.id, d.status), 0); return; }
      return DB.save("ordens", d);
    },
    onDelete: novo ? null : () => DB.remove("ordens", o.id),
  });
}
function pagModal(p = {}) {
  const os = p.ordem_id ? DB.get("ordens", p.ordem_id) : null;
  const doOS = !!os && !p.id;
  const abertas = T("ordens").filter((o) => o.status !== "Finalizado" && pagOS(o).falta > 0).sort((a, b) => numOS(b) - numOS(a));
  let fields = F.pag();
  if (doOS) fields = fields.filter((f) => !["cliente", "telefone"].includes(f.name));
  else if (!p.id) fields = [{ name: "ordem_id", label: "Ordem de serviço (opcional)", type: "select", full: true, options: [["", "Sem O.S. (lançamento avulso)"], ...abertas.map((o) => [o.id, `${o.numero} · ${o.cliente} · falta ${money(pagOS(o).falta)}`])] }, ...fields];
  formModal({
    title: doOS ? `Lançar pagamento · ${esc(os.numero || "")} · ${esc(os.cliente)}` : p.id ? "Lançamento" : "Novo lançamento",
    fields,
    data: p.id ? p : { vencimento: todayISO(), forma: "PIX", ...p },
    extra: doOS ? `<p class="muted small">Total da O.S.: ${money(pagOS(os).total)} · já recebido ${money(pagOS(os).pago)}. Preencha "Pago em" se o valor já entrou; deixe vazio para lançar como a receber.</p>` : "",
    onSave: async (d) => {
      if (!d.ordem_id) delete d.ordem_id;
      const r = await DB.save("pagamentos", d);
      if (r.ordem_id && r.pago_em) setTimeout(() => posPagamento(r.ordem_id), 0);
    },
    onDelete: p.id ? () => DB.remove("pagamentos", p.id) : null,
  });
  const form = $("#modal-root form");
  form.elements.ordem_id?.addEventListener("change", (e) => {
    const o = DB.get("ordens", e.target.value);
    if (!o) return;
    const pg = pagOS(o);
    form.elements.cliente.value = o.cliente || "";
    form.elements.telefone.value = fmtTel(o.telefone);
    form.elements.descricao.value = `${o.numero} · ${pg.pago ? "pagamento" : "entrada"}`;
    form.elements.valor.value = pg.falta || "";
  });
}
const servicoModal = (s = {}, copia = false) => formModal({
  title: s.id ? `Editar serviço · ${esc(s.nome)}` : copia ? "Novo serviço (cópia)" : "Novo serviço", fields: F.servico(), data: s.id || copia ? s : { cobranca: "fixo", trabalho_escrito: "nao" },
  extra: `<p class="muted small">Por página: o valor é de cada página e o orçamento já sugere o nº de páginas padrão. Por unidade: valor de cada item (ex.: cada apresentação).</p>`,
  onSave: (d) => DB.save("servicos", d), onDelete: s.id ? () => DB.remove("servicos", s.id) : null,
});

function download(name, content, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function toCSV(rows) {
  if (!rows.length) return "";
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r)))].filter((k) => k !== "historico");
  const cell = (v) => { const s = typeof v === "object" && v !== null ? JSON.stringify(v) : String(v ?? ""); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return "\ufeff" + [keys.join(";"), ...rows.map((r) => keys.map((k) => cell(r[k])).join(";"))].join("\n");
}

const ACT = {
  "close-modal": closeModal,
  "close-modal-bg": (d, el, e) => { if (e.target === el && downAlvo === el) closeModal(); },
  go: (d) => (location.hash = "#/" + d.v),
  "go-minhas": () => { S.f.prodResp = S.user.nome; S.f.prodEtapa = "abertas"; location.hash = "#/producao"; render(); },
  tab: (d) => { S.tabs[d.page] = d.v; render(); },
  etapa: (d) => { S.f.prodEtapa = S.f.prodEtapa === d.v && d.v !== "abertas" ? "abertas" : d.v; render(); },
  "limpar-filtros": () => { Object.assign(S.f, { prodEtapa: "abertas", prodResp: "", prodServ: "", prodPrazo: "", prodPag: "" }); S.q.producao = ""; render(); },
  menu: () => document.body.classList.toggle("nav-open"),
  "novo-contato": () => contatoModal(),
  "cli-pend": () => { S.cliPend = !S.cliPend; render(); },
  "meta-fat": async (d) => {
    const ano = d.ano, atual = metaFat(ano);
    const r = prompt(`Meta de faturamento de ${ano} (R$). Deixe em branco para tirar a meta.`, atual ? String(atual).replace(".", ",") : "");
    if (r === null) return;
    const v = Number(r.replace(/[^\d,]/g, "").replace(",", ".")) || 0;
    const c = cfgSis() || { tipo: "config" };
    await DB.save("equipe", { ...c, metas: { ...(c.metas || {}), [ano]: v || undefined } });
    render(); toast(v ? `Meta de ${ano}: ${money(v)}` : "Meta removida");
  },
  "edit-contato": (d) => contatoModal(DB.get("contatos", d.id)),
  interacao: (d) => interacaoModal(d.id),
  "add-inter": (d) => interacaoModal(d.id, true),
  "del-inter": async (d) => {
    if (!confirm("Remover esta interação do histórico?")) return;
    const c = DB.get("contatos", d.id);
    await DB.save("contatos", { ...c, historico: (c.historico || []).filter((_, k) => k !== Number(d.k)) });
    contatoModal(DB.get("contatos", d.id)); toast("Interação removida");
  },
  "novo-orc": (d) => orcModal({}, d.contato),
  "edit-orc": (d) => orcModal(DB.get("orcamentos", d.id)),
  "ver-proposta": (d) => orcModal(DB.get("orcamentos", d.id)),
  aprovar: (d) => aprovar(d.id),
  decidir: (d) => decidir(d.id, d.v),
  adiar: async (d) => {
    const o = DB.get("orcamentos", d.id);
    const novo = addDays(todayISO(), Number(d.d));
    await DB.save("orcamentos", { ...o, proximo_retorno: novo });
    toast(`Retorno de ${o.cliente} adiado para ${fmtDateFull(novo)}`); render();
  },
  "retorno-orc": (d) => retornoModal(d.id),
  "copiar-proposta": async (d) => { try { await navigator.clipboard.writeText(propostaTxt(DB.get("orcamentos", d.id))); toast("Texto copiado! É só colar no WhatsApp."); } catch { toast("Não foi possível copiar", "err"); } },
  print: () => { document.body.classList.add("printing"); window.print(); setTimeout(() => document.body.classList.remove("printing"), 500); },
  "nova-os": () => osModal(),
  "edit-os": (d) => osModal(DB.get("ordens", d.id)),
  "novo-pag": () => pagModal(),
  "edit-pag": (d) => pagModal(DB.get("pagamentos", d.id)),
  pagar: (d) => registrarPagamento(d.id),
  "receber-os": (d) => receberOS(d.id),
  "cob-add": (d) => cobModal({ oid: d.oid, pid: d.pid }),
  "cob-del": (d) => cobApagar(d),
  "ver-arquivadas": () => { S.f.prodView = "arquivo"; render(); window.scrollTo(0, 0); },
  "arq-sem": (d) => { S.f.arqSem = d.v; render(); },
  "prod-view": (d) => { S.f.prodView = d.v; if (d.v !== "arquivo") localStorage.setItem("ax_prodview", d.v); render(); },
  "fin-view": (d) => { S.f.finView = d.v; render(); },
  "fin-xlsx": () => planilhaFinanceiro(),
  "pv-novo": () => pvBuscar(),
  "osrel-xlsx": () => planilhaRelOS(),
  "orcrel-xlsx": () => planilhaRelOrc(),
  "pv-escolher": (d) => { closeModal(); chamadoNovoModal(d.id); },
  "pv-os": (d) => { closeModal(); chamadoNovoModal(d.id); },
  "pv-abrir": (d) => { closeModal(); chamadoModal(d.oid, d.id); },
  "pv-abrir-os": (d) => { closeModal(); osModal(DB.get("ordens", d.id)); },
  "pv-nota": async (d) => {
    const t = $("#pvNota").value.trim();
    if (!t) { toast("Escreva a atualização primeiro", "err"); $("#pvNota").focus(); return; }
    await pvAtualizar(d.oid, d.id, {}, t); render(); chamadoModal(d.oid, d.id); toast("Atualização registrada");
  },
  "pv-status": async (d) => {
    const t = $("#pvNota")?.value.trim() || "";
    const patch = { status: d.v };
    let txt;
    if (d.v === "Resolvido") { Object.assign(patch, { resolvido_em: new Date().toISOString(), resolvido_por: S.user.nome, resolucao: t }); txt = "Marcado como resolvido." + (t ? " " + t : ""); }
    else if (d.v === "Em andamento") txt = "Atendimento iniciado." + (t ? " " + t : "");
    else { Object.assign(patch, { resolvido_em: "", resolvido_por: "", resolucao: "" }); txt = "Chamado reaberto." + (t ? " " + t : ""); }
    await pvAtualizar(d.oid, d.id, patch, txt); render(); chamadoModal(d.oid, d.id);
    toast(d.v === "Resolvido" ? "Chamado resolvido · quem abriu foi avisado" : d.v === "Em andamento" ? "Atendimento iniciado" : "Chamado reaberto");
  },
  "novo-desp": () => despModal(),
  "novo-traf": () => trafModal(),
  "edit-desp": (d) => despModal(DB.get("despesas", d.id)),
  "pagar-desp": (d) => pagarDespesa(d.id),
  "novo-inv": () => invModal(),
  "edit-inv": (d) => invModal(DB.get("equipe", d.id)),
  "comprar-inv": (d) => comprarInv(d.id),
  "novo-servico": () => servicoModal(),
  "edit-servico": (d) => servicoModal(DB.get("servicos", d.id)),
  "dup-servico": (d) => { const sv = DB.get("servicos", d.id); servicoModal({ ...sv, id: undefined, created_at: undefined, nome: sv.nome + " (cópia)" }, true); },
  "del-servico": async (d) => {
    const sv = DB.get("servicos", d.id);
    if (!confirm(`Excluir o serviço "${sv.nome}" da tabela?\nOrçamentos já feitos não são alterados.`)) return;
    await DB.remove("servicos", d.id); toast("Serviço excluído"); render();
  },
  reajuste: () => formModal({
    title: "Reajustar preços",
    fields: [
      { name: "pct", label: "Reajuste (%) — use negativo para reduzir", type: "text", required: true, ph: "Ex.: 10" },
      { name: "alvo", label: "Aplicar em", type: "select", options: [["todos", "Todos os serviços"], ["pagina", "Só cobrança por página"], ["unidade", "Só cobrança por unidade"], ["fixo", "Só valor fixo"]] },
    ],
    data: { alvo: "todos" },
    extra: `<p class="muted small">Os valores são arredondados para centavos. Orçamentos já enviados não mudam.</p>`,
    saveLabel: "Aplicar reajuste",
    onSave: async (d) => {
      const pct = Number(String(d.pct).replace(",", "."));
      if (!pct || !isFinite(pct)) throw new Error("Informe um percentual válido");
      const alvo = T("servicos").filter((sv) => d.alvo === "todos" || cobrancaDe(sv) === d.alvo);
      if (!confirm(`Aplicar ${pct > 0 ? "+" : ""}${pct}% em ${alvo.length} serviço(s)?`)) throw new Error("Reajuste cancelado");
      for (const sv of alvo) await DB.save("servicos", { ...sv, valor: Math.round((Number(sv.valor) || 0) * (1 + pct / 100) * 100) / 100 });
    },
  }),
  cal: (d) => {
    const v = Number(d.v);
    if (!v) S.cal = null;
    else { const [y, m] = (S.cal || todayISO().slice(0, 7)).split("-").map(Number); const dt = new Date(y, m - 1 + v, 1); S.cal = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`; }
    render();
  },
  dia: (d) => {
    const list = M(T("ordens")).filter((o) => o.prazo === d.v);
    openModal(`<div class="modal-head"><h3>Entregas de ${fmtDateFull(d.v)}</h3><button class="icon-btn" data-act="close-modal">${ic("x")}</button></div>
      <div class="modal-body"><table class="tbl"><tbody>${list.map((o) => `<tr data-act="edit-os" data-id="${o.id}"><td><b>${esc(o.cliente)}</b></td><td>${esc(o.servico)}</td><td>${pessoa(o.responsavel)}</td><td>${pill(o.status, "os")}</td></tr>`).join("")}</tbody></table></div>`);
  },
  backup: () => {
    const dados = DB.exportAll();
    download(`backup-assessoria-${todayISO()}.json`, JSON.stringify(dados, null, 2), "application/json");
    logBackup("Manual", contarRegistros(dados.dados));
    toast("Backup baixado. Copie o arquivo para o HD externo.");
    render();
  },
  excel: () => {
    const nomes = { contatos: "contatos", orcamentos: "orcamentos", ordens: "ordens-de-servico", pagamentos: "financeiro", servicos: "servicos", avisos: "avisos", despesas: "contas-a-pagar" };
    DB.TABLES.forEach((t, i) => { const csv = toCSV(T(t)); if (csv) setTimeout(() => download(`${nomes[t]}-${todayISO()}.csv`, csv, "text/csv;charset=utf-8"), i * 300); });
    logBackup("Exportação Excel", contarRegistros(DB.exportAll().dados));
    toast("Planilhas exportadas (abrem no Excel)");
  },
  "testar-backup": () => escolherBackup((obj, v) => {
    logBackup("Teste de restauração", v.total);
    openModal(`<div class="modal-head"><h3>Teste do arquivo de backup</h3><button class="icon-btn" data-act="close-modal">${ic("x")}</button></div>
      <div class="modal-body">${resumoBackupHTML(obj, v)}<p class="muted small">Nada foi alterado. Este teste só confere se o arquivo pode ser restaurado.</p></div>
      <div class="modal-foot"><span class="spacer"></span><button class="btn btn-primary" data-act="close-modal">Fechar</button></div>`);
    render();
  }),
  restaurar: () => {
    if (!isAdmin()) return toast("Somente administradores podem restaurar backups", "err");
    escolherBackup((obj, v) => {
      if (v.erros.length) return openModal(`<div class="modal-head"><h3>Arquivo com problemas</h3><button class="icon-btn" data-act="close-modal">${ic("x")}</button></div><div class="modal-body">${resumoBackupHTML(obj, v)}</div>`);
      const online = DB.mode === "supabase";
      openModal(`<form class="modal-form" novalidate>
        <div class="modal-head"><h3>Restaurar backup</h3><button type="button" class="icon-btn" data-act="close-modal">${ic("x")}</button></div>
        <div class="modal-body">
          ${resumoBackupHTML(obj, v)}
          <div class="pay-note">${ic("alert")}<span><b>Todos os dados atuais serão substituídos</b> pelos dados deste arquivo. Antes, o sistema baixa automaticamente um backup completo dos dados atuais.</span></div>
          <div class="grid-form mt">
            ${online ? field({ name: "senha", label: `Senha de administrador (${esc(S.user.email || "")})`, type: "password", full: true, required: true }) : field({ name: "senha", label: "Digite RESTAURAR para confirmar", full: true, required: true })}
            <label class="check full"><input type="checkbox" name="ciente"> Entendo que esta ação substitui todos os dados do sistema.</label>
          </div>
        </div>
        <div class="modal-foot"><span class="spacer"></span><button type="button" class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary danger-bg">Restaurar agora</button></div>
      </form>`);
      const form = $("#modal-root form");
      form.onsubmit = async (e) => {
        e.preventDefault();
        const senha = form.elements.senha.value;
        if (!form.elements.ciente.checked) return toast("Confirme que entende a substituição dos dados", "err");
        const btn = form.querySelector(".btn-primary"); btn.disabled = true;
        try {
          if (online) { try { await DB.signIn(S.user.email, senha); } catch { throw new Error("Senha de administrador incorreta"); } }
          else if (senha.trim().toUpperCase() !== "RESTAURAR") throw new Error("Digite RESTAURAR para confirmar");
          const atual = DB.exportAll();
          download(`backup-antes-de-restaurar-${todayISO()}.json`, JSON.stringify(atual, null, 2), "application/json");
          logBackup("Antes de restaurar", contarRegistros(atual.dados));
          await DB.importAll(obj);
          logBackup("Restauração", v.total);
          closeModal(); render(); toast("Backup restaurado com sucesso");
        } catch (err) { btn.disabled = false; toast(err.message, "err"); }
      };
    });
  },
  zerar: async () => {
    if (prompt("Apagar TODOS os dados deste navegador? Digite APAGAR para confirmar:") !== "APAGAR") return;
    await DB.importAll({ dados: Object.fromEntries(DB.TABLES.map((t) => [t, []])) });
    toast("Dados apagados"); render();
  },
  "nav-toggle": (d) => { const a = navAberto(); const sec = d.v; const el = document.querySelector(`[data-act="nav-toggle"][data-v="${sec}"]`); a[sec] = !el.closest(".nav-sec").classList.contains("open"); if (!a[sec] && el.closest(".nav-sec").classList.contains("has-active")) a[sec] = false; localStorage.setItem("ax_nav", JSON.stringify(a)); renderChrome(); },
  cliente: (d) => clienteModal(d.v),
  "aviso-lido": async (d) => { const a = DB.get("avisos", d.id); await DB.save("avisos", { ...a, lido_por: [...new Set([...(a.lido_por || []), S.user.nome])] }); render(); },
  "msg-entrega": (d) => msgEntregaModal(d.id),
  "ksort-menu": (d) => { S.kOpen = S.kOpen === d.k ? null : d.k; render(); },
  "ksort-set": (d) => { const k = kSorts(); k[d.k] = d.v; localStorage.setItem("ax_ksort", JSON.stringify(k)); S.kOpen = null; render(); },
  "aviso-status": (d) => {
    const a = DB.get("avisos", d.id);
    formModal({
      title: "Marcar status do aviso",
      fields: [
        { name: "status", label: "Status", type: "select", full: true, options: ["Pendente", "Aguardando informações", "Resolvido"] },
        { name: "nota", label: "Observação (opcional)", type: "textarea", full: true, rows: 2, ph: "Ex.: relatório entregue hoje às 15h / aguardando o cliente mandar o manual" },
      ],
      data: { status: statusAviso(a), nota: resolvido(a) ? a.resolucao || "" : a.status_nota || "" },
      saveLabel: "Salvar status",
      onSave: async (f) => {
        const nota = (f.nota || "").trim();
        if (f.status === "Resolvido") await DB.save("avisos", { ...a, status: "Resolvido", resolvido_em: a.resolvido_em || new Date().toISOString(), resolvido_por: a.resolvido_por || S.user.nome, resolucao: nota, status_nota: "", fixado: false });
        else await DB.save("avisos", { ...a, status: f.status, resolvido_em: "", resolvido_por: "", resolucao: "", status_nota: nota });
      },
    });
  },
  "aviso-fixar": async (d) => { const a = DB.get("avisos", d.id); await DB.save("avisos", { ...a, fixado: !a.fixado }); toast(a.fixado ? "Aviso desafixado" : "Aviso fixado no topo"); render(); },
  "aviso-excluir": async (d) => { if (!confirm("Excluir este aviso e as respostas?")) return; await DB.remove("avisos", d.id); toast("Aviso excluído"); render(); },
  "aviso-responder": (d) => { const b = document.getElementById("rb-" + d.id); b.hidden = !b.hidden; if (!b.hidden) b.querySelector("input").focus(); },
  "aviso-enviar-resp": (d) => responderAviso(d.id),
  "avisos-todos-lidos": async () => { for (const a of naoLidos()) await DB.save("avisos", { ...a, lido_por: [...new Set([...(a.lido_por || []), S.user.nome])] }); toast("Todos os avisos marcados como lidos"); render(); },
  "switch-user": () => {
    const i = (C.EQUIPE.indexOf(S.user.nome) + 1) % C.EQUIPE.length;
    S.user = { nome: C.EQUIPE[i] }; localStorage.setItem("ax_user", S.user.nome); render(); toast(`Agora você está como ${S.user.nome}`);
  },
  logout: async () => { if (confirm("Sair do sistema?")) { await DB.signOut(); location.reload(); } },
};
const CHG = {
  preco: async (d, el) => {
    const sv = DB.get("servicos", d.id);
    const v = Math.round(Number(el.value) * 100) / 100;
    if (!(v >= 0) || el.value === "") { el.value = sv.valor; return toast("Valor inválido", "err"); }
    try { await DB.save("servicos", { ...sv, valor: v }); toast(`${sv.nome}: ${precoLabel({ ...sv, valor: v })}`); render(); } catch (e) { toast(e.message, "err"); }
  },
  escrito: async (d, el) => {
    const sv = DB.get("servicos", d.id);
    await DB.save("servicos", { ...sv, trabalho_escrito: el.checked ? "sim" : "nao" });
    toast(el.checked ? `${sv.nome}: marcado como trabalho escrito` : `${sv.nome}: não é trabalho escrito`);
  },
  filtro: (d, el) => { S.f[d.k] = el.value; render(); },
  "os-status": (d, el) => mudarEtapa(d.id, el.value),
};

// campos de telefone: formata enquanto digita (apagar não reformata, para não travar o cursor)
document.addEventListener("input", (e) => {
  const el = e.target;
  if (el.name !== "telefone" || el.tagName !== "INPUT" || (e.inputType || "").startsWith("delete")) return;
  const m = maskTel(el.value);
  if (m && m !== el.value) el.value = m;
});
// ao copiar, telefone formatado vira só os números: (93) 91725-6440 → 93917256440
document.addEventListener("copy", (e) => {
  const el = document.activeElement;
  const txt = el && /^(INPUT|TEXTAREA)$/.test(el.tagName) && typeof el.selectionStart === "number" ? el.value.slice(el.selectionStart, el.selectionEnd) : String(window.getSelection() || "");
  const limpo = txt.replace(/\(\d{2}\)\s?\d{4,5}-\d{4}/g, (t) => t.replace(/\D/g, ""));
  if (!txt || limpo === txt) return;
  e.clipboardData.setData("text/plain", limpo);
  e.preventDefault();
});
let downAlvo = null; // onde o botão do mouse foi pressionado: arrastar para fora da janela não fecha
document.addEventListener("mousedown", (e) => { downAlvo = e.target; }, true);
document.addEventListener("click", (e) => {
  if (S.kOpen && !e.target.closest(".ksort-wrap")) { S.kOpen = null; render(); }
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const stop = e.target.closest("[data-stop]");
  if (stop && el.contains(stop)) return; // link/seletor dentro de uma linha clicável
  if (el.dataset.act === "close-modal-bg" && e.target !== el) return; // clique dentro da janela: não interferir
  const fn = ACT[el.dataset.act];
  if (!fn) return;
  if (el.tagName !== "A") e.preventDefault();
  fn(el.dataset, el, e);
});
document.addEventListener("input", (e) => { const q = e.target.dataset?.q; if (q !== undefined) { S.q[q] = e.target.value; render(); } });
document.addEventListener("change", (e) => { const k = e.target.dataset?.chg; if (k && CHG[k]) CHG[k](e.target.dataset, e.target); });
document.addEventListener("dragstart", (e) => { const c = e.target.closest?.("[data-drag]"); if (c) { e.dataTransfer.setData("text/plain", c.dataset.drag); c.classList.add("dragging"); } });
document.addEventListener("dragend", (e) => e.target.classList?.remove("dragging"));
document.addEventListener("dragover", (e) => { const col = e.target.closest?.("[data-drop]"); if (col) { e.preventDefault(); col.classList.add("over"); } });
document.addEventListener("dragleave", (e) => { const col = e.target.closest?.("[data-drop]"); if (col && !col.contains(e.relatedTarget)) col.classList.remove("over"); });
document.addEventListener("drop", (e) => { const col = e.target.closest?.("[data-drop]"); if (!col) return; e.preventDefault(); col.classList.remove("over"); mudarEtapa(e.dataTransfer.getData("text/plain"), col.dataset.drop); });
document.addEventListener("submit", (e) => { const f = e.target.closest("[data-composer]"); if (f) { e.preventDefault(); publicarAviso(f); } });
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.dataset?.reply) { e.preventDefault(); responderAviso(e.target.dataset.reply); }
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && e.target.closest?.("[data-composer]")) { e.preventDefault(); publicarAviso(e.target.closest("[data-composer]")); }
});
setInterval(async () => {
  const ocupado = $("#modal-root")?.innerHTML || ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
  if (DB.mode === "supabase" && $("#main") && !ocupado && document.visibilityState === "visible") { try { await DB.loadAll(); render(); } catch {} }
}, 60000);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("#modal-root")?.innerHTML) closeModal(); });

/* ---------- login / início ---------- */
function loginView(err) {
  $("#app").innerHTML = `<div class="login"><form id="loginForm" class="login-card">
    <img class="login-logo" src="img/logo-sga.png" alt="SGA">
    <div class="login-head"><p class="login-sub">Sistema de Gestão</p><p class="login-brands">Trajetória Acadêmica · TCC.360</p></div>
    <label class="field"><span>E-mail</span><input name="email" type="email" autocomplete="username" required></label>
    <label class="field"><span>Senha</span><input name="password" type="password" autocomplete="current-password" required></label>
    ${err ? `<div class="error">${esc(err)}</div>` : ""}
    <button class="btn btn-primary block">Entrar</button></form></div>`;
  $("#loginForm").onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try { await DB.signIn(fd.get("email"), fd.get("password")); boot(); }
    catch { loginView("E-mail ou senha incorretos."); }
  };
}
// guarda no banco (privado) o e-mail de login de quem entrou, para a tela Equipe e acessos
async function vincularEmail() {
  if (DB.mode !== "supabase" || !S.user?.email) return;
  try {
    const email = S.user.email.toLowerCase();
    const r = T("equipe").find((x) => (x.email || "").toLowerCase() === email || x.nome === S.user.nome);
    if (!r || r.email !== email || r.nome !== S.user.nome) await DB.save("equipe", { ...(r || {}), nome: S.user.nome, email });
  } catch { /* tabela equipe ainda não criada no banco */ }
}
async function boot() {
  try {
    await DB.init();
    if (DB.mode === "supabase") {
      const u = await DB.getUser();
      if (!u) return loginView();
      S.user = { nome: (C.USUARIOS || {})[u.email] || u.user_metadata?.nome || u.email.split("@")[0], email: u.email };
    } else {
      S.user = { nome: localStorage.getItem("ax_user") || C.EQUIPE[0] };
    }
    await DB.loadAll();
    if (DB.mode === "local" && !localStorage.getItem("ax_seeded")) await window.seedDemo?.(DB);
    // online: banco novo começa com a tabela de serviços e preços (sem clientes de exemplo)
    if (DB.mode !== "local" && !T("servicos").length) for (const sv of window.SERVICOS_PADRAO || []) await DB.save("servicos", sv);
    await migrar();
    await vincularEmail();
  } catch (e) {
    console.error(e);
    $("#app").innerHTML = `<div class="login"><div class="login-card"><h2>Não foi possível conectar</h2><p>${esc(e.message)}</p><button class="btn btn-primary block" onclick="location.reload()">Tentar de novo</button></div></div>`;
    return;
  }
  shell();
  route();
}
function route() {
  S.route = location.hash.replace("#/", "") || "inicio";
  if (ROTAS_ANTIGAS[S.route]) S.route = ROTAS_ANTIGAS[S.route];
  if (!PAGES[S.route]) S.route = "inicio";
  document.body.classList.remove("nav-open");
  closeModal();
  render();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
document.addEventListener("visibilitychange", async () => {
  if (document.visibilityState === "visible" && DB.mode === "supabase" && $("#main") && !$("#modal-root").innerHTML) {
    try { await DB.loadAll(); render(); } catch {}
  }
});
boot();
})();
