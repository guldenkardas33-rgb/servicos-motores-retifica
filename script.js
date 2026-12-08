/* ============================================================
   RETÍFICA DE MOTORES ITAGUAÇU — script.js
   Vanilla JS · Sem dependências · Modular por feature
   Filosofia: progressive enhancement — se o JS falhar,
   o site continua funcional e navegável.
   ============================================================ */

'use strict';

/* ============================================================
   0. HELPERS
   ============================================================ */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

const prefereMenosMovimento = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ============================================================
   1. HEADER — estado "rolado" ao scroll
   ============================================================ */
(function headerSticky() {
  const header = $('.header');
  if (!header) return;

  let ticking = false;

  const atualizar = () => {
    header.classList.toggle('header--rolado', window.scrollY > 24);
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(atualizar);
      ticking = true;
    }
  }, { passive: true });

  atualizar();
})();


/* ============================================================
   2. MENU MOBILE — abrir/fechar acessível
   ============================================================ */
(function menuMobile() {
  const hamburger = $('.hamburger');
  const menu      = $('.menu-mobile');
  if (!hamburger || !menu) return;

  const abrir = () => {
    hamburger.classList.add('ativo');
    hamburger.setAttribute('aria-expanded', 'true');
    menu.classList.add('aberto');
    document.body.style.overflow = 'hidden';
  };

  const fechar = () => {
    hamburger.classList.remove('ativo');
    hamburger.setAttribute('aria-expanded', 'false');
    menu.classList.remove('aberto');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', () => {
    menu.classList.contains('aberto') ? fechar() : abrir();
  });

  // Fecha ao clicar em qualquer link do menu
  $$('a', menu).forEach(link => link.addEventListener('click', fechar));

  // Fecha com ESC
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('aberto')) {
      fechar();
      hamburger.focus();
    }
  });

  // Fecha ao redimensionar para desktop
  let rT;
  window.addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => {
      if (window.innerWidth > 900 && menu.classList.contains('aberto')) fechar();
    }, 150);
  });
})();


/* ============================================================
   3. SCROLL SUAVE com compensação do header fixo
   ============================================================ */
(function scrollSuave() {
  const header = $('.header');
  if (!header) return;

  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;

      const alvo = document.getElementById(href.slice(1));
      if (!alvo) return;

      e.preventDefault();

      const topo = alvo.getBoundingClientRect().top + window.scrollY
                   - header.offsetHeight + 1;

      window.scrollTo({
        top: topo,
        behavior: prefereMenosMovimento() ? 'auto' : 'smooth'
      });

      if (history.replaceState) history.replaceState(null, '', href);
    });
  });
})();


/* ============================================================
   4. FAQ — acordeão acessível (um aberto por vez)
   ============================================================ */
(function faqAcordeao() {
  const itens = $$('.faq__item');
  if (!itens.length) return;

  itens.forEach(item => {
    const botao = $('.faq__pergunta', item);
    if (!botao) return;

    botao.setAttribute('aria-expanded', 'false');

    botao.addEventListener('click', () => {
      const jaAberto = item.classList.contains('aberto');

      // fecha todos
      itens.forEach(i => {
        i.classList.remove('aberto');
        const b = $('.faq__pergunta', i);
        if (b) b.setAttribute('aria-expanded', 'false');
      });

      // abre o clicado (se não estava aberto)
      if (!jaAberto) {
        item.classList.add('aberto');
        botao.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();


/* ============================================================
   5. CONTADORES ANIMADOS — disparam ao entrar na viewport
   ============================================================ */
(function contadoresAnimados() {
  const alvos = $$('[data-contador]');
  if (!alvos.length) return;

  // fallback: sem IO ou usuário prefere menos movimento → valor final direto
  if (!('IntersectionObserver' in window) || prefereMenosMovimento()) {
    alvos.forEach(el => {
      el.textContent = el.dataset.contador + (el.dataset.sufixo || '');
    });
    return;
  }

  const animar = (el) => {
    const final  = parseInt(el.dataset.contador, 10) || 0;
    const sufixo = el.dataset.sufixo || '';
    const duracao = 1800;
    const inicio = performance.now();

    const passo = (agora) => {
      const p = Math.min((agora - inicio) / duracao, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = Math.floor(eased * final) + sufixo;
      if (p < 1) requestAnimationFrame(passo);
      else el.textContent = final + sufixo;
    };
    requestAnimationFrame(passo);
  };

  const io = new IntersectionObserver((entradas, obs) => {
    entradas.forEach(e => {
      if (e.isIntersecting) {
        animar(e.target);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });

  alvos.forEach(el => io.observe(el));
})();


/* ============================================================
   6. REVELAÇÃO AO SCROLL — animação de entrada dos blocos
   ============================================================ */
(function revelarAoScroll() {
  const alvos = $$('.revelar');
  if (!alvos.length) return;

  if (!('IntersectionObserver' in window) || prefereMenosMovimento()) {
    alvos.forEach(el => el.classList.add('visivel'));
    return;
  }

  const io = new IntersectionObserver((entradas, obs) => {
    entradas.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visivel');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  alvos.forEach(el => io.observe(el));
})();


/* ============================================================
   7. MODAL POLÍTICA DE PRIVACIDADE — acessível
   ============================================================ */
(function modalPrivacidade() {
  const modal = $('#modal-privacidade');
  if (!modal) return;

  const gatilhos  = $$('[data-abrir-privacidade]');
  const fecharBtn = $('.modal__fechar', modal);
  const caixa     = $('.modal__caixa', modal);
  let ultimoFoco  = null;

  const abrir = (e) => {
    if (e) e.preventDefault();
    ultimoFoco = document.activeElement;
    modal.classList.add('aberto');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (fecharBtn) fecharBtn.focus();
  };

  const fechar = () => {
    modal.classList.remove('aberto');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (ultimoFoco && typeof ultimoFoco.focus === 'function') ultimoFoco.focus();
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

  // Trap de foco dentro do modal
  if (caixa) {
    caixa.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;

      const focaveis = $$(
        'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])',
        caixa
      ).filter(el => el.offsetParent !== null);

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
  }
})();


/* ============================================================
   8. SCROLL SPY — destaca link ativo na nav
   ============================================================ */
(function scrollSpy() {
  const links = $$('.nav__link[href^="#"]');
  if (!links.length) return;

  const mapa = links
    .map(link => {
      const id = link.getAttribute('href');
      if (!id || id.length < 2) return null;
      const secao = document.getElementById(id.slice(1));
      return secao ? { link, secao } : null;
    })
    .filter(Boolean);

  if (!mapa.length) return;

  let ticking = false;
  const atualizar = () => {
    const topo = window.scrollY + 120;

    let ativa = null;
    mapa.forEach(({ link, secao }) => {
      if (topo >= secao.offsetTop && topo < secao.offsetTop + secao.offsetHeight) {
        ativa = link;
      }
    });

    links.forEach(l => l.style.color = '');
    if (ativa) ativa.style.color = 'var(--laranja)';

    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(atualizar);
      ticking = true;
    }
  }, { passive: true });

  atualizar();
})();


/* ============================================================
   9. ANO DINÂMICO NO FOOTER
   ============================================================ */
(function anoAtual() {
  const alvo = $('#ano-atual');
  if (alvo) alvo.textContent = new Date().getFullYear();
})();


/* ============================================================
   10. IFRAME DO MAPA — reforça lazy load + título
   ============================================================ */
(function mapaAcessivel() {
  const mapa = $('.contato__mapa iframe');
  if (!mapa) return;
  mapa.setAttribute('loading', 'lazy');
  if (!mapa.getAttribute('title')) {
    mapa.setAttribute('title', 'Localização da Retífica de Motores Itaguaçu');
  }
})();


/* ============================================================
   11. TRACKING GOOGLE ADS / GA4 — eventos de conversão em CTAs
   ------------------------------------------------------------
   Como usar:
   1) Cole o snippet gtag.js do Google Ads no <head> do index.html
      (há um bloco comentado lá marcando o local).
   2) Descomente o bloco gtag abaixo e troque AW-XXXXXXXXX pelo
      seu ID de conversão e o rótulo.
   3) Todos os CTAs importantes já têm data-cta="nome-do-cta".
   ============================================================ */
(function trackingCTAs() {
  const ctas = $$('[data-cta]');
  if (!ctas.length) return;

  ctas.forEach(cta => {
    cta.addEventListener('click', () => {
      const label = cta.dataset.cta;

      // ---- Google Ads / GA4 (descomente após configurar) ----
      // if (typeof gtag === 'function') {
      //   gtag('event', 'conversion', {
      //     send_to: 'AW-XXXXXXXXX/rotuloConversao',
      //     event_category: 'CTA',
      //     event_label: label
      //   });
      // }

      // Debug — remova em produção
      if (console && console.info) {
        console.info('[CTA]', label);
      }
    });
  });
})();


/* ============================================================
   12. DETECÇÃO DE SUPORTE A BACKDROP-FILTER
   Fallback de cor sólida no header para navegadores antigos.
   ============================================================ */
(function fallbackBackdrop() {
  const suporta = CSS.supports &&
    (CSS.supports('backdrop-filter', 'blur(1px)') ||
     CSS.supports('-webkit-backdrop-filter', 'blur(1px)'));

  if (!suporta) document.documentElement.classList.add('sem-backdrop');
})();
