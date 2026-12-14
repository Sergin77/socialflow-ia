/* =========================================================
   SocialFlow AI — Qualidade Transversal & PWA (quality.js)
   ---------------------------------------------------------
   Implementa os requisitos transversais da Etapa 4:
   - Registro seguro do Service Worker (somente HTTP/HTTPS)
   - Auto-save de rascunhos isolado por empresa + indicador visual
   - Pesquisa Global (Ctrl+K / botão topo) filtrada pela empresa ativa
   - Favoritos por empresa + snapshots de versão
   - Impressão / Exportação PDF limpa
   - Preferências de lembretes locais (sem spam de permissão)
   ========================================================= */

const SFQuality = (function () {
  const A = SFApp;

  /* =====================================================
     1. REGISTRO SEGURO DO SERVICE WORKER (PWA)
     ===================================================== */
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    });
  }

  function bizScopeId() {
    const biz = SFStore.getBusiness();
    return (biz && biz.id) ? biz.id : "default";
  }

  /* =====================================================
     2. AUTO-SAVE DE RASCUNHOS POR EMPRESA
     ===================================================== */
  const AUTOSAVE_FIELDS = ["cap-product", "cap-notes", "an-text", "batch-product"];
  const indicator = A.$("#autosave-indicator");
  let saveTimer = null;

  function draftKey() {
    return "socialflow_drafts_v1_" + bizScopeId();
  }

  function loadDrafts() {
    try {
      const raw = localStorage.getItem(draftKey());
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function restoreDrafts() {
    const drafts = loadDrafts();
    AUTOSAVE_FIELDS.forEach(function (id) {
      const el = A.$("#" + id);
      if (el && !el.value && typeof drafts[id] === "string" && drafts[id].trim()) {
        el.value = drafts[id];
      }
    });
  }

  function showSavedPill() {
    if (!indicator) return;
    indicator.classList.remove("hidden");
    indicator.textContent = "💾 Rascunho salvo";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      indicator.classList.add("hidden");
    }, 2400);
  }

  AUTOSAVE_FIELDS.forEach(function (id) {
    const el = A.$("#" + id);
    if (!el) return;
    el.addEventListener("input", function () {
      try {
        const drafts = loadDrafts();
        drafts[id] = el.value;
        localStorage.setItem(draftKey(), JSON.stringify(drafts));
        showSavedPill();
      } catch (e) {}
    });
  });

  document.addEventListener("DOMContentLoaded", restoreDrafts);

  /* =====================================================
     3. FAVORITOS POR EMPRESA
     ===================================================== */
  function favKey() {
    return "socialflow_favs_v1_" + bizScopeId();
  }

  function getFavorites() {
    try {
      const raw = localStorage.getItem(favKey());
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function isFavorite(postId) {
    return getFavorites().indexOf(String(postId)) >= 0;
  }

  function toggleFavorite(postId) {
    const id = String(postId);
    const list = getFavorites();
    const idx = list.indexOf(id);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(id);
    try { localStorage.setItem(favKey(), JSON.stringify(list)); } catch (e) {}
    return idx < 0;
  }

  /* =====================================================
     4. PESQUISA GLOBAL (Ctrl+K) — ISOLADA POR EMPRESA
     ===================================================== */
  const gsModal = A.$("#global-search-modal");
  const gsInput = A.$("#gs-input");
  const gsResults = A.$("#gs-results");
  const gsScope = A.$("#gs-scope");
  const gsOpenBtn = A.$("#global-search-open");
  const gsCloseBtn = A.$("#gs-close");

  const VIEW_INDEX = [
    { view: "dashboard", label: "Dashboard & Central de Comando" },
    { view: "legendas", label: "Gerar Legenda" },
    { view: "reels", label: "Ideias para Reels + Teleprompter" },
    { view: "card", label: "Criar Card, Carrossel, Stories 5 telas & Fotografia" },
    { view: "lote", label: "Produção em Lote (7/15/30d) & Biblioteca de Mídia" },
    { view: "comercial", label: "Central Comercial (Sazonalidade, Lançamentos, Anúncios, Analisador, Engajamento, Ideias)" },
    { view: "calendario", label: "Calendário Editorial" },
    { view: "historico", label: "Histórico & Favoritos" },
    { view: "empresa", label: "Minha Empresa, Catálogo, Guia de Marca & Memória" },
    { view: "configuracoes", label: "Configurações, Lembretes & Exportação LGPD" }
  ];

  function normalize(str) {
    return String(str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function renderGlobalSearch() {
    if (!gsResults) return;
    const q = normalize(gsInput ? gsInput.value.trim() : "");
    const biz = SFStore.getBusiness();
    if (gsScope) {
      gsScope.textContent = biz
        ? "Resultados isolados para: " + biz.name
        : "Nenhuma empresa ativa — exibindo telas do app.";
    }

    const hits = [];

    // Telas
    VIEW_INDEX.forEach(function (v) {
      if (!q || normalize(v.label).includes(q)) {
        hits.push({ kind: "Tela", title: v.label, action: "view", target: v.view });
      }
    });

    // Catálogo da empresa ativa
    if (biz && Array.isArray(biz.catalog)) {
      biz.catalog.forEach(function (item) {
        if (!q || normalize(item.name + " " + (item.detail || "")).includes(q)) {
          hits.push({ kind: "Catálogo", title: item.name, sub: item.detail || "", action: "view", target: "empresa" });
        }
      });
    }

    // Posts da empresa ativa (SFStore.getPosts já filtra pela empresa ativa)
    SFStore.getPosts().forEach(function (p) {
      if (!q || normalize(p.title + " " + (p.caption || "") + " " + (p.hashtags || "")).includes(q)) {
        hits.push({ kind: "Conteúdo", title: p.title, sub: (p.status || "") + (p.scheduled_for ? " · " + p.scheduled_for : ""), action: "post", target: p.id });
      }
    });

    if (!hits.length) {
      gsResults.innerHTML = '<div class="empty-state"><p>Nenhum resultado encontrado para "' + A.escapeHtml(gsInput ? gsInput.value : "") + '".</p></div>';
      return;
    }

    gsResults.innerHTML = hits.slice(0, 18).map(function (h) {
      return (
        '<button type="button" class="gs-hit" data-gs-action="' + h.action + '" data-gs-target="' + A.escapeHtml(h.target) + '">' +
          '<span class="tag">' + A.escapeHtml(h.kind) + '</span>' +
          '<span><strong>' + A.escapeHtml(h.title) + '</strong>' + (h.sub ? '<small class="muted" style="display:block;">' + A.escapeHtml(h.sub) + '</small>' : '') + '</span>' +
        '</button>'
      );
    }).join("");
  }

  function openGlobalSearch() {
    if (!gsModal) return;
    gsModal.classList.add("open");
    renderGlobalSearch();
    if (gsInput) {
      gsInput.focus();
      gsInput.select();
    }
  }

  function closeGlobalSearch() {
    if (gsModal) gsModal.classList.remove("open");
  }

  if (gsOpenBtn) gsOpenBtn.addEventListener("click", openGlobalSearch);
  if (gsCloseBtn) gsCloseBtn.addEventListener("click", closeGlobalSearch);
  if (gsInput) gsInput.addEventListener("input", renderGlobalSearch);
  if (gsModal) {
    gsModal.addEventListener("click", function (e) {
      if (e.target === gsModal) closeGlobalSearch();
    });
  }
  if (gsResults) {
    gsResults.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-gs-action]");
      if (!btn) return;
      closeGlobalSearch();
      if (btn.dataset.gsAction === "view") {
        A.showView(btn.dataset.gsTarget);
      } else if (btn.dataset.gsAction === "post") {
        const post = SFStore.getPost(btn.dataset.gsTarget);
        if (post) A.openPostModal(post);
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openGlobalSearch();
    } else if (e.key === "Escape" && gsModal && gsModal.classList.contains("open")) {
      closeGlobalSearch();
    }
  });

  /* =====================================================
     5. IMPRESSÃO / EXPORTAÇÃO PDF LIMPA
     ===================================================== */
  ["#week-print-pdf", "#hist-print-pdf"].forEach(function (sel) {
    const btn = A.$(sel);
    if (btn) btn.addEventListener("click", function () { window.print(); });
  });

  /* =====================================================
     6. PREFERÊNCIAS DE LEMBRETES LOCAIS
     ===================================================== */
  const REM_KEY = "socialflow_reminders_v1";
  const remDaily = A.$("#rem-daily");
  const remWeekly = A.$("#rem-weekly");
  const remSave = A.$("#rem-save-btn");

  function loadReminders() {
    try {
      const raw = localStorage.getItem(REM_KEY);
      return raw ? JSON.parse(raw) : { daily: false, weekly: false };
    } catch (e) {
      return { daily: false, weekly: false };
    }
  }

  function syncRemindersUI() {
    const r = loadReminders();
    if (remDaily) remDaily.checked = Boolean(r.daily);
    if (remWeekly) remWeekly.checked = Boolean(r.weekly);
  }

  if (remSave) {
    remSave.addEventListener("click", function () {
      const data = {
        daily: Boolean(remDaily && remDaily.checked),
        weekly: Boolean(remWeekly && remWeekly.checked)
      };
      try { localStorage.setItem(REM_KEY, JSON.stringify(data)); } catch (e) {}
      A.toast("Preferências de lembretes locais salvas!", "success");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    syncRemindersUI();
    const r = loadReminders();
    if (r.daily) {
      setTimeout(function () {
        A.toast("📅 Lembrete: dê uma olhada no seu Calendário editorial de hoje.", "success");
      }, 1500);
    }
  });

  /* =====================================================
     3B. HISTÓRICO DE VERSÕES RECUPERÁVEIS POR EMPRESA
     ===================================================== */
  function verKey() {
    return "socialflow_versions_v1_" + bizScopeId();
  }

  function loadVersionsMap() {
    try {
      const raw = localStorage.getItem(verKey());
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveVersionSnapshot(postId, prevCaption) {
    if (!postId || !prevCaption) return;
    const map = loadVersionsMap();
    const arr = Array.isArray(map[postId]) ? map[postId] : [];
    if (arr[0] && arr[0].caption === prevCaption) return;
    arr.unshift({ caption: prevCaption, savedAt: new Date().toISOString() });
    map[postId] = arr.slice(0, 5);
    try { localStorage.setItem(verKey(), JSON.stringify(map)); } catch (e) {}
  }

  function getPreviousVersion(postId) {
    const map = loadVersionsMap();
    const arr = map[postId];
    return Array.isArray(arr) && arr.length ? arr[0] : null;
  }

  // Captura versão anterior automaticamente antes de salvar edição no modal
  const postFormEl = A.$("#post-form");
  if (postFormEl) {
    postFormEl.addEventListener("submit", function () {
      const idEl = A.$("#post-id");
      const capEl = A.$("#post-caption");
      if (idEl && idEl.value && capEl) {
        const existing = SFStore.getPost(idEl.value);
        if (existing && existing.caption && existing.caption !== capEl.value) {
          saveVersionSnapshot(idEl.value, existing.caption);
        }
      }
    }, true);
  }

  return {
    isFavorite: isFavorite,
    toggleFavorite: toggleFavorite,
    saveVersionSnapshot: saveVersionSnapshot,
    getPreviousVersion: getPreviousVersion,
    openGlobalSearch: openGlobalSearch
  };
})();
