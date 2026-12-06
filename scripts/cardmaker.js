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

  function drawCover(ctx, img, x, y, w, h) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const scale = Math.max(w / img.width, h / img.height);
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

  function drawCard() {
    const canvas = A.$("#card-canvas");
    if (!canvas) return;
    const format = (A.$("#card-format") && A.$("#card-format").value) || "feed";
    const layout = (A.$("#card-layout") && A.$("#card-layout").value) || "normal";
    const isStories = format === "stories";
    canvas.width = 1080;
    canvas.height = isStories ? 1920 : 1080;
    canvas.classList.toggle("is-stories", isStories);

    const dlBtn = A.$("#card-download");
    if (dlBtn) dlBtn.textContent = isStories ? "⬇️ Baixar PNG (1080×1920)" : "⬇️ Baixar PNG (1080×1080)";
    const sizeLabel = A.$("#card-size-label");
    if (sizeLabel) {
      sizeLabel.textContent = isStories
        ? "Prévia ao vivo em 1080×1920 (formato Stories 9:16)."
        : "Prévia ao vivo em 1080×1080 (formato feed Instagram).";
    }

    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    const title = (A.$("#card-title").value || "").trim() || "Seu marketing, no fluxo certo.";
    const subtitle = (A.$("#card-subtitle").value || "").trim() || "Agende pelo link da bio";
    const biz = SFStore.getBusiness();
    const brand = (A.$("#card-brand").value || "").trim() || (biz ? biz.name : "SocialFlow AI");
    const theme = A.$("#card-theme").value || "brand";
    const customColor = (A.$("#card-custom-color") && A.$("#card-custom-color").value) || "#E11D48";
    const accent = theme === "custom" ? customColor : "#715CF5";

    if (layout === "before-after") {
      drawBeforeAfter(ctx, W, H, title, subtitle, brand, accent);
      return;
    }

    // 1. Fundo (gradiente ou foto enviada)
    if (uploadedImage) {
      drawCover(ctx, uploadedImage, 0, 0, W, H);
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
    ctx.font = "700 28px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(brand.toUpperCase(), W / 2, topCursor);

    // 4. Título central com quebra de linha automática
    ctx.fillStyle = "#F5F7FC";
    ctx.font = isStories ? "800 72px Inter, Arial, sans-serif" : "800 64px Inter, Arial, sans-serif";
    const titleLines = wrapLines(ctx, title, W - 200).slice(0, 6);
    const lineHeight = isStories ? 88 : 78;
    const startY = H / 2 - ((titleLines.length - 1) * lineHeight) / 2 + (logoImage ? 25 : 0);
    titleLines.forEach(function (line, i) {
      ctx.fillText(line, W / 2, startY + i * lineHeight);
    });

    // 5. Subtítulo / CTA em pílula
    if (subtitle) {
      ctx.font = "600 32px Inter, Arial, sans-serif";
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
    drawCard();
  }

  ["#card-title", "#card-subtitle", "#card-brand", "#card-theme"].forEach(function (sel) {
    const el = A.$(sel);
    if (el) {
      el.addEventListener("input", drawCard);
      el.addEventListener("change", drawCard);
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
      if (A.$("#card-ba-fields")) A.$("#card-ba-fields").classList.toggle("hidden", !isBA);
      if (A.$("#card-single-photo-field")) A.$("#card-single-photo-field").classList.toggle("hidden", isBA);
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
      readImageFile(file, function (img) { uploadedImage = img; drawCard(); });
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

  loadSavedLogo();
  A.onShow("card", renderCardView);

  return { prefill, drawCard };
})();
