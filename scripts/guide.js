/* =========================================================
   SocialFlow AI — Passo a passo das ferramentas (guide.js)
   ---------------------------------------------------------
   Central interativa de aprendizado contextual:
   - Abre automaticamente no guia da tela que o usuário está
     usando no momento (botão "? Como usar" no topo).
   - Permite consultar o passo a passo de todas as 22 telas,
     buscar por palavra-chave e ir direto para a ferramenta.
   ========================================================= */

const SFGuide = (function () {
  const A = SFApp;

  const GUIDES = [
    {
      view: "dashboard",
      group: "Criação",
      title: "Dashboard & Central de Comando",
      summary: "Seu painel central para acompanhar a semana, ver missões diárias e pedir ações rápidas em linguagem natural.",
      steps: [
        "Use a barra 'Caminho rápido' no topo se for seu primeiro acesso: cadastre a empresa, gere o 1º post e agende na semana.",
        "Na 'Central de comando', digite o que quer fazer hoje (ex.: 'divulgar combo de sexta') e clique em 'Montar plano' para ver a prévia antes de agir.",
        "Clique em 'Entrevista guiada (Onboarding)' sempre que quiser ajustar objetivo, canal principal e ritmo semanal.",
        "Acompanhe o SocialFlow Score e o Relatório Semanal para manter constância — preencha métricas manuais nos posts publicados quando quiser medir retorno."
      ],
      tip: "No topo da tela, você pode alternar entre 'Modo: Iniciante' (menu mais enxuto) e 'Modo: Profissional' (todas as ferramentas)."
    },
    {
      view: "empresa",
      group: "Conta",
      title: "Minha Empresa, Catálogo, Guia de Marca e Memória",
      summary: "O cérebro do seu negócio: tudo o que você cadastrar aqui personaliza todas as outras ferramentas automaticamente.",
      steps: [
        "Preencha nome, segmento (entre 55 opções), público-alvo, cidade, horários, contato e diferenciais reais.",
        "Adicione até 10 produtos/serviços no 'Catálogo real' com preços ou condições verdadeiras para evitar valores inventados.",
        "Configure o 'Guia de Marca' (palavras preferidas e palavras proibidas) e salve para versionar sua identidade.",
        "Em 'Memória evolutiva', adicione preferências confirmadas (ex.: 'não usar gírias') — você pode excluir ou desativar a qualquer momento."
      ],
      tip: "Quanto mais real for o cadastro da sua empresa, mais humanos e específicos ficam os textos gerados."
    },
    {
      view: "legendas",
      group: "Criação",
      title: "Gerar Legenda (3 abordagens + edição parcial)",
      summary: "Cria 3 versões distintas de legenda sob medida com gancho, corpo, CTA, hashtags e ideia visual.",
      steps: [
        "Escolha um produto do seu catálogo (ou digite o tema), selecione objetivo, rede social, tom e formato.",
        "Se quiser contexto atual, marque 'Pesquisar na internet' e escreva detalhes extras no campo de instrução.",
        "Clique em gerar e alterne entre as 3 abordagens ('Direta', 'Bastidores' e 'Educativa') nas abas do resultado.",
        "Para ajustar só uma frase sem perder o resto, use a caixa '✏️ Revisão de trecho', depois copie ou salve no Calendário."
      ],
      tip: "Confira sempre o bloco de 'Revisão automática' abaixo da legenda antes de publicar."
    },
    {
      view: "campanha",
      group: "Criação",
      title: "Campanha Completa (Feed + Stories + Reels)",
      summary: "Monta 3 peças integradas para divulgar uma oferta, novidade ou serviço durante a semana.",
      steps: [
        "Selecione o tipo de campanha e clique em um item do seu catálogo (ou digite o produto/serviço).",
        "Adicione detalhes reais como validade, horário ou condição especial e clique para gerar.",
        "Use '✏️ Ajustar texto' em qualquer peça para editar somente aquela sem sobrescrever as outras.",
        "Clique em 'Agendar todas' para enviar Feed (Terça), Stories (Quarta) e Reels (Quinta) ao Calendário."
      ],
      tip: "Você pode copiar cada peça separadamente ou editar no modal antes de salvar."
    },
    {
      view: "reels",
      group: "Criação",
      title: "Ideias para Reels",
      summary: "Gera 5 roteiros completos com gancho inicial, cenas passo a passo, texto na tela e CTA.",
      steps: [
        "Informe o segmento, o objetivo do vídeo e o produto/serviço em destaque.",
        "Escolha o estilo de vídeo e clique em 'Gerar 5 ideias'.",
        "Leia o gancho e o roteiro em cenas; clique em '📺 Teleprompter' para ler o roteiro rolando na tela enquanto grava.",
        "Clique em 'Editar e salvar' para guardar os melhores roteiros no seu Histórico ou Calendário."
      ],
      tip: "Os primeiros 3 segundos (Gancho) são o mais importante — fale olhando para a câmera em local bem iluminado."
    },
    {
      view: "card",
      group: "Criação",
      title: "Criar Card, Carrossel, Stories 5 telas e Fotografia",
      summary: "Estúdio visual 100% no navegador para criar artes em PNG, carrosséis (3–6 slides), Stories 9:16 e ajustar fotos de produtos.",
      steps: [
        "Escolha o formato: Card quadrado, Stories 9:16, Carrossel (3–6 slides) ou Sequência Stories (5 telas).",
        "Envie uma foto real do seu produto (ou puxe da Biblioteca de Mídia) e use os controles de brilho, contraste, saturação e zoom.",
        "Personalize título, subtítulo, cor da marca e navegue pelos slides para adicionar, reordenar (↑ ↓) ou remover telas.",
        "Clique em baixar PNG (individual ou todos os slides na ordem) para postar direto nas redes."
      ],
      tip: "Use o botão 'Comparar original' para checar o Antes/Depois da sua foto sem perder o arquivo original."
    },
    {
      view: "lote",
      group: "Criação",
      title: "Produção em Lote (7/15/30d) e Biblioteca de Mídia",
      summary: "Gera vários posts de uma vez com controle de progresso e guarda as fotos/logos da empresa.",
      steps: [
        "Na aba 'Produção em Lote', escolha o horizonte (7, 15 ou 30 dias), o limite de posts (3 a 12) e o tema foco.",
        "Clique em 'Iniciar lote' — você pode pausar/cancelar a qualquer momento e depois clicar em 'Retomar pendentes' sem duplicar itens.",
        "Use '🔄 Regenerar só este item' se quiser trocar um post específico sem perder os outros.",
        "Na aba 'Biblioteca de Mídia', envie fotos/logos (até 2 MB), confirme direitos de uso e clique em 'Usar no Card' quando precisar."
      ],
      tip: "A busca da Biblioteca de Mídia entende sinônimos como 'logo/marca', 'foto/produto' e 'promo/oferta'."
    },
    {
      view: "comercial",
      group: "Inteligência",
      title: "Central Comercial (6 ferramentas)",
      summary: "Reúne Sazonalidade dinâmica, Lançamentos em 4 fases, Anúncios, Analisador (texto + arte), Engajamento e Central de Ideias.",
      steps: [
        "Sazonalidade: filtre por região e antecedência (7/15/30d) e agende o preparo de datas comerciais no Calendário.",
        "Lançamentos: informe produto e data prevista para gerar 8 ações nas 4 fases (Antecipação → Continuidade).",
        "Anúncios: gere 3 variações por canal usando apenas fatos reais (nunca compra mídia automaticamente).",
        "Analisador, Engajamento e Ideias: revise texto + arte local, salve dinâmicas de Stories ou converta ideias direto em legendas."
      ],
      tip: "Na Central de Ideias, clicar em 'Descartar' esconde a ideia para esta empresa — e você pode restaurar quando quiser."
    },
    {
      view: "estrategista",
      group: "Inteligência",
      title: "Estrategista IA (7, 15 ou 30 dias)",
      summary: "Monta um plano editorial realista respeitando o tempo e a capacidade semanal da sua empresa.",
      steps: [
        "Escolha o horizonte (7, 15 ou 30 dias), o objetivo principal e adicione observações opcionais.",
        "Clique em gerar para receber canais, frequência, indicadores e ações agrupadas por semana com esforço e materiais.",
        "Não gostou de uma semana específica? Clique em '🔄 Revisar só Semana X' para atualizar somente ela mantendo as outras intactas.",
        "Salve o plano no Calendário ou use as pautas como guia para gerar suas legendas."
      ],
      tip: "Defina sua capacidade semanal real em 'Minha empresa' para o plano caber na sua rotina."
    },
    {
      view: "consultor",
      group: "Inteligência",
      title: "Consultor IA (Chat de Marketing)",
      summary: "Tire dúvidas estratégicas do dia a dia com um consultor que já conhece o contexto da sua empresa.",
      steps: [
        "Digite uma dúvida objetiva (ex.: 'como atrair clientes no começo do mês?' ou 'como responder cliente que acha caro?').",
        "Envie a mensagem e leia as recomendações práticas adaptadas ao seu segmento.",
        "Faça perguntas de continuação para aprofundar uma ideia ou pedir um exemplo pronto.",
        "Copie as respostas úteis ou leve a ideia para o Gerador de Legenda."
      ],
      tip: "Nunca envie dados pessoais de clientes (CPF, telefone privado, senhas) no chat."
    },
    {
      view: "diagnostico",
      group: "Inteligência",
      title: "Diagnóstico de Perfil e Radar de Oportunidades",
      summary: "Avalia pontos de melhoria do seu perfil social e identifica oportunidades de pauta para o seu segmento.",
      steps: [
        "Na aba Diagnóstico, informe como está sua bio, frequência atual e principal dificuldade para receber recomendações práticas.",
        "Na aba Radar, informe um tema ou serviço para mapear dúvidas comuns e ângulos de conteúdo.",
        "Use os achados para ajustar sua Bio ou criar legendas educativas que respondam às dores reais do cliente."
      ],
      tip: "Refaça o diagnóstico uma vez por mês para acompanhar sua evolução."
    },
    {
      view: "equipe",
      group: "Inteligência",
      title: "Equipe de Agentes IA",
      summary: "Orquestra Estrategista, Redator e Revisor Cruzado em sequência para entregar uma campanha completa revisada.",
      steps: [
        "Informe o produto/serviço, o objetivo detalhado e o horizonte da campanha.",
        "Clique para executar e acompanhe o progresso em tempo real das etapas (com teto de chamadas de IA).",
        "Leia a 'Revisão cruzada rastreável' (verifica clichês, CTAs e preços contra seu catálogo).",
        "Clique em 'Aprovar e salvar como rascunho no Calendário' — nada é publicado sem sua revisão."
      ],
      tip: "Se alguma etapa falhar por instabilidade de rede, clique em 'Repetir etapa' sem perder o que já foi concluído."
    },
    {
      view: "local",
      group: "Inteligência",
      title: "Marketing Local",
      summary: "Gera ideias hiperlocais conectadas à sua cidade, bairro e rotina da região.",
      steps: [
        "Confirme a cidade/região cadastrada em Minha Empresa (ou digite o bairro foco).",
        "Informe o produto ou serviço que deseja destacar localmente e clique em gerar.",
        "Adapte as sugestões incluindo pontos de referência reais e horários de atendimento."
      ],
      tip: "Citar o nome do bairro/cidade na 1ª ou 2ª linha aumenta muito a identificação de quem mora perto."
    },
    {
      view: "simulador",
      group: "Inteligência",
      title: "Simulador de Público-Alvo",
      summary: "Testa seu texto antes de postar sob o olhar de 3 perfis fictícios para antecipar dúvidas e objeções.",
      steps: [
        "Cole a legenda ou oferta que você pretende publicar (mínimo 15 caracteres).",
        "Personalize os 3 perfis de cliente (ex.: 'Cliente com pressa', 'Primeira compra', 'Cliente fiel').",
        "Clique em simular e analise as objeções e ajustes sugeridos para deixar sua mensagem mais clara."
      ],
      tip: "Lembre-se: são hipóteses simuladas para melhorar o texto — não substituem conversar com seus clientes reais."
    },
    {
      view: "multiplicador",
      group: "Criação",
      title: "Multiplicador de Conteúdo (6 canais)",
      summary: "Transforma 1 ideia ou texto base em versões adaptadas para Instagram, Stories, Reels, WhatsApp, Facebook e TikTok.",
      steps: [
        "Digite o produto/tema e cole o texto base ou os pontos principais da mensagem.",
        "Marque os canais desejados e clique em multiplicar.",
        "Revise cada caixa gerada, copie com 1 clique ou salve direto como rascunho no Histórico."
      ],
      tip: "Ideal para aproveitar uma boa ideia a semana toda sem parecer que você está repetindo o mesmo texto."
    },
    {
      view: "avaliador",
      group: "Criação",
      title: "Avaliador de Conteúdo (0–100)",
      summary: "Dá nota editorial em 5 critérios (Clareza, Gancho, Público, Identidade e CTA) e aponta trechos para melhorar.",
      steps: [
        "Cole o rascunho do seu post no campo de texto e clique em avaliar.",
        "Veja a pontuação de cada critério e leia o quadro 'Trechos apontados para revisão localizada'.",
        "Compare seu texto original com a versão revisada sugerida e copie o que fizer mais sentido para sua marca."
      ],
      tip: "A nota avalia estrutura e clareza do texto — nunca promete curtidas ou vendas automáticas."
    },
    {
      view: "ofertas",
      group: "Criação",
      title: "Criador de Ofertas",
      summary: "Calcula preço final, economia e margem bruta em tempo real para montar ofertas honestas e lucrativas.",
      steps: [
        "Informe o produto, preço original, percentual de desconto e (se souber) o seu custo.",
        "Confira o cálculo exato ao vivo — o sistema alerta se o desconto deixar a margem negativa.",
        "Preencha uma validade real (ex.: 'até sexta 18h') sem urgência falsa e clique para enviar à Central de Campanhas."
      ],
      tip: "Sempre confira se o preço final cobre seu custo antes de divulgar qualquer desconto."
    },
    {
      view: "bio",
      group: "Criação",
      title: "Gerador de Bio",
      summary: "Cria 3 estilos de biografia respeitando o limite de caracteres do Instagram (150), TikTok (80) ou WhatsApp (139).",
      steps: [
        "Escolha o canal (Instagram, TikTok ou WhatsApp), informe seu diferencial, cidade e chamada para ação.",
        "Clique em gerar para receber 3 opções: Profissional, Direta para vendas e Acolhedora.",
        "Edite ao vivo acompanhando o contador de caracteres e clique em copiar para colar no seu perfil."
      ],
      tip: "Uma boa bio responde em 3 segundos: o que você faz, onde atende e como falar com você."
    },
    {
      view: "calendario",
      group: "Organização",
      title: "Calendário Editorial",
      summary: "Organize visualmente todos os seus posts por semana ou mês e acompanhe o status de cada publicação.",
      steps: [
        "Alterne entre a visão 'Semana' e 'Mês' e navegue pelas datas com as setas.",
        "Clique em qualquer item para editar texto, mudar data ou atualizar o status (Ideia → Rascunho → Aprovado → Publicado).",
        "Use 'Montar semana (7 dias)' para preencher rapidamente uma semana inteira de rascunhos.",
        "Exporte sua agenda em .txt, .csv ou clique em '🖨️ PDF' para imprimir/salvar relatório limpo."
      ],
      tip: "Trabalhar com 3 a 5 posts aprovados na semana já traz excelente constância sem sobrecarregar sua rotina."
    },
    {
      view: "respostas",
      group: "Organização",
      title: "Respostas Rápidas (DM e WhatsApp)",
      summary: "Modelos prontos e editáveis para responder dúvidas comuns de preço, horário, endereço e agendamento.",
      steps: [
        "Abra a tela — as respostas já vêm adaptadas com o nome e o tom de voz da sua empresa ativa.",
        "Substitua os colchetes como [seu endereço] ou [horário] pelos seus dados reais.",
        "Clique em '📋 Copiar resposta' para colar no Direct ou WhatsApp do cliente."
      ],
      tip: "Responder rápido e com cordialidade no WhatsApp faz enorme diferença na conversão de contatos."
    },
    {
      view: "historico",
      group: "Organização",
      title: "Histórico, Favoritos e Versões",
      summary: "Guarda tudo o que você já criou para esta empresa, com filtros, favoritos e restauração de versão anterior.",
      steps: [
        "Use a busca e os filtros de tipo, status ou '⭐ Só favoritos' para encontrar qualquer conteúdo rápido.",
        "Clique em '☆ Favoritar' nos seus melhores posts para reutilizar no futuro.",
        "Ao editar um post, o sistema guarda a versão anterior — clique em '↺ Versão anterior' se quiser desfazer uma edição.",
        "Use '🖨️ PDF' para exportar seu histórico limpo ou '🔍 Buscar (Ctrl+K)' no topo de qualquer tela."
      ],
      tip: "Cada empresa cadastrada tem seu próprio Histórico isolado."
    },
    {
      view: "configuracoes",
      group: "Conta",
      title: "Configurações, Lembretes e Privacidade (LGPD)",
      summary: "Ajuste preferências gerais, lembretes locais, exportação completa dos seus dados e gerenciamento do armazenamento local.",
      steps: [
        "Defina como prefere ser chamado e qual sua rede social padrão.",
        "Ative opcionalmente os 'Lembretes locais' para revisar o calendário ao abrir o painel.",
        "Clique em 'Exportar meus dados (.json)' sempre que quiser baixar uma cópia completa das suas empresas e posts (LGPD).",
        "Use '📥 Carregar exemplos' se quiser testar o sistema com uma empresa fictícia pronta."
      ],
      tip: "Você tem controle total: pode exportar ou apagar seus dados a qualquer momento."
    }
  ];

  const modal = A.$("#guide-modal");
  const openBtn = A.$("#guide-open-btn");
  const closeBtn = A.$("#guide-close");
  const searchEl = A.$("#guide-search");
  const navEl = A.$("#guide-nav");
  const contentEl = A.$("#guide-content");

  let activeGuideView = "dashboard";

  function normalize(str) {
    return String(str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function renderGuideDetail(viewId) {
    if (!contentEl) return;
    const g = GUIDES.find(function (x) { return x.view === viewId; }) || GUIDES[0];
    activeGuideView = g.view;
    const currentHash = (window.location.hash || "#dashboard").replace("#", "") || "dashboard";

    contentEl.innerHTML =
      '<div class="guide-detail-head">' +
        '<span class="tag tag-blue">' + A.escapeHtml(g.group) + '</span>' +
        '<h3>' + A.escapeHtml(g.title) + '</h3>' +
        '<p class="muted">' + A.escapeHtml(g.summary) + '</p>' +
      '</div>' +
      '<ol class="guide-step-list">' +
        g.steps.map(function (st, idx) {
          return '<li><span class="guide-step-num">' + (idx + 1) + '</span><span>' + A.escapeHtml(st) + '</span></li>';
        }).join("") +
      '</ol>' +
      '<div class="guide-tip"><strong>💡 Dica prática:</strong> ' + A.escapeHtml(g.tip) + '</div>' +
      '<div class="form-actions" style="margin-top:14px;">' +
        (currentHash !== g.view
          ? '<button type="button" class="btn btn-primary btn-sm" id="guide-goto-btn">Ir para esta ferramenta →</button>'
          : '<span class="tag status-aprovado">✓ Você já está nesta tela</span>') +
      '</div>';

    const gotoBtn = A.$("#guide-goto-btn");
    if (gotoBtn) {
      gotoBtn.onclick = function () {
        closeGuide();
        if (A.showView) A.showView(g.view);
        else window.location.hash = g.view;
      };
    }
  }

  function renderGuideNav() {
    if (!navEl) return;
    const q = normalize(searchEl ? searchEl.value.trim() : "");
    const filtered = !q ? GUIDES : GUIDES.filter(function (g) {
      return normalize(g.title + " " + g.summary + " " + g.group + " " + g.steps.join(" ")).includes(q);
    });

    if (!filtered.length) {
      navEl.innerHTML = '<p class="small muted" style="padding:10px;">Nenhuma ferramenta encontrada.</p>';
      return;
    }

    const SIDEBAR_GROUPS = [
      {
        label: "Inteligência",
        items: [
          { view: "comercial", name: "Central Comercial" },
          { view: "consultor", name: "Consultor IA" },
          { view: "diagnostico", name: "Diagnóstico e Radar" },
          { view: "equipe", name: "Equipe de Agentes IA" },
          { view: "estrategista", name: "Estrategista IA" },
          { view: "local", name: "Marketing Local" },
          { view: "simulador", name: "Simulador de Público" }
        ]
      },
      {
        label: "Criação",
        items: [
          { view: "avaliador", name: "Avaliador (0–100)" },
          { view: "campanha", name: "Campanha completa" },
          { view: "ofertas", name: "Criador de Ofertas" },
          { view: "card", name: "Criar Card" },
          { view: "dashboard", name: "Dashboard" },
          { view: "bio", name: "Gerador de Bio" },
          { view: "legendas", name: "Gerar legenda" },
          { view: "reels", name: "Ideias para Reels" },
          { view: "lote", name: "Lote e Mídia" },
          { view: "multiplicador", name: "Multiplicador (6 canais)" }
        ]
      },
      {
        label: "Organização",
        items: [
          { view: "calendario", name: "Calendário" },
          { view: "historico", name: "Histórico" },
          { view: "respostas", name: "Respostas rápidas" }
        ]
      },
      {
        label: "Conta",
        items: [
          { view: "configuracoes", name: "Configurações" },
          { view: "empresa", name: "Minha empresa" }
        ]
      }
    ];

    const filteredViews = new Set(filtered.map(function (g) { return g.view; }));
    let html = "";
    SIDEBAR_GROUPS.forEach(function (grp) {
      const visible = grp.items.filter(function (it) { return filteredViews.has(it.view); });
      if (!visible.length) return;
      html += '<div class="guide-nav-group">' + A.escapeHtml(grp.label) + '</div>';
      html += visible.map(function (it) {
        const isAct = it.view === activeGuideView;
        return (
          '<button type="button" class="guide-nav-item' + (isAct ? ' active' : '') + '" data-guide-view="' + A.escapeHtml(it.view) + '">' +
            '<span class="guide-nav-dot" aria-hidden="true"></span>' +
            '<span class="guide-nav-label">' + A.escapeHtml(it.name) + '</span>' +
          '</button>'
        );
      }).join("");
    });
    navEl.innerHTML = html;
  }

  function openGuide(targetView) {
    if (!modal) return;
    const current = targetView || (window.location.hash || "#dashboard").replace("#", "") || "dashboard";
    activeGuideView = GUIDES.some(function (g) { return g.view === current; }) ? current : "dashboard";
    if (searchEl) searchEl.value = "";
    renderGuideNav();
    renderGuideDetail(activeGuideView);
    modal.classList.add("open");
  }

  function closeGuide() {
    if (modal) modal.classList.remove("open");
  }

  if (openBtn) openBtn.addEventListener("click", function () { openGuide(); });
  if (closeBtn) closeBtn.addEventListener("click", closeGuide);
  if (searchEl) searchEl.addEventListener("input", renderGuideNav);
  if (navEl) {
    navEl.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-guide-view]");
      if (!btn) return;
      renderGuideDetail(btn.dataset.guideView);
      renderGuideNav();
    });
  }
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeGuide();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && modal.classList.contains("open")) {
      closeGuide();
    }
  });

  return { openGuide: openGuide };
})();
