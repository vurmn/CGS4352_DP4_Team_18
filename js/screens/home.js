// Home displays user's greeting and privacy request cards
// collects and sorts cards by priority
(function () {
  const NC = (window.NC = window.NC || {});
  if (!NC.dom || !NC.c || !NC.router) return;
  const { h } = NC.dom;
  const c = NC.c;

  function user() {
    try {
      return NC.store && typeof NC.store.currentUser === 'function' ? NC.store.currentUser() : null;
    } catch (e) {
      return null;
    }
  }

  function firstName(u) {
    const name = u && u.name ? String(u.name).trim() : '';
    return name ? name.split(/\s+/)[0] : 'there';
  }
 

  function cards() {
    return NC.hooks.collect('home-cards')
      .filter((x) => x && x.el instanceof Element)
      .map((x, i) => ({ el: x.el, p: typeof x.priority === 'number' ? x.priority : 50, i: i }))
      .sort((a, b) => a.p - b.p || a.i - b.i)
      .map((x) => x.el);
  }

  function openRequests() {
    if (NC.router.has('/requests')) NC.router.go('/requests');
  }


  function avatar(u) {
    const letter = firstName(u) === 'there' ? '?' : firstName(u)[0].toUpperCase();
    if (!NC.router.has('/account')) return h('span.home-avatar', { 'aria-hidden': 'true' }, letter);
    return h('button.home-avatar', { type: 'button', 'aria-label': 'Your account', onClick: () => NC.router.go('/account') }, letter);
  }

  function renderHome() {
    const u = user();
    const list = cards();
    let screen = null;
    const hasInbox = NC.router.has('/requests');

    const head = h('div.home-head',
      h('h1.home-hello', 'Hi, ' + firstName(u)),
       avatar(u));

    const seeAll = hasInbox
      ? h('button.link.home-see-all', { type: 'button', onClick: openRequests }, 'See all requests')
      : null;
    const body = list.length
      ? h('div.home-cards', list)
      : c.card(c.empty({
        icon: 'checkCircle',
        tone: 'green',
        title: 'You\'re all caught up',
        text: 'No pending privacy requests.',
        action: hasInbox ? c.button('See past requests', { variant: 'secondary', small: true, block: false, onClick: openRequests }) : null,
      }), { pad: false, className: 'home-empty' });

    screen = c.screen({
      className: 'home',
      body: [
        head,
        c.section('Needs your attention', body, { action: list.length ? seeAll : null, className: 'home-priority' }),
      ],
    });
    return screen;
  }

  NC.router.addTab({ id: 'home', label: 'Home', icon: 'home', path: '/home', order: 1 });
  NC.router.add('/home', { tab: 'home', title: 'Home', live: true, render: renderHome });
})();
