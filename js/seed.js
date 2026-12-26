/* Dados de exemplo — usados só no modo local, na primeira abertura.
   Apague em Configurações > "Apagar dados de exemplo". */
window.SERVICOS_PADRAO = (() => {
  const servicos = [
    { nome: "Artigo científico", cobranca: "pagina", valor: 30, qtd_padrao: 15, trabalho_escrito: "sim", prazo_dias: 20,
      inclusos: "Elaboração do artigo conforme as normas da instituição ou revista\nPesquisa e fundamentação teórica" },
    { nome: "TCC – Monografia", cobranca: "pagina", valor: 22.5, qtd_padrao: 40, trabalho_escrito: "sim", prazo_dias: 45,
      inclusos: "Elaboração da monografia conforme as orientações do curso\nPesquisa e fundamentação teórica" },
    { nome: "Slides de apresentação (Canva)", cobranca: "unidade", unidade: "apresentações", valor: 150, trabalho_escrito: "nao", prazo_dias: 3,
      inclusos: "Apresentação produzida no Canva\nConteúdo organizado a partir do trabalho" },
    { nome: "Projeto de Extensão – UNIP", cobranca: "unidade", unidade: "horas", valor: 1.5, qtd_padrao: 300, trabalho_escrito: "nao", prazo_dias: 20,
      inclusos: "Projetos de elaboração de Panfleto, Infográfico, Cartilha e E-book\nSuporte para coleta de evidências\nOrganização de toda documentação para anexar ao sistema" },
    { nome: "Projeto de Extensão – Unicesumar e Uniasselvi", cobranca: "unidade", unidade: "horas", valor: 1.8, qtd_padrao: 300, trabalho_escrito: "nao", prazo_dias: 20,
      inclusos: "Projetos de elaboração de Panfleto, Infográfico, Cartilha e E-book\nSuporte para coleta de evidências\nOrganização de toda documentação para anexar ao sistema" },
    { nome: "Projeto de Extensão – Anhanguera/Unopar (relatório)", cobranca: "unidade", unidade: "relatórios", valor: 150, qtd_padrao: 1, trabalho_escrito: "nao", prazo_dias: 10,
      inclusos: "Elaboração do relatório no formato exigido pela instituição\nOrganização da documentação para postagem" },
    { nome: "Projeto de Extensão – Cruzeiro do Sul (DreamShaper)", cobranca: "fixo", valor: 300, trabalho_escrito: "nao", prazo_dias: 15,
      inclusos: "Desenvolvimento do projeto na plataforma DreamShaper\nOrganização da documentação para envio" },
    { nome: "Projeto de Extensão – Cruzeiro do Sul (relatório)", cobranca: "unidade", unidade: "relatórios", valor: 120, qtd_padrao: 1, trabalho_escrito: "nao", prazo_dias: 10,
      inclusos: "Elaboração do relatório no formato exigido pela instituição\nOrganização da documentação para postagem" },
    { nome: "Atividades complementares", cobranca: "fixo", valor: 300, trabalho_escrito: "nao", prazo_dias: 15,
      inclusos: "Certificados de cursos online\nRelatórios das atividades desenvolvidas\nAcompanhamento até a aprovação" },
    { nome: "PCC – Prática como Componente Curricular", cobranca: "unidade", unidade: "semestres", valor: 187.5, trabalho_escrito: "nao", prazo_dias: 20,
      inclusos: "Planejamento das atividades práticas\nOrientações para execução das atividades e coleta de evidências fotográficas\nAssessoria na estruturação e fundamentação dos relatórios\nOrientação para resolução dos questionamentos teóricos\nRevisão e adequação às exigências institucionais\nOrganização dos materiais para postagem" },
  ];
  return servicos;
})();

window.seedDemo = async (DB) => {
  const servicos = window.SERVICOS_PADRAO;
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dia = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const ts = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString(); };

  const contatos = [
    { nome: "Mariana Lopes", telefone: "11912345601", servico: "TCC – Monografia", origem: "WhatsApp", status: "Orçamento enviado", responsavel: "Thaís", ultima_interacao: dia(-3), proximo_retorno: dia(-1), motivo_retorno: "Proposta sem retorno", instituicao: "Enfermagem · Unip" },
    { nome: "Rafael Costa", telefone: "11912345602", servico: "Artigo científico", origem: "Instagram", status: "Em atendimento", responsavel: "Jonas", ultima_interacao: dia(-2), proximo_retorno: dia(0), motivo_retorno: "Confirmar tema do artigo" },
    { nome: "Juliana Prado", telefone: "11912345603", servico: "Relatório de estágio", origem: "WhatsApp", status: "Aguardando informações", responsavel: "Thaís", ultima_interacao: dia(-1), proximo_retorno: dia(0), motivo_retorno: "Aguardando manual da instituição" },
    { nome: "Pedro Henrique", telefone: "11912345604", servico: "Projeto de Extensão – UNIP", origem: "Indicação", status: "Em atendimento", responsavel: "Jonas", ultima_interacao: dia(-1), proximo_retorno: dia(1), motivo_retorno: "Enviar orçamento" },
    { nome: "Camila Duarte", telefone: "11912345605", servico: "PCC – Prática como Componente Curricular", origem: "WhatsApp", status: "Novo", responsavel: "Thaís", ultima_interacao: dia(0), proximo_retorno: dia(2), motivo_retorno: "Primeiro retorno" },
    { nome: "Lucas Martins", telefone: "11912345606", servico: "TCC – Monografia", origem: "Instagram", status: "Fechado", responsavel: "Thaís", ultima_interacao: dia(-10) },
    { nome: "Beatriz Nogueira", telefone: "11912345607", servico: "Atividades complementares", origem: "Site", status: "Fechado", responsavel: "Jonas", ultima_interacao: dia(-8) },
  ].map((c) => ({ ...c, historico: [{ data: ts(-4), nota: "Primeiro contato. Demonstrou interesse.", por: c.responsavel }] }));

  const ordens = [
    { numero: "OS-1048", cliente: "Lucas Martins", telefone: "11912345606", servico: "TCC – Monografia", responsavel: "Thaís", prazo: dia(2), status: "Em produção", valor: 1800, instituicao: "Administração" },
    { numero: "OS-1049", cliente: "Beatriz Nogueira", telefone: "11912345607", servico: "Atividades complementares", responsavel: "Jonas", prazo: dia(3), status: "Em revisão", valor: 700 },
    { numero: "OS-1050", cliente: "Ana Ribeiro", telefone: "11912345608", servico: "Relatório de estágio", responsavel: "Thaís", prazo: dia(-1), status: "Em produção", valor: 600 },
    { numero: "OS-1051", cliente: "Diego Alves", telefone: "11912345609", servico: "Projeto de Extensão – UNIP", responsavel: "Jonas", prazo: dia(5), status: "Aguardando início", valor: 450 },
    { numero: "OS-1052", cliente: "Fernanda Lima", telefone: "11912345610", servico: "PCC – Prática como Componente Curricular", responsavel: "Jonas", prazo: dia(0), status: "Em produção", valor: 250 },
    { numero: "OS-1053", cliente: "Gabriel Souza", telefone: "11912345611", servico: "Artigo científico", responsavel: "Thaís", prazo: dia(12), status: "Aguardando início", valor: 900 },
    { numero: "OS-1047", cliente: "Helena Castro", telefone: "11912345612", servico: "Slides de apresentação (Canva)", responsavel: "Jonas", prazo: dia(-4), status: "Finalizado", valor: 150 },
    { numero: "OS-1046", cliente: "Igor Mendes", telefone: "11912345613", servico: "TCC – Monografia", responsavel: "Thaís", prazo: dia(8), status: "Aguardando pagamento", valor: 1800 },
  ];
  const OBS = "A data de entrega é confirmada após o recebimento da entrada, conforme a disponibilidade da agenda.\nCorreções sem custo adicional, dentro do escopo contratado.";
  const orcamentos = [
    { numero: "PROP-1012", cliente: "Mariana Lopes", telefone: "11912345601", curso: "Enfermagem – UNIP", itens: [{ servico: "TCC – Monografia", qtd: 40, unit: 22.5 }],
      inclusos: "Elaboração da monografia conforme as orientações do curso\nPesquisa e fundamentação teórica\nFormatação nas normas ABNT ou Vancouver\nCorreção ortográfica e gramatical\nRelatório de IA\nRelatório de plágio",
      desconto: 120, condicao: "50/50", validade_dias: 7, observacoes: OBS, responsavel: "Thaís", status: "Enviado", enviado_em: dia(-3), created_at: ts(-3) },
    { numero: "PROP-1013", cliente: "Rafael Costa", telefone: "11912345602", curso: "Educação Física – UNIP", titulo: "Prática como Componente Curricular (PCC)",
      itens: [1, 2, 3, 4].map((n) => ({ servico: "PCC – Prática como Componente Curricular", detalhe: `${n}º semestre`, qtd: 1, unit: 187.5 })),
      inclusos: "Planejamento das atividades práticas\nOrientações para execução das atividades e coleta de evidências fotográficas\nAssessoria na estruturação e fundamentação dos relatórios\nRevisão e adequação às exigências institucionais",
      desconto: 90, condicao: "50/50", validade_dias: 7, observacoes: OBS, responsavel: "Jonas", status: "Sem retorno", enviado_em: dia(-6), created_at: ts(-6) },
    { numero: "PROP-1014", cliente: "Pedro Henrique", telefone: "11912345604", itens: [{ servico: "Projeto de Extensão – UNIP", qtd: 300, unit: 1.5 }],
      inclusos: "Projetos de elaboração de Panfleto, Infográfico, Cartilha e E-book (300h)\nSuporte para coleta de evidências\nOrganização de toda documentação para anexar ao sistema",
      desconto: 0, condicao: "50/50", validade_dias: 7, observacoes: OBS, responsavel: "Jonas", status: "Rascunho", created_at: ts(0) },
    { numero: "PROP-1011", cliente: "Lucas Martins", telefone: "11912345606", itens: [{ servico: "TCC – Monografia", qtd: 60, unit: 22.5 }], condicao: "50/50", responsavel: "Thaís", status: "Aceito", aceito_em: dia(-10), enviado_em: dia(-12), created_at: ts(-12) },
    { numero: "PROP-1010", cliente: "Otávio Reis", telefone: "11912345614", itens: [{ servico: "Atividades complementares", qtd: 1, unit: 300 }], condicao: "50/50", responsavel: "Jonas", status: "Recusado",
      motivo_perda: "Preço acima do esperado", perda_detalhe: "Achou caro, ia tentar fazer sozinho.", recusado_em: dia(-5), enviado_em: dia(-8), created_at: ts(-8) },
  ];
  const pagamentos = [
    { cliente: "Lucas Martins", telefone: "11912345606", valor: 900, vencimento: dia(-10), pago_em: dia(-10), forma: "PIX", descricao: "OS-1048 · parcela 1/2" },
    { cliente: "Lucas Martins", telefone: "11912345606", valor: 900, vencimento: dia(20), descricao: "OS-1048 · parcela 2/2", forma: "PIX" },
    { cliente: "Beatriz Nogueira", telefone: "11912345607", valor: 700, vencimento: dia(-8), pago_em: dia(-7), forma: "PIX", descricao: "OS-1049 · pagamento único" },
    { cliente: "Ana Ribeiro", telefone: "11912345608", valor: 300, vencimento: dia(-2), descricao: "OS-1050 · parcela 2/2", forma: "PIX" },
    { cliente: "Diego Alves", telefone: "11912345609", valor: 450, vencimento: dia(4), descricao: "OS-1051 · pagamento único", forma: "PIX" },
    { cliente: "Igor Mendes", telefone: "11912345613", valor: 1800, vencimento: dia(0), descricao: "OS-1046 · pagamento único", forma: "PIX" },
    { cliente: "Fernanda Lima", telefone: "11912345610", valor: 250, vencimento: dia(-1), pago_em: dia(-1), forma: "Cartão de crédito", descricao: "OS-1052 · pagamento único" },
  ];

  for (const s of servicos) await DB.save("servicos", s);
  for (const c of contatos) await DB.save("contatos", c);
  const idOS = {};
  for (const o of ordens) idOS[o.numero] = (await DB.save("ordens", o)).id;
  for (const o of orcamentos) await DB.save("orcamentos", o);
  for (const p of pagamentos) await DB.save("pagamentos", { ...p, ordem_id: idOS[(p.descricao || "").split(" ")[0]] || "" });
  const avisos = [
    { texto: "Cliente Ana Ribeiro pediu para antecipar a entrega do relatório. Consegue priorizar hoje?", prioridade: "urgente", para: "Jonas", por: "Thaís", fixado: false, lido_por: [], respostas: [], created_at: ts(0) },
    { texto: "Atualizei a tabela de preços do TCC (R$ 22,50 por página). Usem nos próximos orçamentos.", prioridade: "importante", para: "Todos", por: "Thaís", fixado: true, lido_por: [], respostas: [{ por: "Jonas", texto: "Combinado!", data: ts(0) }], created_at: ts(-1) },
    { texto: "Enviei a proposta do PCC para o Rafael, se ele chamar no WhatsApp me avisa.", prioridade: "normal", para: "Todos", por: "Jonas", fixado: false, lido_por: [], respostas: [], created_at: ts(-1) },
  ];
  for (const a of avisos) await DB.save("avisos", a);
  localStorage.setItem("ax_seeded", "1");
};
