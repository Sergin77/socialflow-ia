/* =========================================================
   SocialFlow AI — Dashboard (dashboard.js)
   Mostra números de resumo, ideias rápidas, datas
   comemorativas do mês e itens recentes.
   ========================================================= */

(function () {
  const A = SFApp;

  // Principais datas comerciais no Brasil por mês (1 = Janeiro ... 12 = Dezembro)
  const COMMEMORATIVE_DATES = {
    1: [
      { day: "01/01", name: "Ano Novo", angle: "Boas-vindas ao novo ano, horários de retorno e convite para começar bem." },
      { day: "15/01", name: "Volta às aulas / Rotina", angle: "Organização da rotina de janeiro e praticidade para o dia a dia." },
      { day: "30/01", name: "Liquidação de Verão", angle: "Destaque de serviços ou itens ideais para o verão e fim de mês." }
    ],
    2: [
      { day: "14/02", name: "Pré-Carnaval", angle: "Preparação para o feriado: cuidados, horários especiais e reservas antecipadas." },
      { day: "20/02", name: "Carnaval", angle: "Aviso de funcionamento no feriado e conteúdo leve de bastidores." },
      { day: "28/02", name: "Retomada pós-feriado", angle: "Convite para colocar os cuidados e pedidos em dia após o Carnaval." }
    ],
    3: [
      { day: "08/03", name: "Dia Internacional da Mulher", angle: "Homenagem genuína às clientes e profissionais, sem clichês vazios." },
      { day: "15/03", name: "Dia do Consumidor", angle: "Agradecimento aos clientes do bairro e destaque do seu principal diferencial." },
      { day: "20/03", name: "Início do Outono", angle: "Novidades da estação e cuidados recomendados para a mudança de clima." }
    ],
    4: [
      { day: "07/04", name: "Dia Mundial da Saúde", angle: "Dica prática de bem-estar e autocuidado ligada ao seu segmento." },
      { day: "15/04", name: "Semana da Páscoa", angle: "Encomendas, horários especiais e ideias para presentear ou celebrar." },
      { day: "28/04", name: "Dia da Sogra / Família", angle: "Post descontraído de relacionamento para gerar comentários no perfil." }
    ],
    5: [
      { day: "01/05", name: "Dia do Trabalho", angle: "Bastidores da equipe e valorização de quem faz o negócio acontecer." },
      { day: "2º Dom", name: "Dia das Mães", angle: "Sugestões de presentes, agendamentos antecipados e kits especiais." },
      { day: "25/05", name: "Dia do Orgulho Nerd / Criativo", angle: "Conteúdo leve e curioso para engajar o público nas redes." }
    ],
    6: [
      { day: "12/06", name: "Dia dos Namorados", angle: "Ideias para presentear ou aproveitar a dois, com chamada para reserva." },
      { day: "21/06", name: "Início do Inverno", angle: "Cuidados, sabores ou novidades perfeitas para os dias mais frios." },
      { day: "24/06", name: "Festas Juninas", angle: "Clima junino nos bastidores, enquete nos Stories e produtos temáticos." }
    ],
    7: [
      { day: "10/07", name: "Férias de Julho", angle: "Dicas e soluções práticas para quem está em casa ou viajando em julho." },
      { day: "20/07", name: "Dia do Amigo", angle: "Post para marcar um amigo nos comentários e trazer novos seguidores." },
      { day: "26/07", name: "Dia dos Avós", angle: "Conteúdo afetivo celebrando famílias e gerações." }
    ],
    8: [
      { day: "2º Dom", name: "Dia dos Pais", angle: "Sugestões de presentes e serviços sob medida para homenagear os pais." },
      { day: "15/08", name: "Dia da Gestante / Família", angle: "Atendimento acolhedor e orientações úteis para o público." },
      { day: "29/08", name: "Fim de mês / Planejamento", angle: "Convite para agendar com calma antes da virada do mês." }
    ],
    9: [
      { day: "07/09", name: "Feriado de 7 de Setembro", angle: "Horários de funcionamento no feriado e convite para aproveitar o descanso." },
      { day: "15/09", name: "Dia do Cliente", angle: "Reconhecimento a quem compra local e convite para avaliação ou indicação." },
      { day: "22/09", name: "Início da Primavera", angle: "Renovação, novidades leves e cores da nova estação." }
    ],
    10: [
      { day: "01/10", name: "Outubro Rosa", angle: "Mensagem informativa de conscientização e cuidado preventivo." },
      { day: "12/10", name: "Dia das Crianças", angle: "Sugestões criativas para famílias e lembranças especiais." },
      { day: "15/10", name: "Dia dos Professores", angle: "Homenagem aos professores e ideias de mimos para agradecer." }
    ],
    11: [
      { day: "01/11", name: "Novembro Azul", angle: "Conteúdo educativo de cuidado preventivo com tom respeitoso." },
      { day: "15/11", name: "Esquenta Black Friday", angle: "Antecipe os destaques do mês e convide clientes para a lista VIP no WhatsApp." },
      { day: "Últ. Sex", name: "Black Friday", angle: "Divulgação clara e honesta das condições especiais informadas pelo negócio." }
    ],
    12: [
      { day: "10/12", name: "Agenda de Fim de Ano", angle: "Aviso de horários disponíveis antes do Natal para evitar correria de última hora." },
      { day: "25/12", name: "Natal", angle: "Mensagem calorosa de agradecimento aos clientes e horários especiais." },
      { day: "31/12", name: "Retrospectiva e Ano Novo", angle: "Agradecimento pelo ano, bastidores marcantes e planos para o próximo ano." }
    ]
  };

  function animateNumber(el, target) {
    if (!el) return;
    const end = Number(target) || 0;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || end <= 0) {
      el.textContent = String(end);
      return;
    }
    const start = Number(el.dataset.lastVal || 0);
    el.dataset.lastVal = String(end);
    if (start === end) {
      el.textContent = String(end);
      return;
    }
    const duration = 480;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(start + (end - start) * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function renderDashboard() {
    const posts = SFStore.getPosts();
    const business = SFStore.getBusiness();

    // Intervalo da semana atual (segunda a domingo)
    const monday = A.startOfWeek(new Date());
    const weekStart = A.toISODate(monday);
    const weekEnd = A.toISODate(A.addDays(monday, 6));

    const scheduledThisWeek = posts.filter(function (p) {
      return p.scheduled_for && p.scheduled_for >= weekStart && p.scheduled_for <= weekEnd;
    }).length;
    const published = posts.filter(function (p) { return p.status === "publicado"; }).length;

    animateNumber(A.$("#stat-total"), posts.length);
    animateNumber(A.$("#stat-week"), scheduledThisWeek);
    animateNumber(A.$("#stat-published"), published);
    animateNumber(A.$("#stat-left"), SFStore.getRemaining());

    // Barra guiada de 3 passos (P0)
    const guidedBar = A.$("#dash-guided-bar");
    const guidedTag = A.$("#guided-progress-tag");
    if (guidedBar) {
      const s1 = Boolean(business);
      const s2 = posts.length > 0;
      const s3 = posts.some(function (p) { return Boolean(p.scheduled_for); });
      const doneCount = (s1 ? 1 : 0) + (s2 ? 1 : 0) + (s3 ? 1 : 0);
      if (guidedTag) guidedTag.textContent = doneCount + " de 3 concluídos";
      const steps = [
        { ok: s1, num: "1", title: "Cadastrar empresa", sub: "Dados + catálogo real", href: "#empresa" },
        { ok: s2, num: "2", title: "Gerar 1º conteúdo", sub: "Legenda, Reels ou Campanha", href: "#legendas" },
        { ok: s3, num: "3", title: "Agendar na semana", sub: "Organizar no calendário", href: "#calendario" }
      ];
      guidedBar.innerHTML = steps.map(function (st) {
        return (
          '<a href="' + st.href + '" class="guided-step' + (st.ok ? " is-done" : "") + '">' +
            '<span class="guided-num">' + (st.ok ? "✓" : st.num) + "</span>" +
            '<div><strong>' + st.title + '</strong><span>' + st.sub + "</span></div>" +
          "</a>"
        );
      }).join("");
    }

    // Meta realista (usa capacidade semanal da empresa ou 3 posts/semana) + Oportunidades registradas (P2)
    const goalLabel = A.$("#dash-goal-label");
    const goalBar = A.$("#dash-goal-bar");
    const weeklyTarget = (business && business.weeklyCapacity) ? Number(business.weeklyCapacity) : 3;
    const weeklyDone = Math.min(weeklyTarget, scheduledThisWeek);
    if (goalLabel) goalLabel.textContent = scheduledThisWeek + " de " + weeklyTarget + " posts na semana";
    if (goalBar) goalBar.style.width = Math.round((weeklyDone / weeklyTarget) * 100) + "%";

    const totals = SFStore.getTotalMetrics ? SFStore.getTotalMetrics() : { contacts: 0, clicks: 0, orders: 0 };
    const hasMetrics = (totals.contacts + totals.clicks + totals.orders) > 0;
    if (hasMetrics) {
      animateNumber(A.$("#dash-opp-contacts"), totals.contacts);
      animateNumber(A.$("#dash-opp-clicks"), totals.clicks);
      animateNumber(A.$("#dash-opp-orders"), totals.orders);
    } else {
      if (A.$("#dash-opp-contacts")) A.$("#dash-opp-contacts").textContent = "—";
      if (A.$("#dash-opp-clicks")) A.$("#dash-opp-clicks").textContent = "—";
      if (A.$("#dash-opp-orders")) A.$("#dash-opp-orders").textContent = "—";
    }

    // 09. SocialFlow Score (5 dimensões de 0 a 20 — verificável e com proteção contra dados insuficientes)
    renderSocialFlowScore(business, posts, scheduledThisWeek, weeklyTarget);

    // 10. Relatório Semanal Inteligente (isolado por empresa ativa)
    renderWeeklyReport(business, posts, monday, weekStart, weekEnd, totals);

    const nicheId = business ? business.niche : "barbearia";
    const niche = DEMO_CONTENT.niches.find(function (n) { return n.id === nicheId; }) || DEMO_CONTENT.niches[0];

    // Recomendação do dia (Etapa 02)
    const recBox = A.$("#dash-daily-rec");
    if (recBox) {
      const catItem = business && business.catalog && business.catalog[0];
      const focusName = catItem ? catItem.name : (niche.sampleProducts[0] || "seu serviço principal");
      const recGoal = scheduledThisWeek === 0 ? "atrair" : (scheduledThisWeek === 1 ? "educar" : "divulgar");
      const recTitle = scheduledThisWeek === 0
        ? "Comece a semana destacando " + focusName
        : (scheduledThisWeek === 1
          ? "Publique uma dica rápida sobre " + focusName
          : "Faça um convite direto para encomendas ou agendamentos de " + focusName);
      const recDesc = business && business.mainGoal
        ? "Alinhado à sua meta: " + business.mainGoal + "."
        : "Manter " + weeklyTarget + " publicações por semana mantém seu negócio presente sem sobrecarregar.";
      recBox.innerHTML =
        '<p style="font-weight:700;margin-bottom:6px;">' + A.escapeHtml(recTitle) + "</p>" +
        '<p class="small muted" style="margin-bottom:12px;">' + A.escapeHtml(recDesc) + "</p>" +
        '<button type="button" class="btn btn-primary btn-sm quick-idea-btn" data-product="' + A.escapeHtml(focusName) + '" data-goal="' + recGoal + '" data-notes="' + A.escapeHtml(catItem ? (catItem.detail || "") : "") + '">Criar agora →</button>';
    }

    // Missões diárias de marketing (02 — persistidas por empresa e data local)
    const missionsBox = A.$("#dash-missions-list");
    const missionsTag = A.$("#dash-missions-tag");
    if (missionsBox && SFStore.getMissionsState) {
      const todayKey = A.toISODate(new Date());
      const bizId = business ? business.id : "demo";
      const mainProd = (business && business.catalog && business.catalog[0] && business.catalog[0].name) || (niche.sampleProducts[0] || "serviço principal");
      const defaultPool = [
        { id: "m1", title: "Publicar bastidores de " + mainProd, reason: "Bastidores geram confiança antes de oferecer.", time: "5 min", format: "Stories", route: "legendas", done: false, snoozed: false },
        { id: "m2", title: "Responder 1 dúvida comum do WhatsApp em post", reason: "Economiza tempo no atendimento e atrai clientes locais.", time: "8 min", format: "Feed", route: "legendas", done: false, snoozed: false },
        { id: "m3", title: "Gravar 1 vídeo curto (15–25s) sem aparecer", reason: "Reels simples ampliam o alcance orgânico no bairro.", time: "10 min", format: "Reels", route: "reels", done: false, snoozed: false },
        { id: "m4", title: "Revisar e atualizar sua Bio ou Oferta da semana", reason: "Perfil claro facilita o cliente chamar no link.", time: "5 min", format: "Bio", route: "bio", done: false, snoozed: false }
      ];
      let savedMissions = SFStore.getMissionsState(bizId, todayKey);
      if (!savedMissions || !savedMissions.length) {
        savedMissions = defaultPool.slice(0, 3);
        SFStore.saveMissionsState(bizId, todayKey, savedMissions);
      }
      const doneM = savedMissions.filter(function (m) { return m.done; }).length;
      if (missionsTag) missionsTag.textContent = doneM + " de " + savedMissions.length + " concluídas hoje";

      missionsBox.innerHTML = savedMissions.map(function (m, idx) {
        return (
          '<div class="catalog-row mission-row' + (m.done ? " is-done" : "") + (m.snoozed ? " is-snoozed" : "") + '">' +
            '<div>' +
              '<strong>' + A.escapeHtml(m.title) + "</strong>" +
              '<p class="small muted" style="margin:2px 0 0;">' + A.escapeHtml(m.reason) + " · " + A.escapeHtml(m.time) + " · " + A.escapeHtml(m.format) + (m.snoozed ? " · Adiada" : "") + "</p>" +
            "</div>" +
            '<div class="item-actions" style="margin-top:0;">' +
              '<a href="#' + A.escapeHtml(m.route) + '" class="btn btn-secondary btn-sm">Abrir</a>' +
              '<button type="button" class="btn btn-primary btn-sm" data-mission-done="' + idx + '">' + (m.done ? "✓ Feita" : "Concluir") + "</button>" +
              '<button type="button" class="btn btn-ghost btn-sm" data-mission-snooze="' + idx + '">' + (m.snoozed ? "Retomar" : "Adiar") + "</button>" +
              '<button type="button" class="btn btn-ghost btn-sm" data-mission-swap="' + idx + '" title="Substituir missão">↻</button>' +
            "</div>" +
          "</div>"
        );
      }).join("");

      missionsBox.dataset.bizId = bizId;
      missionsBox.dataset.dateKey = todayKey;
    }

    // Conteúdos aguardando sua revisão (rascunho ou ideia)
    const revBox = A.$("#dash-review-list");
    const revCount = A.$("#dash-review-count");
    if (revBox) {
      const pending = posts.filter(function (p) { return p.status === "ideia" || p.status === "rascunho"; });
      if (revCount) revCount.textContent = pending.length + " pendente(s)";
      if (!pending.length) {
        revBox.innerHTML = '<p class="small muted" style="margin:0;">Tudo revisado por aqui! Nenhum rascunho pendente.</p>';
      } else {
        revBox.innerHTML = pending.slice(0, 3).map(function (p) {
          return (
            '<div class="catalog-row" style="margin-bottom:8px;">' +
              '<div><strong style="font-size:0.84rem;">' + A.escapeHtml(p.title) + '</strong>' +
              '<p class="small muted" style="margin:2px 0 0;">' + A.escapeHtml(A.statusLabel(p.status)) + " · " + A.escapeHtml(p.platform) + "</p></div>" +
              '<button type="button" class="btn btn-secondary btn-sm" data-review-id="' + A.escapeHtml(p.id) + '">Revisar</button>' +
            "</div>"
          );
        }).join("");
      }
    }

    A.$("#dash-no-business").classList.toggle("hidden", Boolean(business));

    // Saudação personalizada
    const name = SFStore.getSettings().userName;
    A.$("#view-dashboard .view-intro").textContent =
      (name ? "Olá, " + name + "! " : "") + "Resumo do seu marketing nesta semana.";

    // Ideias rápidas para hoje (1 clique preenche o gerador)
    const quickBox = A.$("#quick-ideas-list");
    if (quickBox) {
      const ideas = [
        { title: "Atrair novos clientes", desc: niche.sampleProducts[0] || "serviço principal", goal: "atrair" },
        { title: "Dica útil do segmento", desc: niche.sampleProducts[1] || "cuidados no dia a dia", goal: "educar" },
        { title: "Engajar seguidores", desc: niche.sampleProducts[2] || "bastidores da equipe", goal: "engajar" }
      ];
      quickBox.innerHTML = ideas.map(function (item) {
        return (
          '<button type="button" class="quick-idea-btn" data-product="' + A.escapeHtml(item.desc) + '" data-goal="' + item.goal + '">' +
            "<strong>" + A.escapeHtml(item.title) + "</strong>" +
            "<span>Sugestão: " + A.escapeHtml(item.desc) + " →</span>" +
          "</button>"
        );
      }).join("");
    }

    // Datas comemorativas do mês atual (1 clique preenche o gerador com briefing pronto)
    const datesBox = A.$("#commemorative-dates-list");
    const monthTag = A.$("#dates-month-tag");
    if (datesBox) {
      const now = new Date();
      const monthNum = now.getMonth() + 1;
      const monthName = now.toLocaleDateString("pt-BR", { month: "long" });
      if (monthTag) monthTag.textContent = monthName.charAt(0).toUpperCase() + monthName.slice(1);
      const listDates = COMMEMORATIVE_DATES[monthNum] || COMMEMORATIVE_DATES[1];
      const defaultProduct = (niche.sampleProducts && niche.sampleProducts[0]) || "serviço principal";

      datesBox.innerHTML = listDates.map(function (d) {
        const note = "Post temático para " + d.name + " (" + d.day + "): " + d.angle;
        return (
          '<button type="button" class="quick-idea-btn" data-product="' + A.escapeHtml(defaultProduct) + '" data-goal="divulgar" data-notes="' + A.escapeHtml(note) + '">' +
            "<strong>" + A.escapeHtml(d.day + " · " + d.name) + "</strong>" +
            "<span>" + A.escapeHtml(d.angle) + " →</span>" +
          "</button>"
        );
      }).join("");
    }

    // Itens recentes (até 5)
    const list = A.$("#recent-list");
    if (A.isLoadingRemote && A.isLoadingRemote()) {
      list.innerHTML = '<div class="empty-state">⏳ Carregando seus dados…</div>';
      return;
    }
    if (!posts.length) {
      list.innerHTML =
        '<div class="empty-state">Nenhum conteúdo salvo ainda.<br>' +
        'Comece pelo <a href="#legendas">gerador de legendas</a> ou ' +
        'carregue exemplos em <a href="#configuracoes">Configurações</a>.</div>';
      return;
    }
    list.innerHTML = posts.slice(0, 5).map(function (p) { return A.renderPostItem(p); }).join("");
  }

  function handleQuickClick(event) {
    const btn = event.target.closest(".quick-idea-btn");
    if (!btn) return;
    if (typeof SFGenerator !== "undefined" && SFGenerator.prefillCaption) {
      SFGenerator.prefillCaption({
        product: btn.dataset.product,
        goal: btn.dataset.goal,
        notes: btn.dataset.notes || ""
      });
    }
    window.location.hash = "legendas";
  }

  const quickList = A.$("#quick-ideas-list");
  if (quickList) quickList.addEventListener("click", handleQuickClick);

  const datesList = A.$("#commemorative-dates-list");
  if (datesList) datesList.addEventListener("click", handleQuickClick);

  const recArea = A.$("#dash-daily-rec");
  if (recArea) recArea.addEventListener("click", handleQuickClick);

  const revArea = A.$("#dash-review-list");
  if (revArea) {
    revArea.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-review-id]");
      if (!btn) return;
      const post = SFStore.getPost(btn.dataset.reviewId);
      if (post) A.openPostModal(post);
    });
  }

  const missionsArea = A.$("#dash-missions-list");
  if (missionsArea) {
    missionsArea.addEventListener("click", function (e) {
      const bizId = missionsArea.dataset.bizId || "demo";
      const dateKey = missionsArea.dataset.dateKey || A.toISODate(new Date());
      const list = SFStore.getMissionsState ? SFStore.getMissionsState(bizId, dateKey) : null;
      if (!list) return;

      const doneBtn = e.target.closest("[data-mission-done]");
      if (doneBtn) {
        const i = Number(doneBtn.dataset.missionDone);
        list[i].done = !list[i].done;
        if (list[i].done) list[i].snoozed = false;
        SFStore.saveMissionsState(bizId, dateKey, list);
        renderDashboard();
        return;
      }
      const snoozeBtn = e.target.closest("[data-mission-snooze]");
      if (snoozeBtn) {
        const i = Number(snoozeBtn.dataset.missionSnooze);
        list[i].snoozed = !list[i].snoozed;
        SFStore.saveMissionsState(bizId, dateKey, list);
        renderDashboard();
        return;
      }
      const swapBtn = e.target.closest("[data-mission-swap]");
      if (swapBtn) {
        const i = Number(swapBtn.dataset.missionSwap);
        const alts = [
          { title: "Criar 1 Card PNG com foto real do negócio", reason: "Artes próprias destacam a identidade visual no feed.", time: "6 min", format: "Card PNG", route: "card" },
          { title: "Montar 1 oferta clara com validade real", reason: "Ofertas objetivas geram perguntas no WhatsApp.", time: "7 min", format: "Oferta", route: "ofertas" },
          { title: "Avaliar uma legenda antiga antes de repostar", reason: "Pequenos ajustes no gancho e CTA melhoram a clareza.", time: "4 min", format: "Avaliador", route: "avaliador" }
        ];
        const pick = alts[Math.floor(Math.random() * alts.length)];
        list[i] = Object.assign({ id: "swap-" + Date.now(), done: false, snoozed: false }, pick);
        SFStore.saveMissionsState(bizId, dateKey, list);
        renderDashboard();
      }
    });
  }

  let lastWeeklyReportData = null;

  function renderSocialFlowScore(business, posts, scheduledThisWeek, weeklyTarget) {
    const body = A.$("#dash-score-body");
    const badge = A.$("#dash-score-badge");
    if (!body) return;

    if (!business || !posts.length) {
      if (badge) badge.textContent = "Diagnóstico parcial";
      body.innerHTML =
        '<p class="small muted" style="margin-bottom:10px;">Dados insuficientes para calcular uma nota total confiável (sem nota enganosa).</p>' +
        '<ul class="small" style="margin:0;padding-left:18px;color:var(--texto-2);">' +
          "<li>" + (business ? "✓ Empresa cadastrada" : "Pendente: cadastre sua empresa em Minha empresa") + "</li>" +
          "<li>" + (posts.length ? "✓ Conteúdos criados" : "Pendente: salve pelo menos 1 conteúdo para ativar o Score") + "</li>" +
        "</ul>";
      return;
    }

    // 1. Identidade & Marca (0-20)
    let idScore = 8;
    if (business.city || business.hours || business.contact) idScore += 4;
    if (business.catalog && business.catalog.length) idScore += 4;
    if (business.brandGuide && business.brandGuide.version) idScore += 4;

    // 2. Frequência semanal (0-20)
    const freqScore = Math.min(20, Math.round((scheduledThisWeek / Math.max(1, weeklyTarget)) * 20));

    // 3. Qualidade & Revisão (0-20)
    const reviewed = posts.filter(function (p) { return p.status === "aprovado" || p.status === "publicado"; }).length;
    const qualScore = Math.min(20, Math.round((reviewed / posts.length) * 20));

    // 4. Planejamento no Calendário (0-20)
    const withDate = posts.filter(function (p) { return Boolean(p.scheduled_for); }).length;
    const planScore = Math.min(20, Math.round((withDate / posts.length) * 20));

    // 5. Clareza de Oferta & CTA (0-20)
    const withCta = posts.filter(function (p) { return Boolean(p.cta && p.cta.trim().length >= 6); }).length;
    const ctaScore = Math.min(20, Math.round((withCta / posts.length) * 20));

    const total = idScore + freqScore + qualScore + planScore + ctaScore;
    if (badge) badge.textContent = total + " / 100 · Verificável";

    const dims = [
      { label: "Identidade e marca", val: idScore, ev: business.brandGuide ? "Guia v" + business.brandGuide.version + " ativo" : "Complete catálogo e Guia de Marca" },
      { label: "Frequência semanal", val: freqScore, ev: scheduledThisWeek + " de " + weeklyTarget + " posts na semana" },
      { label: "Qualidade e revisão", val: qualScore, ev: reviewed + " de " + posts.length + " revisado(s)/publicado(s)" },
      { label: "Planejamento", val: planScore, ev: withDate + " de " + posts.length + " com data no calendário" },
      { label: "Clareza de CTA", val: ctaScore, ev: withCta + " de " + posts.length + " com chamada para ação" }
    ];

    body.innerHTML =
      '<div class="item-list" style="gap:6px;margin-bottom:10px;">' +
        dims.map(function (d) {
          return '<div class="catalog-row" style="padding:8px 10px;"><div><strong style="font-size:0.8rem;">' + d.label + '</strong><span class="small muted" style="display:block;font-size:0.72rem;">' + A.escapeHtml(d.ev) + '</span></div><strong style="color:var(--azul);">' + d.val + "/20</strong></div>";
        }).join("") +
      "</div>" +
      '<p class="small muted" style="margin:0;font-size:0.74rem;"><strong>Atividade editorial</strong> (cálculo reproduzível sobre seus dados internos) ≠ <strong>Desempenho real</strong> (alcance/vendas dependem de preenchimento manual).</p>';
  }

  function renderWeeklyReport(business, posts, monday, weekStart, weekEnd, totals) {
    const body = A.$("#dash-report-body");
    if (!body) return;
    const prevStart = A.toISODate(A.addDays(monday, -7));
    const prevEnd = A.toISODate(A.addDays(monday, -1));

    const thisWeekPosts = posts.filter(function (p) { return p.scheduled_for && p.scheduled_for >= weekStart && p.scheduled_for <= weekEnd; });
    const prevWeekPosts = posts.filter(function (p) { return p.scheduled_for && p.scheduled_for >= prevStart && p.scheduled_for <= prevEnd; });

    const drafts = posts.filter(function (p) { return p.status === "ideia" || p.status === "rascunho"; }).length;
    const approved = posts.filter(function (p) { return p.status === "aprovado"; }).length;
    const published = posts.filter(function (p) { return p.status === "publicado"; }).length;

    const todayKey = A.toISODate(new Date());
    const missions = (SFStore.getMissionsState && business) ? SFStore.getMissionsState(business.id, todayKey) : null;
    const missionsDone = missions ? missions.filter(function (m) { return m.done; }).length : 0;
    const missionsTotal = missions ? missions.length : 0;

    const hasAnyMetric = (totals.contacts + totals.clicks + totals.orders) > 0;
    const metricsLabel = hasAnyMetric
      ? (totals.contacts + " contato(s) · " + totals.clicks + " clique(s) · " + totals.orders + " pedido(s) (manuais)")
      : "Não informado (preenchimento manual opcional)";

    const nextStep = drafts > 0
      ? "Revise os " + drafts + " rascunho(s)/ideia(s) pendentes para liberar no calendário."
      : (thisWeekPosts.length < ((business && business.weeklyCapacity) || 3)
        ? "Agende mais conteúdos para atingir sua meta semanal."
        : "Ótima constância! Anote os contatos recebidos nos posts publicados.");

    const periodText = A.formatDate(weekStart) + " a " + A.formatDate(weekEnd);
    const bizName = business ? business.name : "Nenhuma empresa ativa";

    lastWeeklyReportData = {
      app: "SocialFlow AI",
      business: bizName,
      period: periodText,
      generated_at: new Date().toISOString(),
      source: "Dados internos do SocialFlow AI + métricas manuais informadas pelo usuário",
      counts: {
        total_saved: posts.length,
        drafts_or_ideas: drafts,
        scheduled_approved: approved,
        published: published,
        scheduled_this_week: thisWeekPosts.length,
        scheduled_prev_week: prevWeekPosts.length,
        missions_done_today: missionsDone,
        missions_total_today: missionsTotal
      },
      manual_metrics: hasAnyMetric ? totals : "Não informado",
      next_step: nextStep
    };

    body.innerHTML =
      '<p class="small muted" style="margin-bottom:10px;"><strong>Empresa:</strong> ' + A.escapeHtml(bizName) + " · <strong>Período:</strong> " + periodText + "</p>" +
      '<div class="item-list" style="gap:6px;margin-bottom:10px;font-size:0.82rem;">' +
        '<div class="catalog-row" style="padding:8px 10px;"><span>Status dos conteúdos</span><strong>' + drafts + " rasc. · " + approved + " agend. · " + published + " publ.</strong></div>" +
        '<div class="catalog-row" style="padding:8px 10px;"><span>Comparação semanal</span><strong>' + thisWeekPosts.length + " esta sem. vs. " + prevWeekPosts.length + " sem. ant.</strong></div>" +
        '<div class="catalog-row" style="padding:8px 10px;"><span>Métricas manuais</span><strong style="text-align:right;">' + A.escapeHtml(metricsLabel) + "</strong></div>" +
      "</div>" +
      '<div class="strategy-box" style="margin-bottom:0;font-size:0.8rem;"><strong>Próximo passo:</strong> ' + A.escapeHtml(nextStep) + "</div>";
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (A.$("#report-export-txt")) {
    A.$("#report-export-txt").addEventListener("click", function () {
      if (!lastWeeklyReportData) return;
      const r = lastWeeklyReportData;
      const txt =
        "RELATÓRIO SEMANAL — SocialFlow AI\n" +
        "Empresa: " + r.business + "\n" +
        "Período: " + r.period + "\n" +
        "Fonte: " + r.source + "\n\n" +
        "- Rascunhos/Ideias: " + r.counts.drafts_or_ideas + "\n" +
        "- Agendados (aprovados): " + r.counts.scheduled_approved + "\n" +
        "- Publicados: " + r.counts.published + "\n" +
        "- Semana atual vs. anterior: " + r.counts.scheduled_this_week + " vs. " + r.counts.scheduled_prev_week + "\n" +
        "- Métricas manuais: " + (typeof r.manual_metrics === "string" ? r.manual_metrics : JSON.stringify(r.manual_metrics)) + "\n\n" +
        "Próximo passo sugerido: " + r.next_step + "\n";
      downloadFile("socialflow-relatorio-semanal.txt", txt, "text/plain;charset=utf-8");
      A.toast("Relatório semanal exportado em .txt!", "success");
    });
  }

  if (A.$("#report-export-json")) {
    A.$("#report-export-json").addEventListener("click", function () {
      if (!lastWeeklyReportData) return;
      downloadFile("socialflow-relatorio-semanal.json", JSON.stringify(lastWeeklyReportData, null, 2), "application/json;charset=utf-8");
      A.toast("Relatório semanal exportado em .json!", "success");
    });
  }

  A.onShow("dashboard", renderDashboard);
})();
