/* =========================================================
   SocialFlow AI — Campanha Completa (campaign.js) — P1
   Gera 3 peças coordenadas para a mesma oferta:
   1. Feed / Carrossel  2. Sequência de Stories  3. Roteiro de Reels
   Com 1 clique agenda as 3 peças na semana do Calendário.
   ========================================================= */

(function () {
  const A = SFApp;
  let lastCampaign = null;

  const TYPE_LABELS = {
    vagas: "Vagas da semana (terça a quinta)",
    encomendas: "Encomendas / Data especial",
    experimental: "Aula experimental / Orçamento",
    matriculas: "Nova turma / Lançamento"
  };

  function buildLocalCampaign(biz, input) {
    const city = biz.city ? " em " + biz.city : "";
    const hours = biz.hours ? " (" + biz.hours + ")" : "";
    const contact = biz.contact || "WhatsApp no link da bio";
    const prod = input.product;
    const notes = input.notes ? "\n\n" + input.notes : "";
    const niche = SFGenerator.getNiche(biz.niche);
    const tags = (niche && niche.hashtags ? niche.hashtags.slice(0, 4).join(" ") : "#negociolocal #comprelocal");

    return {
      why: "Combinar Feed, Stories e Reels sobre a mesma oferta na mesma semana aumenta a chance de o cliente ver o convite mais de uma vez e chamar no contato.",
      feed: {
        title: TYPE_LABELS[input.type] + " · " + prod,
        caption: "Quer garantir " + prod + " sem correria" + city + "?" + hours + "\n\nOrganizamos nossa agenda para atender com atenção aos detalhes e sem pressa." + notes,
        cta: "Chame pelo " + contact + " para confirmar disponibilidade.",
        visual: "Foto real e bem iluminada de " + prod + " no ambiente da empresa.",
        hashtags: tags
      },
      stories: {
        title: "Sequência de 3 Stories · " + prod,
        caption: "Story 1 (Enquete): Qual melhor horário para você esta semana? [Manhã / Tarde]\nStory 2 (Bastidores): Foto real preparando " + prod + (biz.city ? " · " + biz.city : "") + ".\nStory 3 (Convite): Restam horários/vagas — toque no link ou responda este Story.",
        cta: "Responda 'QUERO' neste Story ou chame no " + contact + ".",
        visual: "3 telas verticais com foto real + adesivo de enquete e link."
      },
      reels: {
        title: "Reels rápido (25s) · " + prod,
        caption: "Gancho (0–3s): 'Olha como preparamos " + prod + " por aqui.'\nCena 1: Close rápido no preparo ou atendimento.\nCena 2: Mostre o resultado ou ambiente acolhedor.\nCena 3: Texto na tela: '" + (input.notes || "Horários e informações no link da bio") + "'.",
        cta: "Salve este vídeo e chame no " + contact + ".",
        visual: "Vídeo vertical gravado com o celular em luz natural, cortes de 3 segundos."
      }
    };
  }

  function renderCampaign(camp, isAI) {
    lastCampaign = camp;
    const box = A.$("#campaign-result");
    const out = A.$("#campaign-output");
    const tag = A.$("#campaign-result-tag");
    if (!box || !out) return;

    if (tag) tag.textContent = isAI ? "✨ Gerado por IA · revise antes de publicar" : "Modelo pronto · revise antes de publicar";

    const pieces = [
      { key: "feed", badge: "PEÇA 1 · FEED (TERÇA)", data: camp.feed },
      { key: "stories", badge: "PEÇA 2 · STORIES (QUARTA)", data: camp.stories },
      { key: "reels", badge: "PEÇA 3 · REELS (QUINTA)", data: camp.reels }
    ];

    const whyHtml = camp.why
      ? '<div class="strategy-box" style="grid-column: 1 / -1;"><strong>Por que essa sequência funciona?</strong> ' + A.escapeHtml(camp.why) + "</div>"
      : "";

    const biz = SFStore.getBusiness();
    const checklistHtml = (typeof SFGenerator !== "undefined" && SFGenerator.renderReviewChecklistHtml)
      ? '<div style="grid-column: 1 / -1;">' + SFGenerator.renderReviewChecklistHtml(biz ? biz.niche : "") + "</div>"
      : "";

    out.innerHTML = whyHtml + pieces.map(function (p) {
      const d = p.data || {};
      return (
        '<article class="reel-card spot-card">' +
          '<span class="tag tag-blue" style="margin-bottom:8px;display:inline-block;">' + p.badge + "</span>" +
          "<h4>" + A.escapeHtml(d.title || "") + "</h4>" +
          "<p>" + A.escapeHtml(d.caption || "").replace(/\n/g, "<br>") + "</p>" +
          (d.cta ? '<p class="small"><strong>CTA:</strong> ' + A.escapeHtml(d.cta) + "</p>" : "") +
          (d.visual ? '<p class="small muted"><strong>Visual:</strong> ' + A.escapeHtml(d.visual) + "</p>" : "") +
          '<div class="item-actions">' +
            '<button type="button" class="btn btn-secondary btn-sm btn-copy-inline" data-copy-piece="' + p.key + '">Copiar peça</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-inline-edit="' + p.key + '">✏️ Ajustar texto</button>' +
            '<button type="button" class="btn btn-primary btn-sm" data-edit-piece="' + p.key + '">Salvar no Histórico</button>' +
          "</div>" +
          '<div class="hidden" data-inline-box="' + p.key + '" style="margin-top:10px;border-top:1px solid var(--borda-sutil);padding-top:10px;">' +
            '<label class="small muted">Editar somente o texto desta peça (as outras não serão alteradas):</label>' +
            '<textarea rows="4" data-inline-text="' + p.key + '" style="width:100%;margin-top:4px;">' + A.escapeHtml(d.caption || "") + '</textarea>' +
            '<div style="display:flex;gap:8px;margin-top:6px;">' +
              '<button type="button" class="btn btn-primary btn-sm" data-inline-save="' + p.key + '">Aplicar só nesta peça</button>' +
              '<button type="button" class="btn btn-ghost btn-sm" data-inline-cancel="' + p.key + '">Cancelar</button>' +
            '</div>' +
          '</div>' +
        "</article>"
      );
    }).join("") + checklistHtml;

    box.classList.remove("hidden");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function onCampaignSubmit(event) {
    event.preventDefault();
    const ok = A.validate([{ id: "camp-product", message: "Informe o produto ou serviço em foco.", min: 2 }]);
    if (!ok) return;

    const business = SFGenerator.ensureCanGenerate();
    if (!business) return;

    const input = {
      type: A.$("#camp-type").value,
      goal: TYPE_LABELS[A.$("#camp-type").value] || "divulgar",
      product: A.$("#camp-product").value.trim(),
      notes: A.$("#camp-notes") ? A.$("#camp-notes").value.trim() : "",
      niche: business.niche,
      nicheLabel: A.nicheLabel(business.niche)
    };

    if (typeof SFSupabase !== "undefined" && SFSupabase.isLoggedIn()) {
      const btn = A.$('#campaign-form button[type="submit"]');
      const original = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Montando campanha com IA…";
      try {
        const res = await SFSupabase.generateWithAI("campaign", business, input);
        if (res && res.data && res.data.feed) {
          if (res.usage) SFStore.setUsageFromServer(res.usage.plan, res.usage.used);
          else SFStore.logUsage("campaign");
          renderCampaign(res.data, true);
          A.refresh();
          A.toast("Campanha completa gerada por IA! Revise e agende.", "success");
          return;
        }
      } catch (err) {
        // Fallback elegante se a Edge Function ainda não foi atualizada com mode="campaign"
        console.warn("Campaign AI fallback:", err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = original;
      }
    }

    const localCamp = buildLocalCampaign(business, input);
    SFStore.logUsage("campaign");
    renderCampaign(localCamp, false);
    A.refresh();
    A.toast("Campanha completa montada! Revise e clique para agendar no Calendário.", "success");
  }

  function scheduleAllPieces() {
    if (!lastCampaign) return;
    const platform = SFStore.getSettings().defaultPlatform || "Instagram";
    const monday = A.startOfWeek(new Date());
    const schedule = [
      { offset: 1, type: "legenda", data: lastCampaign.feed },
      { offset: 2, type: "legenda", data: lastCampaign.stories },
      { offset: 3, type: "reels", data: lastCampaign.reels }
    ];
    schedule.forEach(function (item) {
      if (!item.data) return;
      SFStore.addPost({
        title: item.data.title || "Peça da campanha",
        content_type: item.type,
        platform: platform,
        status: "aprovado",
        scheduled_for: A.toISODate(A.addDays(monday, item.offset)),
        caption: item.data.caption || "",
        cta: item.data.cta || "",
        hashtags: item.data.hashtags || "",
        visual: item.data.visual || ""
      });
    });
    A.refresh();
    A.toast("As 3 peças da campanha foram agendadas (Terça, Quarta e Quinta)!", "success");
    window.location.hash = "calendario";
  }

  function renderCampaignView() {
    const biz = SFStore.getBusiness();
    const wrap = A.$("#camp-catalog-wrap");
    const pills = A.$("#camp-catalog-pills");
    const items = (biz && Array.isArray(biz.catalog)) ? biz.catalog : [];
    if (wrap && pills) {
      wrap.classList.toggle("hidden", !items.length);
      pills.innerHTML = items.map(function (it, idx) {
        return '<button type="button" class="biz-pill" data-camp-cat="' + idx + '">' + A.escapeHtml(it.name) + "</button>";
      }).join("");
    }
  }

  if (A.$("#campaign-form")) A.$("#campaign-form").addEventListener("submit", onCampaignSubmit);
  if (A.$("#campaign-schedule-all")) A.$("#campaign-schedule-all").addEventListener("click", scheduleAllPieces);
  if (A.$("#campaign-output")) {
    A.$("#campaign-output").addEventListener("click", function (e) {
      const inlineToggle = e.target.closest("[data-inline-edit]");
      if (inlineToggle) {
        const box = A.$('[data-inline-box="' + inlineToggle.dataset.inlineEdit + '"]');
        if (box) box.classList.toggle("hidden");
        return;
      }
      const inlineCancel = e.target.closest("[data-inline-cancel]");
      if (inlineCancel) {
        const box = A.$('[data-inline-box="' + inlineCancel.dataset.inlineCancel + '"]');
        if (box) box.classList.add("hidden");
        return;
      }
      const inlineSave = e.target.closest("[data-inline-save]");
      if (inlineSave && lastCampaign) {
        const key = inlineSave.dataset.inlineSave;
        const ta = A.$('[data-inline-text="' + key + '"]');
        if (ta && lastCampaign[key]) {
          lastCampaign[key].caption = ta.value.trim();
          renderCampaign(lastCampaign, false);
          A.toast("Peça '" + key.toUpperCase() + "' atualizada sem alterar as demais!", "success");
        }
        return;
      }
      const editBtn = e.target.closest("[data-edit-piece]");
      if (editBtn && lastCampaign) {
        const key = editBtn.dataset.editPiece;
        const d = lastCampaign[key];
        if (!d) return;
        A.openPostModal({
          title: d.title || "Peça da campanha",
          content_type: key === "reels" ? "reels" : "legenda",
          platform: SFStore.getSettings().defaultPlatform || "Instagram",
          status: "rascunho",
          caption: d.caption || "",
          cta: d.cta || "",
          hashtags: d.hashtags || "",
          visual: d.visual || ""
        });
        return;
      }
      const btn = e.target.closest("[data-copy-piece]");
      if (!btn || !lastCampaign) return;
      const d = lastCampaign[btn.dataset.copyPiece];
      if (!d) return;
      const text = [d.title, d.caption, d.cta ? "CTA: " + d.cta : "", d.hashtags || ""].filter(Boolean).join("\n\n");
      A.copyText(text, btn);
    });
  }
  if (A.$("#camp-catalog-pills")) {
    A.$("#camp-catalog-pills").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-camp-cat]");
      if (!btn) return;
      const biz = SFStore.getBusiness();
      const item = biz && biz.catalog && biz.catalog[Number(btn.dataset.campCat)];
      if (!item) return;
      if (A.$("#camp-product")) A.$("#camp-product").value = item.name;
      if (item.detail && A.$("#camp-notes")) A.$("#camp-notes").value = item.detail;
      A.toast('"' + item.name + '" carregado na campanha!', "success");
    });
  }

  A.onShow("campanha", renderCampaignView);
})();
