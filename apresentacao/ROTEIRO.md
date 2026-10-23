# Roteiro de fala — Painel de Contratações Artísticas

Tempo total: cerca de 10 minutos. Cada **[clique]** é um toque no passador (ou → no teclado). Nos slides 2, 5 e 7 os cliques revelam partes do mesmo slide antes de passar para o próximo.

## Antes de começar

1. No computador, abra o link da apresentação (projeto na Vercel, ver abaixo) e aperte **F** para tela cheia.
2. Aperte **C** (ou abra o link com `?controle` no fim, ex.: `empeturpainel-apresentacao.vercel.app/?controle`): aparece um QR code. Escaneie com o celular, que abre a tela com **Voltar** e **Avançar**. O celular pode estar no 4G; o computador precisa de internet (se a rede do local falhar, use o roteador do celular).
3. Quando o celular conecta, o QR some sozinho e aparece "📱 celular conectado" no canto da tela. O teclado e um passador comum continuam funcionando junto.

Se o celular desconectar, ele tenta de novo sozinho. Se não voltar, aperte **C** de novo no computador e escaneie.

### Publicar na Vercel (uma vez só)

1. Na Vercel, *Add New > Project* e importe o repositório `empetur_painel`.
2. Em *Root Directory*, escolha `apresentacao`. Em *Framework Preset*, deixe *Other*, sem comando de build.
3. Dê um nome ao projeto (ex.: `empetur-apresentacao`) e clique em *Deploy*. O link fica `https://empetur-apresentacao.vercel.app`.

A Vercel publica o que está na `main`. Links de preview de outras branches pedem login na Vercel, então o celular não abre o controle por eles.

---

## 1. Capa · ~40s

Bom dia a todos. Vou apresentar o Painel de Contratações Artísticas da EMPETUR.

A ideia é simples: quando a EMPETUR contrata um artista para se apresentar em uma festa no estado, esse gasto é público. E qualquer pessoa deveria conseguir saber quem se apresentou, onde foi e quanto custou, sem precisar pedir e sem entender de contabilidade.

O painel foi idealizado pela Karla Sabino, e eu fiz o desenvolvimento.

**[clique]**

## 2. Por que existe · ~1min

Essa informação sempre existiu. O problema é a forma como ela estava.

À esquerda está um exemplo de como o dado sai do sistema contábil do Estado, o e-Fisco: códigos, abreviações, "PAGTO REF APRES ARTIST". Para quem é da área, isso faz sentido. Para o cidadão, para um jornalista ou até para outro setor, não diz nada.

**[clique]** O painel pega esse mesmo registro e traduz.

**[clique]** Quem se apresentou.
**[clique]** Onde foi o show.
**[clique]** Quando aconteceu.
**[clique]** E quanto foi pago.

O exemplo na tela é fictício, mas é exatamente isso que o painel faz com cada registro real.

**[clique]**

## 3. O que é o painel · ~50s

Então, em uma frase: é um site público que responde três perguntas.

Quem se apresentou: o artista e a empresa que foi contratada.
Onde foi o show: o município e o ciclo festivo, seja Carnaval, São João ou outro.
E quanto custou: o valor liquidado, ou seja, o que foi efetivamente reconhecido depois que o serviço aconteceu.

E três detalhes importantes: a fonte é oficial, o próprio e-Fisco. A atualização é mensal. E o acesso é gratuito, sem cadastro nenhum.

**[clique]**

## 4. Números · ~50s

Para dar uma dimensão: hoje o painel reúne mais de 4.700 apresentações, em 181 municípios de Pernambuco, com quase 1.300 artistas diferentes.

Cada uma dessas apresentações pode ser consultada individualmente. Não é um resumo: é o dado completo, aberto.

Esses números são da atualização de 21 de outubro de 2026, e todos consideram só o valor liquidado.

**[clique]**

## 5. Passeio pelo portal · ~1min30

Vamos ver como isso aparece para quem acessa.

**[clique]** Logo na entrada, a primeira coisa que aparece é a base legal: transparência ativa, conforme a resolução do Tribunal de Contas. A pessoa já sabe por que aquilo está ali.

**[clique]** Logo abaixo, os números principais, calculados direto da base oficial.

**[clique]** E um botão para ir direto aos dados completos.

**[clique]** Mais abaixo fica a Consulta Rápida. Aqui a pessoa pergunta do jeito dela: escolhe o município, o ciclo, o ano, a data ou o nome do artista. Dá para digitar ou escolher na lista.

**[clique]** E a resposta vem em forma de lista oficial, com os empenhos que batem com a busca.

**[clique]**

## 6. Mapa · ~1min

Um dos pontos mais fortes do painel é o mapa.

As apresentações não ficam concentradas na capital: elas chegam do litoral ao sertão. De Recife a Petrolina, passando por Caruaru, Garanhuns e Serra Talhada.

No painel, esse mapa é interativo. Se eu clicar na minha cidade, o painel inteiro passa a mostrar só o que aconteceu lá: quanto foi investido, quem se apresentou e em qual festa.

A animação aqui é ilustrativa. A distribuição real, município por município, está no painel.

**[clique]**

## 7. Cada show é rastreável · ~1min30

E aqui está a parte que dá credibilidade a tudo: cada linha tem prova.

**[clique]** Todo registro traz o número do empenho. Com esse número, qualquer pessoa consegue conferir o pagamento no e-Fisco e no Diário Oficial. Ninguém precisa confiar só no painel.

**[clique]** Aparece quem recebeu, com razão social e CNPJ. Quando é pessoa física, o CPF aparece mascarado, para respeitar a LGPD.

**[clique]** Onde foi e em qual festa.

**[clique]** Quando foi e qual o prazo de pagamento.

**[clique]** Quanto foi pago, sempre pelo valor liquidado.

**[clique]** E quem quiser analisar por conta própria pode baixar tudo em CSV ou Excel, ou acessar a base bruta completa.

**[clique]**

## 8. Para quem · ~1min

Uma ferramenta só atende públicos bem diferentes.

O cidadão e a imprensa descobrem quanto a sua cidade recebeu e quem se apresentou, sem precisar abrir pedido de informação.

A gestão da EMPETUR passa a enxergar a distribuição dos shows por região e por ciclo, o que ajuda a planejar e a prestar contas.

O Tribunal de Contas e o controle conseguem conferir cada apresentação pelo número do empenho, como pede a Resolução 319 de 2026.

E outros órgãos têm aqui um modelo que pode ser aplicado a outras áreas com gasto público relevante.

**[clique]**

## 9. Compromissos legais · ~1min

O painel não é só uma boa ideia: ele responde a obrigações legais.

A Lei de Acesso à Informação pede que o órgão publique sem que ninguém precise pedir. O painel está no ar e é atualizado todo mês.

A Resolução 319 do Tribunal de Contas pede data, local, atração e duração de cada show. Cada linha da tabela traz esses dados.

A LGPD pede que o gasto seja mostrado sem expor a pessoa. Por isso o CPF fica mascarado e o CNPJ da empresa aparece.

E o Programa Nacional de Transparência Pública pede dados abertos, acessíveis e com fonte. Tudo pode ser baixado, e a fonte e a data aparecem em todas as telas.

**[clique]**

## 10. Acessível e aberto · ~50s

Transparência só vale se todo mundo conseguir usar.

O painel tem tradução para Libras, alto contraste, ajuste de fonte e espaçamento, e versão em inglês. Funciona bem no celular, e na primeira visita um tutorial mostra como usar.

E para quem quer levar os dados: exportação em CSV e Excel, e um relatório em PDF pronto para anexar a um processo ou a uma reportagem.

**[clique]**

## 11. Encerramento · ~40s

Para fechar: transparência de verdade é aquela que qualquer pessoa entende.

O painel está no ar em empetur-painel.vercel.app. Quem quiser já pode apontar a câmera do celular para o QR code e abrir agora.

Agradeço a atenção e fico à disposição para perguntas.

*(Deixe este slide na tela durante as perguntas.)*
