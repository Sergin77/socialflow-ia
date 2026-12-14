/* =========================================================
   SocialFlow AI — Histórico (history.js)
   Lista todos os conteúdos com busca e filtros.
   ========================================================= */

(function () {
  const A = SFApp;

  // Remove acentos e deixa minúsculo, para a busca achar "salao" e "Salão"
  function normalize(text) {
    return String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function renderHistory() {
    const all = SFStore.getPosts();
    const search = normalize(A.$("#hist-search").value.trim());
    const type = A.$("#hist-type").value;
    const status = A.$("#hist-status").value;
    const favOnly = Boolean(A.$("#hist-fav-only") && A.$("#hist-fav-only").checked);

    const filtered = all.filter(function (p) {
      const matchesSearch = !search || normalize(p.title + " " + p.caption + " " + p.hashtags).includes(search);
      const matchesType = !type || p.content_type === type;
      const matchesStatus = !status || p.status === status;
      const matchesFav = !favOnly || (typeof SFQuality !== "undefined" && SFQuality.isFavorite(p.id));
      return matchesSearch && matchesType && matchesStatus && matchesFav;
    });

    A.$("#hist-count").textContent = all.length
      ? "Mostrando " + filtered.length + " de " + all.length + " conteúdo(s)."
      : "";

    const list = A.$("#history-list");
    if (A.isLoadingRemote && A.isLoadingRemote()) {
      list.innerHTML = '<div class="empty-state">⏳ Carregando seus dados…</div>';
      return;
    }
    if (!all.length) {
      list.innerHTML =
        '<div class="empty-state">Nada salvo ainda.<br>' +
        'Gere uma <a href="#legendas">legenda</a>, ideias de <a href="#reels">Reels</a> ' +
        'ou carregue exemplos em <a href="#configuracoes">Configurações</a>.</div>';
      return;
    }
    if (!filtered.length) {
      list.innerHTML = '<div class="empty-state">Nenhum conteúdo encontrado com esses filtros.</div>';
      return;
    }
    list.innerHTML = filtered.map(function (p) {
      const isFav = typeof SFQuality !== "undefined" && SFQuality.isFavorite(p.id);
      const prevVer = typeof SFQuality !== "undefined" && SFQuality.getPreviousVersion ? SFQuality.getPreviousVersion(p.id) : null;
      const favBtn = '<button type="button" class="btn btn-ghost btn-sm fav-toggle-btn' + (isFav ? ' is-fav' : '') + '" data-fav-post="' + A.escapeHtml(p.id) + '" title="Favoritar">' + (isFav ? '⭐ Favorito' : '☆ Favoritar') + '</button>';
      const verBtn = prevVer
        ? '<button type="button" class="btn btn-ghost btn-sm" data-restore-ver="' + A.escapeHtml(p.id) + '" title="Restaurar versão anterior">↺ Versão anterior</button>'
        : '';
      return '<div class="hist-item-wrap">' + A.renderPostItem(p, { showDelete: true }) + '<div class="hist-fav-bar">' + verBtn + favBtn + '</div></div>';
    }).join("");
  }

  A.$("#hist-search").addEventListener("input", renderHistory);
  A.$("#hist-type").addEventListener("change", renderHistory);
  A.$("#hist-status").addEventListener("change", renderHistory);
  if (A.$("#hist-fav-only")) A.$("#hist-fav-only").addEventListener("change", renderHistory);
  if (A.$("#history-list")) {
    A.$("#history-list").addEventListener("click", function (e) {
      const verBtn = e.target.closest("[data-restore-ver]");
      if (verBtn && typeof SFQuality !== "undefined" && SFQuality.getPreviousVersion) {
        const prev = SFQuality.getPreviousVersion(verBtn.dataset.restoreVer);
        if (prev && SFStore.updatePost) {
          SFStore.updatePost(verBtn.dataset.restoreVer, { caption: prev.caption });
          renderHistory();
          A.toast("Versão anterior restaurada com sucesso!", "success");
        }
        return;
      }
      const btn = e.target.closest("[data-fav-post]");
      if (!btn || typeof SFQuality === "undefined") return;
      const nowFav = SFQuality.toggleFavorite(btn.dataset.favPost);
      renderHistory();
      A.toast(nowFav ? "Adicionado aos favoritos!" : "Removido dos favoritos.", "success");
    });
  }

  A.onShow("historico", renderHistory);
})();
