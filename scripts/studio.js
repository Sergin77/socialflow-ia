/* =========================================================
   SocialFlow AI — Estúdio 2.5 (studio.js)
   ---------------------------------------------------------
   Implementa os itens 10, 12 e 13 da Evolução 360°:
   - 10: Produção em Lote (7/15/30 dias) com limite de itens,
         progresso em tempo real, cancelar e retomar pendentes
         sem duplicar posts já salvos no Calendário.
   - 12: Teleprompter 100% local para gravação de Reels
         (velocidade, tamanho de fonte, espelho horizontal,
         sem exigir câmera nem microfone).
   - 13: Biblioteca de Mídia isolada por empresa (upload de
         imagem/logo até 2 MB, confirmação de direitos, busca
         por tags e reutilização direta no Criador de Card).
   ========================================================= */

const SFStudio = (function () {
  const A = SFApp;
  const D = DEMO_CONTENT;

  /* =====================================================
     1. ABAS DA TELA "LOTE E MÍDIA"
     ===================================================== */
  const tabBtns = A.$all("[data-studio-tab]");
  const panelBatch = A.$("#studio-panel-batch");
  const panelMedia = A.$("#studio-panel-media");

  function switchStudioTab(tab) {
    tabBtns.forEach(function (b) {
      b.classList.toggle("active", b.dataset.studioTab === tab);
    });
    if (panelBatch) panelBatch.classList.toggle("hidden", tab !== "batch");
    if (panelMedia) panelMedia.classList.toggle("hidden", tab !== "media");
    if (tab === "media") renderMediaLibrary();
  }

  tabBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchStudioTab(btn.dataset.studioTab);
    });
  });

  /* =====================================================
     2. PRODUÇÃO EM LOTE (ITEM 10 — 7 / 15 / 30 DIAS)
     ===================================================== */
  const BATCH_ANGLES = [
    { label: "Dor & Solução", format: "feed", prompt: "Mostre um problema comum do cliente e como o produto/serviço resolve com clareza." },
    { label: "Bastidores reais", format: "stories", prompt: "Mostre o processo, cuidado ou bastidores que geram confiança na marca." },
    { label: "Prova & Benefício", format: "carrossel", prompt: "Destaque 3 motivos práticos pelos quais clientes escolhem esse serviço/produto." },
    { label: "Dica útil rápida", format: "carrossel", prompt: "Ensine uma dica prática do dia a dia ligada ao segmento, sem vender de forma forçada." },
    { label: "Quebra de objeção", format: "feed", prompt: "Responda à dúvida mais frequente antes da compra de forma honesta e acolhedora." },
    { label: "Oferta / Convite", format: "feed", prompt: "Faça um convite direto para conhecer, reservar ou chamar no WhatsApp." },
    { label: "Checklist / Passo a passo", format: "carrossel", prompt: "Crie um mini passo a passo salvável que o cliente guarda para consultar depois." },
    { label: "Antes e depois / Transformação", format: "reels", prompt: "Mostre o resultado real e realista do antes e depois para o cliente." },
    { label: "Pergunta interativa", format: "stories", prompt: "Crie um conteúdo leve com pergunta para abrir conversa no direct ou comentários." },
    { label: "História da marca", format: "feed", prompt: "Conte um detalhe humano do negócio e o cuidado no atendimento." },
    { label: "Comparativo educativo", format: "carrossel", prompt: "Ajude o cliente a escolher a melhor opção para a necessidade dele." },
    { label: "Chamada de fim de semana", format: "stories", prompt: "Convite amigável para agendar ou garantir com antecedência." }
  ];

  let batchState = {
    running: false,
    cancelled: false,
    config: null,
    items: []
  };

  function addDaysISO(baseDate, offsetDays) {
    const d = new Date(baseDate.getTime());
    d.setDate(d.getDate() + offsetDays);
    return A.toISODate(d);
  }

  function buildLocalBatchPost(biz, cfg, item) {
    const niche = (D.niches || []).find(function (n) { return n.id === (biz && biz.niche); }) || { label: "seu negócio", hashtags: ["#marketinglocal", "#pequenasempresas"] };
    const bizName = (biz && biz.name) || "Sua empresa";
    const city = (biz && biz.city) ? " em " + biz.city : "";
    const title = item.angle + ": " + cfg.product;
    const caption =
      "✨ " + item.angle + " — " + cfg.product + "\n\n" +
      item.prompt + "\n\n" +
      "Aqui na " + bizName + city + ", cuidamos de cada detalhe para entregar uma experiência clara e sem complicação. " +
      "Salve este post para consultar depois e compartilhe com quem precisa ver isso hoje.";
    const cta = "Quer saber disponibilidade ou tirar dúvidas? Chame no direct ou WhatsApp!";
    const hashtags = (niche.hashtags || ["#negociolocal", "#instagram"]).slice(0, 4).join(" ");
    return { title: title, caption: caption, cta: cta, hashtags: hashtags, visual: "Formato sugerido: " + item.format + " · Foto real de " + cfg.product };
  }

  function renderBatchProgress() {
    const card = A.$("#batch-progress-card");
    const list = A.$("#batch-items-list");
    const bar = A.$("#batch-progress-bar");
    const tag = A.$("#batch-progress-tag");
    const titleEl = A.$("#batch-status-title");
    const startBtn = A.$("#batch-start-btn");
    const cancelBtn = A.$("#batch-cancel-btn");
    const resumeBtn = A.$("#batch-resume-btn");
    if (!card || !list) return;

    const total = batchState.items.length;
    if (!total) {
      card.classList.add("hidden");
      return;
    }
    card.classList.remove("hidden");

    const doneCount = batchState.items.filter(function (it) { return it.status === "done"; }).length;
    const pendingCount = batchState.items.filter(function (it) { return it.status !== "done"; }).length;
    const pct = Math.round((doneCount / total) * 100);

    if (bar) bar.style.width = pct + "%";
    if (tag) tag.textContent = doneCount + " / " + total + " salvos";
    if (titleEl) {
      titleEl.textContent = batchState.running
        ? "Gerando lote em andamento…"
        : (pendingCount === 0 ? "Lote concluído e salvo no Calendário!" : "Lote pausado (" + pendingCount + " pendente" + (pendingCount > 1 ? "s" : "") + ")");
    }

    if (startBtn) startBtn.disabled = batchState.running;
    if (cancelBtn) cancelBtn.classList.toggle("hidden", !batchState.running);
    if (resumeBtn) resumeBtn.classList.toggle("hidden", batchState.running || pendingCount === 0);

    list.innerHTML = batchState.items.map(function (it, idx) {
      const badgeClass = it.status === "done" ? "status-aprovado" : (it.status === "error" ? "status-ideia" : "status-rascunho");
      const badgeLabel = it.status === "done"
        ? "Salvo no Calendário"
        : (it.status === "running" ? "Gerando…" : (it.status === "error" ? "Erro (retomável)" : "Pendente"));
      const regenBtn = (it.status === "done" && !batchState.running)
        ? '<button type="button" class="btn btn-ghost btn-sm" data-batch-regen="' + idx + '" style="margin-top:6px;">🔄 Regenerar só este item</button>'
        : "";
      return (
        '<div class="item-card">' +
          '<div class="item-card-top">' +
            '<strong>' + (idx + 1) + '. ' + A.escapeHtml(it.angle) + ' · ' + A.escapeHtml(it.date) + '</strong>' +
            '<span class="tag ' + badgeClass + '">' + badgeLabel + '</span>' +
          '</div>' +
          '<p class="small muted" style="margin:4px 0 0;">Formato: ' + A.escapeHtml(it.format) + (it.generatedTitle ? ' · ' + A.escapeHtml(it.generatedTitle) : '') + '</p>' +
          regenBtn +
        '</div>'
      );
    }).join("");
  }

  async function processBatchQueue() {
    if (batchState.running) return;
    const biz = SFStore.getBusiness();
    if (!biz) {
      A.toast("Cadastre sua empresa primeiro na tela 'Minha empresa'.", "error");
      A.showView("empresa");
      return;
    }

    batchState.running = true;
    batchState.cancelled = false;
    renderBatchProgress();

    const useAI = typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn();
    const nicheObj = (D.niches || []).find(function (n) { return n.id === biz.niche; });

    for (let i = 0; i < batchState.items.length; i++) {
      const item = batchState.items[i];
      if (item.status === "done") continue; // nunca duplica item já salvo
      if (batchState.cancelled) break;

      item.status = "running";
      renderBatchProgress();

      let result = null;
      if (useAI) {
        try {
          const resp = await SFSupabase.generateWithAI("caption", {
            business: biz,
            niche: biz.niche,
            nicheLabel: nicheObj ? nicheObj.label : biz.niche,
            product: batchState.config.product,
            goal: batchState.config.goal,
            platform: SFStore.getSettings().defaultPlatform || "instagram",
            tone: biz.tone || "profissional",
            format: item.format,
            notes: "Post " + (i + 1) + " de " + batchState.items.length + " do lote (" + item.angle + "): " + item.prompt,
            useWebSearch: false
          });
          if (resp && resp.ok && resp.data) result = resp.data;
        } catch (err) {
          // fallback local abaixo
        }
      }

      if (batchState.cancelled) {
        item.status = "pending";
        break;
      }

      if (!result) {
        await new Promise(function (resolve) { setTimeout(resolve, 220); });
        result = buildLocalBatchPost(biz, batchState.config, item);
      }

      try {
        const saved = SFStore.addPost({
          title: result.title || (item.angle + ": " + batchState.config.product),
          content_type: "calendario",
          status: "rascunho",
          scheduled_for: item.date,
          caption: result.caption || "",
          cta: result.cta || "",
          hashtags: result.hashtags || "",
          visual: result.visual || ("Formato: " + item.format)
        });
        item.savedId = saved && saved.id;
        item.generatedTitle = result.title || "";
        item.status = "done";
        SFStore.logUsage("lote");
      } catch (saveErr) {
        item.status = "error";
      }

      renderBatchProgress();
    }

    batchState.running = false;
    renderBatchProgress();
    A.refresh();

    const remaining = batchState.items.filter(function (it) { return it.status !== "done"; }).length;
    if (batchState.cancelled && remaining > 0) {
      A.toast("Lote pausado. Você pode clicar em 'Retomar pendentes' quando quiser.", "success");
    } else if (remaining === 0) {
      A.toast("Lote concluído! Todos os posts foram salvos como rascunho no Calendário.", "success");
    }
  }

  const batchForm = A.$("#batch-form");
  if (batchForm) {
    batchForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (batchState.running) return;
      const ok = A.validate([
        { id: "batch-product", message: "Informe o produto, serviço ou tema foco do lote.", min: 2 }
      ]);
      if (!ok) return;

      const horizon = Math.max(7, Math.min(30, Number(A.$("#batch-horizon").value) || 7));
      const count = Math.max(3, Math.min(12, Number(A.$("#batch-count").value) || 5));
      const product = A.$("#batch-product").value.trim();
      const goal = A.$("#batch-goal").value || "vender";

      const today = new Date();
      const step = horizon / count;
      const items = [];
      for (let i = 0; i < count; i++) {
        const angleObj = BATCH_ANGLES[i % BATCH_ANGLES.length];
        const dayOffset = Math.round(i * step);
        items.push({
          angle: angleObj.label,
          format: angleObj.format,
          prompt: angleObj.prompt,
          date: addDaysISO(today, dayOffset),
          status: "pending",
          savedId: null,
          generatedTitle: ""
        });
      }

      batchState = {
        running: false,
        cancelled: false,
        config: { horizon: horizon, count: count, product: product, goal: goal },
        items: items
      };
      processBatchQueue();
    });
  }

  if (A.$("#batch-cancel-btn")) {
    A.$("#batch-cancel-btn").addEventListener("click", function () {
      batchState.cancelled = true;
    });
  }

  if (A.$("#batch-resume-btn")) {
    A.$("#batch-resume-btn").addEventListener("click", function () {
      processBatchQueue();
    });
  }

  if (A.$("#batch-items-list")) {
    A.$("#batch-items-list").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-batch-regen]");
      if (!btn || batchState.running) return;
      const idx = Number(btn.dataset.batchRegen);
      const item = batchState.items[idx];
      const biz = SFStore.getBusiness();
      if (!item || !biz || !batchState.config) return;
      const altAngle = BATCH_ANGLES[(idx + 3) % BATCH_ANGLES.length];
      item.angle = altAngle.label;
      item.prompt = altAngle.prompt;
      const fresh = buildLocalBatchPost(biz, batchState.config, item);
      if (item.savedId && SFStore.updatePost) {
        const existing = SFStore.getPost(item.savedId);
        if (existing && existing.status === "aprovado") {
          A.toast("Este item já está APROVADO e foi preservado. Crie um novo rascunho se quiser outra versão.", "error");
          return;
        }
        SFStore.updatePost(item.savedId, { title: fresh.title, caption: fresh.caption, cta: fresh.cta });
      }
      item.generatedTitle = fresh.title;
      renderBatchProgress();
      A.refresh();
      A.toast("Item #" + (idx + 1) + " regenerado sem alterar os demais itens do lote!", "success");
    });
  }

  /* =====================================================
     3. TELEPROMPTER PARA GRAVAÇÃO (ITEM 12)
     ===================================================== */
  const tpModal = A.$("#teleprompter-modal");
  const tpTitle = A.$("#tp-title");
  const tpText = A.$("#tp-text");
  const tpStage = A.$("#tp-stage");
  const tpPlayBtn = A.$("#tp-play");
  const tpResetBtn = A.$("#tp-reset");
  const tpSpeed = A.$("#tp-speed");
  const tpSize = A.$("#tp-size");
  const tpMirrorBtn = A.$("#tp-mirror");
  const tpCloseBtn = A.$("#tp-close");

  let tpPlaying = false;
  let tpMirrored = false;
  let tpRaf = null;
  let tpLastTs = 0;

  let tpCountdownTimer = null;

  function stopTeleprompterScroll() {
    tpPlaying = false;
    if (tpCountdownTimer) {
      clearInterval(tpCountdownTimer);
      tpCountdownTimer = null;
    }
    if (tpRaf) {
      cancelAnimationFrame(tpRaf);
      tpRaf = null;
    }
    if (tpPlayBtn) tpPlayBtn.textContent = "▶ Iniciar rolagem";
  }

  function stepTeleprompter(ts) {
    if (!tpPlaying || !tpStage) return;
    if (!tpLastTs) tpLastTs = ts;
    const dt = (ts - tpLastTs) / 1000;
    tpLastTs = ts;
    const pxPerSec = Number(tpSpeed ? tpSpeed.value : 38);
    tpStage.scrollTop += pxPerSec * dt;

    if (tpStage.scrollTop + tpStage.clientHeight >= tpStage.scrollHeight - 2) {
      stopTeleprompterScroll();
      return;
    }
    tpRaf = requestAnimationFrame(stepTeleprompter);
  }

  function openTeleprompter(title, scriptText) {
    if (!tpModal || !tpText || !tpStage) return;
    stopTeleprompterScroll();
    if (tpTitle) tpTitle.textContent = "📺 Teleprompter — " + (title || "Roteiro");
    tpText.textContent = String(scriptText || "").trim();
    tpText.style.fontSize = (tpSize ? tpSize.value : 30) + "px";
    tpStage.scrollTop = 0;
    tpModal.classList.add("open");
  }

  function closeTeleprompter() {
    stopTeleprompterScroll();
    if (tpModal) tpModal.classList.remove("open");
  }

  if (tpPlayBtn) {
    tpPlayBtn.addEventListener("click", function () {
      if (tpPlaying || tpCountdownTimer) {
        stopTeleprompterScroll();
      } else {
        let sec = 3;
        tpPlayBtn.textContent = "⏱️ Iniciando em " + sec + "…";
        tpCountdownTimer = setInterval(function () {
          sec -= 1;
          if (sec > 0) {
            tpPlayBtn.textContent = "⏱️ Iniciando em " + sec + "…";
          } else {
            clearInterval(tpCountdownTimer);
            tpCountdownTimer = null;
            tpPlaying = true;
            tpLastTs = 0;
            tpPlayBtn.textContent = "⏸ Pausar";
            tpRaf = requestAnimationFrame(stepTeleprompter);
          }
        }, 700);
      }
    });
  }

  if (tpResetBtn) {
    tpResetBtn.addEventListener("click", function () {
      stopTeleprompterScroll();
      if (tpStage) tpStage.scrollTop = 0;
    });
  }

  if (tpSize) {
    tpSize.addEventListener("input", function () {
      if (tpText) tpText.style.fontSize = tpSize.value + "px";
    });
  }

  if (tpMirrorBtn) {
    tpMirrorBtn.addEventListener("click", function () {
      tpMirrored = !tpMirrored;
      if (tpText) tpText.classList.toggle("is-mirrored", tpMirrored);
      tpMirrorBtn.classList.toggle("active", tpMirrored);
    });
  }

  if (tpCloseBtn) tpCloseBtn.addEventListener("click", closeTeleprompter);
  if (tpModal) {
    tpModal.addEventListener("click", function (e) {
      if (e.target === tpModal) closeTeleprompter();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && tpModal && tpModal.classList.contains("open")) {
      closeTeleprompter();
    }
  });

  /* =====================================================
     4. BIBLIOTECA DE MÍDIA POR EMPRESA (ITEM 13)
     ===================================================== */
  const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

  function mediaStorageKey() {
    const biz = SFStore.getBusiness();
    return "socialflow_media_v1_" + (biz && biz.id ? biz.id : "default");
  }

  function loadMediaItems() {
    try {
      const raw = localStorage.getItem(mediaStorageKey());
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveMediaItems(items) {
    try {
      localStorage.setItem(mediaStorageKey(), JSON.stringify(items));
      return true;
    } catch (e) {
      A.toast("Espaço local cheio. Exclua uma mídia antiga antes de enviar outra.", "error");
      return false;
    }
  }

  function compressImageFile(file, callback) {
    const reader = new FileReader();
    reader.onload = function (ev) {
      const img = new Image();
      img.onload = function () {
        const maxDim = 1080;
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const cx = c.getContext("2d");
        cx.drawImage(img, 0, 0, w, h);
        const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
        const dataUrl = c.toDataURL(mime, 0.85);
        callback(dataUrl);
      };
      img.onerror = function () { callback(null); };
      img.src = ev.target.result;
    };
    reader.onerror = function () { callback(null); };
    reader.readAsDataURL(file);
  }

  const MEDIA_SYNONYMS = {
    logo: ["marca", "logotipo", "identidade", "simbolo"],
    marca: ["logo", "logotipo", "identidade"],
    foto: ["imagem", "produto", "vitrine", "retrato"],
    produto: ["foto", "item", "vitrine", "cardapio"],
    promo: ["oferta", "desconto", "campanha", "promocao"],
    oferta: ["promo", "desconto", "promocao"]
  };

  function expandMediaQuery(q) {
    const terms = [q];
    Object.keys(MEDIA_SYNONYMS).forEach(function (k) {
      if (q.includes(k)) terms.push.apply(terms, MEDIA_SYNONYMS[k]);
    });
    return terms;
  }

  function renderMediaLibrary() {
    const grid = A.$("#media-grid");
    const countEl = A.$("#media-count");
    if (!grid) return;

    const query = (A.$("#media-search") ? A.$("#media-search").value : "").trim().toLowerCase();
    const all = loadMediaItems();
    const expanded = query ? expandMediaQuery(query) : [];
    const filtered = !query ? all : all.filter(function (it) {
      const hay = ((it.title || "") + " " + (it.tags || "")).toLowerCase();
      return expanded.some(function (t) { return hay.includes(t); });
    });

    const totalKB = Math.round(JSON.stringify(all).length / 1024);
    if (countEl) countEl.textContent = all.length + (all.length === 1 ? " arquivo" : " arquivos") + " · ~" + totalKB + " KB locais";

    if (!filtered.length) {
      grid.innerHTML =
        '<div class="empty-state" style="grid-column: 1 / -1;">' +
          '<p>' + (all.length ? 'Nenhuma mídia encontrada para essa busca.' : 'Nenhuma imagem salva para esta empresa ainda. Envie fotos de produtos ou sua logo acima.') + '</p>' +
        '</div>';
      return;
    }

    grid.innerHTML = filtered.map(function (it) {
      const tagsHtml = (it.tags || "").split(",").map(function (t) { return t.trim(); }).filter(Boolean)
        .map(function (t) { return '<span class="tag">' + A.escapeHtml(t) + '</span>'; }).join(" ");
      return (
        '<article class="media-card">' +
          '<div class="media-thumb"><img src="' + it.dataUrl + '" alt="' + A.escapeHtml(it.title) + '"></div>' +
          '<div class="media-body">' +
            '<strong>' + A.escapeHtml(it.title) + '</strong>' +
            '<div class="media-tags">' + (tagsHtml || '<span class="small muted">Sem tags</span>') + '</div>' +
            '<div class="item-actions" style="margin-top:8px;">' +
              '<button type="button" class="btn btn-primary btn-sm" data-media-use="' + A.escapeHtml(it.id) + '">🎨 Usar no Card</button>' +
              '<button type="button" class="btn btn-ghost btn-sm" data-media-del="' + A.escapeHtml(it.id) + '">Excluir</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join("");
  }

  const mediaForm = A.$("#media-upload-form");
  if (mediaForm) {
    mediaForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const fileInput = A.$("#media-file");
      const titleInput = A.$("#media-title");
      const tagsInput = A.$("#media-tags");
      const rightsInput = A.$("#media-rights");

      const file = fileInput && fileInput.files && fileInput.files[0];
      if (!file) {
        A.toast("Escolha um arquivo de imagem (PNG, JPG ou WebP).", "error");
        return;
      }
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
        A.toast("Formato não permitido. Use PNG, JPG ou WebP.", "error");
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        A.toast("Arquivo muito grande. O limite é 2 MB.", "error");
        return;
      }
      const title = (titleInput && titleInput.value.trim()) || file.name.replace(/\.[^.]+$/, "");
      if (!rightsInput || !rightsInput.checked) {
        A.toast("Confirme que possui direitos/autorização de uso da imagem.", "error");
        return;
      }

      compressImageFile(file, function (dataUrl) {
        if (!dataUrl) {
          A.toast("Não foi possível ler essa imagem.", "error");
          return;
        }
        const items = loadMediaItems();
        items.unshift({
          id: "med_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
          title: title,
          tags: tagsInput ? tagsInput.value.trim() : "",
          dataUrl: dataUrl,
          createdAt: new Date().toISOString()
        });
        if (saveMediaItems(items)) {
          mediaForm.reset();
          renderMediaLibrary();
          A.toast('"' + title + '" salvo na Biblioteca de Mídia!', "success");
        }
      });
    });
  }

  if (A.$("#media-search")) {
    A.$("#media-search").addEventListener("input", renderMediaLibrary);
  }

  if (A.$("#media-grid")) {
    A.$("#media-grid").addEventListener("click", function (e) {
      const useBtn = e.target.closest("[data-media-use]");
      const delBtn = e.target.closest("[data-media-del]");
      if (useBtn) {
        const items = loadMediaItems();
        const found = items.find(function (it) { return it.id === useBtn.dataset.mediaUse; });
        if (!found) return;
        if (typeof SFCardMaker !== "undefined" && SFCardMaker.setPhotoFromDataUrl) {
          SFCardMaker.setPhotoFromDataUrl(found.dataUrl, found.title);
          A.showView("card");
          A.toast('"' + found.title + '" carregada no Criador de Card!', "success");
        }
      } else if (delBtn) {
        const items = loadMediaItems().filter(function (it) { return it.id !== delBtn.dataset.mediaDel; });
        saveMediaItems(items);
        renderMediaLibrary();
        A.toast("Mídia removida da biblioteca.", "success");
      }
    });
  }

  A.onShow("lote", function () {
    renderBatchProgress();
    renderMediaLibrary();
  });

  return {
    openTeleprompter: openTeleprompter,
    renderMediaLibrary: renderMediaLibrary
  };
})();
