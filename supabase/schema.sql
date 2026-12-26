-- Rode este arquivo inteiro no Supabase: SQL Editor > New query > colar > Run.
-- Cria as 8 tabelas do sistema e libera acesso SOMENTE para usuários logados.

do $$
declare t text;
begin
  foreach t in array array['contatos','orcamentos','ordens','pagamentos','servicos','avisos','despesas','equipe'] loop
    execute format('create table if not exists public.%I (
      id uuid primary key,
      data jsonb not null default ''{}''::jsonb,
      updated_at timestamptz not null default now()
    )', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "equipe_logada" on public.%I', t);
    execute format('create policy "equipe_logada" on public.%I for all to authenticated using (true) with check (true)', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t); -- usado pelo backup automático
  end loop;
end $$;
