// Nav: a pill indicator that stays on the current tab until another is clicked, slides from the previous page's tab on load,
// and plays a short exit before following a tab link.
(() => {
  const tabs = document.querySelector('.tabs');
  if (!tabs) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const links = [...tabs.querySelectorAll('a')];
  const cur = links.findIndex((a) => a.hasAttribute('aria-current'));
  const ind = document.createElement('span');
  ind.className = 'ind';
  tabs.prepend(ind);
  ind.style.opacity = 0;

  const to = (i, instant) => {
    const a = links[i];
    if (instant) ind.style.transition = 'none';
    ind.style.width = a.offsetWidth + 'px';
    ind.style.transform = `translateX(${a.offsetLeft - 4}px)`;
    links.forEach((l, j) => l.classList.toggle('on', j === i));
    if (instant) { ind.offsetWidth; ind.style.transition = ''; }
  };

  const prev = Number(sessionStorage.getItem('tab'));
  const start = Number.isInteger(prev) && links[prev] && !still ? prev : cur;
  const init = () => {
    to(start, true);
    ind.style.opacity = 1;
    if (start !== cur) requestAnimationFrame(() => requestAnimationFrame(() => to(cur)));
  };
  document.fonts ? document.fonts.ready.then(init) : init();
  addEventListener('resize', () => to(cur, true));

  links.forEach((a, i) => {
    a.addEventListener('click', (e) => {
      if (i === cur || still || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      // the slide happens here, so the next page starts the pill on its own tab
      sessionStorage.setItem('tab', String(i));
      to(i);
      document.body.classList.add('leaving');
      setTimeout(() => { location.href = a.href; }, 260);
    });
  });
  // links elsewhere on the page that go to another tab also remember where we came from
  document.querySelectorAll('main a[href$=".html"], main a[href="./"]').forEach((a) =>
    a.addEventListener('click', () => sessionStorage.setItem('tab', String(cur))));
  addEventListener('pageshow', () => document.body.classList.remove('leaving'));
})();
