# Área administrativa (/admin)

A área `/admin` do site é por onde a equipe da AECI alimenta o painel, sem abrir a planilha. Por ela a equipe:
- atualiza uma categoria anexando a planilha do e-Fisco;
- confere a prévia antes de gravar;
- cria o exercício novo;
- corrige a data exibida no painel;
- desfaz a última atualização, se precisar.

**A alimentação do painel não muda.** O site continua lendo as abas publicadas da "Planilha Alimentadora do Painel". O /admin só **escreve** nessa planilha, por um Apps Script que roda na conta proprietária (`aeciempetur@gmail.com`).

## Como a atualização funciona

É o mesmo procedimento do manual de alimentação, feito automaticamente:

1. No e-Fisco, gere a planilha de **uma categoria** (Despesa Gerencial *Executiva*: Carnaval, São João, Pernambuco Meu País, Apoio a Eventos Culturais...) do exercício.
2. No /admin, escolha o exercício e anexe o arquivo (o `.xls` que o e-Fisco gera; `.xlsx` e `.csv` também funcionam).
3. O /admin apaga da aba do ano **só as linhas das categorias que vieram no arquivo** (coluna "Detalhamento da Despesa Gerencial") e coloca as novas no lugar. As outras categorias ficam intactas, e nada fica duplicado.
4. Na mesma gravação:
   - os CPFs são mascarados;
   - as linhas sem número de empenho e sem categoria (restos de colagem) são removidas;
   - a data de atualização é registrada.

Antes de gravar, a prévia mostra, por categoria e para o ano inteiro, as linhas, as apresentações e o total liquidado de antes e de depois. A gravação fica bloqueada se:
- faltar coluna no arquivo;
- houver linha sem categoria.

E exige uma confirmação extra se:
- o arquivo tiver empenhos de outro ano;
- as apresentações de uma categoria caírem mais de 10%.

## Exercício novo (ex.: 2027)

1. Em **Exercícios**, clique em **Novo exercício 2027**. O /admin cria a aba `2027` com o mesmo cabeçalho e a registra em `ANOS_PUBLICADOS` como **fora do painel**.
2. Publique a aba nova. O Google **não publica abas novas sozinho**:
   - na planilha, use *Arquivo > Compartilhar > Publicar na Web*;
   - em *Conteúdo publicado e configurações*, marque a aba `2027`.
3. Volte ao /admin e clique em **Incluir no painel** na linha do 2027. O /admin confere se o link CSV da aba responde e só então coloca o ano no painel.

Não marque `SIM` à mão em `ANOS_PUBLICADOS` para uma aba que ainda não foi publicada: um ano listado e sem link funcionando faz o painel inteiro mostrar "Dados temporariamente indisponíveis". Para tirar um ano do painel sem apagar a aba, mude "Publicado" para `NÃO`.

## Segurança

- **Senha:** não fica no site nem no GitHub. A conta proprietária define a senha dentro da planilha, e o script guarda só um código derivado dela (hash com sal).
- **Login com nome e senha.** O nome de quem operou fica registrado em cada ação.
- **Tentativas limitadas:** depois de 5 senhas erradas, o login bloqueia por 15 minutos.
- **Sessão:** vale 2 horas. Trocar a senha derruba todas as sessões abertas.
- **CPF:** é mascarado no navegador e de novo no servidor.
- **Histórico e cópias de segurança** ficam numa planilha **privada**, criada automaticamente na conta da AECI: "Painel EMPETUR - Admin (privado)". A planilha principal é publicada inteira, então nada interno pode ficar nela. Se a aba antiga `HISTORICO_ADMIN` existir na planilha principal, ela é movida para a privada e apagada na primeira ação.
- **Desfazer:** cada gravação guarda a versão anterior da aba (até 5 por ano), e o botão "Desfazer" restaura a mais recente.

> Quem é **editor** da planilha principal pode alterar dados e o script direto pelo Google Sheets. Com o /admin, ninguém precisa ser editor: deixe só a conta da AECI como dona.

## Publicação automática do script

O código do Apps Script fica no repositório, em [`apps-script/painel.gs`](../apps-script/painel.gs). **Cada merge na `main` que mexe nessa pasta publica o script sozinho** (workflow `.github/workflows/apps-script.yml`), como uma nova versão da mesma implantação. A URL não muda, e ninguém precisa colar código.

### Configuração única (feita uma vez, com a conta da AECI)

1. **Ligar a API do Apps Script**
   - Logado como `aeciempetur@gmail.com`, abra <https://script.google.com/home/usersettings> e ative **API do Google Apps Script**.
2. **Copiar os dois IDs**
   - No editor do Apps Script da planilha, abra *Configurações do projeto* (engrenagem) e copie o **ID do script**.
   - Em *Implantar > Gerenciar implantações*, selecione o App da Web que já existe e copie o **ID da implantação**.
3. **Gerar a credencial**
   - Num computador com Node, rode `npx @google/clasp@2.4.2 login`.
   - O navegador abre: entre com a conta **da AECI** e permita o acesso.
   - O comando cria o arquivo `.clasprc.json` na pasta do usuário (no Windows, `%USERPROFILE%\.clasprc.json`). Copie o conteúdo inteiro.
4. **Guardar no GitHub**
   - No repositório, abra *Settings > Secrets and variables > Actions*.
   - Em **Secrets**, crie `CLASPRC_JSON` com o conteúdo do arquivo.
   - Em **Variables**, crie `APPS_SCRIPT_ID` (ID do script) e `APPS_SCRIPT_DEPLOYMENT_ID` (ID da implantação).
   - Depois, **apague** o `.clasprc.json` do computador. Ele dá acesso aos scripts da conta da AECI.
5. **Testar**
   - Em *Actions > Publicar Apps Script > Run workflow*, rode o workflow.
   - Ele tem que terminar verde. A partir daí, cada merge publica sozinho.

Se a senha da conta da AECI for trocada, ou o acesso for revogado em <https://myaccount.google.com/permissions>, a credencial para de valer: repita os passos 3 e 4.

### Primeira instalação (só se a planilha for recriada)

1. Na planilha, use *Extensões > Apps Script*, cole `apps-script/painel.gs` e salve.
2. Recarregue a planilha e use **Painel EMPETUR > Definir senha do /admin**.
3. Use *Implantar > Nova implantação > App da Web*:
   - *Executar como*: **Eu (aeciempetur@gmail.com)**;
   - *Quem pode acessar*: **Qualquer pessoa**.
   - Copie a URL, que termina em `/exec`.
4. Na Vercel, crie `VITE_ADMIN_ENDPOINT_URL` (tipo **Config**, **Production**) com essa URL e faça *Redeploy*.
5. Refaça a configuração única acima com os IDs novos.

A senha continua sendo definida só pelo menu da planilha, pela conta proprietária. A publicação automática não mexe nela.

## Rotina mensal (equipe da AECI)

1. No e-Fisco, gere a planilha da categoria e do ano, como no manual (UG 560801, "Todos" os registros, Despesa Gerencial Executiva, *Gerar planilha*).
2. Entre no `/admin`, escolha o exercício e anexe o arquivo.
3. Confira a prévia e clique em **Gravar na planilha**.
4. Repita para cada categoria que mudou.
5. Em até 5 minutos, o painel público mostra os dados novos (é o tempo de cache do Google).

## Limites

- **O "antes" da prévia** é o que está publicado. Logo depois de uma gravação, ele pode levar até 5 minutos para refletir a mudança.
- **Senha compartilhada:** a senha é uma só para a equipe. Troque quando alguém sair do setor.
- **Formulário de sugestões:** o mesmo script pode recebê-lo. Preencha `ID_PLANILHA_SUGESTOES` com uma planilha separada e não publicada, e troque `SUGGESTION_ENDPOINT_URL` no site. Até lá, ele segue no script antigo.
