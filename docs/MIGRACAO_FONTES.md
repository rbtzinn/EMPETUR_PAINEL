# Fontes de dados do painel

O painel lê as abas da **"Planilha Alimentadora do Painel"**, publicadas em CSV. Os links ficam em `src/config/dataSources.js`.

## Situação atual

- **Proprietária:** `aeciempetur@gmail.com`, conta do setor (AECI). A propriedade foi transferida da conta pessoal do desenvolvedor por *Compartilhar > Transferir propriedade*. Como o arquivo continuou o mesmo, os links publicados não mudaram.
- **Abas de base:** `2023`, `2024`, `2025` e `2026`, uma por exercício, com a exportação do e-Fisco (44 colunas).
- **`ATUALIZACAO`:** data da última atualização, na célula A2.
- **`ANOS_PUBLICADOS`:** lista de anos (Ano, Publicado, Link CSV). É ela que diz ao site quais anos ler. Se ela falhar, o site usa a lista fixa de `src/config/dataSources.js`.
- **Atualização dos dados:** feita pela área `/admin`. Instalação e rotina mensal em [`docs/ADMIN.md`](ADMIN.md).

## Cuidados com a conta proprietária

Se a conta do setor for perdida, o painel cai. Por isso:
- **A senha da conta** fica guardada pelo setor, com pelo menos duas pessoas responsáveis, e nunca com uma pessoa só.
- **A verificação em duas etapas** fica num celular institucional, e o e-mail e o telefone de recuperação também são institucionais.
- **Os editores da planilha** devem ser só pessoas do setor. Quem sair do setor é removido do compartilhamento.
- **A planilha é publicada inteira** (o botão "Base Bruta" do site abre ela). Por isso, nada interno fica nela: o histórico e as cópias do /admin vão para a planilha privada "Painel EMPETUR - Admin (privado)".

## Conferência

Antes e depois de mudanças na planilha, rode:

```bash
npm.cmd run verificar:base
```

O comando usa o mesmo filtro do painel e mostra, por base, as linhas, os CPFs completos expostos e as linhas sem número de empenho. No resultado do painel, mostra as apresentações, os municípios e o total liquidado.

## Modo manutenção

Na Vercel, crie a variável `VITE_MODO_MANUTENCAO` com valor `true` e faça *Redeploy*. O site mostra só "Painel em manutenção", sem nenhum dado. A área `/admin` continua funcionando. Para voltar, apague a variável e faça *Redeploy*.

## Se um dia for preciso trocar a planilha

Se a planilha for substituída por outra, por exemplo uma cópia:
1. Na planilha nova, publique cada aba de base e a aba `ATUALIZACAO` em *Arquivo > Compartilhar > Publicar na Web*, uma aba por vez, em formato CSV.
2. Troque `PLANILHA_PUBLICADA` e os `gid` em `src/config/dataSources.js`.
3. Rode `verificar:base`. Os números têm que bater com os da planilha antiga antes de publicar o site.
4. Reinstale o Apps Script (`docs/ADMIN.md`) na planilha nova. A URL do App da Web muda: atualize `VITE_ADMIN_ENDPOINT_URL` na Vercel.

## Hospedagem

- O plano gratuito da Vercel (Hobby) é só para uso não comercial e não tem SLA. Para uso oficial: plano **Pro** com domínio próprio, ou hospedagem do Estado.
- O ideal para a CGE é um endereço **`.pe.gov.br`** (ex.: `transparencia.empetur.pe.gov.br`), pedido à ATI-PE.
- O site é estático (`npm run build` gera a pasta `dist/`) e roda em qualquer servidor, desde que toda rota seja redirecionada para `index.html`:
  - Nginx: `location / { try_files $uri /index.html; }`
  - Apache (`.htaccess`): `FallbackResource /index.html`

### Cabeçalhos de segurança na hospedagem da ATI

Na Vercel eles vêm do `vercel.json`. Em outro servidor, configure os mesmos cabeçalhos em todas as respostas. Exemplo para Nginx:

```nginx
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header X-Frame-Options "DENY" always;
add_header Content-Security-Policy "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()" always;
add_header Strict-Transport-Security "max-age=63072000; includeSubDomains" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
```

Na rota `/admin`, acrescente também `X-Robots-Tag: noindex, nofollow` e `Cache-Control: no-store`. Depois de mudar o domínio, troque o endereço no workflow `.github/workflows/monitor.yml`.
