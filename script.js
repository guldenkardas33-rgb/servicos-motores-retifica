/* ============================================================
   RETÍFICA DE MOTORES ITAGUAÇU — script.js
   Vanilla JS, sem dependências, modular por feature.
   Filosofia: se o JS falhar, o site ainda funciona.
   ============================================================ */

'use strict';

/* ============================================================
   1. HEADER — estado "rolado" ao scroll
   ============================================================ */
(function headerRolado() {
  const header = document.querySelector('.header');
  if (!header) return;

  const aoRolar = () => {
    header.classList.toggle('header--rolado', window.scrollY > 30);
  };

  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar(); // aplica estado inicial
})();


/* ============================================================
   2. MENU MOBILE — abrir/fechar + fechar ao clicar em link
   ============================================================ */
(function menuMobile() {
  const hamburger = document.querySelector('.hamburger');
  const menu      = document.querySelector('.mobile-menu');
  if (!hamburger || !menu) return;

  const abrir  = () => {
    hamburger.classList.add('ativo');
    menu.classList.add('aberto');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; // trava scroll
  };

  const fechar = () => {
    hamburger.classList.remove('ativo');
    menu.classList.remove('aberto');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  const toggle = () => {
    menu.classList.contains('aberto') ? fechar() : abrir();
  };

  hamburger.addEventListener('click', toggle);

  // Fecha ao clicar em qualquer link do menu
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', fechar);
  });

  // Fecha ao apertar ESC
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('aberto')) fechar();
  });

  // Fecha ao redimensionar para desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && menu.classList.contains('aberto')) fechar();
  });
})();


/* ============================================================
   3. SCROLL SUAVE para âncoras internas (com compensação do header)
   ============================================================ */
(function scrollSuave() {
  const links = document.querySelectorAll('a[href^="#"]');
  const header = document.querySelector('.header');
  const alturaHeader = header ? header.offsetHeight : 78;

  links.forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;

      const alvo = document.querySelector(href);
      if (!alvo) return;

      e.preventDefault();
      const topo = alvo.getBoundingClientRect().top + window.scrollY - alturaHeader + 1;

      window.scrollTo({ top: topo, behavior: 'smooth' });

      // Atualiza URL sem pular (para compartilhar link)
      if (history.replaceState) history.replaceState(null, '', href);
    });
  });
})();


/* ============================================================
   4. FAQ — acordeão acessível (só um aberto por vez)
   ============================================================ */
(function faqAcordeao() {
  const itens = document.querySelectorAll('.faq__item');
  if (!itens.length) return;

  itens.forEach(item => {
    const pergunta = item.querySelector('.faq__pergunta');
    if (!pergunta) return;

    pergunta.setAttribute('aria-expanded', 'false');

    pergunta.addEventListener('click', () => {
      const jaAberto = item.classList.contains('aberto');

      // Fecha todos
      itens.forEach(i => {
        i.classList.remove('aberto');
        const p = i.querySelector('.faq__pergunta');
        if (p) p.setAttribute('aria-expanded', 'false');
      });

      // Abre o clicado (se não estava aberto)
      if (!jaAberto) {
        item.classList.add('aberto');
        pergunta.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();


/* ============================================================
   5. CONTADOR ANIMADO — dispara quando entra na viewport
   ============================================================ */
(function contadorAnimado() {
  const contadores = document.querySelectorAll('[data-contador]');
  if (!contadores.length || !('IntersectionObserver' in window)) {
    // fallback: mostra valor final direto
    contadores.forEach(c => c.textContent = c.dataset.contador);
    return;
  }

  const animar = (el) => {
    const alvo    = parseInt(el.dataset.contador, 10) || 0;
    const sufixo  = el.dataset.sufixo || '';
    const duracao = 1800; // ms
    const inicio  = performance.now();

    const passo = (agora) => {
      const progresso = Math.min((agora - inicio) / duracao, 1);
      // easeOutCubic para desacelerar no final
      const eased = 1 - Math.pow(1 - progresso, 3);
      el.textContent = Math.floor(eased * alvo) + sufixo;

      if (progresso < 1) requestAnimationFrame(passo);
      else el.textContent = alvo + sufixo;
    };

    requestAnimationFrame(passo);
  };

  const observer = new IntersectionObserver((entradas, obs) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        animar(entrada.target);
        obs.unobserve(entrada.target); // anima só uma vez
      }
    });
  }, { threshold: 0.4 });

  contadores.forEach(c => observer.observe(c));
})();


/* ============================================================
   6. REVELAR AO SCROLL — animação de entrada dos blocos
   ============================================================ */
(function revelarAoScroll() {
  const elementos = document.querySelectorAll('.revelar');
  if (!elementos.length) return;

  if (!('IntersectionObserver' in window)) {
    elementos.forEach(el => el.classList.add('visivel'));
    return;
  }

  const observer = new IntersectionObserver((entradas, obs) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visivel');
        obs.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  elementos.forEach(el => observer.observe(el));
})();


/* ============================================================
   7. MODAL POLÍTICA DE PRIVACIDADE
   ============================================================ */
(function modalPrivacidade() {
  const modal   = document.getElementById('modal-privacidade');
  if (!modal) return;

  const gatilhos = document.querySelectorAll('[data-abrir-privacidade]');
  const fecharBtn = modal.querySelector('.modal__fechar');
  const ultimoFoco = { el: null };

  const abrir = (e) => {
    if (e) e.preventDefault();
    ultimoFoco.el = document.activeElement;
    modal.classList.add('aberto');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    // foco no botão fechar (acessibilidade)
    if (fecharBtn) fecharBtn.focus();
  };

  const fechar = () => {
    modal.classList.remove('aberto');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (ultimoFoco.el) ultimoFoco.el.focus();
  };

  gatilhos.forEach(g => g.addEventListener('click', abrir));
  if (fecharBtn) fecharBtn.addEventListener('click', fechar);

  // Fecha ao clicar no backdrop
  modal.addEventListener('click', (e) => {
    if (e.target === modal) fechar();
  });

  // Fecha com ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('aberto')) fechar();
  });

  // Trap de foco dentro do modal (acessibilidade)
  modal.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;

    const focaveis = modal.querySelectorAll(
      'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])'
    );
    if (!focaveis.length) return;

    const primeiro = focaveis[0];
    const ultimo   = focaveis[focaveis.length - 1];

    if (e.shiftKey && document.activeElement === primeiro) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primeiro.focus();
    }
  });
})();


/* ============================================================
   8. ANO ATUAL NO FOOTER (evita manutenção manual)
   ============================================================ */
(function anoAtual() {
  const alvo = document.getElementById('ano-atual');
  if (alvo) alvo.textContent = new Date().getFullYear();
})();


/* ============================================================
   9. DESTAQUE DO LINK ATIVO NA NAV (scroll spy simples)
   ============================================================ */
(function scrollSpy() {
  const links = document.querySelectorAll('.nav__link[href^="#"]');
  if (!links.length) return;

  const secoes = Array.from(links)
    .map(link => {
      const id = link.getAttribute('href');
      const secao = id && id.length > 1 ? document.querySelector(id) : null;
      return secao ? { link, secao } : null;
    })
    .filter(Boolean);

  if (!secoes.length) return;

  const aoRolar = () => {
    const topoAtual = window.scrollY + 120; // offset do header

    let ativa = null;
    secoes.forEach(({ link, secao }) => {
      const topo    = secao.offsetTop;
      const altura  = secao.offsetHeight;
      if (topoAtual >= topo && topoAtual < topo + altura) ativa = link;
    });

    links.forEach(l => l.style.color = ''); // reset
    if (ativa) ativa.style.color = 'var(--laranja)';
  };

  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();
})();


/* ============================================================
   10. FALLBACK PARA MAPA — evita carregar iframe pesado antes
   (lazy load nativo já cobre, mas garantimos atributos corretos)
   ============================================================ */
(function lazyMapa() {
  const mapa = document.querySelector('.contato__mapa iframe');
  if (!mapa) return;
  mapa.setAttribute('loading', 'lazy');
  mapa.setAttribute('title', 'Localização da Retífica de Motores Itaguaçu');
})();


/* ============================================================
   11. MARCAÇÃO PARA GOOGLE ADS — evento de conversão em CTA
   (placeholder — preencha com seu ID do Google Ads)
   ============================================================ */
(function trackingCTAs() {
  const ctas = document.querySelectorAll('[data-cta]');
  if (!ctas.length) return;

  ctas.forEach(cta => {
    cta.addEventListener('click', () => {
      const evento = cta.dataset.cta;

      // Google Ads / GA4 — descomente e preencha quando tiver o ID:
      // if (typeof gtag === 'function') {
      //   gtag('event', 'conversion', {
      //     'send_to': 'AW-XXXXXXXXX/rotuloConversao',
      //     'event_category': 'CTA',
      //     'event_label': evento
      //   });
      // }

      // Debug (remova em produção):
      console.info('[CTA clicado]', evento);
    });
  });
})();
