/* =========================================================
   SocialFlow AI — Etapa 1: Experiência 2.0 (experience.js)
   01: Onboarding inteligente (3 etapas)
   02: Modos Iniciante e Profissional
   03: Central de comando no Dashboard
   04: Memória evolutiva por empresa (isolada e desativável)
   05: Prevenção de repetição (normalização + similaridade)
   06: Revisão automática (preços, promessas, tom, CTA)
   ========================================================= */

const SFExperience = (function () {
  const A = SFApp;
  let onbStep = 1;

  /* =====================================================
     02. MODOS INICIANTE E PROFISSIONAL
     ===================================================== */
  function applyUxMode() {
    const settings = SFStore.getSettings();
    const isBeginner = settings.uxMode === "beginner";
    document.body.classList.toggle("ux-beginner", isBeginner);
    const btn = A.$("#ux-mode-toggle");
    if (btn) {
      btn.textContent = isBeginner ? "Modo: Iniciante" : "Modo: Profissional";
    }
  }

  function toggleUxMode() {
    const settings = SFStore.getSettings();
    const next = settings.uxMode === "beginner" ? "pro" : "beginner";
    SFStore.saveSettings({ uxMode: next });
    applyUxMode();
    A.toast(
      next === "beginner"
        ? "Modo Iniciante ativado: menu simplificado (seus rascunhos e rotas continuam salvos)."
        : "Modo Profissional ativado: todas as ferramentas visíveis.",
      "success"
    );
  }

  /* =====================================================
     01. ONBOARDING INTELIGENTE (3 ETAPAS)
     ===================================================== */
  function showOnbStep(n) {
    onbStep = Math.max(1, Math.min(3, n));
    A.$all(".onb-step").forEach(function (el) {
      el.classList.toggle("hidden", Number(el.dataset.onbStep) !== onbStep);
    });
    if (A.$("#onb-step-label")) A.$("#onb-step-label").textContent = "Etapa " + onbStep + " de 3";
    if (A.$("#onb-prev")) A.$("#onb-prev").classList.toggle("hidden", onbStep === 1);
    if (A.$("#onb-next")) A.$("#onb-next").classList.toggle("hidden", onbStep === 3);
    if (A.$("#onb-finish")) A.$("#onb-finish").classList.toggle("hidden", onbStep !== 3);
  }

  function openOnboarding() {
    const biz = SFStore.getBusiness();
    if (biz && biz.onboarding) {
      if (A.$("#onb-goal") && biz.onboarding.goal) A.$("#onb-goal").value = biz.onboarding.goal;
      if (A.$("#onb-pain") && biz.onboarding.pain) A.$("#onb-pain").value = biz.onboarding.pain;
      if (A.$("#onb-channel") && biz.onboarding.channel) A.$("#onb-channel").value = biz.onboarding.channel;
      if (A.$("#onb-capacity") && biz.weeklyCapacity) A.$("#onb-capacity").value = biz.weeklyCapacity;
      if (A.$("#onb-experience") && biz.onboarding.experience) A.$("#onb-experience").value = biz.onboarding.experience;
      if (A.$("#onb-tone") && biz.tone) A.$("#onb-tone").value = biz.tone;
    }
    showOnbStep(1);
    if (A.$("#onboarding-modal")) A.$("#onboarding-modal").classList.add("open");
  }

  function closeOnboarding() {
    if (A.$("#onboarding-modal")) A.$("#onboarding-modal").classList.remove("open");
  }

  function onOnboardingSubmit(e) {
    e.preventDefault();
    const goal = A.$("#onb-goal").value;
    const pain = A.$("#onb-pain").value.trim();
    const channel = A.$("#onb-channel").value;
    const capacity = Math.max(1, Math.min(14, Number(A.$("#onb-capacity").value) || 3));
    const experience = A.$("#onb-experience").value;
    const tone = A.$("#onb-tone").value;

    SFStore.saveSettings({
      defaultPlatform: channel,
      uxMode: experience === "iniciante" ? "beginner" : "pro"
    });
    applyUxMode();

    const biz = SFStore.getBusiness();
    if (biz) {
      SFStore.saveBusinessExtras(biz.id, {
        mainGoal: goal,
        weeklyCapacity: capacity,
        onboarding: {
          goal: goal,
          pain: pain,
          channel: channel,
          experience: experience,
          tone: tone,
          updatedAt: new Date().toISOString()
        }
      });
    }
    closeOnboarding();
    A.refresh();
    A.toast("Preferências do Onboarding salvas e aplicadas nas recomendações!", "success");
  }

  /* =====================================================
     03. CENTRAL DE COMANDO (DASHBOARD)
     ===================================================== */
  function parseCommand(raw) {
    const lower = raw.toLowerCase();
    const isOffer = /(desconto|promo|combo|oferta|liquida|black|preço|preco)/i.test(lower);
    const isReels = /(video|vídeo|reel|tiktok|gravar|roteiro)/i.test(lower);
    const isCampaign = /(semana|campanha|lançamento|lancamento|encomenda|vagas|fim de semana)/i.test(lower);
    const isMultiply = /(todos os canais|multiplicar|whatsapp e instagram|vários canais)/i.test(lower);
    const isBio = /\bbio\b|perfil/i.test(lower);

    if (isOffer) {
      return { route: "ofertas", tool: "Criador de Ofertas", actionLabel: "Abrir Criador de Ofertas →", prefill: function () {
        if (A.$("#offer-product")) A.$("#offer-product").value = raw.slice(0, 70);
      }};
    }
    if (isMultiply) {
      return { route: "multiplicador", tool: "Multiplicador (6 canais)", actionLabel: "Abrir Multiplicador →", prefill: function () {
        if (A.$("#mult-product")) A.$("#mult-product").value = raw.slice(0, 70);
        if (A.$("#mult-desc")) A.$("#mult-desc").value = raw;
      }};
    }
    if (isCampaign) {
      return { route: "equipe", tool: "Equipe de Agentes IA", actionLabel: "Executar com Equipe IA (rascunho) →", prefill: function () {
        if (A.$("#team-product")) A.$("#team-product").value = raw.slice(0, 70);
        if (A.$("#team-goal")) A.$("#team-goal").value = raw;
      }};
    }
    const isProtectedCard = /(card|carrossel|foto|imagem|estúdio visual|estudio visual)/i.test(lower);
    const isProtectedCal = /(calendário|calendario|agendar data)/i.test(lower);

    if (isProtectedCard || isProtectedCal || isReels) {
      const modName = isProtectedCard ? "Estúdio Visual" : (isProtectedCal ? "Calendário Editorial" : "Gerador de Reels");
      return {
        route: "legendas",
        protectedModule: modName,
        tool: "Gerar legenda (alternativa segura)",
        actionLabel: "Preparar texto em Gerar legenda →",
        prefill: function () {
          if (typeof SFGenerator !== "undefined" && SFGenerator.prefillCaption) {
            SFGenerator.prefillCaption({ product: raw.slice(0, 55), goal: "divulgar", notes: raw });
          }
        }
      };
    }
    if (isBio) {
      return { route: "bio", tool: "Gerador de Bio", actionLabel: "Abrir Gerador de Bio →", prefill: function () {
        if (A.$("#bio-diff")) A.$("#bio-diff").value = raw.slice(0, 95);
      }};
    }
    return { route: "legendas", tool: "Gerar legenda", actionLabel: "Abrir Gerar legenda →", prefill: function () {
      if (typeof SFGenerator !== "undefined" && SFGenerator.prefillCaption) {
        SFGenerator.prefillCaption({ product: raw.slice(0, 55), goal: "divulgar", notes: raw });
      }
    }};
  }

  let pendingCommand = null;
  function onCommandSubmit(e) {
    e.preventDefault();
    const input = A.$("#command-input");
    const out = A.$("#command-plan-output");
    if (!input || !out) return;
    const text = input.value.trim();
    if (text.length < 8 || text.split(/\s+/).length < 2) {
      out.innerHTML =
        '<div class="notice notice-warning" style="margin-bottom:0;">' +
          '<strong>Pedido muito curto ou ambíguo:</strong> informe o produto/serviço e o objetivo (ex.: <em>"divulgar corte + barba para sexta"</em>) para montarmos uma prévia exata.' +
        '</div>';
      out.classList.remove("hidden");
      return;
    }
    const biz = SFStore.getBusiness();
    const plan = parseCommand(text);
    pendingCommand = plan;

    // Localiza produtos e conteúdos já cadastrados relacionados ao pedido
    const tokens = text.toLowerCase().split(/\s+/).filter(function (w) { return w.length >= 4; });
    const matchedCat = (biz && Array.isArray(biz.catalog) ? biz.catalog : []).filter(function (c) {
      const s = (c.name + " " + (c.detail || "")).toLowerCase();
      return tokens.some(function (t) { return s.includes(t); });
    }).slice(0, 3);
    const matchedPosts = SFStore.getPosts().filter(function (p) {
      const s = ((p.title || "") + " " + (p.caption || "")).toLowerCase();
      return tokens.some(function (t) { return s.includes(t); });
    }).slice(0, 2);

    const foundHtml = (matchedCat.length || matchedPosts.length)
      ? '<p class="small muted" style="margin:0 0 8px;"><strong>Encontrado no seu cadastro:</strong> ' +
          (matchedCat.length ? 'Catálogo (' + matchedCat.map(function (c) { return A.escapeHtml(c.name); }).join(", ") + ') ' : '') +
          (matchedPosts.length ? '· Posts existentes (' + matchedPosts.map(function (p) { return A.escapeHtml(p.title); }).join(", ") + ')' : '') +
        '</p>'
      : '';

    const protectedHtml = plan.protectedModule
      ? '<p class="small" style="color:var(--azul);margin:0 0 8px;"><strong>Escopo protegido:</strong> o módulo <em>' + A.escapeHtml(plan.protectedModule) + '</em> não é modificado automaticamente pela Central de Comando. Você pode preparar o texto primeiro em Gerar legenda com sua confirmação.</p>'
      : '';

    const missingAlert = !biz
      ? '<p class="small" style="color:var(--alerta);margin:0 0 8px;"><strong>Dado ausente:</strong> cadastre sua empresa em <a href="#empresa">Minha empresa</a> para personalizar melhor o resultado.</p>'
      : "";

    out.innerHTML =
      '<div class="strategy-box" style="margin-bottom:0;">' +
        missingAlert +
        protectedHtml +
        foundHtml +
        '<p style="margin:0 0 8px;"><strong>Prévia para confirmação:</strong> abrir <strong>' + A.escapeHtml(plan.tool) + '</strong> com o pedido <em>"' + A.escapeHtml(text) + '"</em> (nenhuma alteração é feita sem seu clique).</p>' +
        '<div class="form-actions" style="margin:0;">' +
          '<button type="button" class="btn btn-primary btn-sm" id="cmd-approve-btn">' + A.escapeHtml(plan.actionLabel) + "</button>" +
          '<button type="button" class="btn btn-ghost btn-sm" id="cmd-cancel-btn">Cancelar</button>' +
        "</div>" +
      "</div>";
    out.classList.remove("hidden");

    const approveBtn = A.$("#cmd-approve-btn");
    const cancelBtn = A.$("#cmd-cancel-btn");
    if (cancelBtn) cancelBtn.onclick = function () { out.classList.add("hidden"); pendingCommand = null; };
    if (approveBtn) {
      approveBtn.onclick = function () {
        if (!pendingCommand) return;
        if (pendingCommand.prefill) pendingCommand.prefill();
        window.location.hash = pendingCommand.route;
        out.classList.add("hidden");
        input.value = "";
      };
    }
  }

  /* =====================================================
     04. MEMÓRIA EVOLUTIVA (ISOLADA POR EMPRESA)
     ===================================================== */
  function normalizeMemoryNote(item) {
    if (typeof item === "string") {
      return { text: item, source: "Registro anterior", updatedAt: "", confirmed: true };
    }
    if (item && typeof item === "object") {
      return {
        text: String(item.text || "").trim(),
        source: String(item.source || "Cadastro manual"),
        updatedAt: String(item.updatedAt || ""),
        confirmed: item.confirmed !== false
      };
    }
    return null;
  }

  function formatMemDate(iso) {
    if (!iso) return "sem data";
    try {
      return new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      return iso.slice(0, 10);
    }
  }

  function renderMemoryPanel() {
    const listEl = A.$("#memory-notes-list");
    const toggleEl = A.$("#memory-enabled-toggle");
    if (!listEl) return;
    const biz = SFStore.getBusiness();
    if (!biz) {
      listEl.innerHTML = '<div class="empty-state">Salve sua empresa acima para gerenciar a memória evolutiva dela.</div>';
      return;
    }
    const mem = biz.memory || { enabled: true, notes: [] };
    if (toggleEl) toggleEl.checked = mem.enabled !== false;

    const normalized = (mem.notes || []).map(normalizeMemoryNote).filter(function (n) { return n && n.text && n.confirmed; });
    if (!normalized.length) {
      listEl.innerHTML = '<div class="empty-state">Nenhuma preferência confirmada para esta empresa ainda. Hipóteses da IA nunca são aprendidas automaticamente.</div>';
      return;
    }
    listEl.innerHTML = normalized.map(function (note, idx) {
      return (
        '<div class="catalog-row">' +
          '<div>' +
            '<span>' + A.escapeHtml(note.text) + "</span>" +
            '<div class="small muted" style="margin-top:3px;">Origem: ' + A.escapeHtml(note.source) + ' · Atualizado: ' + A.escapeHtml(formatMemDate(note.updatedAt)) + '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-mem-del="' + idx + '">Excluir</button>' +
        "</div>"
      );
    }).join("");
  }

  /* =====================================================
     05. PREVENÇÃO DE REPETIÇÃO (SIMILARIDADE DE TEXTO)
     ===================================================== */
  function normalizeTokens(text) {
    return String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(function (w) { return w.length >= 4; });
  }

  function checkRepetition(candidateText) {
    const posts = SFStore.getPosts().slice(0, 20);
    const candSet = new Set(normalizeTokens(candidateText));
    if (candSet.size < 4 || !posts.length) return null;

    let bestMatch = null;
    let bestScore = 0;
    posts.forEach(function (p) {
      const pTokens = new Set(normalizeTokens((p.title || "") + " " + (p.caption || "")));
      if (!pTokens.size) return;
      let inter = 0;
      candSet.forEach(function (w) { if (pTokens.has(w)) inter++; });
      const union = candSet.size + pTokens.size - inter;
      const score = union > 0 ? inter / union : 0;
      if (score > bestScore) {
        bestScore = score;
        bestMatch = p;
      }
    });

    if (bestScore >= 0.42 && bestMatch) {
      return {
        similarity: Math.round(bestScore * 100),
        postTitle: bestMatch.title || "Conteúdo recente"
      };
    }
    return null;
  }

  /* =====================================================
     06. REVISÃO AUTOMÁTICA (PREÇOS, PROMESSAS, REGRAS)
     ===================================================== */
  function runAutoReview(result, biz) {
    const alerts = [];
    const fullText = [result.title, result.caption, result.cta].filter(Boolean).join("\n");

    // 1. Preço citado que não consta no catálogo ou descrição da empresa
    const priceMatches = fullText.match(/R\$\s?\d+(?:[.,]\d{1,2})?/gi) || [];
    if (priceMatches.length) {
      const knownText = [
        biz && biz.description,
        biz && Array.isArray(biz.catalog) ? biz.catalog.map(function (c) { return c.name + " " + c.detail; }).join(" ") : ""
      ].join(" ");
      const unknownPrices = priceMatches.filter(function (pr) {
        return !knownText.toLowerCase().includes(pr.toLowerCase().replace(/\s+/g, " "));
      });
      if (unknownPrices.length) {
        alerts.push({
          level: "warn",
          text: "Preço detectado (" + unknownPrices.join(", ") + ") não consta no catálogo salvo — confirme o valor real antes de publicar."
        });
      }
    }

    // 2. Promessas exageradas ou termos arriscados
    if (/(resultado garantido|cura|milagre|emagreça|lucro garantido|100% garantido)/i.test(fullText)) {
      alerts.push({
        level: "warn",
        text: "Expressão de promessa forte detectada — ajuste para uma linguagem mais realista e segura."
      });
    }

    // 3. Regras éticas do segmento
    const niche = biz && typeof DEMO_CONTENT !== "undefined"
      ? DEMO_CONTENT.niches.find(function (n) { return n.id === biz.niche; })
      : null;
    if (niche && niche.restrictions && ["saude", "estetica", "petshop", "academia", "veterinaria", "fisioterapia", "nutricao", "imobiliaria", "energia_solar"].includes(niche.id)) {
      alerts.push({
        level: "info",
        text: "Regra do segmento (" + niche.label + "): " + niche.restrictions
      });
    }

    // 4. CTA ausente
    if (!result.cta || result.cta.trim().length < 6) {
      alerts.push({ level: "warn", text: "Chamada para ação (CTA) curta ou ausente." });
    }

    // 5. Repetição contra histórico recente
    const rep = checkRepetition(fullText);
    if (rep) {
      alerts.push({
        level: "repeat",
        text: 'Tema parecido (' + rep.similarity + '% de sobreposição) com "' + rep.postTitle + '". Você pode gerar outra versão ou reutilizar intencionalmente.'
      });
    }

    return alerts;
  }

  function renderAutoReviewHtml(result, biz) {
    const alerts = runAutoReview(result, biz);
    if (!alerts.length) {
      return (
        '<div class="auto-review-box is-clean">' +
          '<strong>Revisão automática:</strong> nenhum preço não cadastrado, promessa exagerada ou repetição detectada. ' +
          '<span class="muted">(Apoio editorial — sempre faça a revisão final humana.)</span>' +
        "</div>"
      );
    }
    return (
      '<div class="auto-review-box">' +
        '<p class="result-label" style="margin-bottom:6px;">Revisão automática · pontos para conferir</p>' +
        '<ul style="margin:0;padding-left:18px;font-size:0.82rem;">' +
          alerts.map(function (a) { return "<li>" + A.escapeHtml(a.text) + "</li>"; }).join("") +
        "</ul>" +
        '<p class="small muted" style="margin:8px 0 0;font-size:0.74rem;">A revisão automática apoia sua conferência e não substitui a revisão humana final.</p>' +
      "</div>"
    );
  }

  /* ---------- Inicialização de eventos ---------- */
  if (A.$("#ux-mode-toggle")) A.$("#ux-mode-toggle").addEventListener("click", toggleUxMode);
  if (A.$("#open-onboarding-btn")) A.$("#open-onboarding-btn").addEventListener("click", openOnboarding);
  if (A.$("#onb-skip")) A.$("#onb-skip").addEventListener("click", closeOnboarding);
  if (A.$("#onb-prev")) A.$("#onb-prev").addEventListener("click", function () { showOnbStep(onbStep - 1); });
  if (A.$("#onb-next")) A.$("#onb-next").addEventListener("click", function () { showOnbStep(onbStep + 1); });
  if (A.$("#onboarding-form")) A.$("#onboarding-form").addEventListener("submit", onOnboardingSubmit);
  if (A.$("#onboarding-modal")) {
    A.$("#onboarding-modal").addEventListener("click", function (e) {
      if (e.target.id === "onboarding-modal") closeOnboarding();
    });
  }
  if (A.$("#command-form")) A.$("#command-form").addEventListener("submit", onCommandSubmit);

  if (A.$("#memory-enabled-toggle")) {
    A.$("#memory-enabled-toggle").addEventListener("change", function (e) {
      const biz = SFStore.getBusiness();
      if (!biz) return;
      const mem = biz.memory || { enabled: true, notes: [] };
      mem.enabled = e.target.checked;
      SFStore.saveBusinessExtras(biz.id, { memory: mem });
      A.toast(mem.enabled ? "Memória evolutiva ativada para esta empresa." : "Memória evolutiva desativada para esta empresa.");
    });
  }
  if (A.$("#memory-note-add")) {
    A.$("#memory-note-add").addEventListener("click", function () {
      const biz = SFStore.getBusiness();
      if (!biz) { A.toast("Salve sua empresa acima primeiro.", "error"); return; }
      const inp = A.$("#memory-note-input");
      const val = inp ? inp.value.trim() : "";
      if (val.length < 3) { A.toast("Escreva uma preferência (mín. 3 caracteres).", "error"); return; }
      const mem = biz.memory || { enabled: true, notes: [] };
      mem.notes = (mem.notes || []).slice(0, 14);
      mem.notes.push({
        text: val,
        source: "Cadastro manual (confirmado)",
        updatedAt: new Date().toISOString(),
        confirmed: true
      });
      SFStore.saveBusinessExtras(biz.id, { memory: mem });
      inp.value = "";
      renderMemoryPanel();
      A.toast("Preferência salva na memória desta empresa!", "success");
    });
  }
  if (A.$("#memory-notes-list")) {
    A.$("#memory-notes-list").addEventListener("click", function (e) {
      const del = e.target.closest("[data-mem-del]");
      if (!del) return;
      const biz = SFStore.getBusiness();
      if (!biz) return;
      const mem = biz.memory || { enabled: true, notes: [] };
      mem.notes.splice(Number(del.dataset.memDel), 1);
      SFStore.saveBusinessExtras(biz.id, { memory: mem });
      renderMemoryPanel();
      A.toast("Preferência removida.");
    });
  }

  A.onShow("empresa", renderMemoryPanel);
  applyUxMode();

  return { checkRepetition, runAutoReview, renderAutoReviewHtml, applyUxMode, openOnboarding };
})();
