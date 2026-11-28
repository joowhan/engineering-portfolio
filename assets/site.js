(() => {
  const links = Array.from(document.querySelectorAll('[data-nav]'));
  const sections = links.map(link => document.getElementById(link.dataset.nav)).filter(Boolean);
  const progress = document.querySelector('.progress-track i');
  if (sections.length || progress) {
    let scheduled = false;
    const refreshNavigation = () => {
      const scrollRange = document.documentElement.scrollHeight - innerHeight;
      const fraction = scrollRange > 0 ? Math.min(1, Math.max(0, scrollY / scrollRange)) : 0;
      if (progress) progress.style.transform = 'scaleX(' + fraction + ')';
      let current = '';
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= 115) current = section.id;
      }
      if (sections.length && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3) {
        current = sections[sections.length - 1].id;
      }
      for (const link of links) {
        if (link.dataset.nav === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
      scheduled = false;
    };
    const schedule = () => {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(refreshNavigation);
      }
    };
    refreshNavigation();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          target.classList.add('visible');
          reveal.unobserve(target);
        }
      }
    }, { threshold: 0.12 });
    document.querySelectorAll('.enter,.section-title,.story,.cv-section .records').forEach(card => {
      reveal.observe(card);
    });
  }

  const status = document.querySelector('.announce');
  let statusTimer;
  document.querySelectorAll('.permalink').forEach(anchor => {
    anchor.addEventListener('click', async event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!window.isSecureContext || !navigator.clipboard) return;
      event.preventDefault();
      try {
        const target = new URL(document.querySelector('link[rel="canonical"]').href);
        target.hash = anchor.hash;
        await navigator.clipboard.writeText(target.href);
        anchor.classList.add('copied');
        clearTimeout(statusTimer);
        if (status) status.textContent = '섹션 주소를 복사했습니다.';
        statusTimer = setTimeout(() => {
          document.querySelectorAll('.permalink.copied').forEach(el => el.classList.remove('copied'));
          if (status) status.textContent = '';
        }, 1600);
      } catch {
        location.hash = anchor.hash;
      }
    });
  });

  const video = document.querySelector('.video-host');
  if (video) {
    const play = video.querySelector('.video-cover');
    play.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || location.protocol === 'file:') return;
      event.preventDefault();
      const player = document.createElement('iframe');
      player.title = '하나Gift 서비스 시연 영상';
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.src = 'https://www.youtube-nocookie.com/embed/' + video.dataset.video + '?autoplay=1';
      video.replaceChildren(player);
      player.focus();
    });
  }

  const sample = document.getElementById('version-example');
  if (!sample) return;
  const control = document.getElementById('limit');
  control.disabled = false;
  const compare = (left, right) => {
    const a = left.split('.').map(Number);
    const b = right.split('.').map(Number);
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
    return 0;
  };
  const refresh = () => {
    const affected = [];
    for (const row of sample.querySelectorAll('[data-ver]')) {
      const hit = compare(row.dataset.ver, control.value) < 0;
      const state = row.querySelector('.ver-state');
      state.classList.toggle('hit', hit);
      state.textContent = hit ? '영향 있음' : '대상 제외';
      if (hit) affected.push(row.querySelector('th').textContent);
    }
    sample.querySelector('.sample-result').textContent = affected.length ?
      affected.join('·') + ' 서비스 ' + affected.length + '개가 영향 범위에 포함됨.' : '영향 범위에 포함되는 서비스가 없음.';
    sample.classList.remove('updating');
    requestAnimationFrame(() => requestAnimationFrame(() => sample.classList.add('updating')));
  };
  control.addEventListener('change', refresh);
  window.addEventListener('pageshow', refresh);
})();
