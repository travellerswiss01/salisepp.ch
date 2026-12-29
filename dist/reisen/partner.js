(() => {
  'use strict';
  // Nur nach Programmfreigabe öffentliche Links aus dem Partnerportal hinterlegen.
  // confirmed: [{ direct, affiliate }] für ein einziges geprüftes URL-Paar.
  // Swiss Activities zusätzlich mit trackingKey laut Vertrag (ein Parameter).
  // Nur bei erlaubten dynamischen Deep Links: cj bzw. awin auf die freigegebene
  // Klick-URL ohne Zielparameter setzen. Keine Tokens, Passwörter oder Nutzerdaten.
  const approved = { confirmed: [], cj: '', awin: '' };
  const cjHosts = new Set(['www.anrdoezrs.net', 'www.jdoqocy.com', 'www.tkqlhce.com',
    'www.dpbolvw.net', 'www.kqzyfj.com']);
  const activities = new Set(['www.getyourguide.com', 'www.getyourguide.de', 'www.swissactivities.com']);

  function https(value) {
    if (typeof value !== 'string' || !/^https:\/\//.test(value) || /[\s\\#]/.test(value)) return null;
    try {
      const u = new URL(value);
      if (!u.username && !u.password && !u.port && u.href === value &&
          new Set(u.searchParams.keys()).size === u.searchParams.size) return u;
    } catch { /* Bei ungültiger Konfiguration beim Original bleiben. */ }
    return null;
  }

  function network(direct, link, cj) {
    const key = cj ? 'url' : 'ued';
    const u = https(link || (cj ? approved.cj : approved.awin));
    if (!u) return null;
    const params = u.searchParams;
    if (cj) {
      if (!cjHosts.has(u.hostname) || !/^\/click-\d+-\d+(-\d+)?$/.test(u.pathname)) return null;
    } else {
      if (u.origin + u.pathname !== 'https://www.awin1.com/cread.php') return null;
      for (const id of ['awinmid', 'awinaffid']) if (!/^\d+$/.test(params.get(id))) return null;
    }
    const allowed = cj ? ['sid', key] : ['awinmid', 'awinaffid', 'clickref', key];
    if ([...params.keys()].some(k => !allowed.includes(k))) return null;
    if (!link) {
      if (params.has(key)) return null;
      params.set(key, direct.href);
    }
    return params.get(key) === direct.href ? u.href : null;
  }

  function resolve(direct) {
    if (!direct || !Array.isArray(approved.confirmed)) return null;
    const entry = approved.confirmed.find(e => e?.direct === direct.href);
    if (entry && !entry.affiliate) return null;
    const host = direct.hostname;
    const booking = host === 'www.booking.com' && /^\/searchresults(\.[a-z-]+)?\.html$/.test(direct.pathname)
      && direct.searchParams.get('ss') && [...direct.searchParams.keys()].every(k =>
        ['ss','checkin','checkout','group_adults','no_rooms','selected_currency','lang'].includes(k));
    const swiss = host === 'www.swiss.com' && /^\/lhg\/[a-z]{2}\/[a-z]{2}\/o-d\/cy-cy\/[a-z0-9-]+\/?$/.test(direct.pathname)
      && !direct.search;
    if (booking || swiss) return network(direct, entry?.affiliate, !!booking);

    // Aktivitäten: unverändertes Ziel plus genau ein autorisierter Partnerparameter.
    if (!entry || !activities.has(host)) return null;
    const u = https(entry.affiliate);
    const key = host === 'www.swissactivities.com' ? entry.trackingKey : 'partner_id';
    if (!u || typeof key !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(key) ||
        /^(url|redirect|return|redirect_uri|target|next|dest|destination)$/i.test(key) ||
        direct.searchParams.has(key) || !u.searchParams.get(key) ||
        !/^[a-zA-Z0-9_-]+$/.test(u.searchParams.get(key))) return null;
    u.searchParams.delete(key);
    return u.href === direct.href ? entry.affiliate : null;
  }

  const marked = new WeakMap();
  function apply(a) {
    if (!a || a.tagName !== 'A') return a;
    const prior = marked.get(a);
    if (prior) {
      if (a.href === prior.url && prior.badge.parentNode === a) return a;
      prior.badge.remove();
      a.rel = prior.rel;
      if (a.href === prior.url) a.href = prior.direct;
      marked.delete(a);
    }
    const direct = a.href;
    const url = resolve(https(direct));
    if (!url) return a;
    const badge = a.ownerDocument.createElement('span');
    badge.className = 'affiliate-label';
    badge.textContent = 'Werbung · Affiliate-Link';
    marked.set(a, { url, direct, badge, rel: a.rel });
    a.append(badge);
    a.rel = 'sponsored nofollow noopener noreferrer';
    a.href = url;
    return a;
  }

  window.TravelLinks = Object.freeze({ apply });
})();
