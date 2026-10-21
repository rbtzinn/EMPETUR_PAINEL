# Migração das fontes de dados para a EMPETUR

Hoje o painel lê planilhas Google publicadas a partir de uma conta pessoal. Este guia move tudo para a EMPETUR **sem mudar a lógica de alimentação**: o painel continua lendo abas publicadas em CSV, e na parte de código só os links em `src/config/dataSources.js` mudam.

Ordem sugerida: ligar o modo manutenção (passo 0), seguir os passos 1 a 6 e desligar a manutenção.

---

## Passo 0 — Ligar o modo manutenção (opcional)

Na Vercel: *Project > Settings > Environment Variables*, crie `VITE_MODO_MANUTENCAO` = `true` e faça *Redeploy*. O site passa a mostrar só o aviso "Painel em manutenção", sem nenhum dado. Para voltar ao normal, apague a variável (ou mude para `false`) e faça *Redeploy* de novo.

## Passo 1 — Onde guardar: Drive compartilhado, não conta de pessoa

Uma conta institucional *de uma pessoa* (ex.: `fulano@empetur...`) tem o mesmo problema da conta pessoal: quando a pessoa sai, a conta é desativada e o painel cai. O que resolve no Google Workspace:

1. **Drive compartilhado** (Shared Drive), por exemplo "Transparência – Painel de Contratações". Os arquivos pertencem à **organização**, não a quem os criou. Se alguém sai, os arquivos continuam no lugar.
   - Membros com papel *Administrador*: Controle Interno e TI (no mínimo 2 pessoas).
   - Quem só atualiza as bases recebe o papel *Administrador de conteúdo*.
2. **Conta funcional** (ex.: `transparencia@empetur.pe.gov.br`): uma caixa do Workspace que não pertence a ninguém. Ela é usada só para *implantar* o Apps Script do formulário (passo 4), porque um App da Web roda "como" quem o implantou. A senha fica sob guarda do Controle Interno e da TI, com verificação em duas etapas num celular institucional.

Peça à TI que confirme duas configurações no Admin do Workspace:
- os Drives compartilhados podem **"Publicar na Web"**;
- o compartilhamento com "qualquer pessoa com o link" está liberado para esse Drive (usado pela Base Bruta).

> A transferência de propriedade de uma conta pessoal (@gmail) para um domínio Workspace **não é permitida pelo Google**. Por isso a migração é feita por **cópia**, o que gera links novos (passo 5).

## Passo 2 — Copiar as planilhas

1. Na conta pessoal, abra a planilha das bases e use *Arquivo > Fazer uma cópia*. Salve no Drive compartilhado.
2. Faça o mesmo com a planilha da **Base Bruta** (a do link "Base Bruta Completa").
3. Crie uma terceira planilha, **separada e nunca publicada**, chamada "Sugestões do Painel". Ela vai receber nome e e-mail do formulário.

## Passo 3 — Tirar os CPFs completos do que é público (LGPD)

A tela já mascara o CPF, mas o CSV publicado não: qualquer pessoa vê o CPF completo pelo navegador (hoje são 37 CPFs). O painel aceita o CPF já mascarado na planilha sem nenhuma mudança de código.

1. Na planilha das bases (a cópia nova), abra *Extensões > Apps Script*, apague o conteúdo e cole o arquivo [`docs/apps-script/painel.gs`](apps-script/painel.gs).
2. Ajuste `ABAS_BASES` com os nomes reais das abas de base e salve.
3. Recarregue a planilha. Aparece o menu **Painel EMPETUR**.
4. Rode **Painel EMPETUR > 1. Mascarar CPFs das bases**. Na primeira vez o Google pede autorização: autorize com a sua conta.
5. Repita na planilha da Base Bruta, ajustando `ABAS_BASES` para as abas dela.

A exportação original do e-Fisco, com CPF completo, fica guardada numa pasta **não publicada** do Drive compartilhado, para uso da auditoria interna.

## Passo 4 — Formulário de sugestões

1. Copie o ID da planilha "Sugestões do Painel" (o trecho entre `/d/` e `/edit` no link) para `ID_PLANILHA_SUGESTOES` no Apps Script.
2. **Entre com a conta funcional** e use *Implantar > Nova implantação > App da Web*, com:
   - *Executar como*: **Eu** (a conta funcional);
   - *Quem pode acessar*: **Qualquer pessoa**.
3. Copie a URL `https://script.google.com/macros/s/.../exec` gerada.

O script novo limita o tamanho dos campos e o volume de envios por hora, e impede que um texto enviado vire fórmula na planilha.

## Passo 5 — Publicar e trocar os links

1. Na planilha das bases, use *Arquivo > Compartilhar > Publicar na Web*:
   - escolha **cada aba de base** e a aba **Atualização**, uma por vez (nunca "Documento inteiro");
   - formato **CSV**.
2. Os links seguem o padrão `.../pub?gid=NUMERO&single=true&output=csv`. Anote o `gid` de cada aba.
3. Em `src/config/dataSources.js`, troque:
   - `PLANILHA_PUBLICADA` → a parte do link até `/pub`;
   - os `gid` de `CSV_URLS` e `UPDATE_DATE_URL`;
   - `RAW_BASE_URL` → link de visualização da Base Bruta nova;
   - `SUGGESTION_ENDPOINT_URL` → URL do passo 4.
4. Antes de publicar o site, rode:

```bash
npm run verificar:base
```

   O script precisa terminar **sem** "FALHOU" e **sem** o aviso de CPF.

## Passo 6 — Rotina mensal de atualização

1. Exporte do e-Fisco e cole por cima da aba correspondente, mantendo a linha de cabeçalho.
2. Rode **Painel EMPETUR > 1. Mascarar CPFs das bases**.
3. Rode **Painel EMPETUR > 2. Registrar atualização de hoje**. Isso grava a data e o e-mail de quem atualizou.
4. Rode `npm run verificar:base` (ou peça para a TI rodar).

O *Histórico de versões* da planilha (*Arquivo > Histórico de versões*) registra quem mudou o quê e quando. É a trilha de auditoria que a CGE costuma pedir.

Se a data não for registrada, o painel mostra "Última Atualização: indisponível no momento". Ele não estima uma data.

---

## Sobre o "painel de ADM com senha"

**Não recomendo uma senha dentro do site.** O site é só HTML e JavaScript entregues ao navegador: qualquer senha ou checagem que esteja nele pode ser lida por qualquer visitante. Um ADM de verdade precisa de servidor e de login.

**Recomendação agora (sem código novo):** a própria planilha, no Drive compartilhado, funciona como painel de ADM.
- **Acesso:** login do Google da EMPETUR, com verificação em duas etapas, e permissão por pessoa. Quem sai perde o acesso e os arquivos ficam.
- **Atualização:** colar a base e clicar nos dois itens do menu.
- **Auditoria:** o histórico de versões é automático.

**Evolução futura, se quiserem uma tela própria:**
- Uma página `/admin` com *login Google restrito ao domínio da EMPETUR*.
- Upload do CSV para uma função no servidor, que valida as colunas, mascara os CPFs e gera um arquivo JSON **versionado** (cada atualização guardada, com data e responsável).
- O site passa a ler esse JSON em vez das planilhas.
- Isso **muda a alimentação**: exige backend (Vercel Functions + Vercel Blob, ou Apps Script como API) e alguns dias de trabalho. Vale fazer depois da apresentação.

## Sobre a hospedagem

- O plano gratuito da Vercel (Hobby) é só para uso não comercial e não tem SLA. Para uso oficial: plano **Pro** da Vercel com domínio próprio, ou hospedagem do Estado.
- O ideal para a CGE é um endereço **`.pe.gov.br`** (ex.: `transparencia.empetur.pe.gov.br`), pedido à ATI-PE.
- O site é estático (`npm run build` gera a pasta `dist/`), então roda em qualquer servidor. A única exigência é redirecionar toda rota para `index.html`:
  - Vercel: já configurado em `vercel.json`.
  - Nginx: `location / { try_files $uri /index.html; }`
  - Apache (`.htaccess`): `FallbackResource /index.html`
