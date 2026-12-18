/* =========================================================
   SocialFlow AI — Comercial 3.0 (commercial.js)
   ---------------------------------------------------------
   Implementa os itens 07 e 14 a 18 da Evolução 360°:
   - 07: Inteligência sazonal filtrada (região, segmento,
         antecipação 7/15/30d e fonte/ano)
   - 14: Planejador de lançamentos em 4 fases vinculado ao Calendário
   - 15: Gerador de anúncios por canal com fatos reais e aviso
         explícito de zero compra automática
   - 16: Analisador de publicações (texto + arte/imagem local)
   - 17: Estratégias de engajamento ético por segmento
   - 18: Central de ideias filtrável com salvar, descartar
         (persistente por empresa) e converter em publicação
   ========================================================= */

const SFCommercial = (function () {
  const A = SFApp;
  const D = DEMO_CONTENT;

  /* =====================================================
     NAVEGAÇÃO ENTRE AS 6 ABAS DA CENTRAL COMERCIAL
     ===================================================== */
  const tabBtns = A.$all("[data-com-tab]");
  const panels = {
    sazonal: A.$("#com-panel-sazonal"),
    lancamento: A.$("#com-panel-lancamento"),
    anuncios: A.$("#com-panel-anuncios"),
    analisador: A.$("#com-panel-analisador"),
    engajamento: A.$("#com-panel-engajamento"),
    ideias: A.$("#com-panel-ideias")
  };

  function switchComTab(tab) {
    tabBtns.forEach(function (b) {
      b.classList.toggle("active", b.dataset.comTab === tab);
    });
    Object.keys(panels).forEach(function (k) {
      if (panels[k]) panels[k].classList.toggle("hidden", k !== tab);
    });
    if (tab === "sazonal") renderSeasonal();
    if (tab === "anuncios") checkAdsMissingData();
    if (tab === "engajamento") renderEngagement();
    if (tab === "ideias") renderIdeas();
  }

  tabBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchComTab(btn.dataset.comTab);
    });
  });

  /* =====================================================
     07. INTELIGÊNCIA SAZONAL FILTRADA (DINÂMICA POR ANO)
     ===================================================== */
  function computeEasterDate(year) {
    // Algoritmo de Meeus/Jones/Butcher (preciso para qualquer ano gregoriano)
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
  }

  function nthWeekdayOfMonth(year, monthIdx, weekday, nth) {
    const first = new Date(year, monthIdx, 1);
    const diff = (weekday - first.getDay() + 7) % 7;
    return new Date(year, monthIdx, 1 + diff + (nth - 1) * 7);
  }

  function buildSeasonalDatesForYear(year) {
    const easter = computeEasterDate(year);
    const carnaval = A.addDays(easter, -47);
    const mothersDay = nthWeekdayOfMonth(year, 4, 0, 2); // 2º domingo de maio
    const fathersDay = nthWeekdayOfMonth(year, 7, 0, 2); // 2º domingo de agosto
    const blackFriday = nthWeekdayOfMonth(year, 10, 5, 4); // 4ª sexta de novembro
    const y = String(year);

    return [
      { date: y + "-01-15", name: "Volta às Aulas & Rotina", regions: ["br", "sudeste", "sul", "nordeste", "norte", "centro-oeste"], tags: ["all", "educacao", "papelaria", "servicos", "saude", "academia"], angle: "Mostre como seu produto/serviço ajuda o cliente a retomar a rotina com praticidade." },
      { date: A.toISODate(carnaval), name: "Carnaval", regions: ["br", "sudeste", "nordeste", "norte"], tags: ["all", "beleza", "salao", "moda", "alimentacao", "turismo", "eventos"], angle: "Informe horários especiais de funcionamento e prepare kits ou serviços pré-feriado." },
      { date: y + "-03-08", name: "Dia Internacional da Mulher", regions: ["br", "sudeste", "sul", "nordeste", "norte", "centro-oeste"], tags: ["all", "beleza", "estetica", "moda", "presentes", "alimentacao", "saude"], angle: "Homenagem genuína + opções de presente ou autocuidado sem clichês." },
      { date: y + "-03-15", name: "Dia do Consumidor", regions: ["br", "sudeste", "sul", "nordeste", "norte", "centro-oeste"], tags: ["all"], angle: "Agradeça clientes recorrentes e ofereça uma condição especial transparente." },
      { date: A.toISODate(easter), name: "Páscoa", regions: ["br", "sudeste", "sul", "nordeste", "norte", "centro-oeste"], tags: ["all", "confeitaria", "alimentacao", "presentes", "varejo"], angle: "Abra encomendas com prazo claro, bastidores de produção e opções presenteáveis." },
      { date: A.toISODate(mothersDay), name: "Dia das Mães", regions: ["br", "sudeste", "sul", "nordeste", "norte", "centro-oeste"], tags: ["all", "beleza", "estetica", "moda", "presentes", "alimentacao", "confeitaria"], angle: "Crie combos presenteáveis ou vale-experiência com reserva antecipada." },
      { date: y + "-06-12", name: "Dia dos Namorados", regions: ["br", "sudeste", "sul", "nordeste", "norte", "centro-oeste"], tags: ["all", "alimentacao", "restaurante", "confeitaria", "presentes", "moda", "beleza"], angle: "Sugira experiências a dois, encomendas especiais ou kits prontos para presentear." },
      { date: y + "-06-24", name: "São João / Festas Juninas", regions: ["nordeste", "br", "sudeste", "norte", "centro-oeste"], tags: ["all", "alimentacao", "confeitaria", "moda", "eventos"], angle: "Traga receitas típicas, looks temáticos ou kits para festas em família." },
      { date: y + "-07-10", name: "Temporada de Inverno / Férias", regions: ["sul", "sudeste", "centro-oeste", "br"], tags: ["all", "moda", "alimentacao", "turismo", "estetica", "saude"], angle: "Destaque produtos e serviços ideais para o clima mais frio ou período de férias." },
      { date: A.toISODate(fathersDay), name: "Dia dos Pais", regions: ["br", "sudeste", "sul", "nordeste", "norte", "centro-oeste"], tags: ["all", "barbearia", "moda", "presentes", "alimentacao", "automotivo"], angle: "Monte opções práticas de presente ou experiências pensadas para pais." },
      { date: y + "-09-15", name: "Dia do Cliente", regions: ["br", "sudeste", "sul", "nordeste", "norte", "centro-oeste"], tags: ["all"], angle: "Mostre depoimentos reais e ofereça um mimo ou benefício para quem já compra com você." },
      { date: y + "-09-20", name: "Semana Farroupilha (RS/Sul)", regions: ["sul"], tags: ["all", "alimentacao", "moda", "eventos", "varejo"], angle: "Valorize a cultura regional com comunicação respeitosa e horários de atendimento." },
      { date: y + "-10-12", name: "Dia das Crianças", regions: ["br", "sudeste", "sul", "nordeste", "norte", "centro-oeste"], tags: ["all", "presentes", "alimentacao", "confeitaria", "educacao", "moda"], angle: "Apresente sugestões por faixa etária e facilite pedidos pelo WhatsApp." },
      { date: A.toISODate(blackFriday), name: "Black Friday (Oferta Honesta)", regions: ["br", "sudeste", "sul", "nordeste", "norte", "centro-oeste"], tags: ["all"], angle: "Crie lista VIP antecipada com descontos reais e estoque/vagas transparentes." },
      { date: y + "-12-25", name: "Natal e Festas de Fim de Ano", regions: ["br", "sudeste", "sul", "nordeste", "norte", "centro-oeste"], tags: ["all"], angle: "Divulgue prazos finais de pedido/agendamento, horários de dezembro e kits de presente." }
    ];
  }

  function renderSeasonal() {
    const list = A.$("#saz-list");
    if (!list) return;
    const region = A.$("#saz-region") ? A.$("#saz-region").value : "br";
    const aheadDays = Number(A.$("#saz-ahead") ? A.$("#saz-ahead").value : 15);
    const filterMode = A.$("#saz-filter") ? A.$("#saz-filter").value : "active";
    const biz = SFStore.getBusiness();
    const nicheId = (biz && biz.niche) ? biz.niche.toLowerCase() : "";
    const currentYear = new Date().getFullYear();
    const allDates = buildSeasonalDatesForYear(currentYear);

    const filtered = allDates.filter(function (item) {
      const regionOk = region === "br" || item.regions.indexOf(region) >= 0;
      if (!regionOk) return false;
      if (filterMode === "all" || !nicheId) return true;
      return item.tags.indexOf("all") >= 0 || item.tags.some(function (t) { return nicheId.indexOf(t) >= 0; });
    });

    list.innerHTML = filtered.map(function (item, idx) {
      const eventDate = A.parseISODate(item.date);
      const prepDate = A.addDays(eventDate, -aheadDays);
      const prepISO = A.toISODate(prepDate);
      return (
        '<article class="list-item">' +
          '<div class="item-meta">' +
            '<span class="tag tag-blue">' + A.formatDate(item.date) + '</span>' +
            '<span class="tag">Preparar em: ' + A.formatDate(prepISO) + ' (-' + aheadDays + 'd)</span>' +
            '<span class="tag">Sugestão editorial · Calendário BR ' + currentYear + '</span>' +
          '</div>' +
          '<h4>' + A.escapeHtml(item.name) + '</h4>' +
          '<p class="small muted" style="margin:4px 0 8px;">' + A.escapeHtml(item.angle) + '</p>' +
          '<div class="item-actions">' +
            '<button type="button" class="btn btn-primary btn-sm" data-saz-add="' + idx + '" data-prep="' + prepISO + '">📅 Agendar preparo no Calendário</button>' +
          '</div>' +
        '</article>'
      );
    }).join("");

    list.dataset.items = JSON.stringify(filtered);
  }

  ["#saz-region", "#saz-ahead", "#saz-filter"].forEach(function (sel) {
    const el = A.$(sel);
    if (el) el.addEventListener("change", renderSeasonal);
  });

  if (A.$("#saz-list")) {
    A.$("#saz-list").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-saz-add]");
      if (!btn) return;
      const items = JSON.parse(A.$("#saz-list").dataset.items || "[]");
      const item = items[Number(btn.dataset.sazAdd)];
      if (!item) return;
      SFStore.addPost({
        title: "Sazonal: " + item.name,
        content_type: "calendario",
        status: "ideia",
        scheduled_for: btn.dataset.prep,
        caption: "Campanha preparatória para " + item.name + " (" + item.date + ").\n\n" + item.angle,
        cta: "Chame no WhatsApp para garantir com antecedência!",
        hashtags: "#planejamento #campanhasazonal",
        visual: "Arte temática com identidade visual da marca"
      });
      A.refresh();
      A.toast('Preparo de "' + item.name + '" adicionado ao Calendário!', "success");
    });
  }

  /* =====================================================
     14. PLANEJADOR DE LANÇAMENTOS (4 FASES)
     ===================================================== */
  let lastLaunchPlan = [];

  function buildLaunchPlan(name, launchDateISO, offer) {
    const base = A.parseISODate(launchDateISO);
    const biz = SFStore.getBusiness();
    const bizName = (biz && biz.name) || "sua empresa";
    const offerLine = offer ? " Condição real: " + offer + "." : "";

    return [
      {
        phase: "1. Antecipação",
        offset: -7,
        format: "Stories + Enquete",
        title: "Spoiler: novidade chegando — " + name,
        text: "Mostre um detalhe de bastidores de " + name + " na " + bizName + " sem revelar tudo ainda. Abra uma enquete perguntando se o público adivinha o que vem aí."
      },
      {
        phase: "1. Antecipação",
        offset: -4,
        format: "Reels curto (15s)",
        title: "O problema que " + name + " resolve",
        text: "Fale da dor real que motivou criar " + name + " e avise a data oficial (" + A.formatDate(launchDateISO) + ") para ativar lembrete."
      },
      {
        phase: "2. Apresentação",
        offset: -2,
        format: "Carrossel (4–5 slides)",
        title: "Apresentando " + name + " em detalhes",
        text: "Explique como funciona, para quem é indicado e quais diferenciais reais " + name + " entrega." + offerLine
      },
      {
        phase: "2. Apresentação",
        offset: -1,
        format: "Stories (Caixinha)",
        title: "Tira-dúvidas antes da abertura",
        text: "Abra caixinha de perguntas sobre " + name + " e responda com clareza sobre prazos, agenda ou entrega."
      },
      {
        phase: "3. Lançamento",
        offset: 0,
        format: "Feed + Stories + WhatsApp",
        title: "🚀 Chegou! " + name + " disponível hoje",
        text: "Anúncio oficial de lançamento de " + name + " na " + bizName + "." + offerLine + " Convide para chamar no WhatsApp ou reservar agora."
      },
      {
        phase: "3. Lançamento",
        offset: 1,
        format: "Reels / Demonstração",
        title: "Veja " + name + " na prática",
        text: "Demonstração real mostrando detalhes, acabamento ou experiência de uso para quem ficou curioso ontem."
      },
      {
        phase: "4. Continuidade",
        offset: 3,
        format: "Feed / Prova Social",
        title: "Primeiros feedbacks sobre " + name,
        text: "Compartilhe (com autorização) o retorno real dos primeiros clientes e responda às 2 dúvidas mais comuns."
      },
      {
        phase: "4. Continuidade",
        offset: 7,
        format: "Stories + Lista WhatsApp",
        title: "Última chamada / Próxima agenda de " + name,
        text: "Reforce disponibilidade atual e convide quem ainda não garantiu a falar com a equipe."
      }
    ].map(function (step) {
      step.date = A.toISODate(A.addDays(base, step.offset));
      return step;
    });
  }

  const launchForm = A.$("#launch-form");
  if (launchForm) {
    if (A.$("#launch-date") && !A.$("#launch-date").value) {
      A.$("#launch-date").value = A.toISODate(A.addDays(new Date(), 10));
    }

    launchForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const ok = A.validate([
        { id: "launch-name", message: "Informe o nome do produto ou novidade.", min: 2 },
        { id: "launch-date", message: "Escolha a data prevista do lançamento." }
      ]);
      if (!ok) return;

      const name = A.$("#launch-name").value.trim();
      const dateISO = A.$("#launch-date").value;
      const offer = A.$("#launch-offer") ? A.$("#launch-offer").value.trim() : "";

      lastLaunchPlan = buildLaunchPlan(name, dateISO, offer);
      const phases = ["1. Antecipação", "2. Apresentação", "3. Lançamento", "4. Continuidade"];
      const out = A.$("#launch-output");
      if (out) {
        out.innerHTML = phases.map(function (ph) {
          const items = lastLaunchPlan.filter(function (s) { return s.phase === ph; });
          return (
            '<div class="launch-phase-card">' +
              '<h3>' + A.escapeHtml(ph) + '</h3>' +
              items.map(function (it) {
                return (
                  '<div class="launch-step">' +
                    '<div class="item-meta"><span class="tag tag-blue">' + A.formatDate(it.date) + '</span><span class="tag">' + A.escapeHtml(it.format) + '</span></div>' +
                    '<strong>' + A.escapeHtml(it.title) + '</strong>' +
                    '<p class="small muted">' + A.escapeHtml(it.text) + '</p>' +
                  '</div>'
                );
              }).join("") +
            '</div>'
          );
        }).join("");
      }
      if (A.$("#launch-result")) A.$("#launch-result").classList.remove("hidden");
      if (A.$("#launch-save-all")) A.$("#launch-save-all").classList.remove("hidden");
      A.toast("Plano de lançamento em 4 fases montado!", "success");
    });
  }

  if (A.$("#launch-save-all")) {
    A.$("#launch-save-all").addEventListener("click", function () {
      if (!lastLaunchPlan.length) return;
      lastLaunchPlan.forEach(function (step) {
        SFStore.addPost({
          title: "[" + step.phase + "] " + step.title,
          content_type: "calendario",
          status: "rascunho",
          scheduled_for: step.date,
          caption: step.text,
          cta: "Chame no WhatsApp para saber mais.",
          hashtags: "#lancamento #novidade",
          visual: "Formato sugerido: " + step.format
        });
      });
      A.refresh();
      A.toast(lastLaunchPlan.length + " ações do lançamento enviadas ao Calendário!", "success");
    });
  }

  /* =====================================================
     15. GERADOR DE ANÚNCIOS (FATOS REAIS + ZERO COMPRA AUTO)
     ===================================================== */
  function checkAdsMissingData() {
    const warn = A.$("#ads-missing-warning");
    if (!warn) return;
    const biz = SFStore.getBusiness();
    const missing = [];
    if (!biz) {
      missing.push("cadastro da empresa");
    } else {
      if (!biz.city) missing.push("cidade/região");
      if (!biz.contact) missing.push("contato/WhatsApp");
      if (!biz.catalog || !biz.catalog.length) missing.push("itens no catálogo de produtos/serviços");
    }
    if (missing.length) {
      warn.classList.remove("hidden");
      warn.innerHTML = "ℹ️ <strong>Dados comerciais ausentes:</strong> faltam " + A.escapeHtml(missing.join(", ")) + " em <em>Minha empresa</em>. Os anúncios serão gerados sem inventar preços ou endereços.";
    } else {
      warn.classList.add("hidden");
    }
  }

  const adsForm = A.$("#ads-form");
  if (adsForm) {
    adsForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const ok = A.validate([
        { id: "ads-product", message: "Informe a oferta ou produto principal.", min: 2 }
      ]);
      if (!ok) return;
      checkAdsMissingData();

      const biz = SFStore.getBusiness();
      const bizName = (biz && biz.name) || "Sua empresa";
      const city = (biz && biz.city) ? " em " + biz.city : "";
      const diff = (biz && biz.differentials) ? biz.differentials : "atendimento próximo e transparente";
      const channel = A.$("#ads-channel").value;
      const product = A.$("#ads-product").value.trim();
      const price = A.$("#ads-price").value.trim();
      const cta = A.$("#ads-cta").value;
      const priceText = price ? " (" + price + ")" : " (consulte condições reais no atendimento)";

      const channelLabels = {
        instagram: "Instagram (Feed / Reels)",
        facebook: "Facebook (Feed Local)",
        whatsapp: "WhatsApp (Click-to-WhatsApp)"
      };

      const variations = [
        {
          angle: "Direto ao ponto (Foco local)",
          headline: product + city + " — " + bizName,
          primary: "Procurando " + product + city + "? Na " + bizName + ", você conta com " + diff + "." + priceText + " Clique abaixo para " + cta.toLowerCase() + ".",
          desc: bizName + " · Atendimento real sem complicação.",
          creative: "Foto real e bem iluminada de " + product + " com texto curto na arte: '" + product + "' + botão '" + cta + "'."
        },
        {
          angle: "Quebra de dúvida (Educativo + Convite)",
          headline: "Como escolher " + product + " sem errar",
          primary: "Antes de decidir, veja como trabalhamos com " + product + " aqui na " + bizName + city + ". Explicamos cada etapa com clareza." + priceText + " Toque em '" + cta + "' para tirar suas dúvidas.",
          desc: "Tire dúvidas direto com nossa equipe.",
          creative: "Vídeo curto (10–15s) mostrando o resultado ou bastidores reais de " + product + " com legenda legível."
        },
        {
          angle: "Oferta transparente / Conversa rápida",
          headline: cta + ": " + product,
          primary: "Quer saber horários, disponibilidade ou detalhes de " + product + "? Fale agora com a equipe da " + bizName + city + "." + priceText,
          desc: "Resposta humana rápida · " + channelLabels[channel],
          creative: "Card limpo com a logo da " + bizName + ", foto do produto e destaque visual para '" + cta + "'."
        }
      ];

      const out = A.$("#ads-output");
      if (out) {
        out.innerHTML = variations.map(function (v, idx) {
          const fullText = "Canal: " + channelLabels[channel] + "\nTítulo: " + v.headline + "\nTexto principal: " + v.primary + "\nDescrição: " + v.desc + "\nCTA: " + cta + "\nConceito criativo: " + v.creative;
          return (
            '<article class="list-item">' +
              '<div class="item-meta"><span class="tag tag-blue">' + A.escapeHtml(channelLabels[channel]) + '</span><span class="tag">' + A.escapeHtml(v.angle) + '</span></div>' +
              '<h4>' + (idx + 1) + '. ' + A.escapeHtml(v.headline) + '</h4>' +
              '<p style="margin:6px 0;"><strong>Texto principal:</strong> ' + A.escapeHtml(v.primary) + '</p>' +
              '<p class="small muted"><strong>Descrição:</strong> ' + A.escapeHtml(v.desc) + ' · <strong>CTA:</strong> ' + A.escapeHtml(cta) + '</p>' +
              '<p class="small muted"><strong>Conceito criativo:</strong> ' + A.escapeHtml(v.creative) + '</p>' +
              '<div class="item-actions" style="margin-top:8px;">' +
                '<button type="button" class="btn btn-secondary btn-sm" data-ad-copy="' + idx + '">📋 Copiar anúncio</button>' +
                '<button type="button" class="btn btn-primary btn-sm" data-ad-save="' + idx + '">📅 Salvar rascunho</button>' +
              '</div>' +
            '</article>'
          );
        }).join("");
        out.dataset.ads = JSON.stringify(variations.map(function (v) {
          return Object.assign({}, v, { channel: channelLabels[channel], cta: cta });
        }));
      }
      if (A.$("#ads-mode-tag")) A.$("#ads-mode-tag").textContent = channelLabels[channel];
      if (A.$("#ads-result")) A.$("#ads-result").classList.remove("hidden");
      A.toast("3 variações de anúncio prontas para sua revisão!", "success");
    });
  }

  if (A.$("#ads-output")) {
    A.$("#ads-output").addEventListener("click", function (e) {
      const copyBtn = e.target.closest("[data-ad-copy]");
      const saveBtn = e.target.closest("[data-ad-save]");
      const list = JSON.parse(A.$("#ads-output").dataset.ads || "[]");
      if (copyBtn) {
        const v = list[Number(copyBtn.dataset.adCopy)];
        if (!v) return;
        const txt = "Canal: " + v.channel + "\nTítulo: " + v.headline + "\nTexto: " + v.primary + "\nDescrição: " + v.desc + "\nCTA: " + v.cta + "\nCriativo: " + v.creative;
        A.copyText(txt, copyBtn);
      } else if (saveBtn) {
        const v = list[Number(saveBtn.dataset.adSave)];
        if (!v) return;
        SFStore.addPost({
          title: "Anúncio (" + v.channel + "): " + v.headline,
          content_type: "legenda",
          status: "rascunho",
          caption: v.primary + "\n\nDescrição: " + v.desc,
          cta: v.cta,
          hashtags: "",
          visual: v.creative
        });
        A.refresh();
        A.toast("Rascunho de anúncio salvo no Histórico/Calendário!", "success");
      }
    });
  }

  /* =====================================================
     16. ANALISADOR DE PUBLICAÇÕES (TEXTO + ARTE LOCAL)
     ===================================================== */
  function analyzeImageLocal(file, callback) {
    if (!file) { callback(null); return; }
    const reader = new FileReader();
    reader.onload = function (ev) {
      const img = new Image();
      img.onload = function () {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const ratio = w / h;
        let formatFit = "Personalizado (" + w + "×" + h + "px)";
        if (Math.abs(ratio - 1) < 0.08) formatFit = "Quadrado 1:1 (ótimo para Feed)";
        else if (Math.abs(ratio - 0.8) < 0.08) formatFit = "Retrato 4:5 (excelente destaque no Feed)";
        else if (Math.abs(ratio - (9 / 16)) < 0.08) formatFit = "Vertical 9:16 (ideal para Stories/Reels)";

        const c = document.createElement("canvas");
        const sw = 120;
        const sh = Math.max(1, Math.round(sw / ratio));
        c.width = sw;
        c.height = sh;
        const cx = c.getContext("2d");
        cx.drawImage(img, 0, 0, sw, sh);
        const data = cx.getImageData(0, 0, sw, sh).data;
        let sum = 0;
        let sumSq = 0;
        const n = sw * sh;
        for (let i = 0; i < data.length; i += 4) {
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          sum += lum;
          sumSq += lum * lum;
        }
        const avgLum = Math.round(sum / n);
        const stdContrast = Math.round(Math.sqrt(Math.max(0, sumSq / n - avgLum * avgLum)));

        const notes = [];
        if (w < 800) notes.push("⚠️ Resolução abaixo de 800px: pode ficar borrada no Instagram.");
        else notes.push("✅ Boa resolução (" + w + "×" + h + "px).");
        if (avgLum < 55) notes.push("⚠️ Imagem muito escura (brilho médio " + avgLum + "/255): aumente a luz no Criador de Card.");
        else if (avgLum > 225) notes.push("⚠️ Imagem muito estourada/clara (brilho médio " + avgLum + "/255): cuidado com texto branco.");
        else notes.push("✅ Iluminação equilibrada (brilho médio " + avgLum + "/255).");
        if (stdContrast < 32) notes.push("⚠️ Contraste baixo (" + stdContrast + "): destaque melhor o produto ou aumente o contraste.");
        else notes.push("✅ Contraste visual saudável (" + stdContrast + ").");

        callback({ width: w, height: h, formatFit: formatFit, notes: notes });
      };
      img.onerror = function () { callback(null); };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  const analyzerForm = A.$("#analyzer-form");
  if (analyzerForm) {
    analyzerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const ok = A.validate([{ id: "an-text", message: "Cole o texto da publicação para analisar.", min: 10 }]);
      if (!ok) return;

      const text = A.$("#an-text").value.trim();
      const fileInput = A.$("#an-image");
      const file = fileInput && fileInput.files && fileInput.files[0];

      analyzeImageLocal(file, function (imgReport) {
        const lines = text.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
        const firstLine = lines[0] || "";
        const words = text.split(/\s+/).filter(Boolean).length;
        const hasCTA = /(whatsapp|direct|dm|link na bio|agende|comente|salve|chame|clique|peça|reserve)/i.test(text);
        const hasQuestion = /\?/.test(text);
        const hashCount = (text.match(/#[\wÀ-ÿ]+/g) || []).length;

        let score = 50;
        const checks = [];
        if (firstLine.length >= 15 && firstLine.length <= 125) {
          score += 15;
          checks.push("✅ Gancho inicial objetivo (" + firstLine.length + " caracteres).");
        } else {
          checks.push("⚠️ Ajuste a 1ª frase (ideal entre 15 e 125 caracteres para prender atenção antes do 'ver mais').");
        }
        if (hasCTA) {
          score += 15;
          checks.push("✅ Chamada para ação (CTA) identificada.");
        } else {
          checks.push("⚠️ Faltou uma chamada para ação clara (ex.: 'Chame no WhatsApp' ou 'Comente abaixo').");
        }
        if (words >= 20 && words <= 180) {
          score += 10;
          checks.push("✅ Comprimento equilibrado (" + words + " palavras).");
        } else {
          checks.push("ℹ️ Texto com " + words + " palavras: avalie quebrar em parágrafos curtos para leitura no celular.");
        }
        if (hasQuestion) {
          score += 5;
          checks.push("✅ Inclui pergunta, o que facilita respostas e comentários.");
        }
        if (hashCount <= 6) {
          score += 5;
          checks.push("✅ Quantidade limpa de hashtags (" + hashCount + ").");
        } else {
          checks.push("⚠️ Muitas hashtags (" + hashCount + "): prefira de 3 a 5 focadas no seu nicho/cidade.");
        }
        score = Math.min(100, score);

        const biz = SFStore.getBusiness();
        const autoRev = (typeof SFExperience !== "undefined" && SFExperience.renderAutoReviewHtml)
          ? SFExperience.renderAutoReviewHtml({ title: firstLine, caption: text, cta: hasCTA ? "ok" : "" }, biz)
          : "";

        let imgHtml = "";
        if (imgReport) {
          imgHtml =
            '<div class="strategy-box" style="margin-top:12px;">' +
              '<strong>Análise da arte/imagem (' + A.escapeHtml(imgReport.formatFit) + '):</strong>' +
              '<ul style="margin:6px 0 0 18px;">' +
                imgReport.notes.map(function (n) { return '<li>' + A.escapeHtml(n) + '</li>'; }).join("") +
              '</ul>' +
            '</div>';
        } else {
          imgHtml = '<p class="small muted" style="margin-top:8px;">ℹ️ <strong>Imagem não enviada:</strong> análise visual de contraste/proporção não realizada.</p>';
        }

        if (A.$("#an-score-tag")) A.$("#an-score-tag").textContent = score + " / 100 (qualidade estrutural)";
        if (A.$("#an-output")) {
          A.$("#an-output").innerHTML =
            '<ul style="margin:0 0 10px 18px;line-height:1.7;">' +
              checks.map(function (c) { return '<li>' + A.escapeHtml(c) + '</li>'; }).join("") +
            '</ul>' +
            imgHtml +
            autoRev +
            '<p class="small muted" style="margin-top:10px;">Nota baseada em estrutura de copy e análise técnica local da imagem — nunca inventamos alcance ou curtidas.</p>';
        }
        if (A.$("#analyzer-result")) A.$("#analyzer-result").classList.remove("hidden");
      });
    });
  }

  /* =====================================================
     17. ESTRATÉGIAS DE ENGAJAMENTO ÉTICO
     ===================================================== */
  const ENGAGEMENT_TEMPLATES = [
    { kind: "Enquete nos Stories", title: "Escolha A ou B do cliente", body: "Mostre duas opções reais de {nicho} na {empresa} e pergunte: 'Qual você escolheria hoje? Opção A ou Opção B?'" },
    { kind: "Caixinha de Perguntas", title: "Mitos e verdades sobre {nicho}", body: "Abra uma caixinha: 'Qual sua maior dúvida antes de contratar/comprar em {nicho}? Respondo tudo hoje nos Stories.'" },
    { kind: "Pauta Educativa", title: "3 cuidados simples que economizam tempo", body: "Carrossel curto ensinando 3 cuidados práticos ligados a {nicho} para o cliente salvar e consultar depois." },
    { kind: "Bastidores Humanos", title: "Como preparamos seu pedido/atendimento", body: "Mostre 3 passos reais dos bastidores na {empresa} e pergunte no final: 'Você já conhecia essa etapa?'" },
    { kind: "Pergunta no Feed", title: "Opinião para próxima novidade", body: "Peça ajuda sincera aos seguidores para escolher a próxima novidade ou horário especial da {empresa}." }
  ];

  function renderEngagement() {
    const list = A.$("#eng-list");
    if (!list) return;
    const biz = SFStore.getBusiness();
    const bizName = (biz && biz.name) || "sua empresa";
    const niche = A.nicheLabel(biz && biz.niche) || "seu segmento";

    const items = ENGAGEMENT_TEMPLATES.map(function (t) {
      return {
        kind: t.kind,
        title: t.title.replace(/\{nicho\}/g, niche).replace(/\{empresa\}/g, bizName),
        body: t.body.replace(/\{nicho\}/g, niche).replace(/\{empresa\}/g, bizName)
      };
    });

    list.innerHTML = items.map(function (it, idx) {
      return (
        '<article class="list-item">' +
          '<div class="item-meta"><span class="tag tag-blue">' + A.escapeHtml(it.kind) + '</span></div>' +
          '<h4>' + A.escapeHtml(it.title) + '</h4>' +
          '<p class="small muted" style="margin:4px 0 8px;">' + A.escapeHtml(it.body) + '</p>' +
          '<div class="item-actions">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-eng-copy="' + idx + '">📋 Copiar</button>' +
            '<button type="button" class="btn btn-primary btn-sm" data-eng-save="' + idx + '">📅 Salvar no Calendário</button>' +
          '</div>' +
        '</article>'
      );
    }).join("");
    list.dataset.items = JSON.stringify(items);
  }

  if (A.$("#eng-generate-btn")) {
    A.$("#eng-generate-btn").addEventListener("click", function () {
      ENGAGEMENT_TEMPLATES.push(ENGAGEMENT_TEMPLATES.shift());
      renderEngagement();
      A.toast("Dinâmicas de engajamento atualizadas!", "success");
    });
  }

  if (A.$("#eng-list")) {
    A.$("#eng-list").addEventListener("click", function (e) {
      const copyBtn = e.target.closest("[data-eng-copy]");
      const saveBtn = e.target.closest("[data-eng-save]");
      const items = JSON.parse(A.$("#eng-list").dataset.items || "[]");
      if (copyBtn) {
        const it = items[Number(copyBtn.dataset.engCopy)];
        if (it) A.copyText(it.kind + " — " + it.title + "\n\n" + it.body, copyBtn);
      } else if (saveBtn) {
        const it = items[Number(saveBtn.dataset.engSave)];
        if (!it) return;
        SFStore.addPost({
          title: it.kind + ": " + it.title,
          content_type: "calendario",
          status: "rascunho",
          scheduled_for: A.toISODate(A.addDays(new Date(), 1)),
          caption: it.body,
          cta: "Responda aqui ou nos Stories!",
          hashtags: "#engajamento #relacionamento",
          visual: it.kind
        });
        A.refresh();
        A.toast("Dinâmica salva como rascunho no Calendário!", "success");
      }
    });
  }

  /* =====================================================
     18. CENTRAL DE IDEIAS (FILTRO + DESCARTAR + CONVERTER)
     ===================================================== */
  const IDEA_BANK = [
    { id: "id-01", channel: "Instagram", goal: "vender", format: "carrossel", title: "3 sinais de que está na hora de investir em {nicho}", summary: "Mostre sinais práticos do dia a dia e finalize convidando para atendimento na {empresa}." },
    { id: "id-02", channel: "Instagram", goal: "engajar", format: "stories", title: "Enquete rápida de bastidores", summary: "Mostre duas etapas ou opções reais da {empresa} e peça o voto dos seguidores." },
    { id: "id-03", channel: "Instagram", goal: "autoridade", format: "reels", title: "O erro mais comum que clientes cometem em {nicho}", summary: "Explique em 20 segundos como evitar esse erro com uma orientação simples." },
    { id: "id-04", channel: "WhatsApp", goal: "promocao", format: "feed", title: "Mensagem curta para clientes recorrentes", summary: "Convite amigável para quem já comprou na {empresa} conhecer uma novidade da semana." },
    { id: "id-05", channel: "TikTok", goal: "autoridade", format: "reels", title: "1 dia nos bastidores da {empresa}", summary: "Mostre cortes rápidos de preparo, organização e entrega com narração natural." },
    { id: "id-06", channel: "Facebook", goal: "vender", format: "feed", title: "Post local apresentando horários e localização", summary: "Facilite para moradores da cidade encontrarem a {empresa} e tirarem dúvidas." },
    { id: "id-07", channel: "Instagram", goal: "vender", format: "feed", title: "Antes e depois explicado com transparência", summary: "Mostre a transformação real sem promessas exageradas e explique o processo." },
    { id: "id-08", channel: "WhatsApp", goal: "engajar", format: "stories", title: "Status com dica rápida + agenda aberta", summary: "Compartilhe 1 dica útil do segmento e informe os horários livres da semana." },
    { id: "id-09", channel: "Instagram", goal: "promocao", format: "carrossel", title: "Guia de presentes ou combos da {empresa}", summary: "Organize 3 opções por perfil de cliente para facilitar a escolha." },
    { id: "id-10", channel: "Facebook", goal: "engajar", format: "feed", title: "Pergunta aberta para o bairro/cidade", summary: "Gere conversa genuína perguntando a preferência local ligada a {nicho}." }
  ];

  function discardedKey() {
    const biz = SFStore.getBusiness();
    return "socialflow_discarded_ideas_v1_" + (biz && biz.id ? biz.id : "default");
  }

  function getDiscardedIds() {
    try {
      const raw = localStorage.getItem(discardedKey());
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function setDiscardedIds(ids) {
    try { localStorage.setItem(discardedKey(), JSON.stringify(ids)); } catch (e) {}
  }

  function renderIdeas() {
    const list = A.$("#ideas-list");
    if (!list) return;
    const ch = A.$("#ideas-channel") ? A.$("#ideas-channel").value : "";
    const goal = A.$("#ideas-goal") ? A.$("#ideas-goal").value : "";
    const fmt = A.$("#ideas-format") ? A.$("#ideas-format").value : "";
    const discarded = getDiscardedIds();

    if (A.$("#ideas-discarded-count")) {
      A.$("#ideas-discarded-count").textContent = String(discarded.length);
    }

    const biz = SFStore.getBusiness();
    const bizName = (biz && biz.name) || "sua empresa";
    const niche = A.nicheLabel(biz && biz.niche) || "seu segmento";

    const visible = IDEA_BANK.filter(function (idea) {
      if (discarded.indexOf(idea.id) >= 0) return false;
      if (ch && idea.channel !== ch) return false;
      if (goal && idea.goal !== goal) return false;
      if (fmt && idea.format !== fmt) return false;
      return true;
    }).map(function (idea) {
      return Object.assign({}, idea, {
        title: idea.title.replace(/\{nicho\}/g, niche).replace(/\{empresa\}/g, bizName),
        summary: idea.summary.replace(/\{nicho\}/g, niche).replace(/\{empresa\}/g, bizName)
      });
    });

    if (!visible.length) {
      list.innerHTML = '<div class="empty-state"><p>Nenhuma ideia com esses filtros. Tente limpar os filtros ou restaurar descartadas.</p></div>';
      return;
    }

    list.innerHTML = visible.map(function (it) {
      return (
        '<article class="list-item">' +
          '<div class="item-meta">' +
            '<span class="tag tag-blue">' + A.escapeHtml(it.channel) + '</span>' +
            '<span class="tag">' + A.escapeHtml(it.goal) + '</span>' +
            '<span class="tag">' + A.escapeHtml(it.format) + '</span>' +
          '</div>' +
          '<h4>' + A.escapeHtml(it.title) + '</h4>' +
          '<p class="small muted" style="margin:4px 0 8px;">' + A.escapeHtml(it.summary) + '</p>' +
          '<div class="item-actions">' +
            '<button type="button" class="btn btn-primary btn-sm" data-idea-convert="' + A.escapeHtml(it.id) + '">✨ Converter em publicação</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-idea-save="' + A.escapeHtml(it.id) + '">💾 Salvar ideia</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-idea-discard="' + A.escapeHtml(it.id) + '">✕ Descartar</button>' +
          '</div>' +
        '</article>'
      );
    }).join("");
    list.dataset.visible = JSON.stringify(visible);
  }

  ["#ideas-channel", "#ideas-goal", "#ideas-format"].forEach(function (sel) {
    const el = A.$(sel);
    if (el) el.addEventListener("change", renderIdeas);
  });

  if (A.$("#ideas-restore-btn")) {
    A.$("#ideas-restore-btn").addEventListener("click", function () {
      setDiscardedIds([]);
      renderIdeas();
      A.toast("Ideias descartadas restauradas!", "success");
    });
  }

  if (A.$("#ideas-list")) {
    A.$("#ideas-list").addEventListener("click", function (e) {
      const convBtn = e.target.closest("[data-idea-convert]");
      const saveBtn = e.target.closest("[data-idea-save]");
      const discBtn = e.target.closest("[data-idea-discard]");
      const visible = JSON.parse(A.$("#ideas-list").dataset.visible || "[]");

      if (discBtn) {
        const ids = getDiscardedIds();
        if (ids.indexOf(discBtn.dataset.ideaDiscard) < 0) ids.push(discBtn.dataset.ideaDiscard);
        setDiscardedIds(ids);
        renderIdeas();
        A.toast("Ideia descartada (não voltará a aparecer para esta empresa).", "success");
      } else if (saveBtn) {
        const it = visible.find(function (x) { return x.id === saveBtn.dataset.ideaSave; });
        if (!it) return;
        SFStore.addPost({
          title: it.title,
          content_type: "legenda",
          status: "ideia",
          caption: it.summary,
          cta: "Defina seu CTA antes de publicar.",
          hashtags: "",
          visual: it.channel + " · " + it.format
        });
        A.refresh();
        A.toast("Ideia salva na sua lista de conteúdos!", "success");
      } else if (convBtn) {
        const it = visible.find(function (x) { return x.id === convBtn.dataset.ideaConvert; });
        if (!it) return;
        if (A.$("#cap-product")) A.$("#cap-product").value = it.title.slice(0, 60);
        if (A.$("#cap-notes")) A.$("#cap-notes").value = it.summary;
        if (A.$("#cap-format")) A.$("#cap-format").value = it.format;
        A.showView("legendas");
        A.toast("Ideia carregada no Gerador de Legenda!", "success");
      }
    });
  }

  A.onShow("comercial", function () {
    renderSeasonal();
    checkAdsMissingData();
    renderEngagement();
    renderIdeas();
  });

  return {
    switchComTab: switchComTab
  };
})();
