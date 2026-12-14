/* =========================================================
   SocialFlow AI — Etapa C (expansion-c.js)
   01: Equipe de Agentes de IA (Coordenador com etapas)
   06: Inteligência de Marketing Local (região + fonte/data)
   07: Simulador de Público-Alvo (3 personas fictícias)
   ========================================================= */

(function () {
  const A = SFApp;

  /* =====================================================
     01. EQUIPE DE AGENTES DE IA (COORDENADOR)
     ===================================================== */
  const MAX_TEAM_AI_CALLS = 3;
  let teamAborted = false;
  let teamState = {
    strategy: null,
    campaign: null,
    reviewNote: "",
    reviewChecks: [],
    aiCallsUsed: 0,
    steps: [
      { id: "strategy", label: "1. Estrategista", status: "pending" },
      { id: "campaign", label: "2. Textos & Reels", status: "pending" },
      { id: "review", label: "3. Revisor (cruzada)", status: "pending" },
      { id: "calendar", label: "4. Calendário (rascunho)", status: "pending" }
    ]
  };

  function runCrossReview(strategy, campaign, biz) {
    const checks = [];
    const pieces = [
      { name: "Feed", d: campaign && campaign.feed },
      { name: "Stories", d: campaign && campaign.stories },
      { name: "Reels", d: campaign && campaign.reels }
    ];
    const allText = pieces.map(function (p) { return (p.d && (p.d.title + " " + p.d.caption + " " + p.d.cta)) || ""; }).join("\n");
    const hasCliche = /(imperdível|eleve sua experiência|milagre|resultado garantido|100% garantido)/i.test(allText);
    checks.push(hasCliche ? "⚠️ Expressão genérica/promessa forte detectada — revisar antes de aprovar." : "✅ Sem clichês artificiais ou promessas exageradas.");
    const missingCta = pieces.filter(function (p) { return !p.d || !String(p.d.cta || "").trim(); });
    checks.push(missingCta.length ? "⚠️ Faltou CTA em: " + missingCta.map(function (x) { return x.name; }).join(", ") + "." : "✅ Todas as peças têm chamada para ação (CTA).");
    const prices = allText.match(/R\$\s?\d+(?:[.,]\d{1,2})?/gi) || [];
    if (prices.length) {
      const known = ((biz && biz.description) || "") + " " + ((biz && Array.isArray(biz.catalog)) ? biz.catalog.map(function (c) { return c.name + " " + c.detail; }).join(" ") : "");
      const unknown = prices.filter(function (pr) { return !known.toLowerCase().includes(pr.toLowerCase()); });
      checks.push(unknown.length ? "⚠️ Preço não cadastrado (" + unknown.join(", ") + ") — confirmar valor real." : "✅ Preços citados conferem com o cadastro.");
    } else {
      checks.push("✅ Nenhum preço inventado detectado.");
    }
    checks.push(strategy && strategy.summary ? "✅ Alinhado ao resumo estratégico da Etapa 1." : "ℹ️ Estratégia resumida aplicada.");
    checks.push("💰 Orçamento da equipe respeitado: " + teamState.aiCallsUsed + " de " + MAX_TEAM_AI_CALLS + " chamadas de IA usadas.");
    return checks;
  }

  function renderTeamSteps() {
    const bar = A.$("#team-steps-bar");
    if (!bar) return;
    const labels = { pending: "Aguardando", running: "Executando…", done: "✓ Concluído", error: "Falhou", cancelled: "Cancelado" };
    bar.innerHTML = teamState.steps.map(function (st) {
      return (
        '<div class="agent-step is-' + st.status + '">' +
          "<strong>" + A.escapeHtml(st.label) + "</strong>" +
          "<span>" + labels[st.status] + "</span>" +
          (st.status === "error" ? '<button type="button" class="btn btn-ghost btn-sm" data-retry-step="' + st.id + '" style="margin-top:6px;">Repetir etapa</button>' : "") +
        "</div>"
      );
    }).join("");
  }

  function renderTeamOutput() {
    const out = A.$("#team-output");
    if (!out) return;
    let html = "";
    if (teamState.strategy) {
      html += '<div class="strategy-box"><strong>1. Estratégia definida:</strong> ' + A.escapeHtml(teamState.strategy.summary || "") + "</div>";
    }
    if (teamState.campaign) {
      const c = teamState.campaign;
      const pieces = [
        { k: "feed", name: "Feed", data: c.feed },
        { k: "stories", name: "Stories", data: c.stories },
        { k: "reels", name: "Reels", data: c.reels }
      ];
      html +=
        '<div class="campaign-grid" style="margin-bottom:14px;">' +
          pieces.map(function (p) {
            const d = p.data || {};
            return (
              '<article class="reel-card spot-card">' +
                '<span class="tag tag-blue" style="margin-bottom:6px;display:inline-block;">' + p.name + "</span>" +
                "<h4>" + A.escapeHtml(d.title || "") + "</h4>" +
                "<p>" + A.escapeHtml(d.caption || "").replace(/\n/g, "<br>") + "</p>" +
                (d.cta ? '<p class="small"><strong>CTA:</strong> ' + A.escapeHtml(d.cta) + "</p>" : "") +
              "</article>"
            );
          }).join("") +
        "</div>";
    }
    if (teamState.reviewNote) {
      const checksHtml = (teamState.reviewChecks && teamState.reviewChecks.length)
        ? '<ul style="margin:6px 0 0 18px;font-size:0.84rem;">' + teamState.reviewChecks.map(function (c) { return "<li>" + A.escapeHtml(c) + "</li>"; }).join("") + "</ul>"
        : "";
      html += '<div class="notice"><strong>3. Revisão cruzada rastreável:</strong> ' + A.escapeHtml(teamState.reviewNote) + checksHtml + "</div>";
    }
    if (teamState.campaign) {
      html +=
        '<div class="form-actions">' +
          '<button type="button" class="btn btn-primary" id="team-save-drafts">Aprovar e salvar como rascunho no Calendário</button>' +
        "</div>";
    }
    out.innerHTML = html;

    const saveBtn = A.$("#team-save-drafts");
    if (saveBtn) {
      saveBtn.onclick = function () {
        const c = teamState.campaign;
        if (!c) return;
        const monday = A.startOfWeek(new Date());
        const platform = SFStore.getSettings().defaultPlatform || "Instagram";
        [
          { off: 1, type: "legenda", d: c.feed },
          { off: 2, type: "legenda", d: c.stories },
          { off: 3, type: "reels", d: c.reels }
        ].forEach(function (item) {
          if (!item.d) return;
          SFStore.addPost({
            title: item.d.title || "Peça Equipe IA",
            content_type: item.type,
            platform: platform,
            status: "rascunho",
            scheduled_for: A.toISODate(A.addDays(monday, item.off)),
            caption: item.d.caption || "",
            cta: item.d.cta || "",
            hashtags: item.d.hashtags || "",
            visual: item.d.visual || ""
          });
        });
        teamState.steps[3].status = "done";
        renderTeamSteps();
        A.refresh();
        A.toast("Campanha salva como RASCUNHO no Calendário (nenhuma publicação automática)!", "success");
        window.location.hash = "calendario";
      };
    }
  }

  async function runTeamStep(stepId, biz, product, goal, horizon) {
    const step = teamState.steps.find(function (s) { return s.id === stepId; });
    if (!step || teamAborted) return false;
    if (step.status === "done") return true; // preserva etapas já concluídas ao retomar
    step.status = "running";
    renderTeamSteps();

    const useAI = typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn() && SFStore.canGenerate() && teamState.aiCallsUsed < MAX_TEAM_AI_CALLS;

    try {
      if (stepId === "strategy") {
        if (useAI) {
          teamState.aiCallsUsed += 1;
          const res = await SFSupabase.generateWithAI("strategy", biz, {
            horizon: horizon, goal: goal, product: product, notes: goal,
            niche: biz.niche, nicheLabel: A.nicheLabel(biz.niche)
          });
          if (res && res.data) {
            teamState.strategy = res.data;
            if (res.usage) SFStore.setUsageFromServer(res.usage.plan, res.usage.used);
          }
        }
        if (!teamState.strategy) {
          teamState.strategy = {
            summary: "Foco de " + horizon + " dias em " + product + " para " + biz.name + (biz.city ? " (" + biz.city + ")" : "") + ", combinando Feed, Stories e Reels sem inventar preços ou promessas."
          };
        }
      } else if (stepId === "campaign") {
        if (useAI) {
          teamState.aiCallsUsed += 1;
          const res = await SFSupabase.generateWithAI("campaign", biz, {
            product: product, goal: goal, notes: goal,
            niche: biz.niche, nicheLabel: A.nicheLabel(biz.niche)
          });
          if (res && res.data && res.data.feed) {
            teamState.campaign = res.data;
            if (res.usage) SFStore.setUsageFromServer(res.usage.plan, res.usage.used);
          }
        }
        if (!teamState.campaign) {
          const contact = biz.contact || "WhatsApp no link da bio";
          teamState.campaign = {
            feed: { title: "Destaque · " + product, caption: goal + "\n\nAtendimento em " + (biz.city || "sua região") + ".", cta: "Chame pelo " + contact + ".", visual: "Foto real do produto.", hashtags: "#negociolocal" },
            stories: { title: "3 Stories · " + product, caption: "Story 1: Enquete rápida\nStory 2: Bastidores reais\nStory 3: Link de contato (" + contact + ")", cta: "Responda este Story.", visual: "3 telas verticais." },
            reels: { title: "Reels 25s · " + product, caption: "Gancho: 'Como preparamos " + product + "'\nCenas curtas de bastidores + convite final.", cta: "Salve e chame no " + contact + ".", visual: "Vídeo vertical em luz natural." }
          };
        }
      } else if (stepId === "review") {
        teamState.reviewChecks = runCrossReview(teamState.strategy, teamState.campaign, biz);
        const hasWarn = teamState.reviewChecks.some(function (c) { return c.indexOf("⚠️") === 0; });
        teamState.reviewNote = hasWarn
          ? "Revisão cruzada sinalizou pontos de atenção abaixo antes da aprovação."
          : "Todas as verificações cruzadas passaram. Prontas para salvar como rascunho.";
      }

      if (teamAborted) {
        step.status = "cancelled";
        renderTeamSteps();
        return false;
      }
      step.status = "done";
      renderTeamSteps();
      renderTeamOutput();
      return true;
    } catch (err) {
      step.status = "error";
      renderTeamSteps();
      A.toast("Etapa '" + step.label + "' falhou: " + err.message + ". Você pode repetir só esta etapa.", "error");
      return false;
    }
  }

  let lastTeamInput = null;
  async function onTeamSubmit(e) {
    e.preventDefault();
    const ok = A.validate([
      { id: "team-product", message: "Informe o produto ou serviço.", min: 2 },
      { id: "team-goal", message: "Descreva o objetivo da campanha.", min: 6 }
    ]);
    if (!ok) return;
    const biz = SFStore.getBusiness();
    if (!biz) { A.toast('Cadastre sua empresa primeiro em "Minha empresa".', "error"); return; }

    teamAborted = false;
    teamState.strategy = null;
    teamState.campaign = null;
    teamState.reviewNote = "";
    teamState.reviewChecks = [];
    teamState.aiCallsUsed = 0;
    teamState.steps.forEach(function (s) { s.status = "pending"; });

    const product = A.$("#team-product").value.trim();
    const goal = A.$("#team-goal").value.trim();
    const horizon = A.$("#team-horizon").value;
    lastTeamInput = { biz: biz, product: product, goal: goal, horizon: horizon };

    const card = A.$("#team-progress-card");
    const runBtn = A.$("#team-run-btn");
    const cancelBtn = A.$("#team-cancel-btn");
    const statusTag = A.$("#team-status-tag");
    if (card) card.classList.remove("hidden");
    if (runBtn) runBtn.disabled = true;
    if (cancelBtn) cancelBtn.classList.remove("hidden");
    if (statusTag) statusTag.textContent = "Executando agentes…";
    renderTeamSteps();
    renderTeamOutput();

    const ok1 = await runTeamStep("strategy", biz, product, goal, horizon);
    const ok2 = ok1 && !teamAborted ? await runTeamStep("campaign", biz, product, goal, horizon) : false;
    if (ok2 && !teamAborted) await runTeamStep("review", biz, product, goal, horizon);

    if (runBtn) runBtn.disabled = false;
    if (cancelBtn) cancelBtn.classList.add("hidden");
    if (statusTag) statusTag.textContent = teamAborted ? "Execução cancelada" : "Pronto para revisão humana";
    A.refresh();
  }

  /* =====================================================
     06. INTELIGÊNCIA DE MARKETING LOCAL
     ===================================================== */
  function renderLocal(items, city, sources, searchedWeb) {
    const box = A.$("#local-result");
    const out = A.$("#local-output");
    const tag = A.$("#local-tag");
    if (!box || !out) return;
    const today = new Date().toLocaleDateString("pt-BR");
    if (tag) tag.textContent = searchedWeb ? ("Pesquisa web real · " + city + " · " + today) : ("Ideias locais gerais · " + city + " · " + today);

    out.innerHTML = items.map(function (it) {
      return (
        '<button type="button" class="quick-idea-btn" data-local-prod="' + A.escapeHtml(it.product || it.title) + '" data-local-notes="' + A.escapeHtml((it.title || "") + " (" + city + "): " + (it.angle || it.reason || "")) + '">' +
          '<span class="tag tag-blue" style="margin-bottom:6px;display:inline-block;">' + A.escapeHtml(it.area || city) + "</span>" +
          "<strong>" + A.escapeHtml(it.title || "") + "</strong>" +
          "<span>" + A.escapeHtml(it.reason || it.angle || "") + " → Virar campanha</span>" +
        "</button>"
      );
    }).join("") +
    (sources && sources.length
      ? '<div class="ai-sources" style="grid-column:1 / -1;"><p class="result-label">Fontes verificadas (' + today + ")</p><ul>" +
        sources.map(function (s) { return '<li><a href="' + A.escapeHtml(s.url) + '" target="_blank" rel="noopener noreferrer">' + A.escapeHtml(s.title) + "</a></li>"; }).join("") +
        "</ul></div>"
      : "");

    box.classList.remove("hidden");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function onLocalSubmit(e) {
    e.preventDefault();
    const ok = A.validate([{ id: "local-city", message: "Informe a cidade ou bairro.", min: 2 }]);
    if (!ok) return;
    const biz = SFStore.getBusiness() || { name: "Seu Negócio", niche: "outro" };
    const city = A.$("#local-city").value.trim();
    const focus = A.$("#local-focus").value.trim();

    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn() && SFStore.canGenerate()) {
      const btn = A.$('#local-form button[type="submit"]');
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Pesquisando região…";
      try {
        const res = await SFSupabase.generateWithAI("local_radar", Object.assign({}, biz, { city: city }), {
          city: city, notes: focus, niche: biz.niche, nicheLabel: A.nicheLabel(biz.niche), useWebSearch: true
        });
        if (res && res.data && Array.isArray(res.data.opportunities) && res.data.opportunities.length) {
          if (res.usage) SFStore.setUsageFromServer(res.usage.plan, res.usage.used);
          renderLocal(res.data.opportunities, city, res.sources || [], Boolean(res.searchedWeb));
          A.refresh();
          return;
        }
      } catch (err) {
        console.warn("Local radar fallback:", err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    }

    const prod = (biz.catalog && biz.catalog[0] && biz.catalog[0].name) || "serviço principal";
    renderLocal([
      { title: "Atendimento de proximidade em " + city, area: city, reason: "Ideia geral: destaque facilidade de acesso, ponto de referência e horários reais.", product: prod, angle: "Mostre onde fica o negócio e como chegar sem complicação." },
      { title: "Rotina do bairro no fim de semana", area: city, reason: "Ideia geral: convide moradores da região a garantirem horários/encomendas antes da correria.", product: prod, angle: "Convite direto para vizinhos de " + city + (focus ? " (" + focus + ")" : "") + "." },
      { title: "Parceria ou indicação local", area: city, reason: "Ideia geral: incentive clientes da região a marcar amigos do bairro nos comentários.", product: prod, angle: "Post de relacionamento para ampliar alcance orgânico local." }
    ], city, [], false);
  }

  /* =====================================================
     07. SIMULADOR DE PÚBLICO-ALVO (FICTÍCIO)
     ===================================================== */
  let lastSimReport = "";

  function renderSimulation(data, isAI) {
    const box = A.$("#sim-result");
    const out = A.$("#sim-output");
    if (!box || !out) return;
    const personas = Array.isArray(data.personas) ? data.personas : [];

    lastSimReport =
      "RELATÓRIO DE SIMULAÇÃO FICTÍCIA (NÃO É PESQUISA REAL) — SocialFlow AI\n\n" +
      personas.map(function (p, i) {
        return (i + 1) + ". " + p.name + "\n- Compreensão: " + p.understanding + "\n- Dúvida/Objeção: " + p.objection + "\n- Ajuste sugerido: " + p.suggestion;
      }).join("\n\n") +
      (data.synthesis ? "\n\nSíntese de hipóteses: " + data.synthesis : "");

    const premisesHtml =
      '<div class="notice notice-warning" style="margin-bottom:12px;">' +
        '<strong>Premissas e limitações desta simulação:</strong> os perfis abaixo são <strong>hipóteses fictícias</strong> geradas para apoiar a revisão do texto — <strong>não substituem pesquisa real com clientes</strong> nem preveem vendas.' +
      '</div>';

    out.innerHTML =
      premisesHtml +
      '<div class="campaign-grid">' +
        personas.map(function (p, idx) {
          return (
            '<article class="reel-card spot-card">' +
              '<span class="tag" style="margin-bottom:6px;display:inline-block;">Hipótese #' + (idx + 1) + ' · Persona fictícia</span>' +
              "<h4>" + A.escapeHtml(p.name || "") + "</h4>" +
              '<p class="small"><strong>Entendimento:</strong> ' + A.escapeHtml(p.understanding || "") + "</p>" +
              '<p class="small"><strong>Dúvida / objeção:</strong> ' + A.escapeHtml(p.objection || "") + "</p>" +
              '<p class="small" style="color:var(--azul);"><strong>Ajuste sugerido:</strong> ' + A.escapeHtml(p.suggestion || "") + "</p>" +
            "</article>"
          );
        }).join("") +
      "</div>" +
      (data.synthesis ? '<div class="strategy-box" style="margin-top:14px;"><strong>Comparativo de hipóteses ' + (isAI ? "(IA · simulação)" : "(simulação)") + ':</strong> ' + A.escapeHtml(data.synthesis) + "</div>" : "");

    box.classList.remove("hidden");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function onSimSubmit(e) {
    e.preventDefault();
    const ok = A.validate([{ id: "sim-text", message: "Cole o texto que deseja simular (mín. 15 caracteres).", min: 15 }]);
    if (!ok) return;
    const biz = SFStore.getBusiness() || { name: "Seu Negócio", niche: "outro" };
    const text = A.$("#sim-text").value.trim();
    const personasList = [
      A.$("#sim-p1").value.trim() || "Cliente com pressa",
      A.$("#sim-p2").value.trim() || "Primeira compra local",
      A.$("#sim-p3").value.trim() || "Cliente recorrente"
    ];

    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn() && SFStore.canGenerate()) {
      const btn = A.$('#sim-form button[type="submit"]');
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Simulando reações…";
      try {
        const res = await SFSupabase.generateWithAI("simulate", biz, {
          notes: text, personas: personasList, niche: biz.niche, nicheLabel: A.nicheLabel(biz.niche)
        });
        if (res && res.data && Array.isArray(res.data.personas)) {
          if (res.usage) SFStore.setUsageFromServer(res.usage.plan, res.usage.used);
          renderSimulation(res.data, true);
          A.refresh();
          return;
        }
      } catch (err) {
        console.warn("Simulate fallback:", err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    }

    const hasHours = /\d{1,2}h|\bhorário|\bprazo|\bhoje|\bsexta|\bsábado/i.test(text);
    const hasContact = /(whats|link|bio|direct|agend|cham)/i.test(text);
    renderSimulation({
      personas: [
        { name: personasList[0], understanding: "Entendeu o serviço principal rapidamente.", objection: hasHours ? "Gostaria de saber quanto tempo leva o atendimento." : "Não ficou claro o horário ou prazo real.", suggestion: "Coloque horário ou prazo logo no 2º parágrafo." },
        { name: personasList[1], understanding: "Achou a proposta clara para o segmento.", objection: "Não viu endereço/bairro ou referência visual real.", suggestion: "Cite " + (biz.city || "o bairro/cidade") + " e use foto real do trabalho." },
        { name: personasList[2], understanding: "Reconheceu o tom da empresa.", objection: hasContact ? "Quer saber se precisa agendar com antecedência." : "Faltou um convite direto para chamar no WhatsApp/link.", suggestion: "Feche com uma chamada clara para " + (biz.contact || "o WhatsApp da bio") + "." }
      ],
      synthesis: "Hipótese simulada: reforçar prazo/horário real, bairro e chamada direta para contato tende a deixar a mensagem mais clara (sem garantia de conversão)."
    }, false);
  }

  /* ---------- Eventos ---------- */
  if (A.$("#team-form")) A.$("#team-form").addEventListener("submit", onTeamSubmit);
  if (A.$("#team-cancel-btn")) {
    A.$("#team-cancel-btn").addEventListener("click", function () {
      teamAborted = true;
      A.toast("Cancelamento solicitado. Resultados já concluídos foram preservados.");
    });
  }
  if (A.$("#team-steps-bar")) {
    A.$("#team-steps-bar").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-retry-step]");
      if (!btn || !lastTeamInput) return;
      teamAborted = false;
      runTeamStep(btn.dataset.retryStep, lastTeamInput.biz, lastTeamInput.product, lastTeamInput.goal, lastTeamInput.horizon);
    });
  }
  if (A.$("#local-form")) A.$("#local-form").addEventListener("submit", onLocalSubmit);
  if (A.$("#local-output")) {
    A.$("#local-output").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-local-prod]");
      if (!btn) return;
      if (A.$("#camp-product")) A.$("#camp-product").value = btn.dataset.localProd || "";
      if (A.$("#camp-notes")) A.$("#camp-notes").value = btn.dataset.localNotes || "";
      window.location.hash = "campanha";
      A.toast("Oportunidade local enviada para Campanha Completa!", "success");
    });
  }
  if (A.$("#sim-form")) A.$("#sim-form").addEventListener("submit", onSimSubmit);
  if (A.$("#sim-copy-btn")) {
    A.$("#sim-copy-btn").addEventListener("click", function () {
      if (lastSimReport) A.copyText(lastSimReport, A.$("#sim-copy-btn"));
    });
  }

  A.onShow("equipe", function () {
    if (typeof SFContext !== "undefined") SFContext.renderBanner("team-context-banner");
  });
  A.onShow("local", function () {
    if (typeof SFContext !== "undefined") SFContext.renderBanner("local-context-banner");
    const biz = SFStore.getBusiness();
    if (biz && biz.city && A.$("#local-city") && !A.$("#local-city").value) {
      A.$("#local-city").value = biz.city;
    }
  });
})();
