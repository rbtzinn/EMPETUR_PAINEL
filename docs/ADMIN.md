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

No cartão **Novo exercício**, clique em **Criar exercício 2027**. O /admin:
- cria a aba `2027` com o mesmo cabeçalho das outras;
- inclui o ano na aba `ANOS_PUBLICADOS`.

O site lê `ANOS_PUBLICADOS` para saber quais anos mostrar. Como a planilha é publicada inteira, a aba nova já fica disponível. **Não é preciso mexer no código nem republicar nada.** Depois disso, é só atualizar as categorias de 2027 normalmente.

Para tirar um ano do painel sem apagar a aba, mude a coluna "Publicado" desse ano para `NÃO` em `ANOS_PUBLICADOS`.

## Segurança

- **Senha:** não fica no site nem no GitHub. A conta proprietária define a senha dentro da planilha, e o script guarda só um código derivado dela (hash com sal).
- **Login com nome e senha.** O nome de quem operou fica registrado em cada ação.
- **Tentativas limitadas:** depois de 5 senhas erradas, o login bloqueia por 15 minutos.
- **Sessão:** vale 2 horas. Trocar a senha derruba todas as sessões abertas.
- **CPF:** é mascarado no navegador e de novo no servidor.
- **Histórico e cópias de segurança** ficam numa planilha **privada**, criada automaticamente na conta da AECI: "Painel EMPETUR - Admin (privado)". A planilha principal é publicada inteira, então nada interno pode ficar nela. Se a aba antiga `HISTORICO_ADMIN` existir na planilha principal, ela é movida para a privada e apagada na primeira ação.
- **Desfazer:** cada gravação guarda a versão anterior da aba (até 5 por ano), e o botão "Desfazer" restaura a mais recente.

> Quem é **editor** da planilha principal pode alterar dados e o script direto pelo Google Sheets. Com o /admin, ninguém precisa ser editor: deixe só a conta da AECI como dona.

## Instalação ou atualização do script (conta da AECI)

Faça tudo **logado como `aeciempetur@gmail.com`**.

1. **Colar o script**
   - Na planilha principal, use *Extensões > Apps Script*.
   - Apague o conteúdo do editor, cole [`docs/apps-script/painel.gs`](apps-script/painel.gs) e clique em **Salvar**.
2. **Senha**
   - Recarregue a planilha e use **Painel EMPETUR > Definir senha do /admin**. Isso só é necessário na primeira instalação ou para trocar a senha.
3. **Publicar**
   - **Primeira vez:** use *Implantar > Nova implantação > App da Web*.
     - *Executar como*: **Eu (aeciempetur@gmail.com)**.
     - *Quem pode acessar*: **Qualquer pessoa**.
     - Copie a URL, que termina em `/exec`.
   - **Atualizando o script:** use *Implantar > Gerenciar implantações*, clique no lápis, em *Versão* escolha **Nova versão** e depois **Implantar**. A URL continua a mesma. Não crie uma implantação nova, senão a URL muda.
   - Se o Google pedir autorização de novo (o script agora também cria a planilha privada), autorize com a conta da AECI.
4. **Ligar no site** (só na primeira vez)
   - Na Vercel, crie a variável `VITE_ADMIN_ENDPOINT_URL` do tipo **Config**, com a URL do passo 3, para **Production**.
   - Faça *Redeploy*.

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
