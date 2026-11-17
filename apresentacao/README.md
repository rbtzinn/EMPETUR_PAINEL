# Apresentação institucional do painel EMPETUR

13 slides sobre o painel, sua contribuição para a transparência ativa, a base legal e o uso. O encerramento inclui a rotina mensal do Controle Interno.

Abra `index.html` diretamente no navegador ou acesse `/apresentacao/` no servidor do projeto. A apresentação usa apenas HTML, CSS e JavaScript nativos; fontes do sistema, imagens e a cópia da Resolução estão na própria pasta. A consulta às referências externas e ao painel público precisa de internet.

## Controles

- Setas esquerda/direita, Page Up/Page Down e espaço: navegar.
- Home/End: primeiro/último slide.
- F: tela cheia.
- I ou botão Slides: índice.
- N ou botão Notas: apoio para quem apresenta.
- R ou botão Repetir: repetir as animações do slide atual.
- Botão de pausa: pausar ou retomar os movimentos, mantendo o conteúdo legível.
- Esc: fechar a janela de índice, notas ou fontes.
- Em celular: botões de navegação ou gesto horizontal; rolagem vertical para ler o slide.

O avanço é manual, e a preferência do sistema por movimento reduzido é respeitada. O botão Fontes reúne as referências legais. A impressão pelo navegador dispõe cada slide em uma página horizontal.

## Conteúdo e manutenção

- `index.html`: textos, capturas, notas e referências.
- `apresentacao.css`: identidade visual, transições e adaptação ao celular.
- `apresentacao.js`: navegação, índice, notas e tela cheia.
- `motion.css` e `motion.js`: títulos por palavras, transições direcionais, luz de fundo, mapa vetorial, fluxos, demonstrações visuais e etapas mensais animadas.
- `img/`: capturas de referência do painel. Os indicadores nas imagens não são dados ao vivo.
- `referencias/`: cópia local da Resolução TC nº 319/2026, fornecida no projeto.

A orientação mensal resume o procedimento de `../docs/ADMIN.md`. O valor de referência do painel é o **liquidado**, que não deve ser confundido com pagamento já realizado. A apresentação descreve o apoio do painel às obrigações de transparência, sem afirmar certificação ou conformidade integral.

O mapa animado da abertura usa a geometria continental de `../public/maps/pernambuco-municipios.json`, incorporada como SVG para funcionar sem rede. As cores e conexões são ilustrativas e não representam volumes de contratação. Os cursores, destaques e documentos animados nos tutoriais também são ilustrações, sem alterar os indicadores das capturas. Os movimentos param ao sair do slide e respeitam a preferência do sistema por movimento reduzido.

`npm run build` também copia esta pasta para `dist/apresentacao/`. Nenhuma dependência é necessária para essa cópia.
