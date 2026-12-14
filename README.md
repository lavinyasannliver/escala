# Escalas da Igreja

React (Vite) + Supabase. Pensado primeiro para celular.

## Ver sem configurar nada

`npm install`, `npm run dev`, abra http://localhost:5173 e clique em **Explorar demonstração**.
Os dados ficam só na memória e somem ao recarregar a página.

## Instalação

Precisa do Node.js 22 ou mais novo e de uma conta gratuita no Supabase.

1. **Crie um projeto** em supabase.com.
2. **Banco:** abra o SQL Editor e rode, nesta ordem:
   1. `database/01_schema.sql`
   2. `database/02_seguranca.sql`
   3. `database/03_dados_exemplo.sql` — antes, troque `admin@exemplo.com` pelo seu e-mail.
3. **Autenticação:** em Authentication > URL Configuration, coloque `http://localhost:5173` como Site URL e
   adicione `http://localhost:5173/**` em Redirect URLs. Deixe a confirmação de e-mail **ligada**
   (é ela que impede alguém de usar o e-mail de outra pessoa).
4. **Chaves:** copie `.env.example` para `.env` e preencha com a Project URL e a chave pública
   (anon ou publishable). Nunca use a chave `service_role`.
5. **Rode:**

```bash
npm install
npm run dev
```

Abra http://localhost:5173, clique em **Primeiro acesso** e use o e-mail de administrador.
Confirme pelo link que chegar no e-mail.

## Como usar

- O administrador cadastra cada membro com o e-mail; a pessoa faz o **Primeiro acesso** com o mesmo e-mail.
- **Calendário > Criar cultos do mês** cria os cultos fixos; **Gerar escala** mostra a proposta antes de salvar.
- Os membros dos dados de exemplo são fictícios e não fazem login.

## Publicar

`npm run build` gera a pasta `dist/`. Publique na Vercel ou Netlify com as duas variáveis do `.env`,
redirecionando todas as rotas para `index.html`, e atualize as URLs no Supabase.

O envio de e-mails padrão do Supabase é bem limitado; para a igreja toda, configure um SMTP próprio.
