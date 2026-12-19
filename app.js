(() => {
  // 1. Menu mobile
  const menuBtn = document.querySelector('.menu');
  const menu = document.getElementById('menu');

  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      menu.classList.toggle('open', !open);
    });

    menu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        menu.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Filtre "Masquer les œuvres vendues" (présent uniquement sur oeuvres.html)
  const giverny = document.getElementById('giverny');
  if (giverny) {
    const filter = document.createElement('div');
    filter.className = 'filter-row';
    filter.innerHTML = '<label><input type="checkbox" id="hide-sold"> Masquer les œuvres vendues</label><span class="filter-note" id="count"></span>';
    giverny.insertBefore(filter, giverny.querySelector('.work-grid'));

    const hide = document.getElementById('hide-sold');
    const count = document.getElementById('count');
    const works = [...document.querySelectorAll('.work')];

    function update() {
      let n = 0;
      works.forEach(w => {
        const hidden = hide.checked && w.dataset.status === 'sold';
        w.hidden = hidden;
        if (!hidden) n++;
      });
      count.textContent = n + ' œuvres affichées';
    }

    hide.addEventListener('change', update);
    update();
  }

  // 3. Lightbox (visionneuse plein écran, présente uniquement sur oeuvres.html)
  const box = document.getElementById('lightbox');
  if (box) {
    const img = document.getElementById('large-img');
    const title = document.getElementById('large-title');
    const info = document.getElementById('large-info');
    const status = document.getElementById('large-status');
    const mail = document.getElementById('large-mail');
    let current = 0;
    let visible = [];
    let focusBack = null;

    function show(n) {
      visible = [...document.querySelectorAll('.work:not([hidden]) .artwork')];
      if (!visible.length) return;
      current = (n + visible.length) % visible.length;
      const b = visible[current];
      const sold = b.closest('.work').dataset.status === 'sold';

      img.src = b.dataset.src;
      img.alt = b.querySelector('img').alt;
      title.textContent = b.dataset.title;
      info.textContent = b.dataset.info;
      status.textContent = sold ? 'Œuvre vendue' : 'Prix et disponibilité sur demande';
      mail.hidden = sold;
      mail.href = 'mailto:sylvie.bremont@yahoo.fr?subject=' + encodeURIComponent('Demande d’information : ' + b.dataset.title);
    }

    function open(b) {
      focusBack = b;
      visible = [...document.querySelectorAll('.work:not([hidden]) .artwork')];
      show(visible.indexOf(b));
      box.classList.add('open');
      box.setAttribute('aria-hidden', 'false');
      document.body.classList.add('locked');
      try {
        if (!(history.state && history.state.lightbox)) {
          history.pushState({ lightbox: true }, '');
        }
      } catch (e) {}
      document.getElementById('close').focus();
    }

    function close(fromHistory) {
      if (!box.classList.contains('open')) return;
      box.classList.remove('open');
      box.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('locked');
      if (focusBack && document.contains(focusBack)) focusBack.focus();
      if (!fromHistory && history.state && history.state.lightbox) {
        history.back();
      }
    }

    window.addEventListener('popstate', () => {
      if (box.classList.contains('open')) close(true);
    });

    function trapFocus(e) {
      if (!box.classList.contains('open') || e.key !== 'Tab') return;
      const nodes = [...box.querySelectorAll('button:not([disabled]),a[href]:not([hidden])')]
        .filter(el => el.offsetParent !== null);
      if (!nodes.length) {
        e.preventDefault();
        box.focus();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.querySelectorAll('.artwork').forEach(b => b.addEventListener('click', () => open(b)));
    document.getElementById('close').addEventListener('click', () => close());
    document.getElementById('previous').addEventListener('click', () => show(current - 1));
    document.getElementById('next').addEventListener('click', () => show(current + 1));

    box.addEventListener('click', e => {
      if (e.target === box) close();
    });

    document.addEventListener('keydown', e => {
      if (box.classList.contains('open')) {
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') show(current - 1);
        if (e.key === 'ArrowRight') show(current + 1);
        trapFocus(e);
      }
    });
  }

  // 4. Formulaire de contact (présent uniquement sur contact.html)
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = new FormData(form);
      const body = 'Nom : ' + d.get('name') +
        '\nE-mail : ' + d.get('email') +
        '\nDemande : ' + d.get('topic') +
        '\n\nMessage :\n' + d.get('message');
      const subject = 'Contact depuis le site Sylvie Ballard - ' + d.get('topic');
      window.location.href = 'mailto:sylvie.bremont@yahoo.fr?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  // 5. Apparition progressive au défilement
  const revealItems = document.querySelectorAll('.atelier-section .reveal,.news-inner,.artist-section,.work');
  if (revealItems.length) {
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealItems.forEach(el => el.classList.add('reveal'));
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: .12 });
      revealItems.forEach(el => observer.observe(el));
    } else {
      revealItems.forEach(el => el.classList.add('is-visible'));
    }
  }

  // 6. Année automatique dans le pied de page
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 7. Bouton retour en haut de page (oeuvres.html)
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    const toggleTop = () => {
      backToTop.classList.toggle('is-visible', window.scrollY > 420);
    };
    window.addEventListener('scroll', toggleTop, { passive: true });
    toggleTop();
  }

  // 8. Copier l'adresse e-mail (contact.html)
  const copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const addr = 'sylvie.bremont@yahoo.fr';
      try {
        await navigator.clipboard.writeText(addr);
        copyBtn.textContent = 'Adresse copiée ✓';
      } catch (e) {
        copyBtn.textContent = addr;
      }
    });
  }
})();
