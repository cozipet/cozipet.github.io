// After styling: the pet's pictures are made for the neighborhood, then the game adopts it
(() => {
  const $ = id => document.getElementById(id);
  const { ud, nd, to, co, pet, rare, money } = window.__art;
  let ready = { key: '' };
  const prepare = () => {
    const style = pet(), key = JSON.stringify(style);
    if (ready.key === key) return ready;
    const c = document.createElement('canvas'); c.width = c.height = 480;
    ud(c.getContext('2d'), nd(style), 0, 0, 480, 480, { yaw: 12, scale: 246, foot: -.42, mood: 'normal', joints: to(co('idle', .4).n, .4) });
    ready = { key, home: window.CoziArt.draw('home', { coat: style.coat, src: c.toDataURL() }), };
    return ready;
  };
  const keep = async pics => {
    const blobs = {};
    for (const k in pics) blobs[k] = await new Promise(r => pics[k].toBlob(r));
    await new Promise(ok => { try {
      const open = indexedDB.open('cozi-nc', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('pic');
      open.onerror = () => ok();
      open.onsuccess = () => { const t = open.result.transaction('pic', 'readwrite'); t.objectStore('pic').clear(); for (const k in blobs) t.objectStore('pic').put(blobs[k], k); t.oncomplete = t.onerror = t.onabort = () => ok(); };
    } catch { ok(); } });
  };
  new MutationObserver(() => { if (document.body.dataset.at === 'ready') setTimeout(prepare, 300); })
    .observe(document.body, { attributes: true, attributeFilter: ['data-at'] });
  $('start').onclick = async () => {
    const button = $('start'); button.disabled = true; button.textContent = 'Going home...';
    const two = v => String(v || 1).padStart(2, '0'), r = prepare();
    try { await Promise.race([(async () => keep({ home: await r.home }))(), new Promise(ok => setTimeout(ok, 700))]); } catch { /* the town shows its own pet then */ }
    parent.postMessage({ nc: 'adopt', style: JSON.parse(JSON.stringify(pet())), coat: pet().coat, rare: rare(), coins: money().coins, gems: money().gems, pet: $('n-pet').value.trim(), player: $('n-parent').value.trim(), birthday: two($('month').value) + '-' + two($('day').value) }, '*');
  };
})();
