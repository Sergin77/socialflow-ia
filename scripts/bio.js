/* =========================================================
   SocialFlow AI — Gerador de Bio (bio.js)
   Gera 3 opções de Bio (Profissional, Direta para Vendas e
   Acolhedora) para Instagram (150 chars) ou WhatsApp Business
   (250 chars), com edição ao vivo e contador de caracteres.
   ========================================================= */

(function () {
  const A = SFApp;

  function trimToLimit(text, limit) {
    if (text.length <= limit) return text;
    return text.slice(0, limit - 1).trim() + "…";
  }

  function buildBios(opts) {
    const biz = SFStore.getBusiness();
    const nicheObj = DEMO_CONTENT.niches.find(function (n) {
      return biz && n.id === biz.niche;
    });
    const name = (biz && biz.name) || "Seu Negócio";
    const segment = (nicheObj && nicheObj.label) || "Negócio local";
    const diff = (opts.differential || "Atendimento caprichado e sob medida").replace(/(resultado garantido|100% garantido|milagre)/gi, "").trim();
    const city = opts.city;
    const cta = opts.cta || "Chame no link abaixo";
    const CHANNEL_LIMITS = { instagram: 150, tiktok: 80, whatsapp: 139 };
    const limit = CHANNEL_LIMITS[opts.channel] || 150;

    if (opts.channel === "whatsapp") {
      return [
        {
          style: "Profissional",
          text: trimToLimit(
            name + " — " + segment + ".\n" +
            diff + (city ? " | " + city : "") + ".\n" +
            cta + ".",
            limit
          )
        },
        {
          style: "Direta para vendas",
          text: trimToLimit(
            segment + " · " + diff + "\n" +
            (city ? "Atendimento em " + city + ".\n" : "") +
            "Horários e pedidos: " + cta + ".",
            limit
          )
        },
        {
          style: "Acolhedora",
          text: trimToLimit(
            "Olá! Somos a " + name + ".\n" +
            diff + (city ? " em " + city : "") + ".\n" +
            "Será um prazer atender você — " + cta.toLowerCase() + ".",
            limit
          )
        }
      ];
    }

    // Instagram (máximo 150 caracteres)
    return [
      {
        style: "Profissional",
        text: trimToLimit(
          segment + "\n" +
          diff + "\n" +
          (city ? city + "\n" : "") +
          cta + " ↓",
          limit
        )
      },
      {
        style: "Direta para vendas",
        text: trimToLimit(
          diff + "\n" +
          (city ? "📍 " + city + "\n" : "") +
          "👇 " + cta,
          limit
        )
      },
      {
        style: "Acolhedora",
        text: trimToLimit(
          name + " · " + segment + "\n" +
          diff + (city ? " · " + city : "") + "\n" +
          cta + " ↓",
          limit
        )
      }
    ];
  }

  function renderBios(items, limit) {
    const out = A.$("#bio-output");
    const box = A.$("#bio-result");
    if (!out || !box) return;

    out.innerHTML = items.map(function (item, idx) {
      const len = item.text.length;
      const over = len > limit;
      return (
        '<article class="reel-card spot-card">' +
          '<div class="result-block-head" style="margin-bottom: 10px;">' +
            '<strong>' + (idx + 1) + ". Opção " + A.escapeHtml(item.style) + "</strong>" +
            '<span class="tag bio-count' + (over ? " is-over" : "") + '" data-bio-count="' + idx + '">' + len + "/" + limit + " caracteres</span>" +
          "</div>" +
          '<textarea class="bio-editor" data-bio-index="' + idx + '" data-bio-limit="' + limit + '" rows="4">' + A.escapeHtml(item.text) + "</textarea>" +
          '<div class="item-actions">' +
            '<button type="button" class="btn btn-primary btn-sm btn-copy-inline" data-copy-bio="' + idx + '">Copiar Bio</button>' +
          "</div>" +
        "</article>"
      );
    }).join("");

    box.classList.remove("hidden");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function onBioSubmit(event) {
    event.preventDefault();
    const channel = A.$("#bio-channel") ? A.$("#bio-channel").value : "instagram";
    const limit = channel === "whatsapp" ? 250 : 150;
    const items = buildBios({
      channel: channel,
      differential: A.$("#bio-diff") ? A.$("#bio-diff").value.trim() : "",
      city: A.$("#bio-city") ? A.$("#bio-city").value.trim() : "",
      cta: A.$("#bio-cta") ? A.$("#bio-cta").value.trim() : ""
    });
    renderBios(items, limit);
    A.toast("3 opções de Bio prontas! Edite se quiser e copie com 1 clique.", "success");
  }

  const form = A.$("#bio-form");
  if (form) form.addEventListener("submit", onBioSubmit);

  const output = A.$("#bio-output");
  if (output) {
    output.addEventListener("input", function (e) {
      const ta = e.target.closest(".bio-editor");
      if (!ta) return;
      const idx = ta.dataset.bioIndex;
      const limit = Number(ta.dataset.bioLimit || 150);
      const badge = output.querySelector('[data-bio-count="' + idx + '"]');
      if (badge) {
        const len = ta.value.length;
        badge.textContent = len + "/" + limit + " caracteres";
        badge.classList.toggle("is-over", len > limit);
      }
    });

    output.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-copy-bio]");
      if (!btn) return;
      const idx = btn.dataset.copyBio;
      const ta = output.querySelector('[data-bio-index="' + idx + '"]');
      if (ta) A.copyText(ta.value, btn);
    });
  }

  A.onShow("bio", function () {
    const biz = SFStore.getBusiness();
    const diffInput = A.$("#bio-diff");
    if (biz && biz.description && diffInput && !diffInput.value) {
      diffInput.value = biz.description.slice(0, 90);
    }
  });
})();
