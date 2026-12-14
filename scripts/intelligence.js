/* =========================================================
   SocialFlow AI — Inteligência de Marketing (intelligence.js)
   Etapa 03: Estrategista IA (7/15/30d), Consultor IA (Chat),
   Diagnóstico de Perfil e Radar de Oportunidades.
   ========================================================= */

(function () {
  const A = SFApp;
  let lastStrategy = null;

  function requireBiz() {
    const biz = SFStore.getBusiness();
    if (!biz) {
      A.toast('Cadastre sua empresa primeiro em "Minha empresa".', "error");
      return null;
    }
    return biz;
  }

  /* =====================================================
     1. ESTRATEGISTA IA (7 / 15 / 30 DIAS)
     ===================================================== */
  const WEEK_ANGLES = [
    [
      { format: "Feed", theme: "Apresentação real de {prod}", action: "Mostre foto real, diferencial e convite claro para {contact}.", effort: "15 min", materials: "1 foto real em boa luz", justification: "Gera clareza imediata para quem descobre seu perfil." },
      { format: "Stories", theme: "Bastidores + Enquete rápida", action: "3 telas mostrando preparo/atendimento e enquete simples.", effort: "10 min", materials: "Celular + 2 clipes curtos", justification: "Estimula respostas diretas sem exigir produção complexa." },
      { format: "Reels", theme: "Dica útil ou dúvida frequente", action: "Vídeo de até 25s respondendo dúvida comum em {city}.", effort: "20 min", materials: "Roteiro curto + áudio limpo", justification: "Constrói autoridade local e atrai novos seguidores." }
    ],
    [
      { format: "Carrossel", theme: "Passo a passo: como funciona {prod}", action: "Explique em 4 slides o que esperar do atendimento e prazos reais.", effort: "20 min", materials: "3 fotos reais + texto curto", justification: "Reduz insegurança de clientes de primeira compra." },
      { format: "Stories", theme: "Caixinha de dúvidas + Horários", action: "Abra caixinha sincera e informe disponibilidade real da semana.", effort: "10 min", materials: "Foto do espaço/equipe", justification: "Converte curiosidade em conversa no WhatsApp/DM." },
      { format: "Feed", theme: "Prova real ou depoimento autorizado", action: "Compartilhe retorno real de cliente (com autorização) destacando {prod}.", effort: "15 min", materials: "Print autorizado ou foto do resultado", justification: "Reforça confiança social com base em fatos reais." }
    ]
  ];

  let lastStrategyCtx = null;

  function buildWeekActions(biz, weekNum, variantIdx) {
    const prod = (biz.catalog && biz.catalog[0] && biz.catalog[0].name) || "seu serviço principal";
    const contact = biz.contact || "WhatsApp da bio";
    const city = biz.city || "sua região";
    const cap = Math.max(1, Math.min(3, biz.weeklyCapacity || 3));
    const pool = WEEK_ANGLES[(weekNum + (variantIdx || 0)) % WEEK_ANGLES.length];
    return pool.slice(0, cap).map(function (t, i) {
      return {
        week: weekNum,
        day: "Semana " + weekNum + " · Ação " + (i + 1),
        format: t.format,
        theme: t.theme.replace(/\{prod\}/g, prod),
        action: t.action.replace(/\{contact\}/g, contact).replace(/\{city\}/g, city).replace(/\{prod\}/g, prod),
        effort: t.effort,
        materials: t.materials,
        justification: t.justification
      };
    });
  }

  function buildLocalStrategy(biz, horizon, goal, notes) {
    const cap = biz.weeklyCapacity || 3;
    const totalWeeks = horizon === "30" ? 4 : (horizon === "15" ? 2 : 1);
    const actions = [];
    for (let w = 1; w <= totalWeeks; w++) {
      buildWeekActions(biz, w, 0).forEach(function (a) { actions.push(a); });
    }
    lastStrategyCtx = { biz: biz, horizon: horizon, goal: goal, notes: notes, weekRevisions: {} };
    return {
      summary: "Plano realista de " + horizon + " dias focado em " + goal + " para " + biz.name + (notes ? " (" + notes + ")" : "") + ".",
      channels: "Instagram (Feed, Stories e Reels) + WhatsApp para atendimento direto.",
      frequency: cap + " publicações por semana (respeitando sua capacidade operacional).",
      kpis: "Contatos no DM/WhatsApp, cliques no link e respostas nos Stories.",
      actions: actions
    };
  }

  function renderStrategy(data, isAI) {
    lastStrategy = data;
    const box = A.$("#strategy-result");
    const out = A.$("#strategy-output");
    const tag = A.$("#strategy-tag");
    if (!box || !out) return;
    if (tag) tag.textContent = isAI ? "✨ Plano gerado por IA · revisão por semana disponível" : "Plano demonstrativo · revisão por semana disponível";

    const actions = Array.isArray(data.actions) ? data.actions : [];
    const weeksMap = {};
    actions.forEach(function (a) {
      const m = String(a.day || "").match(/Semana\s*(\d+)/i);
      const w = a.week || (m ? Number(m[1]) : 1);
      a.week = w;
      if (!weeksMap[w]) weeksMap[w] = [];
      weeksMap[w].push(a);
    });
    const weekNums = Object.keys(weeksMap).map(Number).sort(function (a, b) { return a - b; });

    out.innerHTML =
      '<div class="strategy-box"><strong>Resumo:</strong> ' + A.escapeHtml(data.summary || "") + "</div>" +
      '<div class="opp-metrics" style="margin-bottom:14px;">' +
        '<div class="opp-box" style="text-align:left;"><span class="result-label">Canais</span><p class="small" style="margin:4px 0 0;">' + A.escapeHtml(data.channels || "") + "</p></div>" +
        '<div class="opp-box" style="text-align:left;"><span class="result-label">Frequência</span><p class="small" style="margin:4px 0 0;">' + A.escapeHtml(data.frequency || "") + "</p></div>" +
        '<div class="opp-box" style="text-align:left;"><span class="result-label">Indicadores</span><p class="small" style="margin:4px 0 0;">' + A.escapeHtml(data.kpis || "") + "</p></div>" +
      "</div>" +
      weekNums.map(function (w) {
        return (
          '<div class="card" style="padding:12px 14px;margin-bottom:12px;">' +
            '<div class="card-header" style="margin-bottom:10px;">' +
              '<strong>Semana ' + w + '</strong>' +
              '<button type="button" class="btn btn-secondary btn-sm" data-strat-revise-week="' + w + '">🔄 Revisar só Semana ' + w + '</button>' +
            '</div>' +
            '<div class="item-list">' +
              weeksMap[w].map(function (a) {
                return (
                  '<div class="catalog-row">' +
                    '<div>' +
                      '<span class="tag tag-blue" style="margin-right:6px;">' + A.escapeHtml(a.day || "") + "</span>" +
                      '<span class="tag">' + A.escapeHtml(a.format || "Post") + "</span>" +
                      (a.effort ? ' <span class="tag">⏱️ ' + A.escapeHtml(a.effort) + '</span>' : '') +
                      '<p style="font-weight:700;margin:6px 0 2px;">' + A.escapeHtml(a.theme || "") + "</p>" +
                      '<p class="small muted" style="margin:0;">' + A.escapeHtml(a.action || "") + "</p>" +
                      (a.materials || a.justification
                        ? '<p class="small muted" style="margin:4px 0 0;">' +
                            (a.materials ? '<strong>Materiais:</strong> ' + A.escapeHtml(a.materials) + ' · ' : '') +
                            (a.justification ? '<strong>Por quê:</strong> ' + A.escapeHtml(a.justification) : '') +
                          '</p>'
                        : '') +
                    "</div>" +
                  "</div>"
                );
              }).join("") +
            "</div>" +
          "</div>"
        );
      }).join("");

    box.classList.remove("hidden");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  if (A.$("#strategy-output")) {
    A.$("#strategy-output").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-strat-revise-week]");
      if (!btn || !lastStrategy) return;
      const w = Number(btn.dataset.stratReviseWeek);
      const biz = SFStore.getBusiness();
      if (!biz) return;
      if (!lastStrategyCtx) lastStrategyCtx = { biz: biz, weekRevisions: {} };
      const rev = (lastStrategyCtx.weekRevisions[w] || 0) + 1;
      lastStrategyCtx.weekRevisions[w] = rev;
      const newWeekItems = buildWeekActions(biz, w, rev);
      const preserved = (lastStrategy.actions || []).filter(function (a) { return Number(a.week) !== w; });
      lastStrategy.actions = preserved.concat(newWeekItems).sort(function (a, b) { return (a.week || 1) - (b.week || 1); });
      renderStrategy(lastStrategy, false);
      A.toast("Semana " + w + " revisada — as demais semanas foram preservadas intactas!", "success");
    });
  }

  async function onStrategySubmit(e) {
    e.preventDefault();
    const biz = requireBiz();
    if (!biz) return;
    const horizon = A.$("#strat-horizon").value;
    const goal = A.$("#strat-goal").value;
    const notes = A.$("#strat-notes").value.trim();

    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn() && SFStore.canGenerate()) {
      const btn = A.$('#strategy-form button[type="submit"]');
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Montando estratégia com IA…";
      try {
        const res = await SFSupabase.generateWithAI("strategy", biz, {
          horizon: horizon,
          goal: goal,
          notes: notes,
          niche: biz.niche,
          nicheLabel: A.nicheLabel(biz.niche)
        });
        if (res && res.data && res.data.summary) {
          if (res.usage) SFStore.setUsageFromServer(res.usage.plan, res.usage.used);
          renderStrategy(res.data, true);
          A.refresh();
          A.toast("Plano estratégico gerado por IA!", "success");
          return;
        }
      } catch (err) {
        console.warn("Strategy fallback:", err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    }

    renderStrategy(buildLocalStrategy(biz, horizon, goal, notes), false);
    A.toast("Plano demonstrativo montado! Revise e envie para o Calendário.", "success");
  }

  function sendStrategyToCalendar() {
    if (!lastStrategy || !Array.isArray(lastStrategy.actions)) return;
    const monday = A.startOfWeek(new Date());
    const platform = SFStore.getSettings().defaultPlatform || "Instagram";
    lastStrategy.actions.slice(0, 7).forEach(function (act, i) {
      SFStore.addPost({
        title: (act.format ? act.format + " · " : "") + (act.theme || "Ação estratégica"),
        content_type: act.format === "Reels" ? "reels" : "calendario",
        platform: platform,
        status: "ideia",
        scheduled_for: A.toISODate(A.addDays(monday, i)),
        caption: act.action || "",
        cta: "",
        hashtags: "",
        visual: act.format || ""
      });
    });
    A.refresh();
    A.toast("Ações enviadas para o Calendário como ideias editáveis!", "success");
    window.location.hash = "calendario";
  }

  /* =====================================================
     2. CONSULTOR IA (CHAT CONTEXTUAL)
     ===================================================== */
  function appendChat(role, html) {
    const feed = A.$("#consultant-chat");
    if (!feed) return;
    const div = document.createElement("div");
    div.className = "chat-msg " + (role === "user" ? "is-user" : "is-ai");
    div.innerHTML = html;
    feed.appendChild(div);
    feed.scrollTop = feed.scrollHeight;
  }

  async function onConsultantSubmit(e) {
    e.preventDefault();
    const ok = A.validate([{ id: "consultant-input", message: "Escreva sua pergunta ou objetivo.", min: 4 }]);
    if (!ok) return;
    const biz = requireBiz();
    if (!biz) return;

    const inputEl = A.$("#consultant-input");
    const question = inputEl.value.trim();
    inputEl.value = "";
    appendChat("user", "<strong>Você</strong><p style='margin:4px 0 0;'>" + A.escapeHtml(question) + "</p>");

    const btn = A.$('#consultant-form button[type="submit"]');
    const orig = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Pensando…";

    let answer = null;
    let isAI = false;
    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn() && SFStore.canGenerate()) {
      try {
        const res = await SFSupabase.generateWithAI("consultant", biz, {
          question: question,
          niche: biz.niche,
          nicheLabel: A.nicheLabel(biz.niche)
        });
        if (res && res.data && res.data.reply) {
          answer = res.data;
          isAI = true;
          if (res.usage) SFStore.setUsageFromServer(res.usage.plan, res.usage.used);
          A.refresh();
        }
      } catch (err) {
        console.warn("Consultant fallback:", err.message);
      }
    }

    btn.disabled = false;
    btn.textContent = orig;

    if (!answer) {
      const prod = (biz.catalog && biz.catalog[0] && biz.catalog[0].name) || "seu principal serviço";
      answer = {
        reply: "Para " + biz.name + ", o caminho mais prático é transformar esse pedido em uma sequência simples de 3 pontos de contato na semana, usando fotos reais e uma chamada direta para " + (biz.contact || "o WhatsApp da bio") + ".",
        steps: [
          "Post de Feed mostrando " + prod + " com informação real de horário/prazo.",
          "3 Stories com enquete simples para abrir conversa com seguidores.",
          "Reels curto (15–25s) de bastidores sem precisar aparecer na câmera."
        ],
        suggestedProduct: prod,
        suggestedNotes: question
      };
    }

    const stepsHtml = Array.isArray(answer.steps) && answer.steps.length
      ? "<ul style='margin:8px 0 10px;padding-left:18px;'>" + answer.steps.map(function (s) { return "<li>" + A.escapeHtml(s) + "</li>"; }).join("") + "</ul>"
      : "";

    appendChat(
      "ai",
      "<strong>Consultor SocialFlow AI " + (isAI ? "· IA" : "· Sugestão guiada") + "</strong>" +
      "<p style='margin:6px 0;'>" + A.escapeHtml(answer.reply).replace(/\n/g, "<br>") + "</p>" +
      stepsHtml +
      '<button type="button" class="btn btn-primary btn-sm" data-cons-camp="' + A.escapeHtml(answer.suggestedProduct || "") + '" data-cons-notes="' + A.escapeHtml(answer.suggestedNotes || question) + '">Transformar em Campanha →</button>'
    );
  }

  /* =====================================================
     3. DIAGNÓSTICO DE PERFIL + RADAR DE OPORTUNIDADES
     ===================================================== */
  function renderDiagnosis(data, isAI) {
    const box = A.$("#diagnosis-result");
    const out = A.$("#diagnosis-output");
    const tag = A.$("#diagnosis-tag");
    if (!box || !out) return;
    if (tag) tag.textContent = isAI ? "✨ Diagnóstico por IA" : "Análise guiada (sem IA)";

    const gaps = (data.gaps || []).map(function (g) { return "<li>" + A.escapeHtml(g) + "</li>"; }).join("");
    const actions = (data.actions || []).map(function (a) { return "<li>" + A.escapeHtml(a) + "</li>"; }).join("");
    out.innerHTML =
      '<div class="strategy-box">' + A.escapeHtml(data.summary || "") + "</div>" +
      '<div class="dash-split" style="margin-bottom:14px;">' +
        '<div class="opp-box" style="text-align:left;"><p class="result-label">Lacunas identificadas</p><ul style="margin:6px 0 0;padding-left:18px;font-size:0.84rem;">' + gaps + "</ul></div>" +
        '<div class="opp-box" style="text-align:left;"><p class="result-label">Ações imediatas</p><ul style="margin:6px 0 0;padding-left:18px;font-size:0.84rem;">' + actions + "</ul></div>" +
      "</div>" +
      (data.suggestedBio
        ? '<div class="result-block"><div class="result-block-head"><p class="result-label">Sugestão de Bio (até 150 caracteres)</p><button type="button" class="btn-copy-inline" id="diag-copy-bio">Copiar</button></div><p id="diag-bio-text">' + A.escapeHtml(data.suggestedBio) + "</p></div>"
        : "");

    box.classList.remove("hidden");
    const copyBtn = A.$("#diag-copy-bio");
    if (copyBtn) {
      copyBtn.onclick = function () { A.copyText(data.suggestedBio, copyBtn); };
    }
  }

  async function onDiagnosisSubmit(e) {
    e.preventDefault();
    const biz = requireBiz();
    if (!biz) return;
    const currentBio = A.$("#diag-bio").value.trim();
    const currentFrequency = A.$("#diag-freq").value;
    const notes = A.$("#diag-pain").value.trim();

    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn() && SFStore.canGenerate()) {
      const btn = A.$('#diagnosis-form button[type="submit"]');
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Analisando perfil…";
      try {
        const res = await SFSupabase.generateWithAI("diagnosis", biz, {
          currentBio: currentBio,
          currentFrequency: currentFrequency,
          notes: notes,
          niche: biz.niche,
          nicheLabel: A.nicheLabel(biz.niche)
        });
        if (res && res.data && res.data.summary) {
          if (res.usage) SFStore.setUsageFromServer(res.usage.plan, res.usage.used);
          renderDiagnosis(res.data, true);
          A.refresh();
          return;
        }
      } catch (err) {
        console.warn("Diagnosis fallback:", err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    }

    const gaps = [];
    if (!currentBio || !biz.city || !currentBio.toLowerCase().includes((biz.city || "").split(" ")[0].toLowerCase())) {
      gaps.push("A bio não deixa claro o bairro/cidade de atendimento para clientes locais.");
    }
    if (currentFrequency === "Quase não posto" || currentFrequency === "1 vez por semana") {
      gaps.push("Frequência abaixo do ideal: manter 3 posts/semana ajuda a ser lembrado.");
    }
    gaps.push("Falta destacar prazos, horários reais e um convite direto para contato.");

    renderDiagnosis({
      summary: "Diagnóstico prático baseado nas informações que você preencheu para " + biz.name + ".",
      gaps: gaps,
      actions: [
        "Atualize a bio incluindo seu serviço principal, cidade/bairro e link do WhatsApp.",
        "Cadastre 3 a 5 itens reais no Catálogo rápido para agilizar suas postagens.",
        "Agende 1 Campanha Completa (Feed + Stories + Reels) para esta semana."
      ],
      suggestedBio: (A.nicheLabel(biz.niche) + " · " + (biz.differentials || "Atendimento sob medida") + (biz.city ? " · " + biz.city : "") + " · " + (biz.contact || "Link abaixo ↓")).slice(0, 150)
    }, false);
  }

  function renderRadarItems(items, sources, searchedWeb) {
    const out = A.$("#radar-output");
    if (!out) return;
    const today = new Date().toLocaleDateString("pt-BR");
    const badge = searchedWeb
      ? "Pesquisa web real · " + today
      : "Sugestão sazonal · " + today;

    out.innerHTML = items.map(function (it) {
      return (
        '<button type="button" class="quick-idea-btn" data-radar-prod="' + A.escapeHtml(it.product || it.title) + '" data-radar-notes="' + A.escapeHtml((it.title || "") + ": " + (it.angle || it.reason || "")) + '">' +
          '<span class="tag tag-blue" style="margin-bottom:6px;display:inline-block;">' + badge + "</span>" +
          "<strong>" + A.escapeHtml(it.title || "") + "</strong>" +
          "<span>" + A.escapeHtml(it.reason || it.angle || "") + " →</span>" +
        "</button>"
      );
    }).join("") +
    (sources && sources.length
      ? '<div class="ai-sources" style="grid-column:1 / -1;"><p class="result-label">Fontes consultadas na web (' + today + ")</p><ul>" +
        sources.map(function (s) { return '<li><a href="' + A.escapeHtml(s.url) + '" target="_blank" rel="noopener noreferrer">' + A.escapeHtml(s.title) + "</a></li>"; }).join("") +
        "</ul></div>"
      : "");
  }

  async function onRadarSearch() {
    const biz = requireBiz();
    if (!biz) return;
    const btn = A.$("#radar-refresh-btn");
    const orig = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "Pesquisando…"; }

    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn() && SFStore.canGenerate()) {
      try {
        const res = await SFSupabase.generateWithAI("radar", biz, {
          niche: biz.niche,
          nicheLabel: A.nicheLabel(biz.niche),
          useWebSearch: true
        });
        if (res && res.data && Array.isArray(res.data.opportunities) && res.data.opportunities.length) {
          if (res.usage) SFStore.setUsageFromServer(res.usage.plan, res.usage.used);
          renderRadarItems(res.data.opportunities, res.sources || [], Boolean(res.searchedWeb));
          A.refresh();
          if (btn) { btn.disabled = false; btn.textContent = orig; }
          return;
        }
      } catch (err) {
        console.warn("Radar fallback:", err.message);
      }
    }

    if (btn) { btn.disabled = false; btn.textContent = orig; }
    const niche = SFGenerator.getNiche(biz.niche);
    const prod = (biz.catalog && biz.catalog[0] && biz.catalog[0].name) || (niche && niche.sampleProducts[0]) || "serviço principal";
    renderRadarItems([
      { title: "Dúvida mais comum do cliente", reason: "Responder perguntas reais do WhatsApp gera salvamentos e confiança.", product: prod, angle: "Responda a principal dúvida antes de contratar." },
      { title: "Bastidores do atendimento", reason: "Mostrar o cuidado real diferencia seu negócio no bairro.", product: prod, angle: "Mostre 3 etapas do preparo ou atendimento." },
      { title: "Agenda aberta da semana", reason: "Lembrete claro de horários livres facilita o cliente chamar agora.", product: prod, angle: "Divulgue horários disponíveis e link de contato." }
    ], [], false);
  }

  /* ---------- Eventos ---------- */
  if (A.$("#strategy-form")) A.$("#strategy-form").addEventListener("submit", onStrategySubmit);
  if (A.$("#strategy-to-calendar")) A.$("#strategy-to-calendar").addEventListener("click", sendStrategyToCalendar);
  if (A.$("#consultant-form")) A.$("#consultant-form").addEventListener("submit", onConsultantSubmit);
  if (A.$("#consultant-chat")) {
    A.$("#consultant-chat").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-cons-camp]");
      if (!btn) return;
      if (A.$("#camp-product")) A.$("#camp-product").value = btn.dataset.consCamp || "";
      if (A.$("#camp-notes")) A.$("#camp-notes").value = btn.dataset.consNotes || "";
      window.location.hash = "campanha";
      A.toast("Sugestão levada para Campanha Completa! Clique em gerar.", "success");
    });
  }
  if (A.$("#diagnosis-form")) A.$("#diagnosis-form").addEventListener("submit", onDiagnosisSubmit);
  if (A.$("#radar-refresh-btn")) A.$("#radar-refresh-btn").addEventListener("click", onRadarSearch);
  if (A.$("#radar-output")) {
    A.$("#radar-output").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-radar-prod]");
      if (!btn) return;
      if (typeof SFGenerator !== "undefined" && SFGenerator.prefillCaption) {
        SFGenerator.prefillCaption({ product: btn.dataset.radarProd, goal: "divulgar", notes: btn.dataset.radarNotes });
      }
      window.location.hash = "legendas";
    });
  }

  A.onShow("estrategista", function () {
    if (typeof SFContext !== "undefined") SFContext.renderBanner("strat-context-banner");
  });
  A.onShow("consultor", function () {
    if (typeof SFContext !== "undefined") SFContext.renderBanner("cons-context-banner");
  });
  A.onShow("diagnostico", function () {
    if (typeof SFContext !== "undefined") SFContext.renderBanner("diag-context-banner");
  });
})();
