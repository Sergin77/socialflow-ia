/* =========================================================
   SocialFlow AI — Criador de Card (cardmaker.js)
   Gera artes 1080x1080 (Feed) e 1080x1920 (Stories) em PNG
   com logo da marca, foto própria ou layout "Antes e Depois",
   100% no navegador (custo R$ 0, sem enviar fotos).
   ========================================================= */

const SFCardMaker = (function () {
  const A = SFApp;
  const LOGO_KEY = "socialflow_brand_logo";
  let uploadedImage = null;
  let logoImage = null;
  let beforeImage = null;
  let afterImage = null;
  let activeSlide = 0;
  let compareOriginal = false;

  let carouselSlides = [
    { text: "Capa forte: resolva uma dúvida real", sticker: "" },
    { text: "Mostre seu diferencial com clareza", sticker: "" },
    { text: "Chame no WhatsApp da bio para agendar", sticker: "Link na bio" }
  ];
  let storiesSlides = [
    { label: "Introdução", text: "Novidade saindo hoje por aqui!", sticker: "Enquete: Você já provou?" },
    { label: "Produto", text: "Detalhe real feito no dia com capricho", sticker: "Caixinha de dúvidas" },
    { label: "Interação", text: "Qual versão você prefere para sexta?", sticker: "Enquete Sim / Com certeza" },
    { label: "Oferta", text: "Horários/encomendas abertas esta semana", sticker: "Contagem regressiva" },
    { label: "CTA", text: "Toque no link abaixo e reserve o seu", sticker: "Adesivo de Link (manual)" }
  ];

  function getActiveSlides() {
    const layout = (A.$("#card-layout") && A.$("#card-layout").value) || "normal";
    return layout === "stories-seq" ? storiesSlides : carouselSlides;
  }

  function renderSlideTabs() {
    const tabs = A.$("#card-slide-tabs");
    if (!tabs) return;
    const list = getActiveSlides();
    if (activeSlide >= list.length) activeSlide = list.length - 1;
    tabs.innerHTML = list.map(function (s, idx) {
      const name = s.label ? ((idx + 1) + ". " + s.label) : ("Slide " + (idx + 1));
      return '<button type="button" class="tab' + (idx === activeSlide ? " active" : "") + '" data-slide="' + idx + '">' + A.escapeHtml(name) + "</button>";
    }).join("");
    const cur = list[activeSlide] || { text: "", sticker: "" };
    if (A.$("#card-slide-text")) A.$("#card-slide-text").value = cur.text || "";
    if (A.$("#card-slide-sticker")) A.$("#card-slide-sticker").value = cur.sticker || "";
  }

  function getPhotoFilter() {
    if (compareOriginal) return "none";
    const b = (A.$("#photo-bright") && A.$("#photo-bright").value) || 100;
    const c = (A.$("#photo-contrast") && A.$("#photo-contrast").value) || 100;
    const s = (A.$("#photo-sat") && A.$("#photo-sat").value) || 100;
    return "brightness(" + b + "%) contrast(" + c + "%) saturate(" + s + "%)";
  }

  function getPhotoZoom() {
    if (compareOriginal) return 1;
    return ((A.$("#photo-zoom") && Number(A.$("#photo-zoom").value)) || 100) / 100;
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let current = "";
    words.forEach(function (word) {
      const test = current ? current + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    });
    if (current) lines.push(current);
    return lines;
  }

  function drawCover(ctx, img, x, y, w, h, useAdjust) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    if (useAdjust) ctx.filter = getPhotoFilter();
    const zoom = useAdjust ? getPhotoZoom() : 1;
    const scale = Math.max(w / img.width, h / img.height) * zoom;
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
  }

  function drawLogoCentered(ctx, cx, cy, maxH) {
    if (!logoImage) return 0;
    const ratio = logoImage.width / (logoImage.height || 1);
    const h = maxH;
    const w = Math.min(260, h * ratio);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cx - w / 2 - 14, cy - h / 2 - 10, w + 28, h + 20, 18);
    ctx.fillStyle = "rgba(16, 23, 42, 0.55)";
    ctx.fill();
    ctx.drawImage(logoImage, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
    return h + 30;
  }

  function drawBeforeAfter(ctx, W, H, title, subtitle, brand, accent) {
    ctx.fillStyle = "#10172A";
    ctx.fillRect(0, 0, W, H);

    const topH = 150;
    const bottomH = 175;
    const bodyY = topH;
    const bodyH = H - topH - bottomH;
    const halfW = W / 2;

    // Cabeçalho com logo + nome
    ctx.fillStyle = "#0B1020";
    ctx.fillRect(0, 0, W, topH);
    if (logoImage) {
      const ratio = logoImage.width / (logoImage.height || 1);
      const lh = 64;
      const lw = Math.min(180, lh * ratio);
      ctx.drawImage(logoImage, 54, (topH - lh) / 2, lw, lh);
      ctx.fillStyle = "#F5F7FC";
      ctx.font = "700 32px Inter, Arial, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(brand.slice(0, 26), 54 + lw + 22, topH / 2 + 11);
    } else {
      ctx.fillStyle = "#45B8F5";
      ctx.font = "800 34px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(brand.toUpperCase(), W / 2, topH / 2 + 12);
    }

    // Metade esquerda (ANTES)
    if (beforeImage) {
      drawCover(ctx, beforeImage, 0, bodyY, halfW - 3, bodyH);
    } else {
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(0, bodyY, halfW - 3, bodyH);
      ctx.fillStyle = "#94A3B8";
      ctx.font = "600 32px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Envie a foto ANTES", halfW / 2, bodyY + bodyH / 2);
    }

    // Metade direita (DEPOIS)
    if (afterImage) {
      drawCover(ctx, afterImage, halfW + 3, bodyY, halfW - 3, bodyH);
    } else {
      ctx.fillStyle = "#1B2642";
      ctx.fillRect(halfW + 3, bodyY, halfW - 3, bodyH);
      ctx.fillStyle = "#CBD5E1";
      ctx.font = "600 32px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Envie a foto DEPOIS", halfW + halfW / 2, bodyY + bodyH / 2);
    }

    // Divisor central
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(halfW - 3, bodyY, 6, bodyH);

    // Pílulas ANTES / DEPOIS
    ctx.font = "800 26px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.beginPath();
    ctx.roundRect(36, bodyY + 32, 160, 52, 26);
    ctx.fill();
    ctx.fillStyle = "#F5F7FC";
    ctx.fillText("ANTES", 116, bodyY + 67);

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(halfW + 36, bodyY + 32, 176, 52, 26);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText("DEPOIS", halfW + 124, bodyY + 67);

    // Rodapé com título e CTA
    ctx.fillStyle = "#0B1020";
    ctx.fillRect(0, H - bottomH, W, bottomH);
    ctx.fillStyle = "#F5F7FC";
    ctx.font = "800 40px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title.slice(0, 42), W / 2, H - bottomH + 74);

    ctx.fillStyle = "#45B8F5";
    ctx.font = "600 28px Inter, Arial, sans-serif";
    ctx.fillText((subtitle || "Resultado real · Foto autorizada").slice(0, 56), W / 2, H - bottomH + 128);
  }

  function drawProductSheet(ctx, W, H, title, subtitle, brand, accent, fontFam, badgeText) {
    ctx.fillStyle = "#0D1426";
    ctx.fillRect(0, 0, W, H);
    const photoH = Math.round(H * 0.62);
    if (uploadedImage) {
      drawCover(ctx, uploadedImage, 0, 0, W, photoH, true);
    } else {
      const g = ctx.createLinearGradient(0, 0, W, photoH);
      g.addColorStop(0, accent);
      g.addColorStop(1, "#10172A");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, photoH);
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.font = "600 32px " + fontFam;
      ctx.textAlign = "center";
      ctx.fillText("Envie uma foto real do produto", W / 2, photoH / 2);
    }
    const fade = ctx.createLinearGradient(0, photoH - 120, 0, photoH);
    fade.addColorStop(0, "rgba(13,20,38,0)");
    fade.addColorStop(1, "#0D1426");
    ctx.fillStyle = fade;
    ctx.fillRect(0, photoH - 120, W, 120);

    if (badgeText) {
      ctx.font = "800 30px " + fontFam;
      const bw = Math.min(W - 120, ctx.measureText(badgeText).width + 64);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(54, 54, bw, 66, 33);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "left";
      ctx.fillText(badgeText, 86, 98);
    }
    if (logoImage) {
      const ratio = logoImage.width / (logoImage.height || 1);
      const lh = 64;
      const lw = Math.min(180, lh * ratio);
      ctx.drawImage(logoImage, W - lw - 54, 54, lw, lh);
    }

    ctx.textAlign = "left";
    ctx.fillStyle = "#45B8F5";
    ctx.font = "700 26px " + fontFam;
    ctx.fillText(brand.toUpperCase(), 64, photoH + 54);

    ctx.fillStyle = "#F5F7FC";
    ctx.font = "800 54px " + fontFam;
    const lines = wrapLines(ctx, title, W - 128).slice(0, 3);
    lines.forEach(function (ln, i) { ctx.fillText(ln, 64, photoH + 124 + i * 66); });

    if (subtitle) {
      ctx.fillStyle = "#B6C1D8";
      ctx.font = "600 30px " + fontFam;
      ctx.fillText(subtitle.slice(0, 54), 64, H - 64);
    }
  }

  function drawCard(overrideSlide) {
    const canvas = A.$("#card-canvas");
    if (!canvas) return;
    const format = (A.$("#card-format") && A.$("#card-format").value) || "feed";
    const layout = (A.$("#card-layout") && A.$("#card-layout").value) || "normal";
    const fontFam = (A.$("#card-font") && A.$("#card-font").value) || "Inter, Arial, sans-serif";
    const isStories = format === "stories";
    const isPortrait = format === "portrait";
    canvas.width = 1080;
    canvas.height = isStories ? 1920 : (isPortrait ? 1350 : 1080);
    canvas.classList.toggle("is-stories", isStories);
    canvas.classList.toggle("is-portrait", isPortrait);

    const dims = isStories ? "1080×1920" : (isPortrait ? "1080×1350" : "1080×1080");
    const dlBtn = A.$("#card-download");
    if (dlBtn) dlBtn.textContent = "⬇️ Baixar PNG (" + dims + ")";
    const sizeLabel = A.$("#card-size-label");
    if (sizeLabel) {
      sizeLabel.textContent = "Prévia ao vivo em " + dims + (isStories ? " (Stories 9:16)." : (isPortrait ? " (Retrato 4:5)." : " (Feed 1:1)."));
    }

    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    const rawTitle = (A.$("#card-title").value || "").trim() || "Seu marketing, no fluxo certo.";
    const rawSub = (A.$("#card-subtitle").value || "").trim() || "Agende pelo link da bio";
    const biz = SFStore.getBusiness();
    const brand = (A.$("#card-brand").value || "").trim() || (biz ? biz.name : "SocialFlow AI");
    const theme = A.$("#card-theme").value || "brand";
    const customColor = (A.$("#card-custom-color") && A.$("#card-custom-color").value) || (biz && biz.brandColor) || "#715CF5";
    const accent = theme === "custom" ? customColor : "#715CF5";

    let title = rawTitle;
    let subtitle = rawSub;
    const slideIdx = typeof overrideSlide === "number" ? overrideSlide : activeSlide;
    if (layout === "carousel" || layout === "stories-seq") {
      const list = layout === "stories-seq" ? storiesSlides : carouselSlides;
      const item = list[slideIdx] || list[0];
      title = (item && item.text) || rawTitle;
      const stepLabel = (layout === "stories-seq" ? "Story " : "Slide ") + (slideIdx + 1) + " de " + list.length;
      subtitle = item && item.sticker
        ? stepLabel + " · Sticker sugerido: " + item.sticker
        : stepLabel + (slideIdx < list.length - 1 ? " · Arraste →" : " · " + (biz && biz.contact ? biz.contact : "Link na bio"));
    }

    if (layout === "before-after") {
      drawBeforeAfter(ctx, W, H, title, subtitle, brand, accent);
      return;
    }
    if (layout === "product") {
      const badgeText = (A.$("#card-badge") && A.$("#card-badge").value.trim()) || "Disponível sob consulta";
      drawProductSheet(ctx, W, H, title, subtitle, brand, accent, fontFam, badgeText);
      return;
    }

    // 1. Fundo (gradiente ou foto enviada)
    if (uploadedImage) {
      drawCover(ctx, uploadedImage, 0, 0, W, H, true);
      const overlay = ctx.createLinearGradient(0, 0, 0, H);
      overlay.addColorStop(0, "rgba(16, 23, 42, 0.55)");
      overlay.addColorStop(1, "rgba(16, 23, 42, 0.88)");
      ctx.fillStyle = overlay;
      ctx.fillRect(0, 0, W, H);
    } else {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      if (theme === "navy") {
        grad.addColorStop(0, "#10172A");
        grad.addColorStop(1, "#1E293B");
      } else if (theme === "purple") {
        grad.addColorStop(0, "#5A46D6");
        grad.addColorStop(1, "#10172A");
      } else if (theme === "custom") {
        grad.addColorStop(0, customColor);
        grad.addColorStop(1, "#10172A");
      } else {
        grad.addColorStop(0, "#715CF5");
        grad.addColorStop(0.55, "#1E2A4A");
        grad.addColorStop(1, "#10172A");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = "rgba(69, 184, 245, 0.16)";
      ctx.beginPath();
      ctx.arc(W - 120, 140, 220, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Borda interna elegante
    ctx.strokeStyle = "rgba(245, 247, 252, 0.16)";
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    // 3. Logo (se houver) + Selo superior
    let topCursor = isStories ? 200 : 135;
    if (logoImage) {
      const used = drawLogoCentered(ctx, W / 2, topCursor + 20, 74);
      topCursor += used + 12;
    }
    ctx.fillStyle = "#45B8F5";
    ctx.font = "700 28px " + fontFam;
    ctx.textAlign = "center";
    ctx.fillText(brand.toUpperCase(), W / 2, topCursor);

    // 4. Título central com quebra de linha automática
    ctx.fillStyle = "#F5F7FC";
    ctx.font = (isStories ? "800 72px " : "800 64px ") + fontFam;
    const titleLines = wrapLines(ctx, title, W - 200).slice(0, 6);
    const lineHeight = isStories ? 88 : 78;
    const startY = H / 2 - ((titleLines.length - 1) * lineHeight) / 2 + (logoImage ? 25 : 0);
    titleLines.forEach(function (line, i) {
      ctx.fillText(line, W / 2, startY + i * lineHeight);
    });

    // 5. Subtítulo / CTA em pílula
    if (subtitle) {
      ctx.font = "600 32px " + fontFam;
      const subWidth = Math.min(W - 180, ctx.measureText(subtitle).width + 80);
      const pillX = (W - subWidth) / 2;
      const pillY = isStories ? H - 340 : H - 230;
      ctx.fillStyle = theme === "custom" ? customColor : "rgba(113, 92, 245, 0.9)";
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, subWidth, 72, 36);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(subtitle.slice(0, 48), W / 2, pillY + 47);
    }
  }

  function prefill(opts) {
    if (!opts) return;
    if (opts.title && A.$("#card-title")) A.$("#card-title").value = opts.title.slice(0, 80);
    if (opts.subtitle && A.$("#card-subtitle")) A.$("#card-subtitle").value = opts.subtitle.slice(0, 100);
    const biz = SFStore.getBusiness();
    if (biz && A.$("#card-brand") && !A.$("#card-brand").value) {
      A.$("#card-brand").value = biz.name;
    }
    drawCard();
  }

  function readImageFile(file, onLoad) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      const img = new Image();
      img.onload = function () { onLoad(img, e.target.result); };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function loadSavedLogo() {
    try {
      const saved = window.localStorage.getItem(LOGO_KEY);
      if (!saved) return;
      const img = new Image();
      img.onload = function () {
        logoImage = img;
        if (A.$("#card-logo-name")) A.$("#card-logo-name").textContent = "Logo salva no aparelho";
        drawCard();
      };
      img.src = saved;
    } catch (e) { /* ignorar */ }
  }

  function downloadCard() {
    const canvas = A.$("#card-canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    const isStories = (A.$("#card-format") && A.$("#card-format").value) === "stories";
    link.download = isStories ? "socialflow-stories.png" : "socialflow-card.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    A.toast(isStories ? "Card Stories baixado (1080×1920)!" : "Card baixado em PNG (1080×1080)!", "success");
  }

  function renderCardView() {
    const biz = SFStore.getBusiness();
    if (biz && A.$("#card-brand") && !A.$("#card-brand").value) {
      A.$("#card-brand").value = biz.name;
    }
    if (biz && biz.brandColor && A.$("#card-custom-color")) {
      A.$("#card-custom-color").value = biz.brandColor;
    }
    drawCard();
  }

  ["#card-title", "#card-subtitle", "#card-brand", "#card-theme", "#card-font", "#card-badge", "#card-slide-2", "#card-slide-3"].forEach(function (sel) {
    const el = A.$(sel);
    if (el) {
      el.addEventListener("input", function () { drawCard(); });
      el.addEventListener("change", function () { drawCard(); });
    }
  });

  if (A.$("#card-format-tabs")) {
    A.$("#card-format-tabs").addEventListener("click", function (event) {
      const btn = event.target.closest("[data-format]");
      if (!btn) return;
      A.$("#card-format").value = btn.dataset.format;
      A.$all("#card-format-tabs .tab").forEach(function (el) {
        el.classList.toggle("active", el === btn);
      });
      drawCard();
    });
  }

  if (A.$("#card-layout-tabs")) {
    A.$("#card-layout-tabs").addEventListener("click", function (event) {
      const btn = event.target.closest("[data-layout]");
      if (!btn) return;
      const mode = btn.dataset.layout;
      A.$("#card-layout").value = mode;
      A.$all("#card-layout-tabs .tab").forEach(function (el) {
        el.classList.toggle("active", el === btn);
      });
      const isBA = mode === "before-after";
      const isProd = mode === "product";
      const isCar = mode === "carousel" || mode === "stories-seq";
      if (mode === "stories-seq" && A.$("#card-format")) {
        A.$("#card-format").value = "stories";
        A.$all("#card-format-tabs .tab").forEach(function (el) {
          el.classList.toggle("active", el.dataset.format === "stories");
        });
      }
      if (A.$("#card-ba-fields")) A.$("#card-ba-fields").classList.toggle("hidden", !isBA);
      if (A.$("#card-single-photo-field")) A.$("#card-single-photo-field").classList.toggle("hidden", isBA);
      if (A.$("#card-product-badge-field")) A.$("#card-product-badge-field").classList.toggle("hidden", !isProd);
      if (A.$("#card-carousel-fields")) A.$("#card-carousel-fields").classList.toggle("hidden", !isCar);
      if (isCar) { activeSlide = 0; renderSlideTabs(); }
      drawCard();
    });
  }

  if (A.$("#card-slide-tabs")) {
    A.$("#card-slide-tabs").addEventListener("click", function (event) {
      const btn = event.target.closest("[data-slide]");
      if (!btn) return;
      activeSlide = Number(btn.dataset.slide) || 0;
      renderSlideTabs();
      drawCard();
    });
  }
  if (A.$("#card-slide-text")) {
    A.$("#card-slide-text").addEventListener("input", function (e) {
      const list = getActiveSlides();
      if (list[activeSlide]) { list[activeSlide].text = e.target.value; drawCard(); }
    });
  }
  if (A.$("#card-slide-sticker")) {
    A.$("#card-slide-sticker").addEventListener("input", function (e) {
      const list = getActiveSlides();
      if (list[activeSlide]) { list[activeSlide].sticker = e.target.value; drawCard(); }
    });
  }
  if (A.$("#slide-add-btn")) {
    A.$("#slide-add-btn").addEventListener("click", function () {
      const list = getActiveSlides();
      if (list.length >= 6) { A.toast("Máximo de 6 slides nesta sequência.", "error"); return; }
      list.push({ text: "Novo slide " + (list.length + 1), sticker: "" });
      activeSlide = list.length - 1;
      renderSlideTabs();
      drawCard();
    });
  }
  if (A.$("#slide-up-btn")) {
    A.$("#slide-up-btn").addEventListener("click", function () {
      const list = getActiveSlides();
      if (activeSlide <= 0) return;
      const tmp = list[activeSlide - 1];
      list[activeSlide - 1] = list[activeSlide];
      list[activeSlide] = tmp;
      activeSlide--;
      renderSlideTabs();
      drawCard();
    });
  }
  if (A.$("#slide-down-btn")) {
    A.$("#slide-down-btn").addEventListener("click", function () {
      const list = getActiveSlides();
      if (activeSlide >= list.length - 1) return;
      const tmp = list[activeSlide + 1];
      list[activeSlide + 1] = list[activeSlide];
      list[activeSlide] = tmp;
      activeSlide++;
      renderSlideTabs();
      drawCard();
    });
  }
  if (A.$("#slide-del-btn")) {
    A.$("#slide-del-btn").addEventListener("click", function () {
      const list = getActiveSlides();
      if (list.length <= 2) { A.toast("Mantenha pelo menos 2 slides.", "error"); return; }
      list.splice(activeSlide, 1);
      activeSlide = Math.max(0, activeSlide - 1);
      renderSlideTabs();
      drawCard();
    });
  }

  if (A.$("#card-download-all")) {
    A.$("#card-download-all").addEventListener("click", function () {
      const canvas = A.$("#card-canvas");
      if (!canvas) return;
      const list = getActiveSlides();
      const prefix = ((A.$("#card-layout") && A.$("#card-layout").value) === "stories-seq") ? "socialflow-story-" : "socialflow-slide-";
      for (let i = 0; i < list.length; i++) {
        drawCard(i);
        const link = document.createElement("a");
        link.download = prefix + (i + 1) + ".png";
        link.href = canvas.toDataURL("image/png");
        link.click();
      }
      drawCard(activeSlide);
      A.toast("Todos os " + list.length + " slides foram baixados em ordem (.png)!", "success");
    });
  }

  // Controles de fotografia local (09)
  ["#photo-bright", "#photo-contrast", "#photo-sat", "#photo-zoom"].forEach(function (sel) {
    const el = A.$(sel);
    if (el) el.addEventListener("input", function () { compareOriginal = false; drawCard(); });
  });
  if (A.$("#photo-compare-btn")) {
    A.$("#photo-compare-btn").addEventListener("click", function () {
      compareOriginal = !compareOriginal;
      A.$("#photo-compare-btn").textContent = compareOriginal ? "Ver ajustada" : "Ver original";
      drawCard();
    });
  }
  if (A.$("#photo-reset-btn")) {
    A.$("#photo-reset-btn").addEventListener("click", function () {
      compareOriginal = false;
      ["#photo-bright", "#photo-contrast", "#photo-sat", "#photo-zoom"].forEach(function (sel) {
        if (A.$(sel)) A.$(sel).value = 100;
      });
      if (A.$("#photo-compare-btn")) A.$("#photo-compare-btn").textContent = "Ver original";
      drawCard();
    });
  }

  if (A.$("#card-swatches")) {
    A.$("#card-swatches").addEventListener("click", function (event) {
      const btn = event.target.closest(".theme-swatch");
      if (!btn) return;
      A.$("#card-theme").value = btn.dataset.theme;
      A.$all("#card-swatches .theme-swatch").forEach(function (el) {
        el.classList.toggle("active", el === btn);
      });
      drawCard();
    });
  }
  if (A.$("#card-custom-color")) {
    A.$("#card-custom-color").addEventListener("input", function () {
      A.$("#card-theme").value = "custom";
      A.$all("#card-swatches .theme-swatch").forEach(function (el) {
        el.classList.toggle("active", el.dataset.theme === "custom");
      });
      drawCard();
    });
  }

  if (A.$("#card-photo")) {
    A.$("#card-photo").addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (A.$("#card-photo-name")) A.$("#card-photo-name").textContent = file.name;
      readImageFile(file, function (img) {
        uploadedImage = img;
        if (A.$("#card-photo-adjust")) A.$("#card-photo-adjust").classList.remove("hidden");
        drawCard();
      });
    });
  }
  if (A.$("#card-logo")) {
    A.$("#card-logo").addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (A.$("#card-logo-name")) A.$("#card-logo-name").textContent = file.name;
      readImageFile(file, function (img, dataUrl) {
        logoImage = img;
        try { window.localStorage.setItem(LOGO_KEY, dataUrl); } catch (err) { /* arquivo grande */ }
        drawCard();
        A.toast("Logo aplicada na arte!", "success");
      });
    });
  }
  if (A.$("#card-clear-logo")) {
    A.$("#card-clear-logo").addEventListener("click", function () {
      logoImage = null;
      try { window.localStorage.removeItem(LOGO_KEY); } catch (err) { /* ignorar */ }
      if (A.$("#card-logo")) A.$("#card-logo").value = "";
      if (A.$("#card-logo-name")) A.$("#card-logo-name").textContent = "Nenhuma logo salva";
      drawCard();
    });
  }
  if (A.$("#card-photo-before")) {
    A.$("#card-photo-before").addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (A.$("#card-before-name")) A.$("#card-before-name").textContent = file.name;
      readImageFile(file, function (img) { beforeImage = img; drawCard(); });
    });
  }
  if (A.$("#card-photo-after")) {
    A.$("#card-photo-after").addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (A.$("#card-after-name")) A.$("#card-after-name").textContent = file.name;
      readImageFile(file, function (img) { afterImage = img; drawCard(); });
    });
  }
  if (A.$("#card-clear-photo")) {
    A.$("#card-clear-photo").addEventListener("click", function () {
      uploadedImage = null;
      beforeImage = null;
      afterImage = null;
      if (A.$("#card-photo")) A.$("#card-photo").value = "";
      if (A.$("#card-photo-before")) A.$("#card-photo-before").value = "";
      if (A.$("#card-photo-after")) A.$("#card-photo-after").value = "";
      if (A.$("#card-photo-name")) A.$("#card-photo-name").textContent = "Nenhuma foto selecionada";
      if (A.$("#card-before-name")) A.$("#card-before-name").textContent = "Nenhuma selecionada";
      if (A.$("#card-after-name")) A.$("#card-after-name").textContent = "Nenhuma selecionada";
      drawCard();
    });
  }
  if (A.$("#card-download")) A.$("#card-download").addEventListener("click", downloadCard);

  function setPhotoFromDataUrl(dataUrl, label) {
    if (!dataUrl) return;
    const img = new Image();
    img.onload = function () {
      uploadedImage = img;
      if (A.$("#card-photo-name")) A.$("#card-photo-name").textContent = label || "Foto da biblioteca";
      if (A.$("#card-photo-adjust")) A.$("#card-photo-adjust").classList.remove("hidden");
      drawCard();
    };
    img.src = dataUrl;
  }

  loadSavedLogo();
  A.onShow("card", renderCardView);

  return { prefill, drawCard, setPhotoFromDataUrl };
})();
