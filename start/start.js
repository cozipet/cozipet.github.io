// After styling: the pet's pictures are made for the neighborhood, then the game adopts it
(() => {
  const $ = id => document.getElementById(id);
  const { ud, nd, to, co, pet, rare, money } = window.__art;
  const rest = () => new Promise(r => setTimeout(r, 8));
  // 8 directions x 8 steps, then one row standing: the layout of the map's own pet pictures
  const walking = async style => {
    const sheet = document.createElement('canvas');
    sheet.width = 8 * 190; sheet.height = 9 * 209;
    const g = sheet.getContext('2d'), look = nd(style);
    for (let row = 0; row < 9; row++) for (let col = 0; col < 8; col++) {
      if (col % 2 === 0) await rest();
      const run = row < 8, t = run ? col * .72 / 8 : col * .25;
      ud(g, look, col * 190, row * 209, 190, 209, { yaw: run ? (row > 4 ? row - 8 : row) * 45 : 0, pitch: 16, scale: 66, foot: .14, mood: 'normal', joints: to(co(run ? 'walk' : 'idle', t).n, t) });
    }
    return sheet;
  };
  let ready = { key: '' };
  const prepare = () => {
    const style = pet(), key = JSON.stringify(style);
    if (ready.key === key) return ready;
    const c = document.createElement('canvas'); c.width = c.height = 480;
    ud(c.getContext('2d'), nd(style), 0, 0, 480, 480, { yaw: 12, scale: 246, foot: -.42, mood: 'normal', joints: to(co('idle', .4).n, .4) });
    ready = { key, home: window.CoziArt.draw('home', { coat: style.coat, src: c.toDataURL() }), run: walking(style) };
    return ready;
  };
  const keep = async pics => {
    const blobs = {};
    for (const k in pics) blobs[k] = await new Promise(r => pics[k].toBlob(r));
    await new Promise(ok => { try {
      const open = indexedDB.open('cozi-nc', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('pic');
      open.onerror = () => ok();
      open.onsuccess = () => { const t = open.result.transaction('pic', 'readwrite'); for (const k in blobs) t.objectStore('pic').put(blobs[k], k); t.oncomplete = t.onerror = t.onabort = () => ok(); };
    } catch { ok(); } });
  };
  new MutationObserver(() => { if (document.body.dataset.at === 'ready') setTimeout(prepare, 300); })
    .observe(document.body, { attributes: true, attributeFilter: ['data-at'] });
  $('start').onclick = async () => {
    const button = $('start'); button.disabled = true; button.textContent = 'Going home...';
    const two = v => String(v || 1).padStart(2, '0'), r = prepare();
    try { await keep({ home: await r.home, pet: await r.run }); } catch { /* the town shows its own pet then */ }
    parent.postMessage({ nc: 'adopt', style: JSON.parse(JSON.stringify(pet())), coat: pet().coat, rare: rare(), coins: money().coins, gems: money().gems, pet: $('n-pet').value.trim(), player: $('n-parent').value.trim(), birthday: two($('month').value) + '-' + two($('day').value) }, '*');
  };
})();
