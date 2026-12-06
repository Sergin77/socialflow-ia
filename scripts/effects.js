/* =========================================================
   SocialFlow AI — Efeitos visuais interativos (effects.js)
   ---------------------------------------------------------
   1. Efeito Spotlight seguindo o cursor nos cards (.spot-card)
   2. Inclinação 3D suave na janela do Hero (#hero-tilt-card)
   3. Simulador interativo com 4 abas e digitação ao vivo
   ========================================================= */

(function () {
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Spotlight seguindo o mouse ---------- */
  if (!prefersReduced) {
    document.addEventListener("mousemove", function (e) {
      const card = e.target.closest && e.target.closest(".spot-card, .stat-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
      card.style.setProperty("--my", (e.clientY - rect.top) + "px");
    });
  }

  /* ---------- 1B. Scroll Reveal em cascata (Landing Page) ---------- */
  const revealTargets = document.querySelectorAll(
    ".bento-card, .steps .step, .plan-card, .faq-item, .cta-banner"
  );
  if (revealTargets.length && !prefersReduced && "IntersectionObserver" in window) {
    revealTargets.forEach(function (el, idx) {
      el.classList.add("reveal-on-scroll");
      el.style.transitionDelay = ((idx % 4) * 65) + "ms";
    });
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealTargets.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- 1C. Micro-pulso visual ao clicar em Copiar ---------- */
  document.addEventListener("click", function (e) {
    const btn = e.target.closest && e.target.closest(".btn-copy-inline, #caption-copy, #caption-copy-top, [data-reel-action='copy'], [data-copy-reply]");
    if (!btn) return;
    btn.classList.remove("btn-pulse-ok");
    void btn.offsetWidth;
    btn.classList.add("btn-pulse-ok");
    setTimeout(function () { btn.classList.remove("btn-pulse-ok"); }, 650);
  });

  /* ---------- 1D. Efeitos exclusivos da Página Inicial ---------- */
  if (document.body.classList.contains("landing")) {
    // Contagem dinâmica de segmentos derivada do catálogo único (Etapa A)
    const segCountEl = document.getElementById("home-segment-count");
    if (segCountEl && typeof DEMO_CONTENT !== "undefined" && Array.isArray(DEMO_CONTENT.niches)) {
      segCountEl.textContent = String(DEMO_CONTENT.niches.length);
    }
    // Barra de progresso luminosa no topo
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    // Botão flutuante "Voltar ao topo"
    const topBtn = document.createElement("button");
    topBtn.type = "button";
    topBtn.className = "back-to-top";
    topBtn.setAttribute("aria-label", "Voltar ao topo");
    topBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>';
    topBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
    document.body.appendChild(topBtn);

    // Scroll Spy no menu do topo
    const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
    const sections = navLinks
      .map(function (a) { return { link: a, el: document.querySelector(a.getAttribute("href")) }; })
      .filter(function (item) { return Boolean(item.el); });

    function onLandingScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      bar.style.width = pct + "%";
      topBtn.classList.toggle("visible", scrollTop > 420);

      let activeLink = null;
      const offset = scrollTop + 140;
      sections.forEach(function (s) {
        if (s.el.offsetTop <= offset) activeLink = s.link;
      });
      navLinks.forEach(function (a) { a.classList.toggle("is-active", a === activeLink); });
    }
    window.addEventListener("scroll", onLandingScroll, { passive: true });
    onLandingScroll();

    // Efeito magnético sutil nos CTAs principais
    if (!prefersReduced) {
      document.querySelectorAll(".hero-actions .btn-primary, .cta-banner .btn-primary").forEach(function (btn) {
        btn.addEventListener("mousemove", function (e) {
          const r = btn.getBoundingClientRect();
          const dx = ((e.clientX - r.left) / r.width - 0.5) * 7;
          const dy = ((e.clientY - r.top) / r.height - 0.5) * 5;
          btn.style.transform = "translate(" + dx.toFixed(1) + "px, " + (dy - 2).toFixed(1) + "px)";
        });
        btn.addEventListener("mouseleave", function () {
          btn.style.transform = "";
        });
      });
    }
  }

  /* ---------- 2. Tilt 3D suave no Showcase do Hero ---------- */
  const tiltCard = document.getElementById("hero-tilt-card");
  if (tiltCard && !prefersReduced) {
    tiltCard.addEventListener("mousemove", function (e) {
      const r = tiltCard.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tiltCard.style.transform = "rotateX(" + (-y * 3.2).toFixed(2) + "deg) rotateY(" + (x * 3.2).toFixed(2) + "deg)";
    });
    tiltCard.addEventListener("mouseleave", function () {
      tiltCard.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
  }

  /* ---------- 3. Simulador interativo da Página Inicial ---------- */
  const demoBox = document.getElementById("hero-demo-content");
  const tabBtns = document.querySelectorAll(".showcase-tab");
  if (!demoBox || !tabBtns.length) return;

  let typingTimer = null;

  function typeInto(el, text) {
    if (!el) return;
    clearInterval(typingTimer);
    if (prefersReduced) {
      el.textContent = text;
      return;
    }
    let i = 0;
    el.innerHTML = '<span class="typing-cursor"></span>';
    typingTimer = setInterval(function () {
      i += 3;
      if (i >= text.length) {
        el.textContent = text;
        clearInterval(typingTimer);
      } else {
        el.innerHTML = text.slice(0, i) + '<span class="typing-cursor"></span>';
      }
    }, 20);
  }

  function showDemo(key) {
    clearInterval(typingTimer);
    tabBtns.forEach(function (btn) {
      const active = btn.dataset.demo === key;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (key === "legenda") {
      demoBox.innerHTML =
        '<div class="demo-split">' +
          '<div class="demo-panel">' +
            '<p class="demo-eyebrow">Pedido do cliente</p>' +
            '<div class="demo-field"><span>Segmento:</span> <strong>Confeitaria e Doceria</strong></div>' +
            '<div class="demo-field"><span>Produto:</span> <strong>Bolo artesanal de pistache</strong></div>' +
            '<div class="demo-field is-accent"><strong>Instrução:</strong> "Avisar que abrimos encomendas para sexta-feira, retirada a partir das 15h."</div>' +
            '<p class="demo-live-flag"><i></i> Pesquisa na internet ativada</p>' +
          "</div>" +
          '<div class="demo-panel is-output">' +
            '<div class="demo-output-head">' +
              '<span class="demo-eyebrow accent">Resultado gerado por IA</span>' +
              '<span class="bento-chip">Instagram Feed</span>' +
            "</div>" +
            '<p class="demo-title">Recheio cremoso de pistache saindo da cozinha nesta sexta.</p>' +
            '<p class="demo-copy" id="typed-caption"></p>' +
            '<p class="demo-cta"><strong>CTA:</strong> Envie uma mensagem no WhatsApp da bio para reservar o seu.</p>' +
            '<p class="demo-tags">#confeitaria #bolodepistache #docesartesanais #encomendas</p>' +
            '<div class="bento-tags" style="margin-top:12px;">' +
              "<span>Copiar legenda</span><span>Agendar na próxima vaga</span><span>Criar Card PNG</span>" +
            "</div>" +
          "</div>" +
        "</div>";
      typeInto(
        document.getElementById("typed-caption"),
        "Massa fofinha, recheio equilibrado e acabamento feito na hora. Nossa fornada de sexta-feira está aberta com retirada a partir das 15h."
      );
    } else if (key === "reels") {
      demoBox.innerHTML =
        '<div class="demo-grid-3">' +
          '<div class="demo-panel is-accent-border">' +
            '<span class="demo-eyebrow accent">Cena 1 · 0–3s (Gancho)</span>' +
            '<p class="demo-title">"O segredo do recheio que não fica enjoativo"</p>' +
            '<p class="demo-copy">Close rápido na colher levantando o creme de pistache sob luz natural.</p>' +
          "</div>" +
          '<div class="demo-panel">' +
            '<span class="demo-eyebrow">Cena 2 · 4–20s (Bastidores)</span>' +
            '<p class="demo-title">Mostre a montagem em 3 cortes curtos</p>' +
            '<p class="demo-copy">Texto na tela: "Feito no dia, sem pressa e com pistache de verdade."</p>' +
          "</div>" +
          '<div class="demo-panel">' +
            '<span class="demo-eyebrow ok">Cena 3 · 21–30s (CTA)</span>' +
            '<p class="demo-title">Convite direto para encomenda</p>' +
            '<p class="demo-copy">"Quer garantir o de sexta? Comente QUERO que eu envio o cardápio."</p>' +
          "</div>" +
        "</div>";
    } else if (key === "card") {
      demoBox.innerHTML =
        '<div class="demo-split demo-card-split">' +
          '<div class="demo-art-card">' +
            '<span class="demo-art-badge">FEED 1080×1080 · PNG</span>' +
            "<h4>Encomendas de sexta abertas</h4>" +
            "<p>Bolo artesanal de pistache · Retirada a partir das 15h</p>" +
            "<small>@doceencanto.confeitaria</small>" +
          "</div>" +
          '<div class="demo-panel">' +
            '<p class="demo-title">Pronto para baixar em alta resolução</p>' +
            '<p class="demo-copy">Personalize com a cor da sua marca, escolha Feed ou Stories, adicione uma foto real do seu negócio e baixe o PNG na hora — 100% gratuito no navegador.</p>' +
            '<div class="bento-tags" style="margin-top:14px;">' +
              "<span>1080×1080 Feed</span><span>1080×1920 Stories</span><span>Upload de foto</span>" +
            "</div>" +
          "</div>" +
        "</div>";
    } else {
      demoBox.innerHTML =
        '<div class="demo-cal-grid">' +
          '<div class="demo-panel"><strong>Segunda</strong><span class="demo-cal-pill is-green">Bastidores · Publicado</span></div>' +
          '<div class="demo-panel"><strong>Terça</strong><span class="demo-cal-pill is-blue">Dica rápida · Agendado</span></div>' +
          '<div class="demo-panel is-accent-border"><strong>Quarta · hoje</strong><span class="demo-cal-pill is-purple">Bolo pistache · Pronto</span></div>' +
          '<div class="demo-panel"><strong>Quinta</strong><span class="demo-cal-pill is-blue">Stories enquete · Agendado</span></div>' +
          '<div class="demo-panel"><strong>Sexta</strong><span class="demo-cal-pill is-purple">Reels fornada · Ideia</span></div>' +
        "</div>";
    }
  }

  tabBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      showDemo(btn.dataset.demo);
    });
  });

  showDemo("legenda");
})();
