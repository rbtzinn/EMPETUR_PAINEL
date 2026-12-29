export const pt = {
  locale: "pt-BR",
  languageSwitcher: {
    label: "Selecionar idioma",
    options: { pt: "PT", en: "EN" },
  },
  common: {
    cancel: "Cancelar",
    close: "Fechar",
    continue: "Continuar",
    back: "Voltar",
    clear: "Limpar",
    searchOrSelect: "Pesquisar ou selecionar...",
    showAll: "Exibir Todos",
    noResultsFor: 'Nenhum resultado para "{term}"',
    noData: "Sem dados",
    noResults: "Nenhum resultado",
    noDataFound: "Nenhum dado encontrado.",
    officialPortal: "Portal",
    transparency: "Transparência",
    contracts: "Contratações",
    dashboard: "Dashboard",
    consultCommitment: "Consulte o Empenho",
    pendingDefinition: "A definir",
    clearFilters: "Limpar Filtros",
    shows: "shows",
    showUpperSingular: "SHOW",
    showUpperPlural: "SHOWS",
    records: "Registros",
  },
  topbar: {
    navLinks: [
      { id: "inicio", label: "Início" },
      { id: "painel", label: "Painel" },
      { id: "gestao", label: "Gestão" },
      { id: "sobre", label: "Sobre" },
      { id: "glossario", label: "Glossário" },
      { id: "contato", label: "Contato" },
    ],
    transparency: "Transparência",
    officialPanel: "Painel Oficial",
    accessData: "Acessar Dados",
    accessPanel: "Acessar Painel",
  },
  confirmModal: {
    title: "Visitar Site Oficial?",
    description:
      "Você será redirecionado para o portal institucional da EMPETUR na mesma aba. Deseja continuar?",
    cancel: "Cancelar",
    confirm: "Continuar",
  },
  hero: {
    badge: "Transparência Ativa • Resolução TC nº 319/2026",
    titlePrefix: "Painel de Pagamentos",
    titleHighlight: "de Eventos e Apresentações Artísticas",
    description:
      "Consulte, de forma clara e acessível, a execução financeira dos apoios da EMPETUR a eventos voltados ao desenvolvimento, à promoção e à comercialização do turismo em Pernambuco.",
    stats: {
      presentations: "Apresentações Lidas",
      municipalities: "Municípios Atendidos",
      artists: "Artistas Diferentes",
    },
    cta: "Explorar o Painel",
    backgroundAlt: "Imagem institucional do painel",
    search: {
      label: "Buscar pagamento por artista ou município",
      placeholder: "Artista, banda ou município",
      button: "Buscar pagamento",
    },
    photos: {
      credit: "Foto",
      pause: "Pausar fotos",
      play: "Retomar fotos",
      next: "Próxima foto",
      previous: "Foto anterior",
    },
  },
  abertura: {
    hint: "Role para entrar na festa",
    aria: "Abertura do painel",
    skip: "Pular abertura e ir para a busca",
  },
  rota: {
    kicker: "Rota das festas",
    title: "Do litoral ao Sertão",
    note: "Valores liquidados pela EMPETUR em cada município, somando todos os anos da base.",
    mapAria: "Mapa de Pernambuco com a rota pelos municípios em destaque",
    stop: "Parada",
    paid: "Valor liquidado",
    presentations: "Apresentações",
    cta: "Ver pagamentos em",
  },
  filme: {
    title: "As festas de Pernambuco",
  },
  accessibility: {
    title: "Preferências de acessibilidade",
    display: "Exibição",
    typography: "Texto e espaçamento",
    altoContraste: "Alto contraste",
    fonteLegivel: "Fonte legível",
    escalaCinza: "Escala de cinza",
    destacarLinks: "Destacar links",
    ocultarImagens: "Ocultar imagens",
    tamanhoFonte: "Tamanho da fonte",
    espacamento: "Espaçamento entre letras",
    alturaLinha: "Altura da linha",
    increase: "Aumentar",
    decrease: "Diminuir",
    reset: "Restaurar padrões",
  },
  banner: {
    title: "Consulta simples\ne rápida.",
    description:
      "Encontre rapidamente onde foi, o que foi e quando foi através dos nossos filtros inteligentes.",
    imageAlt: "Público em evento cultural",
    chips: [
      "Ano",
      "Ciclo Festivo",
      "Município",
      "Artista/Banda",
      "Valor Liquidado",
    ],
  },
  panelSection: {
    title: "Consulta Rápida",
    description:
      "Filtre ou clique diretamente nos itens da tabela para refinar a busca.",
    loading: "Sincronizando base e-Fisco...",
    clear: "Limpar",
    advancedPanel: "Painel Avançado",
    filters: {
      municipio: "Municípios",
      ciclo: "Ciclos",
      ano: "Anos",
      dataEvento: "Datas",
      artista: "Artistas",
      nomeCredor: "Razão Social (Credor)",
    },
    table: {
      title: "Extrato de Empenhos",
      subtitle:
        "Lista oficial de contratações baseada nos registros do e-Fisco",
      artistHeader: "Artista / Empenho",
      contractorHeader: "PJ / PF - Contratado",
      municipalityHeader: "Município",
      cycleHeader: "Ciclo",
      dateHeader: "Data / Prazo",
      regionAria: "Tabela de pagamentos",
      valueHeader: "Valor Liquidado",
      empty: "Nenhum resultado",
      ne: "NE:",
      deadline: "Limite:",
    },
  },
  internalControl: {
    steps: [
      {
        title: "Monitoramento de Contratações",
        desc: "Monitoramos os fluxos de fomento e inexigibilidade para identificar e mitigar riscos, visando à conformidade legal das contratações artísticas perante a Lei das Estatais e demais normativos aplicáveis.",
      },
      {
        title: "Transparência Cultural (TCE-PE)",
        desc: "Atendemos integralmente à Resolução TC nº 319/2026, garantindo a rastreabilidade total de dados como local, data, horário e duração de cada show, vedando a promoção pessoal.",
      },
      {
        title: "Foco no Resultado Final",
        desc: "Monitoramos as recomendações de melhoria para fortalecer a Administração Pública, garantindo a eficiência operacional e a entrega ágil das festividades à sociedade.",
      },
    ],
    footer:
      "Em estrita conformidade com a Resolução TC nº 319/2026, Decreto Estadual nº 47.087/2019 e Lei nº 13.303/2016",
  },
  about: {
    aria: "Sobre o painel",
    title: "Transparência em Foco",
    description:
      "Uma plataforma projetada para o cidadão consultar as contratações artísticas cruzando dados por ano, evento e município.",
    cards: [
      {
        title: "Objetivo Central",
        desc: "Centralizar informações para responder rapidamente a três perguntas fundamentais da gestão pública: onde foi, o que foi e quando foi.",
      },
      {
        title: "Fonte de Dados",
        desc: "Extraímos os registros diretamente da base contábil oficial do Governo do Estado (e-Fisco PE), com atualizações automatizadas mensalmente.",
      },
      {
        title: "Sanidade de Dados",
        desc: "Nosso motor de governança descarta automaticamente empenhos anulados e duplicidades antes da exibição e exibe apenas empenhos já liquidados.",
      },
    ],
    cta: "Entenda o Processo",
  },
  governanceModal: {
    title: "Motor de Governança",
    subtitle: "Como garantimos a precisão do painel",
    intro:
      "Os dados extraídos do sistema governamental (e-Fisco) contêm abreviações e empenhos cancelados. Nosso sistema aplica 4 camadas automáticas de saneamento:",
    steps: [
      {
        num: "1",
        color: "red",
        title: "Filtro de Valores",
        desc: "Só entram empenhos liquidados, e o valor exibido é o liquidado (serviço atestado). Não entram no painel: empenhos anulados ou ainda não liquidados, apoio a projetos por termo de fomento, depósitos e custas judiciais, apresentações fora de Pernambuco e linhas sem número de empenho (todos seguem na Base Bruta).",
      },
      {
        num: "2",
        color: "orange",
        title: "Dicionário de Nomes",
        desc: "Corrigimos divergências de digitação. Abreviações são normalizadas para os nomes oficiais dos municípios e bandas.",
      },
      {
        num: "3",
        color: "emerald",
        title: "Inteligência de Leitura",
        desc: "Nosso algoritmo lê o texto longo do contrato e extrai cirurgicamente a data real da apresentação e o artista.",
      },
      {
        num: "4",
        color: "blue",
        title: "Trava Anti-Duplicidade",
        desc: "Cada número de nota de empenho é contado uma única vez, mesmo quando aparece em mais de uma base do e-Fisco.",
      },
    ],
    acknowledge: "Entendi",
  },
  glossary: {
    aria: "Glossário e Dicionário de Dados",
    title: "Entenda o Painel",
    description:
      "Um guia rápido e oficial dos termos contábeis e culturais.",
    terms: [
      {
        title: "Ano Cultural",
        description:
          "Refere-se ao exercício financeiro em que as festividades ocorreram, permitindo analisar como o fomento à cultura se comporta ano a ano.",
      },
      {
        title: "Ciclo Cultural",
        description:
          "Os grandes momentos de celebração do nosso estado, como o Carnaval, São João e Pernambuco Meu País, eventos massivamente apoiados pela EMPETUR.",
      },
      {
        title: "Município Atendido",
        description:
          "A cidade ou localidade pernambucana oficial que sediou a apresentação artística e recebeu o fluxo turístico da festa.",
      },
      {
        title: "Artista ou Grupo",
        description:
          "A pessoa física ou jurídica (banda, cantor, grupo cultural) contratada via inexigibilidade ou edital para realizar a apresentação artística.",
      },
      {
        title: "Fomento (Valor Liquidado)",
        description:
          "O valor público liquidado, isto é, cujo serviço já foi atestado, para viabilizar a apresentação cultural. Empenhos ainda não liquidados não aparecem no painel.",
      },
      {
        title: "Horário e Duração (TCE-PE)",
        description:
          "Parâmetros exigidos pela Resolução TC nº 319/2026 para assegurar o cumprimento real da apresentação. Evidencia o controle rigoroso da entrega do show ao público.",
      },
      {
        title: "Data Limite de Pagamento",
        description:
          "Prazo de referência de até 30 dias corridos contados da data da apresentação, quando a obrigação do artista é cumprida (adimplemento), conforme o art. 40, XIV, \"a\", da Lei nº 8.666/1993 e as condições de pagamento do contrato. O pagamento depende da liquidação, que exige a entrega da nota fiscal e das certidões de regularidade pelo credor.",
      },
    ],
    dictionaryTitle: "Dicionário de Dados",
    dictionaryDescription:
      "Desenvolvemos um documento técnico detalhado para auditores e desenvolvedores que desejam cruzar a Base Bruta. Entenda as tipologias, chaves e origens do e-Fisco PE.",
    dictionaryButton: "Baixar PDF Oficial",
  },
  downloadDictionaryModal: {
    title: "Dicionário de Dados",
    description:
      "Baixe o documento oficial da EMPETUR contendo os metadados técnicos do painel em formato PDF.",
    cancel: "Cancelar",
    download: "Baixar PDF",
  },
  contact: {
    aria: "Contato e informações",
    title: "Canais de Contato",
    description:
      "Exerça sua cidadania. Acesse os canais oficiais da EMPETUR para esclarecimentos, denúncias ou solicitações da Lei de Acesso à Informação.",
    contacts: [
      {
        id: "email",
        label: "E-mail Oficial",
        value: "empetur@empetur.pe.gov.br",
        subValue: "Clique para enviar e-mail",
      },
      {
        id: "phone",
        label: "Telefone",
        copiedLabel: "Copiado!",
        value: "(81) 3182-8000",
        subValue: "Clique para copiar",
        copiedSubValue: "Salvo na área de transferência",
      },
      {
        id: "hours",
        label: "Atendimento",
        value: "Segunda a Sexta • 08h às 17h",
        subValue: "Finais de semana: Fechado",
      },
      {
        id: "location",
        label: "Localização",
        value: "Sede EMPETUR - Olinda/PE",
        subValue: "Ver no Google Maps",
      },
      {
        id: "esic",
        label: "Acesso à Informação",
        value: "Portal e-SIC PE",
        subValue: "Solicite dados não disponíveis",
      },
      {
        id: "ouvidoria",
        label: "Ouvidoria Geral",
        value: "Manifestações e Denúncias",
        subValue: "Registre sua reclamação",
      },
      {
        id: "observatorio",
        label: "Dados Turísticos",
        value: "Observatório de Turismo",
        subValue: "Acesse pesquisas e boletins",
      },
    ],
  },
  footer: {
    badge: "Controle Interno",
    description:
      "Painel Oficial de Contratações Artísticas. Transparência ativa garantindo o compromisso com a cultura e o turismo de Pernambuco.",
    serviceTitle: "Atendimento",
    hours: "Segunda a Sexta • 08h às 17h",
    locationTitle: "Localização",
    teamTitle: "Equipe de Desenvolvimento e Controle",
    privacy: "Política de Privacidade",
    efisco: "Portal e-Fisco PE",
    copyright: "Todos os direitos reservados.",
    credits: {
      idea: "Idealização",
      dev: "Desenvolvimento",
    },
    team: [
      { name: "Juliano Ferro", role: "Titular AECI" },
      { name: "Monique Ferraz", role: "Adjunta AECI" },
      { name: "Renan Santos", role: "Membro AECI" },
      { name: "Gabriel Farias", role: "Membro AECI" },
      { name: "Renata Borba", role: "Membro AECI" },
    ],
  },
  privacyModal: {
    title: "Política de Privacidade",
    subtitle: "Empresa de Turismo de Pernambuco S.A.",
    intro:
      "A Empresa de Turismo de Pernambuco Governador Eduardo Campos S.A. (EMPETUR) está comprometida com a segurança dos seus dados pessoais, com o respeito à sua privacidade e com a transparência em nossas operações. Esta Política de Privacidade explica como coletamos, usamos, armazenamos e protegemos suas informações.",
    sections: {
      whoWeAre: {
        title: "Quem Somos",
        description:
          "A EMPETUR é uma sociedade de economia mista, vinculada à Secretaria de Turismo, Esportes e Lazer de Pernambuco. Atuamos como controladores dos seus dados pessoais, responsáveis por decidir como eles serão tratados e protegidos. Nossa sede está localizada na Avenida Professor Andrade Bezerra, S/N, Salgadinho, Olinda/PE.",
      },
      legislation: {
        title: "Legislação",
        items: [
          "Lei nº 13.709/2018: LGPD",
          "Lei nº 12.527/2011: Lei de Acesso à Informação",
          "Lei Estadual nº 14.804/2012: LAI de Pernambuco",
          "Decreto Est. nº 49.265/2020: Política de Dados",
        ],
      },
      dataPublication: {
        title: "Publicação de Dados",
        description:
          "Neste painel específico de transparência, a divulgação de dados financeiros (como nomes de credores e valores pagos) ocorre para o cumprimento de obrigação legal e execução de políticas públicas, conforme o Art. 7º da LGPD combinado com a Lei de Acesso à Informação.",
      },
      dpo: {
        title: "Contato do Encarregado (DPO)",
        name: "Nome:",
        phone: "Telefone:",
        email: "E-mail:",
      },
    },
    updated: "Atualizado em: 10 de abril de 2025",
    confirm: "Estou Ciente",
  },
  cookie: {
    title: "Privacidade (LGPD)",
    description:
      "Utilizamos cookies anônimos para entender o tráfego e melhorar este painel. Nenhum dado pessoal é rastreado ou vendido.",
    refuse: "Recusar",
    accept: "Aceitar Analytics",
  },
  maintenance: {
    title: "Painel em manutenção",
    description:
      "Estamos atualizando e conferindo as bases oficiais para garantir a precisão dos dados. O painel volta em breve.",
  },
  dataError: {
    title: "Dados temporariamente indisponíveis",
    description:
      "Não foi possível carregar todas as bases oficiais do e-Fisco. Para não exibir números incompletos, o painel fica suspenso até a carga ser concluída.",
    contact:
      "Se o problema persistir, entre em contato com o Controle Interno da EMPETUR.",
    retry: "Tentar novamente",
  },
  suggestion: {
    floatingButton: "Sugerir Melhoria",
    title: "Sugerir Melhoria",
    subtitle: "Sua opinião ajuda a evoluir a transparência.",
    name: "Nome (Opcional)",
    namePlaceholder: "Como devemos te chamar?",
    email: "E-mail (Opcional)",
    emailPlaceholder: "Para darmos retorno",
    idea: "Sua Ideia",
    ideaPlaceholder: "O que podemos construir ou melhorar?",
    cancel: "Cancelar",
    sending: "Enviando",
    send: "Enviar",
    successTitle: "Enviado!",
    successDescription:
      "Obrigado por colaborar. Analisaremos sua ideia para melhorar o painel.",
    successButton: "Concluir",
    errorTitle: "Ops, falhou.",
    errorDescription:
      "Não conseguimos conectar ao servidor. Tente novamente em instantes.",
    retry: "Tentar Novamente",
    privacyNotice:
      "Nome e e-mail são opcionais e usados apenas para responder à sua sugestão (LGPD, Lei nº 13.709/2018). Não informe dados pessoais no campo da ideia.",
    tooFast: "Aguarde alguns segundos antes de enviar outra sugestão.",
  },
  breadcrumb: {
    aria: "Breadcrumb",
    portal: "Portal",
    transparency: "Transparência",
    contracts: "Contratações",
    dashboard: "Dashboard",
  },
  dashboard: {
    loading: "Carregando Dashboard Oficial...",
    mobileFilterButton: "Filtrar Resultados",
    shell: {
      navTitle: "Painel de Pagamentos",
      skipToContent: "Pular para o painel",
      sidebarAria: "Filtros e seções do painel",
      activeCount: "{n} ativo(s)",
      onThisPage: "Nesta página",
      sections: {
        summary: "Resumo",
        map: "Mapa por município",
        ranking: "Ranking de municípios",
        month: "Por mês",
        year: "Por ano",
        cycle: "Por ciclo",
        creditor: "Credores",
        artists: "Artistas",
        table: "Tabela de pagamentos",
      },
    },
    backToSite: "Voltar ao Site",
    tour: {
      dialogAriaLabel: "Tutorial guiado do painel",
      close: "Fechar",
      next: "Próximo",
      progress: "Etapa {current} de {total}",
      steps: {
        mobile: {
          filters: {
            title: "Abra os filtros quando quiser refinar",
            description:
              "Toque aqui para abrir os filtros do painel. Você pode combinar município, ciclo, ano, artista, credor e data do evento.",
          },
          summary: {
            title: "Este card resume a visão atual",
            description:
              "Aqui ficam o título do painel, a última atualização e os indicadores principais. Sempre que você filtrar algo, este bloco reflete a nova leitura.",
          },
          ranking: {
            title: "O ranking territorial é clicável",
            description:
              "Os municípios mostrados aqui funcionam como atalho. Basta tocar em um item para filtrar o painel inteiro por aquela cidade.",
          },
          artists: {
            title: "Top artistas também filtra o painel",
            description:
              "Este ranking mostra os artistas com mais apresentações na visão atual. Ao tocar em um nome, o filtro de artista é aplicado imediatamente.",
          },
          table: {
            title: "A tabela reúne os registros detalhados",
            description:
              "Aqui você consulta o histórico completo da visão atual. Dá para pesquisar, exportar e navegar pelos registros sem sair do painel.",
          },
        },
        default: {
          filters: {
            title: "Os filtros ficam na barra lateral",
            description:
              "Use a barra lateral para refinar o painel por município, ciclo, ano, credor, artista e data do evento. É o ponto de partida da navegação.",
          },
          viewMode: {
            title: "Você pode trocar o modo de visualização",
            description:
              "Aqui você alterna entre o modo BI, mais compacto, e o modo padrão, mais espaçado. Os dados continuam os mesmos, muda só a forma de leitura.",
          },
          summary: {
            title: "Este bloco resume a situação atual",
            description:
              "O cabeçalho centraliza os indicadores principais, a última atualização e os filtros ativos. É a melhor leitura rápida do painel inteiro.",
          },
          map: {
            title: "Mapa e ranking ajudam na leitura territorial",
            description:
              "Nesta área você entende a distribuição por município. Tanto o mapa quanto o ranking podem ser usados como filtros do painel.",
          },
          table: {
            title: "Aqui está o histórico detalhado",
            description:
              "A tabela mostra os registros da visão atual com pesquisa, exportação e scroll interno. É onde você confere o dado mais de perto.",
          },
        },
        bi: {
          filters: {
            title: "No BI, os filtros seguem no topo",
            description:
              "Mesmo no modo compacto, esta barra controla todo o painel. É por aqui que você cruza os recortes antes de analisar o restante da tela.",
          },
          kpis: {
            title: "Os KPIs mostram os números principais",
            description:
              "Este bloco resume rapidamente quantas apresentações, artistas e municípios aparecem na visão atual, além do principal destino.",
          },
          overview: {
            title: "Visão Geral — o resumo completo em 1 tela",
            description:
              "Esta aba reúne os KPIs, o ranking de artistas, o mapa, os gráficos e a tabela. É o ponto de entrada do painel BI.",
          },
          temporal: {
            title: "Aba Temporal — evolução ao longo do tempo",
            description:
              "Aqui você analisa tendências por mês e por ano. Clique em qualquer ponto do gráfico para filtrar o painel inteiro pelo período selecionado.",
          },
          spatial: {
            title: "Aba Territorial — onde acontecem os eventos",
            description:
              "Combine o mapa interativo com o gráfico de municípios e o donut para entender a concentração geográfica das apresentações.",
          },
          artistsTab: {
            title: "Aba Artistas — quem se apresenta mais",
            description:
              "Ranking dos artistas e credores com maior volume de shows. Clique em qualquer nome para filtrar o painel pelo artista selecionado.",
          },
          tableTab: {
            title: "Aba Tabela — o detalhe de cada contratação",
            description:
              "Consulte o extrato completo, pesquise por artista ou município e exporte os dados em CSV ou Excel diretamente daqui.",
          },
          map: {
            title: "Mapa e distribuição territorial ficam no centro da análise",
            description:
              "O mapa ajuda a enxergar a concentração das apresentações no estado. Clicar em um município também filtra o BI.",
          },
          table: {
            title: "A tabela concentra o detalhamento operacional",
            description:
              "Use esta área para consultar os registros filtrados, pesquisar itens específicos e exportar a visão atual com mais precisão.",
          },
          artists: {
            title: "O ranking de artistas funciona como atalho",
            description:
              "Aqui você vê quem mais aparece na seleção atual. Um clique no artista aplica o filtro correspondente e atualiza todo o BI.",
          },
        },
      },
    },
    topbar: {
      title: "Filtrar Dados",
      fields: {
        municipio: "Município",
        ciclo: "Ciclo Cultural",
        ano: "Ano",
        nomeCredor: "Razão Social",
        artista: "Artista",
        dataEvento: "Data do Evento",
        modelo: "Lei de Transparência",
        mes: "Mês",
      },
      clear: "Limpar",
      apply: "Aplicar Filtros",
    },
    biTabs: {
      overview: "Visão Geral",
      temporal: "Temporal",
      spatial: "Territorial",
      artists: "Artistas",
      table: "Tabela",
    },

    viewMode: {
      groupAria: "Alterar modo de visualização do painel",
      activePrefix: "Modo ativo:",
      switchPrefix: "Mudar para:",
      biLabel: "BI",
      biDescription: "Tela única compacta",
      defaultLabel: "Padrão",
      defaultDescription: "Layout com seções",
      biPanelAria: "Painel de dados - modo BI",
      defaultPanelAria: "Painel de dados - modo padrão",
    },
    header: {
      badge: "Painel de Transparência - e-Fisco PE",
      title: "Painel de Pagamentos de Eventos e Apresentações Artísticas",
      description:
        "Transparência sobre os pagamentos realizados para Eventos e Apresentações Artísticas apoiados pela EMPETUR, em atendimento à Lei Estadual nº 16.790/2019.",
      source: "Fonte",
      frequency: "Frequência",
      monthly: "Mensal",
      lastUpdate: "Última Atualização",
      lastUpdateUnavailable: "indisponível no momento",
    },
    filters: {
      active: "Filtros ativos:",
      badge: "Ativo",
      none: "nenhum (visão completa)",
      modeloOptions: {
        novo: "Resolução TC 319-2026",
        antigo: "Modelo Anterior"
      }
    },
    questions: {
      who: "Quem é?",
      where: "Onde foi?",
      when: "Quando foi?",
      whatTime: "Que horas foi?",
      duration: "Duração",
      howMuch: "Quanto foi?",
      creditor: "Credor",
      year: "Ano"
    },
    charts: {
      cycleTitle: "Apresentações por Ciclo",
      cycleTooltip:
        "Clique nas barras para filtrar os dados por ciclo específico.",
      yearTitle: "Apresentações por Ano",
      yearTooltip:
        "Estatísticas baseadas na data do empenho oficial emitida pela EMPETUR.",
      topMunicipiosTitle: "Top Municípios",
      topMunicipiosTooltip:
        "Clique na fatia ou no nome da cidade na legenda para filtrar o painel.",
      topArtistsTitle: "Top Artistas",
      topArtistsTooltip:
        "Ranking dos 10 artistas com o maior volume de apresentações contratadas.",
      topArtistsSubtitle: "Por Quantidade de Shows",
      monthTitle: "Apresentações por Mês",
      monthTooltip: "Análise de sazonalidade baseada nas datas das apresentações artísticas.",
      creditorTitle: "Top 5 Credores (Volume)",
      creditorTooltip: "Empresas ou agenciadores com maior número de shows contratados. Clique para filtrar.",
    },
    biExport: {
      button: "Exportar BI PDF",
      title: "Exportar BI em PDF",
      description:
        "Escolha entre um relatório estruturado com dados reais ou um snapshot visual fiel do BI atual.",
      modeGroupAria: "Escolher tipo de exportação do BI",
      modes: {
        report: {
          badge: "Recomendado",
          title: "Relatório estruturado",
          description:
            "Gera um PDF limpo com texto real, filtros ativos, indicadores, rankings e a tabela filtrada paginada.",
          bullets: [
            "Melhor para auditoria, arquivo institucional e impressão",
            "Sem depender da captura visual da tela",
            "Inclui resumo executivo e registros filtrados",
          ],
          action: "Exportar relatório PDF",
        },
        snapshot: {
          badge: "Visual",
          title: "Snapshot do painel",
          description:
            "Gera uma imagem fiel do dashboard BI exatamente como ele está sendo exibido no momento.",
          bullets: [
            "Mantém mapa, gráficos, tabela e KPIs na composição visual",
            "Oculta botões e barras de rolagem durante a captura",
            "Ideal para apresentação rápida e compartilhamento visual",
          ],
          action: "Exportar snapshot PDF",
        },
      },
      processingTitle: "Processando...",
      steps: {
        report: [
          "Organizando indicadores e filtros ativos...",
          "Montando o relatório paginado...",
          "Renderizando a tabela de registros...",
          "Finalizando o PDF...",
        ],
        snapshot: [
          "Capturando o painel...",
          "Processando imagem...",
          "Gerando PDF landscape...",
          "Finalizando...",
        ],
      },
      successTitle: {
        report: "Relatório PDF gerado com sucesso!",
        snapshot: "Snapshot PDF gerado com sucesso!",
      },
      successDescription: {
        report: "O download do relatório estruturado deve ter iniciado automaticamente.",
        snapshot: "O download do snapshot visual deve ter iniciado automaticamente.",
      },
      previewLabel: "Preview do PDF exportado",
      errorTitle: "Erro ao gerar PDF",
      errorDescription:
        "Tente novamente. Se o problema persistir, tente diminuir o zoom do navegador.",
      retry: "Tentar novamente",
      defaultError: "Não foi possível gerar o PDF do painel BI.",
      report: {
        badge: "Relatório estruturado de dados",
        generatedAt: "Gerado em",
        filters: "Filtros ativos",
        noFilters: "nenhum (visão completa)",
        recordsSubtitle: "{count} registros filtrados",
        emptyRecords: "Nenhum registro corresponde aos filtros ativos.",
        page: "Página",
        metrics: {
          presentations: "Apresentações encontradas",
          artists: "Artistas diferentes",
          municipalities: "Municípios atendidos",
          topDestination: "Top destino",
        },
        sections: {
          municipalities: "Top municípios",
          cycles: "Ciclos culturais",
          years: "Apresentações por ano",
          artists: "Top artistas",
          records: "Registros filtrados",
        },
      },
      errors: {
        missingElement: "Elemento do painel BI não encontrado para exportação.",
        notVisible: "O painel BI precisa estar visível na tela para exportar o PDF.",
        captureFailed: "Falha ao capturar o painel BI para exportação.",
        unexpected: "Falha inesperada ao exportar o PDF do BI.",
      },
    },
    kpi: {
      presentations: "Apresentações Encontradas",
      artists: "Artistas Diferentes",
      municipalities: "Municípios Atendidos",
      topDestination: "Destino Top:",
      topDestinationCard: "Top Destino",
    },
    standardLayout: {
      mapKicker: "Distribuição Territorial",
      mapTitle: "Apresentações por município - Pernambuco",
      mapDescription: "Clique em um município para filtrar o painel inteiro.",
      mappedMunicipalities: "municípios mapeados",
      rankingKicker: "Ranking Territorial",
      rankingTitle: "Top municípios por apresentações",
      rankingDescription: "Clique para filtrar o painel.",
      cycleKicker: "Distribuição por Ciclo",
      cycleDescription:
        "Comparativo entre Carnaval, São João, Apoio e Festival PE.",
      historyKicker: "Série Histórica",
      historyDescription: "Volume anual contratado pelo estado.",
      topArtistsKicker: "Top Artistas",
    },
    table: {
      title: "Histórico de Apresentações",
      subtitle: "Filtre ou pesquise pelos fomentos e credores",
      rawDatabase: "Base Bruta Completa",
      export: "Exportar Tabela",
      searchPlaceholder: "Pesquisar registro... (mín. 3 caracteres)",
      headers: {
        artist: "Artista / Empenho",
        creditor: "Credor / Documento",
        municipality: "Município",
        cycle: "Ciclo Cultural",
        eventDeadline: "Evento / Prazo Pagamento",
        value: "Valor Liquidado (R$)",
      },
      commitment: "Empenho:",
      deadline: "Data limite:",
      empty: "Nenhum registro encontrado para esta busca.",
    },
    exportModal: {
      title: "Exportar Tabela",
      description:
        "Estão visíveis {count} registros. Escolha o formato de download desejado para a sua análise.",
      cancel: "Cancelar",
      csv: "CSV (Dados Abertos)",
      excel: "Excel (.XLSX)",
    },
    rawDatabaseModal: {
      title: "Aviso sobre a Base Bruta",
      description:
        "A planilha que você está prestes a acessar contém todos os registros contábeis brutos do e-Fisco.\n\nEla possui mais linhas que o painel, pois inclui notas de empenho estornadas, anuladas ou duplicidades que a nossa inteligência de dados já limpou da tela principal.",
      back: "Voltar",
      access: "Acessar Base",
    },
  },
};

