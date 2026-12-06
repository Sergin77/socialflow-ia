/* =========================================================
   SocialFlow AI — Contexto Empresarial Central (context.js)
   Fornece a memória unificada da empresa ativa para todos os
   geradores (Legendas, Reels, Campanhas, Calendário e Cards).
   ========================================================= */

const SFContext = (function () {
  function getActive() {
    if (typeof SFStore === "undefined") return null;
    return SFStore.getBusiness();
  }

  function renderBanner(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const biz = getActive();
    if (!biz) {
      el.innerHTML =
        '<div class="context-pill is-empty">' +
          '<span>Nenhuma empresa ativa.</span> ' +
          '<a href="#empresa">Cadastrar em Minha empresa →</a>' +
        "</div>";
      return;
    }
    const parts = [
      "<strong>" + SFApp.escapeHtml(biz.name) + "</strong>",
      SFApp.escapeHtml(SFApp.nicheLabel(biz.niche))
    ];
    if (biz.city) parts.push(SFApp.escapeHtml(biz.city));
    if (biz.hours) parts.push(SFApp.escapeHtml(biz.hours));
    if (biz.catalog && biz.catalog.length) parts.push(biz.catalog.length + " item(ns) no catálogo");

    el.innerHTML =
      '<div class="context-pill">' +
        '<span>Contexto usado: ' + parts.join(" · ") + "</span>" +
        '<a href="#empresa">Editar dados</a>' +
      "</div>";
  }

  return { getActive, renderBanner };
})();
