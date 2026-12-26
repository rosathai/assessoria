# Assessoria · TA & TCC.360

Sistema do dia a dia da assessoria: contatos, follow-up, orçamentos, produção, agenda de entregas e financeiro.

- **Site:** GitHub Pages (grátis)
- **Banco de dados + login:** Supabase (plano grátis)
- **Produção de cada pessoa:** Google Agenda (botão "Agendar produção" em cada demanda)

Ao abrir o `index.html` sem configurar nada, o sistema roda em **modo local**, com dados de exemplo, só para testar.

---

## 1. Criar o banco (Supabase) — ~10 min

1. Crie uma conta em https://supabase.com e um **New project** (região: São Paulo).
2. No menu **SQL Editor** → **New query**, cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Em **Authentication → Users → Add user**, crie o usuário da Thaís e o do Jonas (e-mail + senha, marque "Auto confirm").
4. **Importante:** em **Authentication → Sign In / Providers**, **desative "Allow new users to sign up"**. Assim ninguém de fora consegue criar conta.
5. Em **Project Settings → API**, copie a **Project URL** e a chave **anon / publishable**.

## 2. Configurar o sistema

Abra `js/config.js` e preencha:

```js
SUPABASE_URL: "https://SEU-PROJETO.supabase.co",
SUPABASE_ANON_KEY: "sua-chave-anon",
```

O nome de cada pessoa ("Bom dia, Thaís") fica guardado no próprio Supabase, e não no `config.js`, que é público. Para uma pessoa nova, rode no **SQL Editor**:

```sql
update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"nome":"Nome"}'::jsonb
where email = 'email-da-pessoa';
```

e inclua o nome em `EQUIPE` e `PERFIS` no `config.js`.

Preencha também `CONTATO` (WhatsApp, e-mail, Instagram, PIX), que aparecem nas propostas.

> A chave *anon* pode ficar pública: os dados só abrem para quem faz login.
> **Nunca** coloque a chave *service_role / secret* nesse arquivo.

## 3. Publicar no GitHub Pages

1. Crie um repositório no GitHub (ex.: `assessoria`).
2. Envie todos os arquivos desta pasta (incluindo a pasta `.github`).
3. Em **Settings → Pages**: *Source* = **Deploy from a branch**, *Branch* = `main` / `(root)` → **Save**.
4. Em 1–2 minutos o site fica em `https://SEU-USUARIO.github.io/assessoria/`.

## 4. Backup

Tudo fica em **Configurações → Backup**: status, histórico, backup manual, Excel, teste e restauração.

| O quê | Onde | Quanto tempo fica |
|---|---|---|
| Banco principal | Supabase | sempre |
| Backup automático, segunda a sábado às 18h, criptografado | GitHub (Actions) + Google Drive `Backups-Assessoria/diario` | 30 dias |
| Cópia mensal (primeiro backup do mês) | Google Drive `Backups-Assessoria/mensal` | 12 meses |
| Cópia semanal independente | HD externo: botão *Realizar backup manual* | vocês decidem |
| Planilhas | botão *Exportar dados em Excel* (.csv) | — |

**Ligar o backup automático:** no repositório, **Settings → Secrets and variables → Actions → New repository secret**:

| Nome | Valor |
|---|---|
| `SUPABASE_URL` | a Project URL |
| `SUPABASE_SERVICE_KEY` | a chave **service_role / secret** (Project Settings → API). Nunca coloque essa chave no `config.js` |
| `BACKUP_SENHA` | uma senha forte só de vocês (anote num lugar seguro!) |
| `RCLONE_CONFIG` | *(opcional, para o Google Drive)*: veja abaixo |

O arquivo é **criptografado** com a `BACKUP_SENHA`, porque o repositório do Pages normalmente é público. Teste em **Actions → Backup diário → Run workflow**.
**Aviso de falha por e-mail:** se o backup falhar, o GitHub manda e-mail automaticamente para a conta dona do repositório (confira em github.com → Settings → Notifications → Actions).
Bônus: o backup diário mantém o projeto grátis do Supabase ativo.

**Google Drive (opcional):**
1. Instale o [rclone](https://rclone.org/downloads/) no computador e rode `rclone config` → *n* (novo) → nome `gdrive` → tipo `drive` → escopo `drive.file` → faça login com a conta Google de operação da assessoria.
2. Rode `rclone config show gdrive`, copie o texto inteiro (começa com `[gdrive]`) e cole no secret `RCLONE_CONFIG`.
3. No `js/config.js`, mude `BACKUP.google_drive` para `true` e preencha `github_actions_url` com o link da aba Actions do repositório.

**Restaurar** (somente administradores; o sistema pede a senha de login de novo e baixa um backup dos dados atuais antes de substituir):
1. Backup manual (.json): Configurações → Backup → *Restaurar backup*.
2. Backup automático (.enc): baixe do Drive ou do *artifact* no Actions e descriptografe no Git Bash:
   ```
   openssl enc -d -aes-256-cbc -pbkdf2 -in backup-AAAA-MM-DD.json.enc -out backup.json -pass pass:SUA_SENHA
   ```
   Depois use *Restaurar backup* com o `backup.json`.
3. **Teste mensal:** use *Testar arquivo de backup* com o arquivo mais recente. Ele confere o arquivo sem alterar nada. Para um teste completo, abra o sistema em modo local (sem `config.js` preenchido, por exemplo numa cópia da pasta no computador) e restaure lá.
4. **Antes de mudanças grandes no sistema:** faça um *backup manual* primeiro.

**Quem é administrador:** em `js/config.js`, `PERFIS` → `admin: true`. O bloqueio é na tela; quem tem login no Supabase consegue ler e gravar dados, então só cadastrem pessoas da equipe.

## Fluxo do dia a dia

1. **Contato** chega → cadastre em *Contatos* e defina o próximo retorno.
2. **Orçamento**: escolha os serviços da *tabela de valores* (Cadastros → Serviços e preços) ou um *item personalizado*. Valor e itens inclusos entram sozinhos; use o "+" para inclusões manuais. Clique em **Salvar e enviar no WhatsApp**: o texto sai no formato da proposta e um retorno é agendado no Follow-up em 2 dias.
3. **Resposta do cliente**: em *Orçamentos*, marque **Aceito**, **Recusado** (com motivo e justificativa) ou **Sem retorno** (agenda nova cobrança de resposta).
4. **Aceito** → cria a *Ordem de serviço* e as parcelas (50% entrada + 50% na entrega) no *Financeiro*.
5. **Ordens de serviço**: veja em tabela, kanban por etapa (arraste os cartões) ou por responsável. Ao mover para **Aguardando pagamento**, cole o link de visualização e envie a mensagem pronta ao cliente.
6. **Pagamento final** registrado (na ordem ou no Financeiro) → a ordem é **finalizada sozinha** e aparece a mensagem para enviar o arquivo final.
7. **Financeiro → Por pedido** mostra a fase de cada pedido: Entrada → Quitação → Arquivo liberado.
8. **Financeiro → Visão geral**: filtro por período, contas a vencer (a receber e a pagar), gráfico de pedidos fechados e botão **Gerar planilha Excel** (.xlsx com várias abas).
9. **Contas a pagar** guarda serviços, ferramentas e impostos (contas mensais se renovam sozinhas ao serem pagas). **Tráfego pago** registra posts turbinados e anúncios, com mensagens e clientes gerados.
10. **Pós-venda**: busque a O.S. pelo nome, telefone ou número e abra um chamado. A O.S. volta para o responsável na coluna *Pós-venda* do kanban, ele recebe um aviso no quadro da equipe e quem abriu é avisado quando o chamado for resolvido.

> Já usava o Supabase antes desta versão? Rode de novo o `supabase/schema.sql` no SQL Editor para criar a tabela `despesas`.

TA e TCC.360 usam o mesmo sistema, sem divisões.
