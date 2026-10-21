# Área administrativa (/admin)

A área `/admin` do site permite que a equipe da AECI atualize o painel sem abrir a planilha: anexar a exportação do e-Fisco, conferir a prévia, gravar e, se precisar, desfazer.

**A alimentação do painel não muda.** O site continua lendo as abas publicadas da "Planilha Alimentadora do Painel". O /admin apenas **escreve** nessa planilha, por meio de um Apps Script que roda na conta proprietária (`aeciempetur@gmail.com`).

## Como funciona a segurança

- **A senha não fica no site nem no GitHub.** A conta proprietária define a senha dentro da planilha. O script guarda só um código derivado dela (hash com sal); nem quem tem acesso ao código vê a senha.
- **Login com nome e senha.** O nome de quem operou entra no histórico de cada ação.
- **Tentativas limitadas.** Depois de 5 senhas erradas, o login fica bloqueado por 15 minutos.
- **Sessão com prazo.** O login vale por 2 horas e só naquela aba do navegador. Trocar a senha derruba todas as sessões abertas.
- **CPF mascarado antes de sair do computador.** O navegador mascara os CPFs antes de enviar o arquivo, e o script mascara de novo ao gravar.
- **Nada é gravado sem prévia.** O /admin roda o mesmo filtro do painel e mostra "no ar hoje x com este arquivo" (apresentações e total liquidado). Se a queda for maior que 10%, exige confirmação extra.
- **Versão anterior guardada.** Cada gravação guarda uma cópia oculta da aba (`BKP_<ano>_<data>`, até 3 por ano), restaurável pelo botão "Desfazer".
- **Histórico.** A aba `HISTORICO_ADMIN` registra data, operador, ação e números de cada alteração. Ela não é publicada.

> Quem é **editor** da planilha consegue mexer nos dados direto pelo Google Sheets, com ou sem /admin. Mantenha como editores só pessoas do setor.

## Instalação (uma vez, conta da AECI, ~10 minutos)

Faça tudo **logado como `aeciempetur@gmail.com`**.

1. **Colar o script**
   - Abra a "Planilha Alimentadora do Painel" e use *Extensões > Apps Script*.
   - Apague o que estiver no editor e cole o conteúdo de [`docs/apps-script/painel.gs`](apps-script/painel.gs).
   - Clique em **Salvar**.
2. **Definir a senha**
   - Volte para a planilha e recarregue a página. Aparece o menu **Painel EMPETUR**.
   - Use **Painel EMPETUR > Definir senha do /admin**. Na primeira vez, o Google pede autorização: autorize com a conta da AECI.
   - A senha precisa de no mínimo 12 caracteres, com letras e números. Guarde-a num cofre de senhas do setor; não mande por chat ou e-mail.
3. **Mascarar os CPFs que já estão na planilha**
   - Use **Painel EMPETUR > Mascarar CPFs das bases**.
4. **Publicar o App da Web**
   - No editor do Apps Script, use *Implantar > Nova implantação*.
   - Em tipo, escolha **App da Web**.
   - Em *Executar como*, escolha **Eu (aeciempetur@gmail.com)**.
   - Em *Quem pode acessar*, escolha **Qualquer pessoa**. O acesso é protegido pela senha.
   - Clique em **Implantar** e copie a URL, que termina em `/exec`.
5. **Ligar no site**
   - Na Vercel, abra *Project > Settings > Environment Variables*.
   - Crie `VITE_ADMIN_ENDPOINT_URL` com a URL do passo 4.
   - Faça *Redeploy*.
6. **Testar**
   - Entre em `https://<endereço do painel>/admin` com o nome e a senha.
   - Confirme que aparecem as abas 2023 a 2026, as linhas de cada uma e a data de atualização.

Ao **alterar o script** no futuro, use *Implantar > Gerenciar implantações > Editar > Nova versão*. Isso mantém a mesma URL; criar uma implantação nova gera outra URL, e aí é preciso trocar a variável na Vercel.

## Rotina mensal (equipe da AECI)

1. Exporte do e-Fisco o exercício em `.xlsx` ou `.csv`, sem editar.
2. Entre no `/admin`, escolha o exercício e anexe o arquivo.
3. Confira a prévia. Os números devem ser parecidos com os do mês anterior; se houver queda forte, confira se a exportação veio completa.
4. Clique em **Gravar na planilha**. A data de atualização é registrada sozinha.
5. Em até 5 minutos, o painel público mostra os dados novos (esse é o tempo de cache do Google).

Se algo sair errado, use **Desfazer última atualização** na lista de bases.

## Limites atuais

- **Ano novo (ex.: 2027):** criar a aba, publicá-la e incluí-la no site ainda é feito pelo desenvolvedor (`src/config/dataSources.js`).
- **Formulário de sugestões:** o mesmo script pode recebê-lo (preencha `ID_PLANILHA_SUGESTOES` com uma planilha separada e não publicada e troque `SUGGESTION_ENDPOINT_URL` no site). Até lá, ele segue no script antigo.
- **Senha compartilhada:** a senha é uma só para a equipe. O nome informado no login identifica quem fez cada ação, mas não substitui um login individual. Quando a pessoa sair do setor, troque a senha.
