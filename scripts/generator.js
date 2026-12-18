/* =========================================================
   SocialFlow AI — Gerador SIMULADO (generator.js)
   ---------------------------------------------------------
   Gera legendas e ideias de Reels combinando os modelos do
   arquivo data/demo-content.js com o que você digitou.

   ⚠️ NÃO usa inteligência artificial. Na versão real, a
   geração acontecerá em um SERVIDOR, que guardará a chave
   secreta da API. Nunca coloque chaves de API neste arquivo.
   ========================================================= */

const SFGenerator = (function () {
  const D = DEMO_CONTENT;
  const A = SFApp;

  let lastCaptionInput = null;   // último formulário enviado
  let lastCaptionTemplate = null; // último modelo usado (para variar)
  let lastCaptionResult = null;
  let lastReels = [];
  let previewSlides = [];
  let previewIndex = 0;

  /* ---------- Funções auxiliares ---------- */

  // Escolhe um item aleatório (tentando evitar repetir o anterior)
  function pick(list, avoid) {
    if (list.length === 1) return list[0];
    let item;
    do { item = list[Math.floor(Math.random() * list.length)]; } while (item === avoid);
    return item;
  }

  // Embaralha uma lista
  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
    }
    return copy;
  }

  function capitalize(text) {
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
  }

  // Preenche as lacunas {assim} com os valores informados
  function fill(text, vars) {
    return String(text).replace(/\{(\w+)\}/g, function (match, key) {
      return vars[key] !== undefined ? vars[key] : match;
    });
  }

  // Transforma "Corte Degradê" em "#cortedegrade"
  function slugTag(text) {
    return "#" + text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function getNiche(id) {
    return D.niches.find(function (n) { return n.id === id; }) || D.niches[D.niches.length - 1];
  }

  // Monta o "dicionário" de lacunas usado pelos modelos
  function buildVars(business, niche, product) {
    return {
      empresa: business.name,
      publico: business.audience,
      produto: product,
      Produto: capitalize(product),
      lugar: niche.place,
      umLugar: niche.placeA,
      pro: niche.pro,
      Pro: capitalize(niche.pro),
      segmento: niche.label.toLowerCase(),
      tip1: niche.tips[0],
      tip2: niche.tips[1],
      tip3: niche.tips[2],
      myth: niche.myth
    };
  }

  // Confere se pode gerar: precisa ter empresa e ter usos disponíveis
  function ensureCanGenerate() {
    const business = SFStore.getBusiness();
    if (!business) {
      A.toast("Cadastre sua empresa primeiro (menu \"Minha empresa\").", "error");
      return null;
    }
    if (!SFStore.canGenerate()) {
      A.toast("Limite mensal do plano atingido. Gerencie seu plano em Configurações.", "error");
      return null;
    }
    return business;
  }

  // Coloca valores padrão nos campos vazios, com base na empresa
  function setDefault(id, value) {
    const el = document.getElementById(id);
    if (el && !el.value && value) el.value = value;
  }

  /* =====================================================
     GERADOR DE LEGENDAS
     ===================================================== */
  function generateCaption(business, input) {
    const niche = getNiche(input.niche);
    const vars = buildVars(business, niche, input.product);
    const template = pick(D.captionTemplates[input.goal], lastCaptionTemplate);
    lastCaptionTemplate = template;

    const tone = D.tones.find(function (t) { return t.id === input.tone; }) || D.tones[0];
    const platform = D.platforms.find(function (p) { return p.id === input.platform; }) || D.platforms[0];
    const format = D.formats.find(function (f) { return f.id === input.format; }) || D.formats[0];

    const tags = shuffle(niche.hashtags).slice(0, input.platform === "LinkedIn" ? 3 : 4);
    const productTag = slugTag(input.product);
    if (productTag.length > 2 && !tags.includes(productTag)) tags.push(productTag);

    let captionText = fill(template.caption, vars) + "\n\n" + pick(tone.closings);
    if (input.length === "curta") {
      captionText = fill(template.caption, vars).split("\n\n")[0];
    }

    return {
      angle: "Direta / Benefício",
      title: fill(template.title, vars) + tone.emoji,
      caption: captionText,
      cta: fill(pick(D.ctas[input.goal]), Object.assign({}, vars, { canal: platform.channel })),
      hashtags: tags.join(" "),
      visual: fill(format.visual, { visual: fill(pick(niche.visuals), vars) })
    };
  }

  let captionVariants = [];
  let activeVariantIndex = 0;
  let lastCaptionIsAI = false;
  let lastCaptionMeta = null;

  function buildThreeCaptionVariants(baseResult, business, input) {
    if (baseResult && Array.isArray(baseResult.variants) && baseResult.variants.length >= 3) {
      return baseResult.variants.slice(0, 3).map(function (v, i) {
        return {
          angle: v.angle || ("Abordagem " + (i + 1)),
          title: v.title || baseResult.title || "",
          caption: v.caption || baseResult.caption || "",
          cta: v.cta || baseResult.cta || "",
          hashtags: v.hashtags || baseResult.hashtags || "",
          visual: v.visual || baseResult.visual || "",
          why: v.why || baseResult.why || ""
        };
      });
    }
    const bizName = (business && business.name) || "nossa empresa";
    const city = (business && business.city) ? " em " + business.city : "";
    const diff = (business && business.differentials) ? business.differentials : "cuidado nos detalhes e atendimento transparente";
    const prod = (input && input.product) || "nosso serviço";

    const v1 = Object.assign({ angle: "1. Direta e objetiva" }, baseResult);
    const v2 = {
      angle: "2. Bastidores e conexão",
      title: "Por trás de " + prod + " na " + bizName,
      caption:
        "Muita gente só vê o resultado final de " + prod + ", mas o cuidado começa muito antes.\n\n" +
        "Aqui na " + bizName + city + ", priorizamos " + diff + " em cada atendimento para você se sentir seguro do início ao fim.",
      cta: baseResult.cta || "Quer ver como funciona na prática? Chame no WhatsApp ou direct.",
      hashtags: baseResult.hashtags || "#bastidores #negociolocal",
      visual: "Foto ou vídeo curto real dos bastidores preparando " + prod + ".",
      why: "Humaniza a marca e gera confiança antes da decisão de compra."
    };
    const v3 = {
      angle: "3. Educativa / Quebra de dúvida",
      title: "O que observar antes de escolher " + prod,
      caption:
        "Ficou em dúvida se " + prod + " é a melhor opção para você?\n\n" +
        "1) Verifique clareza de prazos e condições reais.\n" +
        "2) Observe o cuidado no atendimento e no pós-venda.\n" +
        "Na " + bizName + city + ", explicamos cada detalhe sem pressa antes de você decidir.",
      cta: baseResult.cta || "Envie sua dúvida nos comentários ou no WhatsApp.",
      hashtags: baseResult.hashtags || "#dicas #atendimentoreal",
      visual: "Card limpo com 2 ou 3 pontos objetivos em destaque sobre " + prod + ".",
      why: "Responde objeções frequentes e atrai seguidores mais preparados para fechar."
    };
    return [v1, v2, v3];
  }

  function applyPartialExcerptEdit(fullCaption, snippet, action, customReplacement) {
    const text = String(fullCaption || "");
    const target = String(snippet || "").trim();
    if (!target) return { ok: false, error: "Informe ou selecione um trecho exato da legenda para revisar." };
    const idx = text.indexOf(target);
    if (idx === -1) return { ok: false, error: "Trecho não encontrado exatamente na legenda atual." };

    let nextExcerpt = target;
    if (action === "custom") {
      const repl = String(customReplacement || "").trim();
      if (!repl) return { ok: false, error: "Digite o novo texto para substituir o trecho selecionado." };
      nextExcerpt = repl;
    } else if (action === "shorten") {
      const words = target.split(/\s+/);
      nextExcerpt = words.length > 8 ? words.slice(0, Math.ceil(words.length * 0.65)).join(" ") + "." : target;
    } else if (action === "direct") {
      nextExcerpt = target.replace(/^(Oi!?\s*|Olá!?\s*|Você sabia que\s*)/i, "").trim();
      if (nextExcerpt.length) nextExcerpt = nextExcerpt.charAt(0).toUpperCase() + nextExcerpt.slice(1);
    } else if (action === "warm") {
      nextExcerpt = "Com carinho e transparência: " + target.charAt(0).toLowerCase() + target.slice(1);
    }

    const updated = text.slice(0, idx) + nextExcerpt + text.slice(idx + target.length);
    return { ok: true, caption: updated, replaced: nextExcerpt };
  }

  function renderSourcesHtml(sources) {
    if (!Array.isArray(sources) || !sources.length) return "";
    const links = sources.map(function (s) {
      return '<li><a href="' + A.escapeHtml(s.url) + '" target="_blank" rel="noopener noreferrer">' + A.escapeHtml(s.title) + "</a></li>";
    }).join("");
    return (
      '<div class="ai-sources">' +
        '<p class="result-label">Fontes consultadas na internet</p>' +
        "<ul>" + links + "</ul>" +
      "</div>"
    );
  }

  function getStrategyTip(goal, business) {
    const tips = {
      atrair: "Posts que mostram um serviço real com o bairro/cidade e convite claro reduzem a dúvida de quem ainda não conhece seu negócio.",
      divulgar: "Destacar um item específico do seu catálogo com prazo ou horário real facilita o cliente chamar direto no WhatsApp.",
      engajar: "Perguntas simples e bastidores geram comentários, aumentam o alcance orgânico e mantêm seu perfil lembrado.",
      educar: "Dicas práticas constroem autoridade e confiança antes mesmo do cliente pedir orçamento."
    };
    const cityNote = business && business.city ? " (local: " + business.city + ")" : "";
    return (tips[goal] || tips.divulgar) + cityNote;
  }

  function renderReviewChecklistHtml(nicheId) {
    const sensitive = ["saude", "estetica", "petshop", "academia"].includes(nicheId);
    return (
      '<div class="review-checklist">' +
        '<p class="result-label" style="margin-bottom:8px;">Checklist rápido antes de publicar</p>' +
        '<label><input type="checkbox"> <span>Preços, prazos, horários e endereço citados estão corretos.</span></label>' +
        '<label><input type="checkbox"> <span>Se usar foto de cliente ou "antes e depois", tenho autorização expressa.</span></label>' +
        '<label><input type="checkbox"> <span>' +
          (sensitive
            ? "Revisei informações técnicas/profissionais e evitei promessas de resultado garantido."
            : "O texto tem a cara do meu negócio e não promete nada fora da realidade.") +
        "</span></label>" +
      "</div>"
    );
  }

  function renderCaption(result, isAI, meta, keepVariants) {
    lastCaptionIsAI = Boolean(isAI);
    lastCaptionMeta = meta || null;
    const biz = SFStore.getBusiness();
    if (!keepVariants) {
      captionVariants = buildThreeCaptionVariants(result, biz, lastCaptionInput);
      activeVariantIndex = 0;
      lastCaptionResult = captionVariants[0];
      result = lastCaptionResult;
    }
    const searchedWeb = Boolean(meta && meta.searchedWeb);
    const sources = (meta && meta.sources) || [];
    const goal = (lastCaptionInput && lastCaptionInput.goal) || "divulgar";
    const nicheId = (lastCaptionInput && lastCaptionInput.niche) || (biz && biz.niche) || "";
    const whyText = result.why || getStrategyTip(goal, biz);
    const titleEl = A.$("#caption-result-title");
    if (titleEl) titleEl.textContent = isAI ? "Resultado gerado por IA (3 abordagens)" : "Resultado demonstrativo (3 abordagens)";
    const tag = A.$("#caption-result .tag");
    if (tag) {
      tag.textContent = isAI
        ? (searchedWeb ? "✨ IA + Pesquisa na web · revise antes de publicar" : "✨ Gerado por IA · revise antes de publicar")
        : "Prévia local · entre para usar IA";
    }
    const variantTabsHtml = captionVariants.length > 1
      ? '<div class="tabs" role="tablist" aria-label="Abordagens geradas" style="margin-bottom:12px;">' +
          captionVariants.map(function (v, idx) {
            return '<button type="button" class="tab' + (idx === activeVariantIndex ? ' active' : '') + '" data-cap-variant="' + idx + '">' + A.escapeHtml(v.angle || ("Abordagem " + (idx + 1))) + '</button>';
          }).join("") +
        '</div>'
      : "";
    const blocks = [
      ["Título", result.title],
      ["Legenda", result.caption],
      ["Chamada para ação", result.cta],
      ["Hashtags", result.hashtags],
      ["Ideia visual", result.visual]
    ];
    const whyHtml =
      '<div class="strategy-box">' +
        '<strong>Por que postar isso?</strong> ' + A.escapeHtml(whyText) +
      "</div>";
    const partialEditHtml =
      '<div class="partial-edit-box">' +
        '<p class="result-label" style="margin-bottom:6px;">✏️ Revisão de trecho (preserva o restante da legenda)</p>' +
        '<div class="form-grid" style="grid-template-columns: 1fr 1fr; gap:8px;">' +
          '<input id="cap-partial-find" placeholder="Cole aqui o trecho exato da legenda que deseja ajustar…">' +
          '<select id="cap-partial-action">' +
            '<option value="custom">Substituir pelo texto ao lado</option>' +
            '<option value="shorten">Encurtar somente este trecho</option>' +
            '<option value="direct">Tornar trecho mais direto</option>' +
            '<option value="warm">Tornar trecho mais acolhedor</option>' +
          '</select>' +
        '</div>' +
        '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">' +
          '<input id="cap-partial-replace" style="flex:1;min-width:180px;" placeholder="Novo texto (usado se escolher Substituir)…">' +
          '<button type="button" class="btn btn-secondary btn-sm" data-partial-apply="1">Aplicar só no trecho</button>' +
        '</div>' +
      '</div>';
    const autoRevHtml = (typeof SFExperience !== "undefined" && SFExperience.renderAutoReviewHtml)
      ? SFExperience.renderAutoReviewHtml(result, biz)
      : "";
    A.$("#caption-output").innerHTML = variantTabsHtml + whyHtml + blocks.map(function (b, idx) {
      return (
        '<div class="result-block">' +
          '<div class="result-block-head">' +
            '<p class="result-label">' + b[0] + "</p>" +
            '<button type="button" class="btn-copy-inline" data-copy-block="' + idx + '">Copiar</button>' +
          "</div>" +
          "<p>" + A.escapeHtml(b[1]).replace(/\n/g, "<br>") + "</p>" +
        "</div>"
      );
    }).join("") + partialEditHtml + renderSourcesHtml(sources) + autoRevHtml + renderReviewChecklistHtml(nicheId);

    const preview = A.$("#caption-preview");
    if (preview) {
      previewSlides = parseSlides(result);
      previewIndex = 0;
      renderPreviewBox(preview, result);
    }

    const waLink = A.$("#caption-whatsapp");
    if (waLink) waLink.href = "https://wa.me/?text=" + encodeURIComponent(captionAsText(result));

    A.$("#caption-result").classList.remove("hidden");
    A.$("#caption-result").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function parseSlides(result) {
    const format = (lastCaptionInput && lastCaptionInput.format) || "feed";
    if (format !== "carrossel" && format !== "stories") {
      return [{ label: "Prévia visual", title: result.title, text: result.visual }];
    }

    const parts = String(result.visual || "")
      .split(/(?=\b(?:Slide|Card|Story)\s*\d+)/i)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);

    if (parts.length >= 2) {
      return parts.map(function (p, i) {
        const splitIdx = p.indexOf(":");
        const heading = splitIdx > 0 ? p.slice(0, splitIdx).trim() : (format === "stories" ? "Story " : "Slide ") + (i + 1);
        const body = splitIdx > 0 ? p.slice(splitIdx + 1).trim() : p;
        return {
          label: heading + " de " + parts.length,
          title: i === 0 ? result.title : heading,
          text: body
        };
      });
    }

    const firstSentence = String(result.caption || "").split(/\n+/)[0] || result.title;
    return [
      { label: "Slide 1 de 4 · Capa", title: result.title, text: "Capa chamativa do carrossel" },
      { label: "Slide 2 de 4", title: "Ponto principal", text: firstSentence },
      { label: "Slide 3 de 4", title: "Ideia visual", text: result.visual },
      { label: "Slide 4 de 4 · CTA", title: "Chamada para ação", text: result.cta }
    ];
  }

  function renderPreviewBox(preview, result) {
    const biz = SFStore.getBusiness();
    const bizName = biz ? biz.name : "Sua Empresa";
    const initials = bizName.trim().slice(0, 2).toUpperCase();
    const platform = (lastCaptionInput && lastCaptionInput.platform) || "Instagram";
    const slide = previewSlides[previewIndex] || { label: "Prévia visual", title: result.title, text: result.visual };
    const isCarousel = previewSlides.length > 1;

    preview.innerHTML =
      '<div class="ig-head">' +
        '<span class="ig-avatar">' + A.escapeHtml(initials) + "</span>" +
        '<span class="ig-user">' + A.escapeHtml(bizName) + ' <span class="muted" style="font-weight:400;">· ' + A.escapeHtml(platform) + "</span></span>" +
      "</div>" +
      '<div class="ig-media">' +
        (isCarousel ? '<button type="button" class="ig-slide-btn prev" data-slide-dir="-1" aria-label="Slide anterior">‹</button>' : "") +
        '<span class="ig-media-badge">' + A.escapeHtml(slide.label) + "</span>" +
        '<p class="ig-media-title">' + A.escapeHtml(slide.title) + "</p>" +
        '<p class="ig-media-hint">' + A.escapeHtml(slide.text) + "</p>" +
        (isCarousel ? '<button type="button" class="ig-slide-btn next" data-slide-dir="1" aria-label="Próximo slide">›</button>' : "") +
        (isCarousel ? '<div class="ig-dots">' + previewSlides.map(function (_, i) {
          return '<button type="button" class="ig-dot' + (i === previewIndex ? " active" : "") + '" data-slide-to="' + i + '" aria-label="Ir para slide ' + (i + 1) + '"></button>';
        }).join("") + "</div>" : "") +
      "</div>" +
      '<div class="ig-actions"><span>♡  💬  ➤</span><span>🔖</span></div>' +
      '<div class="ig-body">' +
        "<strong>" + A.escapeHtml(bizName) + "</strong> " + A.escapeHtml(result.caption) +
        (result.cta ? "\n\n" + A.escapeHtml(result.cta) : "") +
        (result.hashtags ? '<p class="ig-tags">' + A.escapeHtml(result.hashtags) + "</p>" : "") +
      "</div>";
  }

  function showCaptionSkeleton(searchingWeb) {
    const box = A.$("#caption-result");
    const out = A.$("#caption-output");
    const prev = A.$("#caption-preview");
    const titleEl = A.$("#caption-result-title");
    const tag = A.$("#caption-result .tag");
    if (!box || !out) return;
    if (titleEl) titleEl.textContent = searchingWeb ? "Pesquisando e escrevendo…" : "Gerando com IA…";
    if (tag) tag.textContent = searchingWeb ? "Buscando referências na web" : "Montando texto sob medida";
    out.innerHTML =
      '<div class="skeleton-card">' +
        '<div class="skeleton-line w-40"></div>' +
        '<div class="skeleton-line w-85"></div>' +
        '<div class="skeleton-line w-95"></div>' +
        '<div class="skeleton-line w-70"></div>' +
        '<div class="skeleton-spacer"></div>' +
        '<div class="skeleton-line w-35"></div>' +
        '<div class="skeleton-line w-80"></div>' +
      "</div>";
    if (prev) {
      prev.innerHTML =
        '<div class="skeleton-card" style="height:100%;min-height:220px;">' +
          '<div class="skeleton-line w-50"></div>' +
          '<div class="skeleton-box"></div>' +
          '<div class="skeleton-line w-75"></div>' +
        "</div>";
    }
    box.classList.remove("hidden");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function showReelsSkeleton(searchingWeb) {
    const box = A.$("#reels-result");
    const out = A.$("#reels-output");
    const titleEl = A.$("#reels-result-title");
    const tag = A.$("#reels-result .tag");
    if (!box || !out) return;
    if (titleEl) titleEl.textContent = searchingWeb ? "Pesquisando tendências e criando roteiros…" : "Criando 5 roteiros com IA…";
    if (tag) tag.textContent = "Aguarde alguns segundos";
    const card =
      '<div class="reel-card skeleton-card">' +
        '<div class="skeleton-line w-55"></div>' +
        '<div class="skeleton-line w-90"></div>' +
        '<div class="skeleton-line w-75"></div>' +
      "</div>";
    out.innerHTML = card + card + card;
    box.classList.remove("hidden");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function runCaption(input) {
    const business = ensureCanGenerate();
    if (!business) return;
    lastCaptionInput = input;

    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn()) {
      const btn = A.$('#caption-form button[type="submit"]');
      const original = btn.textContent;
      btn.disabled = true;
      btn.textContent = input.useWebSearch ? "Pesquisando e gerando com IA…" : "Gerando com IA…";
      showCaptionSkeleton(input.useWebSearch);
      try {
        const res = await SFSupabase.generateWithAI("caption", business, input);
        lastCaptionResult = res.data;
        if (res.usage) SFStore.setUsageFromServer(res.usage.plan, res.usage.used);
        else SFStore.logUsage("caption");
        renderCaption(lastCaptionResult, true, { searchedWeb: res.searchedWeb, sources: res.sources });
        A.refresh();
        A.toast(
          res.searchedWeb
            ? "Legenda gerada com pesquisa na internet! Revise antes de publicar."
            : "Legenda gerada por IA! Revise antes de publicar.",
          "success"
        );
      } catch (err) {
        if (!lastCaptionResult) A.$("#caption-result").classList.add("hidden");
        A.toast(err.message, "error");
      } finally {
        btn.disabled = false;
        btn.textContent = original;
      }
      return;
    }

    lastCaptionResult = generateCaption(business, input);
    SFStore.logUsage("caption");
    renderCaption(lastCaptionResult, false);
    A.refresh();
    A.toast("Prévia gerada com modelos prontos! Entre na sua conta para gerar com IA real.", "success");
  }

  function onCaptionSubmit(event) {
    event.preventDefault();
    const isSimple = A.$("#caption-form") && A.$("#caption-form").classList.contains("is-simple-mode");
    const business = SFStore.getBusiness();
    if (isSimple) {
      if (business) {
        if (A.$("#cap-niche") && !A.$("#cap-niche").value) A.$("#cap-niche").value = business.niche;
        if (A.$("#cap-tone") && !A.$("#cap-tone").value) A.$("#cap-tone").value = business.tone;
      }
      if (A.$("#cap-goal") && !A.$("#cap-goal").value) A.$("#cap-goal").value = "divulgar";
      if (A.$("#cap-platform") && !A.$("#cap-platform").value) A.$("#cap-platform").value = SFStore.getSettings().defaultPlatform || "Instagram";
      if (A.$("#cap-format") && !A.$("#cap-format").value) A.$("#cap-format").value = "feed";
    }
    const ok = A.validate([
      { id: "cap-niche", message: "Escolha o segmento." },
      { id: "cap-product", message: "Informe o produto ou serviço.", min: 2 },
      { id: "cap-goal", message: "Escolha o objetivo." },
      { id: "cap-platform", message: "Escolha a rede social." },
      { id: "cap-tone", message: "Escolha o tom." },
      { id: "cap-format", message: "Escolha o formato." }
    ]);
    if (!ok) return;

    const nicheId = A.$("#cap-niche").value;
    const nicheObj = getNiche(nicheId);
    runCaption({
      niche: nicheId,
      nicheLabel: nicheObj ? nicheObj.label : nicheId,
      product: A.$("#cap-product").value.trim(),
      goal: A.$("#cap-goal").value,
      platform: A.$("#cap-platform").value,
      tone: A.$("#cap-tone").value,
      format: A.$("#cap-format").value,
      funnel: A.$("#cap-funnel") ? A.$("#cap-funnel").value : "",
      length: A.$("#cap-length") ? A.$("#cap-length").value : "media",
      notes: A.$("#cap-notes") ? A.$("#cap-notes").value.trim() : "",
      useWebSearch: A.$("#cap-web-search") ? A.$("#cap-web-search").checked : false
    });
  }

  function captionAsText(r) {
    return r.title + "\n\n" + r.caption + "\n\n" + r.cta + "\n\n" + r.hashtags;
  }

  function updatePlatformTip() {
    const tipEl = A.$("#cap-platform-tip");
    const selectEl = A.$("#cap-platform");
    if (!tipEl || !selectEl) return;
    const found = D.platforms.find(function (p) { return p.id === selectEl.value; });
    tipEl.textContent = found && found.tip ? "💡 " + found.tip : "";
  }

  function renderCaptionView() {
    if (typeof SFContext !== "undefined") SFContext.renderBanner("cap-context-banner");
    const business = SFStore.getBusiness();
    if (business) {
      setDefault("cap-niche", business.niche);
      setDefault("cap-tone", business.tone);
    }
    setDefault("cap-platform", SFStore.getSettings().defaultPlatform);
    setDefault("cap-format", "feed");
    updatePlatformTip();

    // Pílulas do catálogo rápido (P0)
    const wrap = A.$("#cap-catalog-wrap");
    const pills = A.$("#cap-catalog-pills");
    const items = (business && Array.isArray(business.catalog)) ? business.catalog : [];
    if (wrap && pills) {
      wrap.classList.toggle("hidden", !items.length);
      pills.innerHTML = items.map(function (it, idx) {
        return '<button type="button" class="biz-pill" data-cat-pick="' + idx + '">' + A.escapeHtml(it.name) + "</button>";
      }).join("");
    }
  }

  const capPillsBox = A.$("#cap-catalog-pills");
  if (capPillsBox) {
    capPillsBox.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-cat-pick]");
      if (!btn) return;
      const biz = SFStore.getBusiness();
      const item = biz && biz.catalog && biz.catalog[Number(btn.dataset.catPick)];
      if (!item) return;
      if (A.$("#cap-product")) A.$("#cap-product").value = item.name;
      if (item.detail && A.$("#cap-notes")) A.$("#cap-notes").value = item.detail;
      A.toast('"' + item.name + '" preenchido com os dados reais do catálogo!', "success");
    });
  }

  /* =====================================================
     GERADOR DE IDEIAS PARA REELS
     ===================================================== */
  function generateReels(business, input) {
    const niche = getNiche(input.niche);
    const vars = buildVars(business, niche, input.product);
    const cta = fill(D.reelCtas[input.goal], vars);

    return shuffle(D.reelTemplates).slice(0, 5).map(function (t) {
      return {
        title: fill(t.title, vars),
        hook: fill(t.hook, vars),
        scenes: t.scenes.map(function (s) { return fill(s, vars); }),
        screenText: fill(t.screenText, vars),
        caption: fill(t.caption, vars),
        cta: cta,
        hashtags: shuffle(niche.hashtags).slice(0, 4).join(" ")
      };
    });
  }

  function reelAsText(r) {
    return "🎬 " + r.title +
      "\n\nGancho: " + r.hook +
      "\n\nRoteiro:\n" + r.scenes.map(function (s, i) { return "Cena " + (i + 1) + ": " + s; }).join("\n") +
      "\n\nTexto na tela: " + r.screenText +
      "\n\nLegenda: " + r.caption +
      "\n\nCTA: " + r.cta;
  }

  function renderReels(reels, isAI, meta) {
    const searchedWeb = Boolean(meta && meta.searchedWeb);
    const sources = (meta && meta.sources) || [];
    const titleEl = A.$("#reels-result-title");
    if (titleEl) titleEl.textContent = isAI ? "Ideias geradas por IA" : "Ideias demonstrativas";
    const tag = A.$("#reels-result .tag");
    if (tag) {
      tag.textContent = isAI
        ? (searchedWeb ? "✨ IA + Pesquisa na web · revise antes de publicar" : "✨ Gerado por IA · revise antes de publicar")
        : "Prévia local · entre para usar IA";
    }
    const biz = SFStore.getBusiness();
    const nicheId = (A.$("#reel-niche") && A.$("#reel-niche").value) || (biz && biz.niche) || "";
    const esc = A.escapeHtml;
    A.$("#reels-output").innerHTML = renderSourcesHtml(sources) + reels.map(function (r, i) {
      return (
        '<article class="reel-card">' +
          "<h4>" + (i + 1) + ". " + esc(r.title) + "</h4>" +
          "<dl>" +
            "<dt>GANCHO INICIAL</dt><dd>" + esc(r.hook) + "</dd>" +
            "<dt>ROTEIRO EM CENAS</dt><dd><ol>" + r.scenes.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol></dd>" +
            "<dt>TEXTO NA TELA</dt><dd>" + esc(r.screenText) + "</dd>" +
            "<dt>LEGENDA</dt><dd>" + esc(r.caption) + "</dd>" +
            "<dt>CHAMADA PARA AÇÃO</dt><dd>" + esc(r.cta) + "</dd>" +
          "</dl>" +
          '<div class="item-actions">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-reel-action="copy" data-index="' + i + '">📋 Copiar</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-reel-action="teleprompter" data-index="' + i + '">📺 Teleprompter</button>' +
            '<button type="button" class="btn btn-primary btn-sm" data-reel-action="save" data-index="' + i + '">✏️ Editar e salvar</button>' +
          "</div>" +
        "</article>"
      );
    }).join("") + renderReviewChecklistHtml(nicheId);
    A.$("#reels-result").classList.remove("hidden");
    A.$("#reels-result").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function onReelsSubmit(event) {
    event.preventDefault();
    const ok = A.validate([
      { id: "reel-niche", message: "Escolha o segmento." },
      { id: "reel-goal", message: "Escolha o objetivo." },
      { id: "reel-product", message: "Informe o produto ou serviço.", min: 2 }
    ]);
    if (!ok) return;

    const business = ensureCanGenerate();
    if (!business) return;

    const nicheId = A.$("#reel-niche").value;
    const nicheObj = getNiche(nicheId);
    const input = {
      niche: nicheId,
      nicheLabel: nicheObj ? nicheObj.label : nicheId,
      goal: A.$("#reel-goal").value,
      product: A.$("#reel-product").value.trim(),
      style: A.$("#reel-style") ? A.$("#reel-style").value : "variado",
      notes: A.$("#reel-notes") ? A.$("#reel-notes").value.trim() : "",
      useWebSearch: A.$("#reel-web-search") ? A.$("#reel-web-search").checked : false
    };

    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn()) {
      const btn = A.$('#reels-form button[type="submit"]');
      const original = btn.textContent;
      btn.disabled = true;
      btn.textContent = input.useWebSearch ? "Pesquisando e gerando com IA…" : "Gerando com IA…";
      showReelsSkeleton(input.useWebSearch);
      try {
        const res = await SFSupabase.generateWithAI("reels", business, input);
        lastReels = (res.data && res.data.reels) || [];
        if (res.usage) SFStore.setUsageFromServer(res.usage.plan, res.usage.used);
        else SFStore.logUsage("reels");
        renderReels(lastReels, true, { searchedWeb: res.searchedWeb, sources: res.sources });
        A.refresh();
        A.toast(
          res.searchedWeb
            ? "5 ideias geradas com pesquisa na internet! Revise antes de gravar."
            : "5 ideias geradas por IA! Revise antes de gravar.",
          "success"
        );
      } catch (err) {
        if (!lastReels.length) A.$("#reels-result").classList.add("hidden");
        A.toast(err.message, "error");
      } finally {
        btn.disabled = false;
        btn.textContent = original;
      }
      return;
    }

    lastReels = generateReels(business, input);
    SFStore.logUsage("reels");
    renderReels(lastReels, false);
    A.refresh();
    A.toast("5 ideias demonstrativas geradas!", "success");
  }

  function onReelsClick(event) {
    const btn = event.target.closest("[data-reel-action]");
    if (!btn) return;
    const reel = lastReels[Number(btn.dataset.index)];
    if (!reel) return;

    if (btn.dataset.reelAction === "copy") A.copyText(reelAsText(reel), btn);
    if (btn.dataset.reelAction === "teleprompter") {
      if (typeof SFStudio !== "undefined" && SFStudio.openTeleprompter) {
        SFStudio.openTeleprompter(reel.title, reelAsText(reel));
      }
    }
    if (btn.dataset.reelAction === "save") {
      A.openPostModal({
        title: "Reels: " + reel.title,
        content_type: "reels",
        status: "ideia",
        caption: reelAsText(reel),
        cta: reel.cta,
        hashtags: reel.hashtags,
        visual: "Texto na tela: " + reel.screenText
      });
    }
  }

  function renderReelsView() {
    const business = SFStore.getBusiness();
    if (business) setDefault("reel-niche", business.niche);
  }

  /* ---------- Ligando os botões ---------- */
  A.$("#caption-form").addEventListener("submit", onCaptionSubmit);
  if (A.$("#cap-platform")) A.$("#cap-platform").addEventListener("change", updatePlatformTip);
  A.$("#caption-copy").addEventListener("click", function () {
    if (lastCaptionResult) A.copyText(captionAsText(lastCaptionResult), this);
  });
  if (A.$("#caption-copy-top")) {
    A.$("#caption-copy-top").addEventListener("click", function () {
      if (lastCaptionResult) A.copyText(captionAsText(lastCaptionResult), this);
    });
  }
  if (A.$("#caption-preview")) {
    A.$("#caption-preview").addEventListener("click", function (event) {
      if (!lastCaptionResult || previewSlides.length <= 1) return;
      const dirBtn = event.target.closest("[data-slide-dir]");
      const dotBtn = event.target.closest("[data-slide-to]");
      if (dirBtn) {
        previewIndex = (previewIndex + Number(dirBtn.dataset.slideDir) + previewSlides.length) % previewSlides.length;
        renderPreviewBox(A.$("#caption-preview"), lastCaptionResult);
      } else if (dotBtn) {
        previewIndex = Number(dotBtn.dataset.slideTo);
        renderPreviewBox(A.$("#caption-preview"), lastCaptionResult);
      }
    });
  }
  A.$("#caption-output").addEventListener("click", function (event) {
    const varBtn = event.target.closest("[data-cap-variant]");
    if (varBtn && captionVariants.length) {
      const idx = Number(varBtn.dataset.capVariant);
      if (captionVariants[idx]) {
        activeVariantIndex = idx;
        lastCaptionResult = captionVariants[idx];
        renderCaption(lastCaptionResult, lastCaptionIsAI, lastCaptionMeta, true);
      }
      return;
    }
    const partBtn = event.target.closest("[data-partial-apply]");
    if (partBtn && lastCaptionResult) {
      const findEl = A.$("#cap-partial-find");
      const actEl = A.$("#cap-partial-action");
      const replEl = A.$("#cap-partial-replace");
      const res = applyPartialExcerptEdit(
        lastCaptionResult.caption,
        findEl ? findEl.value : "",
        actEl ? actEl.value : "custom",
        replEl ? replEl.value : ""
      );
      if (!res.ok) {
        A.toast(res.error, "error");
        return;
      }
      lastCaptionResult.caption = res.caption;
      if (captionVariants[activeVariantIndex]) captionVariants[activeVariantIndex].caption = res.caption;
      renderCaption(lastCaptionResult, lastCaptionIsAI, lastCaptionMeta, true);
      A.toast("Trecho revisado com sucesso — o restante da legenda foi preservado!", "success");
      return;
    }
    const btn = event.target.closest("[data-copy-block]");
    if (!btn || !lastCaptionResult) return;
    const fields = [lastCaptionResult.title, lastCaptionResult.caption, lastCaptionResult.cta, lastCaptionResult.hashtags, lastCaptionResult.visual];
    const value = fields[Number(btn.dataset.copyBlock)];
    if (value) A.copyText(value, btn);
  });
  function findNextOpenDate() {
    const usedDates = new Set(
      SFStore.getPosts().map(function (p) { return p.scheduled_for; }).filter(Boolean)
    );
    const today = new Date();
    for (let i = 1; i <= 14; i++) {
      const candidate = A.toISODate(A.addDays(today, i));
      if (!usedDates.has(candidate)) return candidate;
    }
    return A.toISODate(A.addDays(today, 1));
  }

  function prefillCaption(opts) {
    if (!opts) return;
    if (opts.product && A.$("#cap-product")) A.$("#cap-product").value = opts.product;
    if (opts.goal && A.$("#cap-goal")) A.$("#cap-goal").value = opts.goal;
    if (opts.notes !== undefined && A.$("#cap-notes")) A.$("#cap-notes").value = opts.notes;
  }

  A.$("#caption-save").addEventListener("click", function () {
    if (!lastCaptionResult) return;
    A.openPostModal(Object.assign({}, lastCaptionResult, {
      content_type: "legenda",
      platform: lastCaptionInput.platform,
      status: "rascunho"
    }));
  });
  if (A.$("#caption-schedule")) {
    A.$("#caption-schedule").addEventListener("click", function () {
      if (!lastCaptionResult) return;
      A.openPostModal(Object.assign({}, lastCaptionResult, {
        content_type: "legenda",
        platform: lastCaptionInput.platform,
        status: "aprovado",
        scheduled_for: findNextOpenDate()
      }));
    });
  }
  if (A.$("#caption-make-card")) {
    A.$("#caption-make-card").addEventListener("click", function () {
      if (!lastCaptionResult) return;
      if (typeof SFCardMaker !== "undefined" && SFCardMaker.prefill) {
        SFCardMaker.prefill({
          title: lastCaptionResult.title,
          subtitle: lastCaptionResult.cta
        });
      }
      window.location.hash = "card";
    });
  }
  A.$("#caption-again").addEventListener("click", function () {
    if (!lastCaptionInput) return;
    runCaption(Object.assign({}, lastCaptionInput, {
      avoidTitle: lastCaptionResult ? lastCaptionResult.title : "",
      refine: ""
    }));
  });
  if (A.$("#caption-shorter")) {
    A.$("#caption-shorter").addEventListener("click", function () {
      if (!lastCaptionInput) return;
      runCaption(Object.assign({}, lastCaptionInput, {
        length: "curta",
        avoidTitle: lastCaptionResult ? lastCaptionResult.title : "",
        refine: "Deixe o texto bem mais curto, direto ao ponto e fácil de ler rápido"
      }));
    });
  }
  if (A.$("#caption-sales")) {
    A.$("#caption-sales").addEventListener("click", function () {
      if (!lastCaptionInput) return;
      runCaption(Object.assign({}, lastCaptionInput, {
        goal: "vender",
        avoidTitle: lastCaptionResult ? lastCaptionResult.title : "",
        refine: "Use um tom mais focado em despertar interesse e convidar o cliente para agir, sem inventar preços ou descontos"
      }));
    });
  }
  if (A.$("#caption-tip")) {
    A.$("#caption-tip").addEventListener("click", function () {
      if (!lastCaptionInput) return;
      runCaption(Object.assign({}, lastCaptionInput, {
        goal: "educar",
        avoidTitle: lastCaptionResult ? lastCaptionResult.title : "",
        refine: "Transforme em um post educativo com 1 dica prática e útil para o cliente salvar e compartilhar"
      }));
    });
  }
  if (A.$("#caption-behind")) {
    A.$("#caption-behind").addEventListener("click", function () {
      if (!lastCaptionInput) return;
      runCaption(Object.assign({}, lastCaptionInput, {
        goal: "engajar",
        avoidTitle: lastCaptionResult ? lastCaptionResult.title : "",
        refine: "Escreva no estilo bastidores do dia a dia da equipe, humano e próximo, mostrando o cuidado por trás do serviço/produto"
      }));
    });
  }
  if (A.$("#caption-to-stories")) {
    A.$("#caption-to-stories").addEventListener("click", function () {
      if (!lastCaptionInput) return;
      if (A.$("#cap-format")) A.$("#cap-format").value = "stories";
      runCaption(Object.assign({}, lastCaptionInput, {
        format: "stories",
        refine: "Adapte este mesmo tema para uma sequência prática de 3 Stories com enquete e convite direto"
      }));
    });
  }
  if (A.$("#caption-to-reels")) {
    A.$("#caption-to-reels").addEventListener("click", function () {
      if (!lastCaptionInput) return;
      if (A.$("#reel-niche")) A.$("#reel-niche").value = lastCaptionInput.niche || "";
      if (A.$("#reel-goal")) A.$("#reel-goal").value = lastCaptionInput.goal || "divulgar";
      if (A.$("#reel-product")) A.$("#reel-product").value = lastCaptionInput.product || "";
      if (A.$("#reel-notes")) A.$("#reel-notes").value = lastCaptionInput.notes || (lastCaptionResult ? lastCaptionResult.title : "");
      window.location.hash = "reels";
      A.toast("Tema levado para Ideias para Reels! Clique em gerar.", "success");
    });
  }
  if (A.$("#cap-mode-tabs")) {
    A.$("#cap-mode-tabs").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-cap-mode]");
      if (!btn) return;
      const simple = btn.dataset.capMode === "simple";
      A.$all("#cap-mode-tabs .tab").forEach(function (t) { t.classList.toggle("active", t === btn); });
      if (A.$("#caption-form")) A.$("#caption-form").classList.toggle("is-simple-mode", simple);
    });
  }
  A.$("#reels-form").addEventListener("submit", onReelsSubmit);
  A.$("#reels-output").addEventListener("click", onReelsClick);

  A.onShow("legendas", renderCaptionView);
  A.onShow("reels", function () {
    if (typeof SFContext !== "undefined") SFContext.renderBanner("reel-context-banner");
    renderReelsView();
  });

  // Usado pelo calendário, dashboard e campanha
  return { fill, pick, buildVars, getNiche, ensureCanGenerate, prefillCaption, renderReviewChecklistHtml };
})();
