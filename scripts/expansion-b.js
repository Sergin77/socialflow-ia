/* =========================================================
   SocialFlow AI — Etapa B (expansion-b.js)
   03: Multiplicador de Conteúdo (6 canais)
   04: Avaliador Inteligente de Conteúdo (0–100, 5 critérios)
   05: Criador Inteligente de Ofertas (cálculo determinístico)
   ========================================================= */

(function () {
  const A = SFApp;

  /* =====================================================
     03. MULTIPLICADOR DE CONTEÚDO (1 entrada -> 6 canais)
     ===================================================== */
  const CHANNEL_META = {
    feed: { label: "Feed Instagram", platform: "Instagram", type: "legenda" },
    stories: { label: "3 Stories", platform: "Instagram", type: "legenda" },
    reels: { label: "Roteiro Reels", platform: "Instagram", type: "reels" },
    carrossel: { label: "Carrossel (4 slides)", platform: "Instagram", type: "legenda" },
    facebook: { label: "Facebook", platform: "Facebook", type: "legenda" },
    whatsapp: { label: "Mensagem WhatsApp", platform: "WhatsApp", type: "legenda" }
  };

  function buildLocalMultiply(biz, product, price, desc, channels) {
    const city = biz && biz.city ? " em " + biz.city : "";
    const contact = (biz && biz.contact) || "WhatsApp no link da bio";
    const priceLine = price ? "\nInformação real: " + price + "." : "";
    const out = {};

    if (channels.includes("feed")) {
      out.feed = product + city + ".\n\n" + desc + priceLine + "\n\nChame pelo " + contact + " para saber mais.";
    }
    if (channels.includes("stories")) {
      out.stories =
        "Story 1 (Enquete): Você já conhece " + product + "? [Quero conhecer / Já amo]\n" +
        "Story 2 (Detalhes): " + desc + (price ? " (" + price + ")" : "") + "\n" +
        "Story 3 (Convite): Chame pelo " + contact + ".";
    }
    if (channels.includes("reels")) {
      out.reels =
        "Gancho (0–3s): 'Olha de perto o cuidado por trás de " + product + ".'\n" +
        "Cena 1: Close real no produto/serviço.\n" +
        "Cena 2: " + desc.slice(0, 140) + "\n" +
        "Cena 3 (CTA): " + (price ? price + " · " : "") + "Chame pelo " + contact + ".";
    }
    if (channels.includes("carrossel")) {
      out.carrossel =
        "Slide 1 (Capa): " + product + "\n" +
        "Slide 2 (O que é): " + desc.slice(0, 120) + "\n" +
        "Slide 3 (Detalhes reais): " + (price || "Atendimento sob medida" + city) + "\n" +
        "Slide 4 (CTA): Chame pelo " + contact + ".";
    }
    if (channels.includes("facebook")) {
      out.facebook = "Novidade para quem está" + (city || " por aqui") + ": " + product + ".\n\n" + desc + priceLine + "\n\nTire suas dúvidas pelo " + contact + ".";
    }
    if (channels.includes("whatsapp")) {
      out.whatsapp = "Oi! Passando para avisar sobre *" + product + "*: " + desc.slice(0, 160) + (price ? " (" + price + ")" : "") + ". Quer mais detalhes? Responda por aqui!";
    }
    return out;
  }

  function renderMultiply(versions, product, isAI) {
    const box = A.$("#multiply-result");
    const out = A.$("#multiply-output");
    const tag = A.$("#multiply-tag");
    if (!box || !out) return;
    if (tag) tag.textContent = isAI ? "✨ Multiplicado por IA · revise antes de publicar" : "Versões consistentes · revise antes de publicar";

    const keys = Object.keys(versions);
    out.innerHTML = keys.map(function (k) {
      const meta = CHANNEL_META[k] || { label: k, platform: "Instagram", type: "legenda" };
      const text = String(versions[k] || "");
      return (
        '<article class="reel-card spot-card">' +
          '<div class="result-block-head" style="margin-bottom:8px;">' +
            '<strong>' + A.escapeHtml(meta.label) + "</strong>" +
            '<span class="tag">' + A.escapeHtml(meta.platform) + "</span>" +
          "</div>" +
          '<textarea class="bio-editor" data-mult-text="' + A.escapeHtml(k) + '" rows="4">' + A.escapeHtml(text) + "</textarea>" +
          '<div class="item-actions">' +
            '<button type="button" class="btn btn-secondary btn-sm btn-copy-inline" data-mult-copy="' + A.escapeHtml(k) + '">Copiar</button>' +
            '<button type="button" class="btn btn-primary btn-sm" data-mult-save="' + A.escapeHtml(k) + '" data-mult-title="' + A.escapeHtml(meta.label + " · " + product) + '">Enviar ao Calendário</button>' +
          "</div>" +
        "</article>"
      );
    }).join("");

    box.classList.remove("hidden");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function onMultiplySubmit(e) {
    e.preventDefault();
    const ok = A.validate([
      { id: "mult-product", message: "Informe o produto ou serviço.", min: 2 },
      { id: "mult-desc", message: "Descreva os detalhes reais do produto.", min: 8 }
    ]);
    if (!ok) return;

    const channels = A.$all('#mult-channels input[type="checkbox"]:checked').map(function (c) { return c.value; });
    if (!channels.length) {
      A.toast("Selecione pelo menos 1 canal para multiplicar.", "error");
      return;
    }

    const biz = SFStore.getBusiness() || { name: "Seu Negócio", niche: "outro" };
    const product = A.$("#mult-product").value.trim();
    const price = A.$("#mult-price").value.trim();
    const desc = A.$("#mult-desc").value.trim();

    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn() && SFStore.canGenerate()) {
      const btn = A.$('#multiply-form button[type="submit"]');
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Multiplicando com IA…";
      try {
        const res = await SFSupabase.generateWithAI("multiply", biz, {
          product: product,
          price: price,
          notes: desc,
          channels: channels,
          niche: biz.niche,
          nicheLabel: A.nicheLabel(biz.niche)
        });
        if (res && res.data && res.data.versions) {
          if (res.usage) SFStore.setUsageFromServer(res.usage.plan, res.usage.used);
          renderMultiply(res.data.versions, product, true);
          A.refresh();
          A.toast("Conteúdo multiplicado com IA!", "success");
          return;
        }
      } catch (err) {
        console.warn("Multiply fallback:", err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    }

    renderMultiply(buildLocalMultiply(biz, product, price, desc, channels), product, false);
    A.toast("Conteúdo multiplicado para " + channels.length + " canal(is)!", "success");
  }

  /* =====================================================
     04. AVALIADOR INTELIGENTE DE CONTEÚDO (0–100)
     ===================================================== */
  function evaluateLocally(text, biz) {
    const clean = text.trim();
    const len = clean.length;
    const lines = clean.split(/\n+/).filter(Boolean);
    const hasCta = /(whats|link|bio|agend|cham|coment|encomend|peça|reserve|orcament|orçament)/i.test(clean);
    const hasCliche = /(eleve sua experiência|imperdível|descubra o segredo|revolucione|não perca tempo)/i.test(clean);
    const hasCity = biz && biz.city && clean.toLowerCase().includes(biz.city.split(" ")[0].toLowerCase());
    const hasHook = lines[0] && lines[0].length >= 18 && lines[0].length <= 125;

    const clareza = len >= 60 && len <= 900 ? 17 : (len >= 30 ? 13 : 9);
    const gancho = hasHook && !hasCliche ? 17 : (hasCliche ? 10 : 13);
    const publico = hasCity ? 18 : 14;
    const marca = !hasCliche ? 17 : 11;
    const cta = hasCta ? 18 : 9;
    const total = clareza + gancho + publico + marca + cta;

    const criteria = [
      { name: "Clareza", score: clareza, note: len >= 60 ? "Texto objetivo e fácil de entender." : "Texto curto demais; detalhe melhor o benefício real." },
      { name: "Gancho", score: gancho, note: hasHook ? "Primeira frase direta e boa para prender leitura." : "Melhore a 1ª linha (até 125 caracteres) sem clichês." },
      { name: "Público", score: publico, note: hasCity ? "Fala diretamente com a região do negócio." : "Citar bairro/cidade ajuda clientes locais a se identificarem." },
      { name: "Identidade", score: marca, note: hasCliche ? "Evite clichês genéricos de IA como 'imperdível'." : "Tom natural e alinhado a um negócio local." },
      { name: "CTA", score: cta, note: hasCta ? "Convite claro para o próximo passo." : "Faltou convidar claramente para chamar no WhatsApp ou link da bio." }
    ];

    const contact = (biz && biz.contact) || "WhatsApp no link da bio";
    const cityBit = (biz && biz.city && !hasCity) ? " (" + biz.city + ")" : "";
    const revised = clean.replace(/(imperdível|não perca tempo|eleve sua experiência)/gi, "").trim() +
      (hasCta ? "" : "\n\nChame pelo " + contact + cityBit + " para mais informações.");

    const clicheMatch = clean.match(/(eleve sua experiência|imperdível|descubra o segredo|revolucione|não perca tempo)/i);
    const flaggedExcerpts = [];
    if (clicheMatch) flaggedExcerpts.push('Clichê detectado: "' + clicheMatch[0] + '" → substitua por um benefício concreto do negócio.');
    if (lines[0] && lines[0].length > 125) flaggedExcerpts.push('1ª linha longa (' + lines[0].length + ' chars): "' + lines[0].slice(0, 80) + '…" → encurte para prender leitura.');
    if (!hasCta) flaggedExcerpts.push('Final do texto sem CTA claro → adicione convite objetivo para contato.');

    return { total: total, criteria: criteria, revised: revised, flaggedExcerpts: flaggedExcerpts };
  }

  function renderEvaluation(original, result, isAI) {
    const box = A.$("#eval-result");
    const out = A.$("#eval-output");
    const badge = A.$("#eval-score-badge");
    if (!box || !out) return;

    // Soma verificável a partir dos 5 critérios (0–20 cada)
    const sum = (result.criteria || []).reduce(function (acc, c) {
      return acc + Math.max(0, Math.min(20, Number(c.score) || 0));
    }, 0);
    if (badge) badge.textContent = "Nota editorial: " + sum + " / 100" + (isAI ? " · IA" : "");

    const excerptsHtml = (Array.isArray(result.flaggedExcerpts) && result.flaggedExcerpts.length)
      ? '<div class="notice notice-warning" style="margin-top:12px;"><strong>Trechos apontados para revisão localizada:</strong><ul style="margin:6px 0 0 18px;font-size:0.84rem;">' +
          result.flaggedExcerpts.map(function (ex) { return "<li>" + A.escapeHtml(ex) + "</li>"; }).join("") +
        "</ul></div>"
      : "";

    out.innerHTML =
      '<div class="eval-grid">' +
        (result.criteria || []).map(function (c) {
          return '<div class="opp-box"><strong>' + Number(c.score) + '/20</strong><span>' + A.escapeHtml(c.name) + '</span><p class="small muted" style="margin:6px 0 0;font-size:0.74rem;">' + A.escapeHtml(c.note || "") + "</p></div>";
        }).join("") +
      "</div>" +
      excerptsHtml +
      '<div class="dash-split" style="margin-top:14px;">' +
        '<div class="result-block" style="margin:0;"><p class="result-label">Original (preservado)</p><p>' + A.escapeHtml(original).replace(/\n/g, "<br>") + "</p></div>" +
        '<div class="result-block" style="margin:0;border-color:rgba(113,92,245,0.45);">' +
          '<div class="result-block-head"><p class="result-label">Versão revisada sugerida</p><button type="button" class="btn-copy-inline" id="eval-copy-rev">Copiar</button></div>' +
          '<p>' + A.escapeHtml(result.revised || original).replace(/\n/g, "<br>") + "</p>" +
        "</div>" +
      "</div>" +
      '<p class="small muted" style="margin-top:12px;">Nota editorial avalia clareza, estrutura e chamada para ação — <strong>não prevê alcance, curtidas ou vendas</strong>.</p>';

    box.classList.remove("hidden");
    const copyBtn = A.$("#eval-copy-rev");
    if (copyBtn) copyBtn.onclick = function () { A.copyText(result.revised || original, copyBtn); };
  }

  async function onEvalSubmit(e) {
    e.preventDefault();
    const ok = A.validate([{ id: "eval-text", message: "Cole um texto com pelo menos 15 caracteres.", min: 15 }]);
    if (!ok) return;
    const text = A.$("#eval-text").value.trim();
    const biz = SFStore.getBusiness() || { name: "Seu Negócio", niche: "outro" };

    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn() && SFStore.canGenerate()) {
      const btn = A.$('#eval-form button[type="submit"]');
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Avaliando com IA…";
      try {
        const res = await SFSupabase.generateWithAI("evaluate", biz, {
          notes: text,
          niche: biz.niche,
          nicheLabel: A.nicheLabel(biz.niche)
        });
        if (res && res.data && Array.isArray(res.data.criteria) && res.data.criteria.length === 5) {
          if (res.usage) SFStore.setUsageFromServer(res.usage.plan, res.usage.used);
          renderEvaluation(text, res.data, true);
          A.refresh();
          return;
        }
      } catch (err) {
        console.warn("Evaluate fallback:", err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    }

    renderEvaluation(text, evaluateLocally(text, biz), false);
  }

  /* =====================================================
     05. CRIADOR INTELIGENTE DE OFERTAS (DETERMINÍSTICO)
     ===================================================== */
  function computeOffer() {
    const price = Math.max(0, Number(A.$("#offer-price") && A.$("#offer-price").value) || 0);
    const discount = Math.min(90, Math.max(0, Number(A.$("#offer-discount") && A.$("#offer-discount").value) || 0));
    const costRaw = A.$("#offer-cost") ? A.$("#offer-cost").value.trim() : "";
    const finalPrice = Number((price * (1 - discount / 100)).toFixed(2));
    const savings = Number((price - finalPrice).toFixed(2));
    const hasCost = costRaw !== "" && !isNaN(Number(costRaw));
    const margin = hasCost ? Number((finalPrice - Number(costRaw)).toFixed(2)) : null;

    const el = A.$("#offer-live-calc");
    if (el) {
      const fmt = function (v) { return "R$ " + v.toFixed(2).replace(".", ","); };
      const marginInfo = hasCost
        ? (margin >= 0
          ? " · Margem bruta estimada: <strong>" + fmt(margin) + "</strong>"
          : ' · <strong style="color:var(--erro);">Atenção: preço abaixo do custo informado (' + fmt(margin) + ")</strong>")
        : " · Custo não informado (não afirmamos lucratividade).";
      el.innerHTML =
        "<strong>Cálculo exato:</strong> De " + fmt(price) + " por <strong>" + fmt(finalPrice) + "</strong>" +
        (discount > 0 ? " (-" + discount + "%, economia de " + fmt(savings) + ")" : " (sem desconto)") +
        marginInfo;
    }
    return { price: price, discount: discount, finalPrice: finalPrice, savings: savings, hasCost: hasCost, margin: margin };
  }

  function onOfferSubmit(e) {
    e.preventDefault();
    const ok = A.validate([
      { id: "offer-product", message: "Informe o produto ou serviço da oferta.", min: 2 },
      { id: "offer-validity", message: "Informe a validade real da oferta.", min: 3 }
    ]);
    if (!ok) return;

    const calc = computeOffer();
    if (calc.discount > 0 && calc.price <= 0) {
      A.toast("Informe um preço original maior que zero quando houver desconto.", "error");
      return;
    }
    if (calc.hasCost && calc.margin < 0) {
      A.toast("Inconsistência: o preço final ficou abaixo do custo informado. Ajuste o desconto ou preço antes de continuar.", "error");
      return;
    }
    const fmt = function (v) { return "R$ " + v.toFixed(2).replace(".", ","); };
    const prod = A.$("#offer-product").value.trim();
    const type = A.$("#offer-type").value;
    const validity = A.$("#offer-validity").value.trim();
    if (/(acaba em \d+ min|última chance na vida|urgente agora)/i.test(validity)) {
      A.toast("Use uma data ou condição real na validade (evite urgência artificial).", "error");
      return;
    }
    const rules = A.$("#offer-rules").value.trim();

    const summary =
      type + " — " + prod + ": " +
      (calc.discount > 0 ? "de " + fmt(calc.price) + " por " + fmt(calc.finalPrice) + " (-" + calc.discount + "%)" : fmt(calc.price)) +
      ". Validade: " + validity + "." + (rules ? " Regras: " + rules + "." : "");

    if (A.$("#camp-product")) A.$("#camp-product").value = prod;
    if (A.$("#camp-notes")) A.$("#camp-notes").value = summary;
    window.location.hash = "campanha";
    A.toast("Oferta aprovada e enviada para a Central de Campanhas!", "success");
  }

  /* ---------- Eventos ---------- */
  if (A.$("#multiply-form")) A.$("#multiply-form").addEventListener("submit", onMultiplySubmit);
  if (A.$("#multiply-output")) {
    A.$("#multiply-output").addEventListener("click", function (e) {
      const copyBtn = e.target.closest("[data-mult-copy]");
      if (copyBtn) {
        const ta = A.$('[data-mult-text="' + copyBtn.dataset.multCopy + '"]');
        if (ta) A.copyText(ta.value, copyBtn);
        return;
      }
      const saveBtn = e.target.closest("[data-mult-save]");
      if (saveBtn) {
        const k = saveBtn.dataset.multSave;
        const meta = CHANNEL_META[k] || { platform: "Instagram", type: "legenda" };
        const ta = A.$('[data-mult-text="' + k + '"]');
        A.openPostModal({
          title: saveBtn.dataset.multTitle || "Conteúdo multiplicado",
          content_type: meta.type,
          platform: meta.platform,
          status: "rascunho",
          caption: ta ? ta.value : ""
        });
      }
    });
  }
  if (A.$("#eval-form")) A.$("#eval-form").addEventListener("submit", onEvalSubmit);
  if (A.$("#offer-form")) {
    A.$("#offer-form").addEventListener("submit", onOfferSubmit);
    ["#offer-price", "#offer-discount", "#offer-cost"].forEach(function (sel) {
      const el = A.$(sel);
      if (el) el.addEventListener("input", computeOffer);
    });
    computeOffer();
  }

  A.onShow("multiplicador", function () {
    if (typeof SFContext !== "undefined") SFContext.renderBanner("mult-context-banner");
  });
  A.onShow("ofertas", computeOffer);
})();
