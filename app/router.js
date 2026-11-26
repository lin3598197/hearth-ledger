/* router.js — hash routing over a table of views. One job: decide which view renders for a URL,
   and tell the tabs which one is current. Each view exports { title, meta, render(root) }. */

export function createRouter({ views, mount, tabs, onRender }) {
  const routes = Object.keys(views);
  let current = null;

  function parse() {
    const raw = (location.hash || '#/').replace(/^#\/?/, '').replace(/\/$/, '');
    const key = raw === '' ? 'home' : raw;
    return views[key] ? key : 'home';
  }

  function render() {
    const key = parse();
    current = key;
    const view = views[key];
    mount.innerHTML = '';
    const head = document.createElement('div');
    head.className = 'view-head';
    head.innerHTML = `
      <div>
        <p class="kicker">${view.kicker || ''}</p>
        <h1>${view.title}</h1>
        <p class="lede">${view.lede || ''}</p>
      </div>
      <p class="meta">${view.meta || ''}</p>`;
    mount.appendChild(head);
    const body = document.createElement('div');
    body.className = 'view-body';
    mount.appendChild(body);
    view.render(body);
    for (const a of tabs.querySelectorAll('a')) {
      if (a.dataset.route === key) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    document.title = `${view.title} — Hearth Ledger`;
    // Keep the focused element meaningful after a route change.
    mount.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (onRender) onRender(key);
  }

  return {
    start() {
      window.addEventListener('hashchange', render);
      render();
    },
    go(key) {
      location.hash = `#/${key === 'home' ? '' : key}`;
    },
    current: () => current,
    rerender: render,
  };
}
