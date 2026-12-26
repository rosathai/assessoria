/* ============================================================
   CONFIGURAÇÃO DO SISTEMA
   ------------------------------------------------------------
   Enquanto SUPABASE_URL e SUPABASE_ANON_KEY estiverem vazios,
   o sistema funciona em "modo local" (dados salvos só neste
   navegador, com dados de exemplo). Preencha os dois campos
   para usar o banco online, com login para a equipe.
   Veja o passo a passo no LEIA-ME.md.
   ============================================================ */
window.APP_CONFIG = {
  SUPABASE_URL: "https://mbioqhjiczeorwuwgyqa.supabase.co",       // ex.: "https://abcdefgh.supabase.co"
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1iaW9xaGppY3plb3J3dXdneXFhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgzMDM0MTIsImV4cCI6MjExMzg3OTQxMn0.M6M-kst8rzSSsCPgx1A4lduT6Zfm_hnym0V0sFP5fFk",  // chave "anon" / "publishable" (pode ficar pública)

  // Liga o e-mail de login ao nome exibido ("Bom dia, Thaís")
  USUARIOS: {
    // "thais@exemplo.com": "Thaís",
    // Não é preciso: o nome de cada pessoa fica guardado no próprio Supabase
    // (este arquivo é público no GitHub, então não coloque e-mails aqui).
  },

  EQUIPE: ["Thaís", "Jonas"],

  // Nome completo e cargo exibidos no topo da barra lateral
  PERFIS: {
    "Thaís": { nome: "Thaís Rosa", cargo: "Administrador", admin: true },
    "Jonas": { nome: "Jonas", cargo: "Administrador", admin: true },
  },

  // Backup automático (veja o LEIA-ME). Não coloque e-mails ou senhas aqui:
  // este arquivo fica público no GitHub.
  BACKUP: {
    horario: "18h, de segunda a sábado",
    google_drive: false,      // mude para true depois de configurar o Google Drive no GitHub
    github_actions_url: "",   // ex.: "https://github.com/SEU-USUARIO/assessoria/actions"
  },

  // Textos padrão das propostas enviadas pelo WhatsApp
  PROPOSTA: {
    forma_pagamento: "Pagamento via Pix ou cartão de crédito.",

    // Entram sozinhos em todo serviço marcado como "trabalho escrito"
    inclusos_trabalho_escrito: [
      "Formatação nas normas ABNT ou Vancouver",
      "Correção ortográfica e gramatical",
      "Relatório de IA",
      "Relatório de plágio",
    ],

    // Aparecem no fim de toda proposta (dá para editar em cada orçamento)
    observacoes: [
      "A data de entrega é confirmada após o recebimento da entrada, conforme a disponibilidade da agenda.",
      "Correções sem custo adicional, dentro do escopo contratado.",
    ],
  },
};
