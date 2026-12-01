<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SocialFlow AI — Aplicação (demonstração)</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23715CF5'/%3E%3Cstop offset='100%25' stop-color='%2345B8F5'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='32' height='32' rx='8' fill='url(%23g)'/%3E%3Ctext x='16' y='22' text-anchor='middle' font-family='Arial,sans-serif' font-size='18' font-weight='bold' fill='%23fff'%3E%E2%89%8B%3C/text%3E%3C/svg%3E">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles/style.css">
  <script src="scripts/theme.js"></script>
</head>
<body class="app">

<div class="app-layout">

  <!-- ===================== MENU LATERAL ===================== -->
  <aside class="sidebar" id="sidebar" aria-label="Menu da aplicação">
    <a href="index.html" class="logo" title="Voltar para a página inicial">
      <span class="logo-icon" aria-hidden="true">≋</span>
      <span>SocialFlow <strong>AI</strong></span>
    </a>

    <ul class="nav-list">
      <li class="nav-section-label">Criação</li>
      <li><button class="nav-item" data-view="dashboard"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg></span>Dashboard</button></li>
      <li><button class="nav-item" data-view="legendas"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/></svg></span>Gerar legenda</button></li>
      <li><button class="nav-item" data-view="reels"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><polygon points="10 9 16 12 10 15 10 9"/></svg></span>Ideias para Reels</button></li>
      <li><button class="nav-item" data-view="card"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></span>Criar Card</button></li>
      <li><button class="nav-item" data-view="bio"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span>Gerador de Bio</button></li>
      <li class="nav-section-label">Organização</li>
      <li><button class="nav-item" data-view="calendario"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></span>Calendário</button></li>
      <li><button class="nav-item" data-view="respostas"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></span>Respostas rápidas</button></li>
      <li><button class="nav-item" data-view="historico"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></span>Histórico</button></li>
      <li class="nav-section-label">Conta</li>
      <li><button class="nav-item" data-view="empresa"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></span>Minha empresa</button></li>
      <li><button class="nav-item" data-view="configuracoes"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></span>Configurações</button></li>
    </ul>

    <div class="sidebar-footer">
      <div class="usage-box">
        <p><strong>Plano <span id="usage-plan">Free</span></strong> · <span id="usage-mode">simulado</span></p>
        <p class="muted"><span id="usage-text">0 de 5</span> gerações este mês</p>
        <div class="progress"><div class="progress-bar" id="usage-bar"></div></div>
      </div>
      <a href="login.html" class="sidebar-logout" id="logout-link">← Trocar conta / Sair</a>
    </div>
  </aside>

  <div class="overlay" id="overlay"></div>

  <!-- ===================== ÁREA PRINCIPAL ===================== -->
  <div class="main">
    <header class="topbar">
      <button class="btn btn-secondary btn-sm menu-toggle" id="menu-toggle" aria-label="Abrir menu">☰</button>
      <h1 id="page-title">Dashboard</h1>
      <button type="button" class="btn btn-secondary btn-sm" id="theme-toggle" aria-label="Mudar para tema claro"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="6.34" y1="17.66" x2="4.93" y2="19.07"/><line x1="19.07" y1="4.93" x2="17.66" y2="6.34"/></svg></button>
      <span class="business-chip" id="business-chip">Nenhuma empresa cadastrada</span>
    </header>

    <!-- ========== TELA: DASHBOARD ========== -->
    <section class="view" id="view-dashboard" data-title="Dashboard">
      <p class="view-intro">Resumo do seu marketing nesta semana.</p>

      <div class="card hidden" id="dash-no-business" style="border-color: var(--roxo);">
        <div class="card-header">
          <h2>👋 Primeiros passos para começar</h2>
          <span class="tag">Leva menos de 1 minuto</span>
        </div>
        <p class="muted" style="margin-bottom: 14px;">
          <strong>1.</strong> Cadastre os dados da sua empresa →
          <strong>2.</strong> Gere sua primeira legenda ou ideia de Reels →
          <strong>3.</strong> Organize no calendário.
        </p>
        <a href="#empresa" class="btn btn-primary btn-sm">1º passo: Cadastrar minha empresa →</a>
      </div>

      <div class="stats">
        <div class="stat-card">
          <div class="stat-head">
            <p class="stat-label">Conteúdos salvos</p>
            <span class="stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></span>
          </div>
          <p class="stat-value" id="stat-total">0</p>
        </div>
        <div class="stat-card">
          <div class="stat-head">
            <p class="stat-label">Agendados na semana</p>
            <span class="stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg></span>
          </div>
          <p class="stat-value" id="stat-week">0</p>
        </div>
        <div class="stat-card">
          <div class="stat-head">
            <p class="stat-label">Publicados</p>
            <span class="stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></span>
          </div>
          <p class="stat-value" id="stat-published">0</p>
        </div>
        <div class="stat-card">
          <div class="stat-head">
            <p class="stat-label">Gerações disponíveis</p>
            <span class="stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></span>
          </div>
          <p class="stat-value" id="stat-left">5</p>
        </div>
      </div>

      <div class="card spot-card">
        <div class="card-header">
          <h2>Ideias rápidas para postar hoje</h2>
          <span class="tag">1 clique para gerar</span>
        </div>
        <div class="quick-ideas" id="quick-ideas-list"></div>
      </div>

      <div class="card spot-card">
        <div class="card-header">
          <h2>Datas comemorativas do mês</h2>
          <span class="tag tag-blue" id="dates-month-tag">Calendário comercial</span>
        </div>
        <div class="quick-ideas" id="commemorative-dates-list"></div>
      </div>

      <div class="card spot-card">
        <div class="card-header"><h2>Atalhos rápidos</h2></div>
        <div class="shortcuts">
          <a href="#legendas" class="btn btn-primary btn-sm">Nova legenda com IA</a>
          <a href="#reels" class="btn btn-secondary btn-sm">Ideias para Reels</a>
          <a href="#card" class="btn btn-secondary btn-sm">Criar Card PNG</a>
          <a href="#calendario" class="btn btn-secondary btn-sm">Ver calendário</a>
          <a href="#empresa" class="btn btn-secondary btn-sm">Minha empresa</a>
        </div>
      </div>

      <div class="card spot-card">
        <div class="card-header">
          <h2>Itens recentes</h2>
          <a href="#historico" class="small">Ver histórico completo →</a>
        </div>
        <div class="item-list" id="recent-list"></div>
      </div>
    </section>

    <!-- ========== TELA: MINHA EMPRESA ========== -->
    <section class="view" id="view-empresa" data-title="Minha empresa">
      <p class="view-intro">Essas informações deixam os conteúdos mais adequados ao seu negócio.</p>

      <div class="notice">
        🔒 Use apenas dados <strong>fictícios ou públicos</strong> do negócio. Não coloque dados pessoais de clientes,
        senhas ou informações confidenciais. Nesta demonstração, tudo fica salvo apenas neste navegador.
      </div>

      <div class="biz-switcher" id="biz-switcher"></div>

      <form class="card" id="business-form" novalidate>
        <div class="form-grid">
          <div class="field">
            <label for="biz-name">Nome da empresa <span class="required">*</span></label>
            <input id="biz-name" name="name" maxlength="60" placeholder="Ex.: Barbearia do Centro">
            <span class="field-error" data-error-for="biz-name"></span>
          </div>

          <div class="field">
            <label for="biz-niche">Segmento <span class="required">*</span></label>
            <select id="biz-niche" name="niche">
              <option value="">Selecione…</option>
            </select>
            <span class="field-error" data-error-for="biz-niche"></span>
          </div>

          <div class="field">
            <label for="biz-audience">Público-alvo <span class="required">*</span></label>
            <input id="biz-audience" name="audience" maxlength="100" placeholder="Ex.: homens 20-40 anos do bairro">
            <span class="field-error" data-error-for="biz-audience"></span>
          </div>

          <div class="field">
            <label for="biz-tone">Tom de voz <span class="required">*</span></label>
            <select id="biz-tone" name="tone">
              <option value="">Selecione…</option>
            </select>
            <span class="field-error" data-error-for="biz-tone"></span>
          </div>

          <div class="field field-full">
            <label for="biz-description">Descrição do negócio</label>
            <textarea id="biz-description" name="description" maxlength="400"
              placeholder="Ex.: Barbearia com atendimento por horário marcado, ambiente climatizado e café cortesia."></textarea>
            <span class="field-hint"><span id="biz-desc-count">0</span>/400 caracteres · opcional</span>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary">Salvar empresa</button>
          <button type="button" class="btn btn-ghost" id="biz-fill-example">Preencher com exemplo</button>
          <button type="button" class="btn btn-danger hidden" id="biz-delete">🗑️ Excluir</button>
        </div>
      </form>
    </section>

    <!-- ========== TELA: GERADOR DE LEGENDAS ========== -->
    <section class="view" id="view-legendas" data-title="Gerar legenda">
      <p class="view-intro">Preencha os campos e receba um título, legenda, chamada para ação, hashtags e ideia visual.</p>

      <div class="notice notice-warning" id="caption-mode-notice">
        ⚠️ <strong>Modo demonstração:</strong> os textos são montados a partir de exemplos prontos.
        <strong>Não são gerados por inteligência artificial.</strong> Revise sempre antes de publicar.
      </div>

      <form class="card" id="caption-form" novalidate>
        <div class="form-grid">
          <div class="field">
            <label for="cap-niche">Segmento <span class="required">*</span></label>
            <select id="cap-niche" name="niche"><option value="">Selecione…</option></select>
            <span class="field-error" data-error-for="cap-niche"></span>
          </div>

          <div class="field">
            <label for="cap-product">Produto ou serviço <span class="required">*</span></label>
            <input id="cap-product" name="product" maxlength="60" placeholder="Ex.: corte degradê">
            <span class="field-error" data-error-for="cap-product"></span>
          </div>

          <div class="field">
            <label for="cap-goal">Objetivo <span class="required">*</span></label>
            <select id="cap-goal" name="goal"><option value="">Selecione…</option></select>
            <span class="field-error" data-error-for="cap-goal"></span>
          </div>

          <div class="field">
            <label for="cap-platform">Rede social <span class="required">*</span></label>
            <select id="cap-platform" name="platform"><option value="">Selecione…</option></select>
            <span class="field-hint" id="cap-platform-tip"></span>
            <span class="field-error" data-error-for="cap-platform"></span>
          </div>

          <div class="field">
            <label for="cap-tone">Tom <span class="required">*</span></label>
            <select id="cap-tone" name="tone"><option value="">Selecione…</option></select>
            <span class="field-error" data-error-for="cap-tone"></span>
          </div>

          <div class="field">
            <label for="cap-format">Formato <span class="required">*</span></label>
            <select id="cap-format" name="format"><option value="">Selecione…</option></select>
            <span class="field-error" data-error-for="cap-format"></span>
          </div>

          <div class="field">
            <label for="cap-length">Tamanho da legenda</label>
            <select id="cap-length" name="length">
              <option value="curta">Curta (direta ao ponto)</option>
              <option value="media" selected>Média (equilibrada)</option>
              <option value="detalhada">Detalhada (mais completa)</option>
            </select>
          </div>

          <div class="field field-full">
            <label for="cap-notes">O que você quer pedir para a IA? (opcional)</label>
            <textarea id="cap-notes" name="notes" rows="3" maxlength="500"
              placeholder="Ex.: falar do novo bolo de pistache, avisar que temos horários livres na quinta à tarde, usar um tom acolhedor para clientes do bairro…"></textarea>
            <span class="field-hint">Quanto mais específico você for (tema, diferencial, público, horário ou estilo), mais a IA adapta o texto ao seu pedido.</span>
          </div>

          <div class="field field-full">
            <label class="checkbox-field" for="cap-web-search">
              <input type="checkbox" id="cap-web-search" name="useWebSearch" checked>
              <span>Pesquisar na internet antes de escrever (tendências, dúvidas reais e contexto atual)</span>
            </label>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary">✨ Gerar demonstração</button>
        </div>
      </form>

      <div class="card hidden" id="caption-result">
        <div class="card-header">
          <h2 id="caption-result-title">Resultado demonstrativo</h2>
          <div class="card-header-actions">
            <span class="tag">Simulado · não é IA</span>
            <button type="button" class="btn btn-secondary btn-sm" id="caption-copy-top">📋 Copiar tudo</button>
          </div>
        </div>
        <div class="result-layout">
          <div id="caption-output"></div>
          <aside class="ig-preview" id="caption-preview" aria-label="Prévia do post"></aside>
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" id="caption-copy">📋 Copiar</button>
          <a class="btn btn-secondary" id="caption-whatsapp" href="#" target="_blank" rel="noopener noreferrer">📲 WhatsApp</a>
          <button type="button" class="btn btn-primary" id="caption-schedule">📅 Agendar na próxima vaga</button>
          <button type="button" class="btn btn-secondary" id="caption-make-card">🎨 Criar Card</button>
          <button type="button" class="btn btn-secondary" id="caption-save">✏️ Editar e salvar</button>
          <button type="button" class="btn btn-ghost" id="caption-again">🔄 Outra versão</button>
          <button type="button" class="btn btn-ghost" id="caption-shorter">✂️ Mais curta</button>
          <button type="button" class="btn btn-ghost" id="caption-sales">🎯 Mais vendedora</button>
          <button type="button" class="btn btn-ghost" id="caption-tip">💡 Modo Dica</button>
          <button type="button" class="btn btn-ghost" id="caption-behind">🎬 Bastidores</button>
        </div>
      </div>
    </section>

    <!-- ========== TELA: IDEIAS PARA REELS ========== -->
    <section class="view" id="view-reels" data-title="Ideias para Reels">
      <p class="view-intro">Receba 5 ideias de vídeos curtos com gancho, roteiro em cenas, texto na tela, legenda e chamada para ação.</p>

      <div class="notice notice-warning" id="reels-mode-notice">
        ⚠️ <strong>Modo demonstração:</strong> ideias montadas a partir de modelos prontos, não geradas por IA.
      </div>

      <form class="card" id="reels-form" novalidate>
        <div class="form-grid">
          <div class="field">
            <label for="reel-niche">Segmento <span class="required">*</span></label>
            <select id="reel-niche" name="niche"><option value="">Selecione…</option></select>
            <span class="field-error" data-error-for="reel-niche"></span>
          </div>
          <div class="field">
            <label for="reel-goal">Objetivo <span class="required">*</span></label>
            <select id="reel-goal" name="goal"><option value="">Selecione…</option></select>
            <span class="field-error" data-error-for="reel-goal"></span>
          </div>
          <div class="field field-full">
            <label for="reel-product">Produto ou serviço em destaque <span class="required">*</span></label>
            <input id="reel-product" name="product" maxlength="60" placeholder="Ex.: hidratação capilar">
            <span class="field-error" data-error-for="reel-product"></span>
          </div>
          <div class="field field-full">
            <label for="reel-notes">O que você quer pedir para a IA? (opcional)</label>
            <textarea id="reel-notes" name="notes" rows="3" maxlength="500"
              placeholder="Ex.: mostrar bastidores da equipe, responder a dúvida mais comum dos clientes, foco em agendamentos para o fim de semana…"></textarea>
            <span class="field-hint">A IA usa essas instruções como prioridade para montar os 5 roteiros.</span>
          </div>

          <div class="field field-full">
            <label class="checkbox-field" for="reel-web-search">
              <input type="checkbox" id="reel-web-search" name="useWebSearch" checked>
              <span>Pesquisar na internet antes de criar os roteiros (tendências e dúvidas atuais do segmento)</span>
            </label>
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">🎬 Gerar 5 ideias</button>
        </div>
      </form>

      <div class="hidden" id="reels-result">
        <div class="card-header">
          <h2 id="reels-result-title">Ideias demonstrativas</h2>
          <span class="tag">Simulado · não é IA</span>
        </div>
        <div id="reels-output"></div>
      </div>
    </section>

    <!-- ========== TELA: CRIAR CARD (CANVAS) ========== -->
    <section class="view" id="view-card" data-title="Criar Card">
      <p class="view-intro">Monte uma arte para Feed (1080×1080) ou Stories (1080×1920) com as cores da marca ou com uma foto do seu negócio — 100% gratuito no navegador.</p>

      <div class="card card-maker-layout">
        <form id="card-maker-form" novalidate>
          <div class="form-grid" style="grid-template-columns: 1fr;">
            <div class="field">
              <label>Formato</label>
              <input type="hidden" id="card-format" value="feed">
              <div class="tabs" id="card-format-tabs" style="margin-bottom: 0;">
                <button type="button" class="tab active" data-format="feed">Feed (1:1)</button>
                <button type="button" class="tab" data-format="stories">Stories (9:16)</button>
              </div>
            </div>
            <div class="field">
              <label for="card-title">Título principal</label>
              <input id="card-title" maxlength="80" placeholder="Ex.: Visual renovado em 40 min">
            </div>
            <div class="field">
              <label for="card-subtitle">Chamada / subtítulo</label>
              <input id="card-subtitle" maxlength="100" placeholder="Ex.: Agende pelo link da bio">
            </div>
            <div class="field">
              <label for="card-brand">Nome da empresa no rodapé</label>
              <input id="card-brand" maxlength="40" placeholder="Ex.: Barbearia do Centro">
            </div>
            <div class="field">
              <label>Estilo de fundo</label>
              <input type="hidden" id="card-theme" value="brand">
              <div class="theme-swatches" id="card-swatches">
                <button type="button" class="theme-swatch active" data-theme="brand">
                  <span class="swatch-dot" style="background: linear-gradient(135deg, #715CF5, #45B8F5);"></span>
                  Roxo &amp; Azul
                </button>
                <button type="button" class="theme-swatch" data-theme="navy">
                  <span class="swatch-dot" style="background: linear-gradient(135deg, #10172A, #1E293B);"></span>
                  Azul-marinho
                </button>
                <button type="button" class="theme-swatch" data-theme="purple">
                  <span class="swatch-dot" style="background: linear-gradient(135deg, #5A46D6, #10172A);"></span>
                  Roxo vibrante
                </button>
                <label class="theme-swatch" data-theme="custom" style="gap: 8px;">
                  <input type="color" id="card-custom-color" value="#E11D48" aria-label="Escolher cor da marca" style="width: 22px; height: 22px; padding: 0; border: none; background: transparent; cursor: pointer;">
                  Sua cor
                </label>
              </div>
            </div>
            <div class="field">
              <label for="card-photo">Foto de fundo (opcional)</label>
              <div class="file-upload-row">
                <label for="card-photo" class="btn btn-secondary btn-sm file-upload-label">📷 Escolher foto</label>
                <span class="small muted file-upload-name" id="card-photo-name">Nenhuma foto selecionada</span>
                <input type="file" id="card-photo" accept="image/*" class="file-input-hidden">
              </div>
              <span class="field-hint">A foto fica só no seu aparelho e nunca é enviada para a internet.</span>
            </div>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-primary" id="card-download">⬇️ Baixar PNG (1080×1080)</button>
            <button type="button" class="btn btn-ghost" id="card-clear-photo">Remover foto</button>
          </div>
        </form>

        <div class="card-canvas-wrap">
          <canvas id="card-canvas" width="1080" height="1080"></canvas>
          <p class="small muted" id="card-size-label">Prévia ao vivo em 1080×1080 (formato feed Instagram).</p>
        </div>
      </div>
    </section>

    <!-- ========== TELA: GERADOR DE BIO ========== -->
    <section class="view" id="view-bio" data-title="Gerador de Bio">
      <p class="view-intro">Monte 3 opções de Bio prontas para o Instagram (até 150 caracteres) ou WhatsApp Business (até 250 caracteres).</p>

      <form class="card" id="bio-form" novalidate>
        <div class="form-grid">
          <div class="field">
            <label for="bio-channel">Onde vai usar?</label>
            <select id="bio-channel">
              <option value="instagram">Instagram (máx. 150 caracteres)</option>
              <option value="whatsapp">WhatsApp Business (máx. 250 caracteres)</option>
            </select>
          </div>
          <div class="field">
            <label for="bio-city">Cidade ou bairro (opcional)</label>
            <input id="bio-city" maxlength="50" placeholder="Ex.: Centro · Curitiba">
          </div>
          <div class="field field-full">
            <label for="bio-diff">Seu diferencial principal</label>
            <input id="bio-diff" maxlength="100" placeholder="Ex.: Bolos artesanais sob encomenda feitos no dia">
          </div>
          <div class="field field-full">
            <label for="bio-cta">Chamada para ação (CTA)</label>
            <input id="bio-cta" maxlength="70" placeholder="Ex.: Peça ou agende pelo WhatsApp" value="Agende ou peça pelo link abaixo">
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">Gerar 3 opções de Bio</button>
        </div>
      </form>

      <div class="hidden" id="bio-result">
        <div class="card-header">
          <h2>Opções prontas para copiar</h2>
          <span class="tag">Editáveis com contador ao vivo</span>
        </div>
        <div id="bio-output"></div>
      </div>
    </section>

    <!-- ========== TELA: RESPOSTAS RÁPIDAS (DM / COMENTÁRIOS) ========== -->
    <section class="view" id="view-respostas" data-title="Respostas rápidas">
      <p class="view-intro">Modelos prontos para responder mensagens (DM) e comentários no Instagram com o tom da sua empresa.</p>

      <div class="notice">
        💡 Preencha os colchetes como <strong>[seu horário]</strong> ou <strong>[seu endereço]</strong> antes de enviar ao cliente.
      </div>

      <div class="item-list" id="replies-list"></div>
    </section>

    <!-- ========== TELA: CALENDÁRIO ========== -->
    <section class="view" id="view-calendario" data-title="Calendário editorial">
      <p class="view-intro">Organize suas publicações da semana. Clique em um item para editar ou mudar o status.</p>

      <div class="card">
        <div class="card-header">
          <div class="week-nav">
            <button class="btn btn-secondary btn-sm" id="week-prev" aria-label="Semana anterior">←</button>
            <button class="btn btn-secondary btn-sm" id="week-today">Hoje</button>
            <button class="btn btn-secondary btn-sm" id="week-next" aria-label="Próxima semana">→</button>
            <strong id="week-label"></strong>
          </div>
          <div class="card-header-actions">
            <div class="tabs" style="margin-bottom: 0;" role="tablist" aria-label="Visualização do calendário">
              <button type="button" class="tab active" id="cal-mode-week">Semana</button>
              <button type="button" class="tab" id="cal-mode-month">Mês</button>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="week-copy">📋 Copiar</button>
            <button type="button" class="btn btn-secondary btn-sm" id="week-download">⬇️ Baixar .txt</button>
            <button type="button" class="btn btn-secondary btn-sm" id="week-download-csv">📊 Baixar .csv</button>
          </div>
        </div>

        <!-- Planejar a semana inteira (7 dias com IA ou demonstração) -->
        <form id="week-plan-form" novalidate style="margin-bottom: 18px;">
          <div class="toolbar" style="margin-bottom: 10px;">
            <div class="field">
              <input id="week-product" maxlength="60" placeholder="Produto/serviço foco da semana (ex.: bolo de pistache)" aria-label="Produto ou serviço da semana">
              <span class="field-error" data-error-for="week-product"></span>
            </div>
            <div class="field">
              <select id="week-goal" aria-label="Objetivo da semana"></select>
              <span class="field-error" data-error-for="week-goal"></span>
            </div>
            <div class="field">
              <button type="submit" class="btn btn-primary btn-sm">Montar semana (7 dias)</button>
            </div>
          </div>
          <div class="form-grid" style="grid-template-columns: 1fr auto; align-items: center; gap: 10px;">
            <div class="field">
              <input id="week-notes" maxlength="260" placeholder="Instrução opcional para a semana (ex.: foco em encomendas de sexta e bastidores)" aria-label="Instrução opcional para a semana">
            </div>
            <label class="checkbox-field" for="week-web-search" style="padding: 8px 12px; font-size: 0.82rem;">
              <input type="checkbox" id="week-web-search" checked>
              <span>Pesquisar tendências na web</span>
            </label>
          </div>
        </form>

        <div class="legend">
          <span class="tag status-ideia">Ideia</span>
          <span class="tag status-rascunho">Rascunho</span>
          <span class="tag status-aprovado">Aprovado</span>
          <span class="tag status-publicado">Publicado</span>
        </div>

        <div class="calendar-week" id="calendar-week"></div>
      </div>
    </section>

    <!-- ========== TELA: HISTÓRICO ========== -->
    <section class="view" id="view-historico" data-title="Histórico">
      <p class="view-intro">Todos os conteúdos salvos. Busque, filtre, edite, copie ou exclua.</p>

      <div class="card">
        <div class="toolbar">
          <input type="search" id="hist-search" placeholder="🔍 Buscar por título ou texto…" aria-label="Buscar">
          <select id="hist-type" aria-label="Filtrar por tipo">
            <option value="">Todos os tipos</option>
            <option value="legenda">Legendas</option>
            <option value="reels">Reels</option>
            <option value="calendario">Planejamento</option>
          </select>
          <select id="hist-status" aria-label="Filtrar por status">
            <option value="">Todos os status</option>
          </select>
        </div>
        <p class="small muted" id="hist-count"></p>
        <div class="item-list" id="history-list"></div>
      </div>
    </section>

    <!-- ========== TELA: CONFIGURAÇÕES ========== -->
    <section class="view" id="view-configuracoes" data-title="Configurações">
      <p class="view-intro">Preferências da demonstração e plano simulado.</p>

      <form class="card" id="settings-form" novalidate>
        <div class="card-header"><h2>Preferências</h2></div>
        <div class="form-grid">
          <div class="field">
            <label for="set-name">Como podemos te chamar?</label>
            <input id="set-name" maxlength="40" placeholder="Ex.: Ana">
          </div>
          <div class="field">
            <label for="set-platform">Rede social padrão</label>
            <select id="set-platform"></select>
          </div>
          <div class="field">
            <label for="set-plan">Plano (simulado)</label>
            <select id="set-plan"></select>
            <span class="field-hint">Apenas para testar limites. Nenhuma cobrança é feita.</span>
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">Salvar preferências</button>
        </div>
      </form>

      <div class="card">
        <div class="card-header"><h2>Dados da demonstração</h2></div>
        <p class="muted">
          Os dados ficam guardados no <strong>armazenamento local do navegador</strong> (localStorage).
          Isso <strong>não é um banco de dados seguro</strong>: qualquer pessoa com acesso a este computador pode vê-los,
          e eles somem se você limpar os dados do navegador.
        </p>
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" id="set-load-demo">📥 Carregar exemplos</button>
          <button type="button" class="btn btn-secondary" id="set-reset-usage">🔁 Zerar contador de gerações</button>
          <button type="button" class="btn btn-danger" id="set-clear">🗑️ Apagar todos os dados</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h2>Privacidade e responsabilidade</h2></div>
        <p class="muted">
          • <strong>Revisão humana:</strong> conteúdos gerados por IA devem ser revisados antes da publicação. Você é responsável por conferir preços, ofertas e informações do seu negócio.<br>
          • <strong>Privacidade:</strong> não envie dados pessoais de clientes, senhas ou informações confidenciais nos formulários.<br>
          • <strong>Seus dados:</strong> você pode editar sua empresa, excluir conteúdos no Histórico ou apagar seus dados pelo botão acima.
        </p>
      </div>
    </section>
  </div>
</div>

<!-- ===================== JANELA DE EDIÇÃO (MODAL) ===================== -->
<div class="modal-backdrop" id="post-modal" role="dialog" aria-modal="true" aria-labelledby="post-modal-title">
  <form class="modal" id="post-form" novalidate>
    <h2 id="post-modal-title">Editar conteúdo</h2>
    <input type="hidden" id="post-id">
    <div class="form-grid">
      <div class="field field-full">
        <label for="post-title">Título <span class="required">*</span></label>
        <input id="post-title" maxlength="100">
        <span class="field-error" data-error-for="post-title"></span>
      </div>
      <div class="field">
        <label for="post-type">Tipo</label>
        <select id="post-type">
          <option value="legenda">Legenda</option>
          <option value="reels">Reels</option>
          <option value="calendario">Planejamento</option>
        </select>
      </div>
      <div class="field">
        <label for="post-platform">Rede social</label>
        <select id="post-platform"></select>
      </div>
      <div class="field">
        <label for="post-status">Status</label>
        <select id="post-status"></select>
      </div>
      <div class="field">
        <label for="post-date">Data no calendário</label>
        <input type="date" id="post-date">
        <span class="field-hint">Deixe vazio para não agendar.</span>
      </div>
      <div class="field field-full">
        <label for="post-caption">Texto / legenda <span class="required">*</span></label>
        <textarea id="post-caption" rows="6" maxlength="3000"></textarea>
        <span class="field-error" data-error-for="post-caption"></span>
      </div>
      <div class="field field-full">
        <label for="post-cta">Chamada para ação</label>
        <input id="post-cta" maxlength="150">
      </div>
      <div class="field field-full">
        <label for="post-hashtags">Hashtags</label>
        <input id="post-hashtags" maxlength="300">
      </div>
      <div class="field field-full">
        <label for="post-visual">Ideia visual</label>
        <input id="post-visual" maxlength="300">
      </div>
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn-primary">Salvar</button>
      <button type="button" class="btn btn-ghost" id="post-cancel">Cancelar</button>
      <button type="button" class="btn btn-danger hidden" id="post-delete">Excluir</button>
    </div>
  </form>
</div>

<!-- Mensagens rápidas aparecem aqui -->
<div class="toast-container" id="toast-container" aria-live="polite"></div>

<!-- ===================== SCRIPTS =====================
     A ordem importa: primeiro os dados, depois o armazenamento,
     depois o "cérebro" do app e, por fim, cada tela. -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="data/demo-content.js"></script>
<script src="scripts/storage.js"></script>
<script src="scripts/supabase-config.js"></script>
<script src="scripts/supabase-client.js"></script>
<script src="scripts/app.js"></script>
<script src="scripts/dashboard.js"></script>
<script src="scripts/generator.js"></script>
<script src="scripts/calendar.js"></script>
<script src="scripts/history.js"></script>
<script src="scripts/cardmaker.js"></script>
<script src="scripts/bio.js"></script>
<script src="scripts/replies.js"></script>
<script src="scripts/effects.js"></script>
</body>
</html>
