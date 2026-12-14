/* =========================================================
   SocialFlow AI — Armazenamento local (storage.js)
   ---------------------------------------------------------
   Guarda os dados no "localStorage", uma pequena memória do
   próprio navegador.

   ⚠️ IMPORTANTE: localStorage NÃO é um banco de dados seguro.
   Serve só para o protótipo não perder os dados ao recarregar.
   Na versão real, os dados irão para um servidor com login e
   regras de acesso (ex.: banco com RLS), conforme o guia.
   ========================================================= */

const SFStore = (function () {
  const KEY = "socialflow_demo_v1"; // nome da "gaveta" onde guardamos tudo
  let memoryOnly = false;           // vira true se o navegador bloquear o localStorage

  // Estado inicial (vazio)
  function defaultState() {
    return {
      version: 1,
      session: null,
      businesses: [],
      activeBusinessId: null,
      bizExtras: {},
      dailyMissions: {},
      posts: [],
      postMetrics: {},
      usage: [],
      settings: { userName: "", defaultPlatform: "Instagram", plan: "free", uxMode: "pro" }
    };
  }

  // Lê os dados salvos (ou cria um estado vazio)
  function load() {
    let raw = null;
    try {
      raw = window.localStorage.getItem(KEY);
    } catch (error) {
      memoryOnly = true; // navegador bloqueou o acesso
      return defaultState();
    }
    if (!raw) return defaultState();

    try {
      const saved = JSON.parse(raw);
      const base = defaultState();
      let businesses = Array.isArray(saved.businesses) ? saved.businesses : [];
      if (!businesses.length && saved.business) {
        businesses = [Object.assign({ id: newId() }, saved.business)];
      }
      const activeId = saved.activeBusinessId || (businesses[0] ? businesses[0].id : null);
      return {
        version: 1,
        session: saved.session || null,
        businesses: businesses,
        activeBusinessId: activeId,
        bizExtras: saved.bizExtras && typeof saved.bizExtras === "object" ? saved.bizExtras : {},
        dailyMissions: saved.dailyMissions && typeof saved.dailyMissions === "object" ? saved.dailyMissions : {},
        posts: Array.isArray(saved.posts) ? saved.posts : [],
        postMetrics: saved.postMetrics && typeof saved.postMetrics === "object" ? saved.postMetrics : {},
        usage: Array.isArray(saved.usage) ? saved.usage : [],
        settings: Object.assign(base.settings, saved.settings || {})
      };
    } catch (error) {
      console.warn("Dados salvos estavam corrompidos. Começando do zero.", error);
      return defaultState();
    }
  }

  let state = load();

  // Grava o estado atual no navegador
  function persist() {
    if (memoryOnly) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (error) {
      memoryOnly = true;
      console.warn("Não foi possível salvar no navegador.", error);
    }
  }

  // Cria um identificador único simples para cada conteúdo
  function newId() {
    return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  function nowISO() {
    return new Date().toISOString();
  }

  // Faz uma cópia, para que outras partes do código não alterem o estado por acidente
  function clone(value) {
    return value == null ? value : JSON.parse(JSON.stringify(value));
  }

  /* ---------- Empresas (múltiplas conforme plano) ---------- */
  function getBusinesses() {
    return clone(state.businesses);
  }

  function getActiveBusinessId() {
    return state.activeBusinessId;
  }

  function setActiveBusiness(id) {
    state.activeBusinessId = id;
    persist();
  }

  function setBusinesses(list) {
    state.businesses = Array.isArray(list) ? clone(list) : [];
    if (!state.bizExtras) state.bizExtras = {};
    state.businesses.forEach(function (b) {
      if (b.id && b.extras && typeof b.extras === "object") {
        state.bizExtras[b.id] = {
          city: b.extras.city || "",
          hours: b.extras.hours || "",
          contact: b.extras.contact || "",
          differentials: b.extras.differentials || "",
          mainGoal: b.extras.mainGoal || "",
          brandColor: b.extras.brandColor || "#715CF5",
          socials: b.extras.socials || "",
          weeklyCapacity: Math.max(1, Math.min(14, Number(b.extras.weeklyCapacity) || 3)),
          catalog: Array.isArray(b.extras.catalog) ? clone(b.extras.catalog).slice(0, 10) : [],
          brandGuide: b.extras.brandGuide ? clone(b.extras.brandGuide) : null,
          brandGuideHistory: Array.isArray(b.extras.brandGuideHistory) ? clone(b.extras.brandGuideHistory).slice(0, 10) : []
        };
      }
    });
    const exists = state.businesses.some(function (b) { return b.id === state.activeBusinessId; });
    state.activeBusinessId = exists ? state.activeBusinessId : (state.businesses[0] ? state.businesses[0].id : null);
    persist();
  }

  function getBusinessExtras(id) {
    if (!id || !state.bizExtras || !state.bizExtras[id]) {
      return {
        city: "", hours: "", contact: "",
        differentials: "", mainGoal: "", brandColor: "#715CF5", socials: "", weeklyCapacity: 3,
        catalog: [],
        brandGuide: null,
        brandGuideHistory: [],
        onboarding: null,
        memory: { enabled: true, notes: [] }
      };
    }
    const ex = state.bizExtras[id];
    return {
      city: ex.city || "",
      hours: ex.hours || "",
      contact: ex.contact || "",
      differentials: ex.differentials || "",
      mainGoal: ex.mainGoal || "",
      brandColor: ex.brandColor || "#715CF5",
      socials: ex.socials || "",
      weeklyCapacity: Math.max(1, Math.min(14, Number(ex.weeklyCapacity) || 3)),
      catalog: Array.isArray(ex.catalog) ? clone(ex.catalog) : [],
      brandGuide: ex.brandGuide ? clone(ex.brandGuide) : null,
      brandGuideHistory: Array.isArray(ex.brandGuideHistory) ? clone(ex.brandGuideHistory) : [],
      onboarding: ex.onboarding ? clone(ex.onboarding) : null,
      memory: ex.memory && typeof ex.memory === "object"
        ? { enabled: ex.memory.enabled !== false, notes: Array.isArray(ex.memory.notes) ? clone(ex.memory.notes) : [] }
        : { enabled: true, notes: [] }
    };
  }

  function saveBusinessExtras(id, extras) {
    if (!id) return;
    if (!state.bizExtras) state.bizExtras = {};
    const prev = getBusinessExtras(id);
    const merged = {
      city: extras.city !== undefined ? String(extras.city).trim().slice(0, 80) : prev.city,
      hours: extras.hours !== undefined ? String(extras.hours).trim().slice(0, 80) : prev.hours,
      contact: extras.contact !== undefined ? String(extras.contact).trim().slice(0, 120) : prev.contact,
      differentials: extras.differentials !== undefined ? String(extras.differentials).trim().slice(0, 200) : prev.differentials,
      mainGoal: extras.mainGoal !== undefined ? String(extras.mainGoal).trim().slice(0, 120) : prev.mainGoal,
      brandColor: extras.brandColor !== undefined ? String(extras.brandColor).trim().slice(0, 20) : prev.brandColor,
      socials: extras.socials !== undefined ? String(extras.socials).trim().slice(0, 100) : prev.socials,
      weeklyCapacity: extras.weeklyCapacity !== undefined ? Math.max(1, Math.min(14, Number(extras.weeklyCapacity) || 3)) : prev.weeklyCapacity,
      catalog: Array.isArray(extras.catalog) ? clone(extras.catalog).slice(0, 10) : prev.catalog,
      brandGuide: extras.brandGuide !== undefined ? clone(extras.brandGuide) : prev.brandGuide,
      brandGuideHistory: Array.isArray(extras.brandGuideHistory) ? clone(extras.brandGuideHistory).slice(0, 10) : prev.brandGuideHistory,
      onboarding: extras.onboarding !== undefined ? clone(extras.onboarding) : prev.onboarding,
      memory: extras.memory !== undefined ? clone(extras.memory) : prev.memory
    };
    state.bizExtras[id] = merged;
    persist();
    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn() && SFSupabase.saveBusinessExtras) {
      SFSupabase.saveBusinessExtras(id, merged);
    }
  }

  function getBusiness() {
    if (!state.businesses.length) return null;
    const found = state.businesses.find(function (b) { return b.id === state.activeBusinessId; });
    const base = clone(found || state.businesses[0]);
    return Object.assign(base, getBusinessExtras(base.id));
  }

  function saveBusiness(data, asNew) {
    const entry = {
      id: data.id || (asNew ? newId() : (state.activeBusinessId || newId())),
      name: data.name,
      niche: data.niche,
      audience: data.audience,
      tone: data.tone,
      description: data.description || "",
      updated_at: nowISO()
    };
    const idx = asNew ? -1 : state.businesses.findIndex(function (b) { return b.id === entry.id; });
    if (idx >= 0) state.businesses[idx] = entry;
    else state.businesses.push(entry);
    state.activeBusinessId = entry.id;
    persist();
    return clone(entry);
  }

  function deleteBusiness(id) {
    state.businesses = state.businesses.filter(function (b) { return b.id !== id; });
    state.activeBusinessId = state.businesses[0] ? state.businesses[0].id : null;
    persist();
  }

  function clearBusiness() {
    state.businesses = [];
    state.activeBusinessId = null;
    persist();
  }

  /* ---------- Conteúdos ---------- */
  function syncRemote(promise, onDone) {
    promise.then(function (result) {
      if (onDone) onDone(result);
      if (typeof SFApp !== "undefined" && SFApp.refresh) SFApp.refresh();
    }).catch(function (err) {
      if (typeof SFApp !== "undefined" && SFApp.toast) SFApp.toast(err.message, "error");
    });
  }

  function setPosts(list) {
    state.posts = Array.isArray(list) ? clone(list) : [];
    if (!state.postMetrics) state.postMetrics = {};
    state.posts.forEach(function (p) {
      if (p.id && p.metrics && typeof p.metrics === "object") {
        state.postMetrics[p.id] = {
          contacts: Math.max(0, Number(p.metrics.contacts) || 0),
          clicks: Math.max(0, Number(p.metrics.clicks) || 0),
          orders: Math.max(0, Number(p.metrics.orders) || 0)
        };
      }
    });
    persist();
  }

  function getPosts() {
    const activeBiz = state.activeBusinessId;
    return clone(state.posts)
      .filter(function (p) {
        return !activeBiz || !p.business_id || p.business_id === activeBiz;
      })
      .sort(function (a, b) {
        return (b.created_at || "").localeCompare(a.created_at || "");
      });
  }

  function getPost(id) {
    return clone(state.posts.find(function (p) { return p.id === id; }) || null);
  }

  function addPost(data) {
    const activeBiz = getBusiness();
    const post = {
      id: newId(),
      business_id: data.business_id || (activeBiz ? activeBiz.id : ""),
      title: data.title || "Sem título",
      content_type: data.content_type || "legenda",
      platform: data.platform || state.settings.defaultPlatform,
      status: data.status || "rascunho",
      scheduled_for: data.scheduled_for || "",
      caption: data.caption || "",
      cta: data.cta || "",
      hashtags: data.hashtags || "",
      visual: data.visual || "",
      business_name: state.business ? state.business.name : "",
      created_at: nowISO(),
      updated_at: nowISO()
    };
    state.posts.push(post);
    persist();

    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn()) {
      syncRemote(SFSupabase.createPost(post), function (saved) {
        if (saved && saved.id) {
          post.id = saved.id;
          persist();
        }
      });
    }
    return clone(post);
  }

  function updatePost(id, changes) {
    const post = state.posts.find(function (p) { return p.id === id; });
    if (!post) return null;
    Object.assign(post, changes, { id: post.id, updated_at: nowISO() });
    persist();

    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn() && !String(id).startsWith("id-")) {
      syncRemote(SFSupabase.updatePost(id, changes));
    }
    return clone(post);
  }

  function deletePost(id) {
    const before = state.posts.length;
    state.posts = state.posts.filter(function (p) { return p.id !== id; });
    persist();

    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn() && !String(id).startsWith("id-")) {
      syncRemote(SFSupabase.deletePost(id));
    }
    return state.posts.length < before;
  }

  /* ---------- Configurações ---------- */
  function getSettings() {
    return clone(state.settings);
  }

  function saveSettings(changes) {
    Object.assign(state.settings, changes);
    persist();
  }

  /* ---------- Uso e limites do plano (simulado) ---------- */
  function getPlan() {
    return DEMO_CONTENT.plans.find(function (p) { return p.id === state.settings.plan; }) || DEMO_CONTENT.plans[0];
  }

  function getUsageThisMonth() {
    const now = new Date();
    return state.usage.filter(function (u) {
      const d = new Date(u.created_at);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    }).length;
  }

  function getRemaining() {
    return Math.max(0, getPlan().limit - getUsageThisMonth());
  }

  function canGenerate() {
    return getRemaining() > 0;
  }

  function logUsage(action) {
    state.usage.push({ action: action, created_at: nowISO() });
    persist();
  }

  function resetUsage() {
    state.usage = [];
    persist();
  }

  function setUsageFromServer(plan, usedCount) {
    if (plan) state.settings.plan = plan;
    const now = nowISO();
    const total = Math.max(0, Number(usedCount) || 0);
    state.usage = [];
    for (let i = 0; i < total; i++) {
      state.usage.push({ action: "server", created_at: now });
    }
    persist();
  }

  /* ---------- Sessão simulada (nunca guarda senhas) ---------- */
  function getSession() {
    return clone(state.session);
  }

  function saveSession(data) {
    state.session = {
      name: data.name || "",
      email: data.email || "",
      loggedIn: true,
      updated_at: nowISO()
    };
    if (data.name && !state.settings.userName) {
      state.settings.userName = data.name;
    }
    persist();
  }

  function clearSession() {
    state.session = null;
    persist();
  }

  /* ---------- Apagar tudo ---------- */
  function clearAll() {
    state = defaultState();
    try {
      window.localStorage.removeItem(KEY);
    } catch (error) { /* ignorar */ }
  }

  function isMemoryOnly() {
    return memoryOnly;
  }

  /* ---------- Missões diárias (02 — por empresa e data local) ---------- */
  function getMissionsState(bizId, dateKey) {
    const key = (bizId || "default") + "_" + dateKey;
    const saved = state.dailyMissions && state.dailyMissions[key];
    return saved ? clone(saved) : null;
  }

  function saveMissionsState(bizId, dateKey, list) {
    if (!state.dailyMissions) state.dailyMissions = {};
    const key = (bizId || "default") + "_" + dateKey;
    state.dailyMissions[key] = clone(list);
    persist();
  }

  /* ---------- Métricas de oportunidades (P2) ---------- */
  function getPostMetrics(postId) {
    const m = (state.postMetrics && state.postMetrics[postId]) || {};
    return {
      contacts: Number(m.contacts) || 0,
      clicks: Number(m.clicks) || 0,
      orders: Number(m.orders) || 0
    };
  }

  function savePostMetrics(postId, metrics) {
    if (!postId) return;
    if (!state.postMetrics) state.postMetrics = {};
    const clean = {
      contacts: Math.max(0, Number(metrics.contacts) || 0),
      clicks: Math.max(0, Number(metrics.clicks) || 0),
      orders: Math.max(0, Number(metrics.orders) || 0)
    };
    state.postMetrics[postId] = clean;
    persist();
    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn() && SFSupabase.savePostMetrics) {
      SFSupabase.savePostMetrics(postId, clean);
    }
  }

  function getTotalMetrics() {
    const posts = getPosts();
    return posts.reduce(function (acc, p) {
      const m = getPostMetrics(p.id);
      acc.contacts += m.contacts;
      acc.clicks += m.clicks;
      acc.orders += m.orders;
      return acc;
    }, { contacts: 0, clicks: 0, orders: 0 });
  }

  function exportUserData() {
    const businesses = state.businesses.map(function (b) {
      return Object.assign(clone(b), getBusinessExtras(b.id));
    });
    const posts = state.posts.map(function (p) {
      return Object.assign(clone(p), { metrics: getPostMetrics(p.id) });
    });
    return {
      app: "SocialFlow AI",
      exported_at: nowISO(),
      settings: clone(state.settings),
      businesses: businesses,
      posts: posts
    };
  }

  function getAllPostsRaw() {
    return clone(state.posts);
  }

  // Estas são as funções que as outras partes do app podem usar
  return {
    getSession, saveSession, clearSession,
    getBusinesses, getActiveBusinessId, setActiveBusiness, setBusinesses,
    getBusiness, getBusinessExtras, saveBusinessExtras, saveBusiness, deleteBusiness, clearBusiness,
    setPosts, getPosts, getAllPostsRaw, getPost, addPost, updatePost, deletePost,
    getPostMetrics, savePostMetrics, getTotalMetrics,
    getMissionsState, saveMissionsState,
    getSettings, saveSettings,
    getPlan, getUsageThisMonth, getRemaining, canGenerate, logUsage, resetUsage, setUsageFromServer,
    exportUserData, clearAll, isMemoryOnly
  };
})();
