// Biến phố trong game thành sách nổi: mỗi căn nhà là một mảnh riêng, dựng từ mép dưới. Chỉ dùng khi quay reel.
window.POP = (() => {
  const w = window.__gpv.world, meta = w.meta.layers.find((l) => l.name === "main"), rs = w.rasterScale, box = w.layerBoxes.get("main"), S = w.propSprites[0].constructor;
  const nen = (f) => /^(sidewalk|road|zebra|decal|brick)/.test(f), nha = [];
  for (const tile of box.children.filter((c) => c.label === "main")) {
    const src = tile.texture.source, cv = src.resource, ctx = cv.getContext("2d"); ctx.clearRect(0, 0, cv.width, cv.height);
    for (const sp of meta.sprites.filter((q) => nen(q.file))) {
      const x0 = Math.floor(sp.x * rs) - tile.x, x1 = Math.ceil((sp.x + sp.w) * rs) - tile.x; if (x1 <= 0 || x0 >= cv.width) continue;
      const im = w.images.get("spr:" + sp.file); if (!im) continue; const y0 = Math.floor(sp.y * rs) - tile.y, h = Math.ceil((sp.y + sp.h) * rs) - Math.floor(sp.y * rs);
      ctx.save(); if (sp.flip) { ctx.translate(x1, 0); ctx.scale(-1, 1); ctx.drawImage(im, 0, y0, x1 - x0, h); } else ctx.drawImage(im, x0, y0, x1 - x0, h); ctx.restore();
    }
    src.update();
  }
  let at = box.children.filter((c) => c.label === "main").length;
  for (const sp of [...meta.sprites.filter((q) => !q.top), ...meta.sprites.filter((q) => q.top)]) {
    if (nen(sp.file) || sp.x > 6500) continue; const im = w.images.get("spr:" + sp.file); if (!im) continue;
    const pw = Math.ceil(sp.w * rs), ph = Math.ceil(sp.h * rs), s = new S(w.makeTexture("pop", pw, ph, (c) => { if (sp.flip) { c.translate(pw, 0); c.scale(-1, 1); } c.drawImage(im, 0, 0, pw, ph); }));
    s.label = "pop:" + sp.file; s.position.set(Math.round(sp.x * rs), Math.round(sp.y * rs)); box.addChildAt(s, at++);
    nha.push({ s, f: sp.file, x: sp.x + sp.w / 2, bong: /^sh_/.test(sp.file) });
  }
  let T = 99, tNha = () => 0, tNguoi = () => 0, sap = 99; const R = w.app.renderer, goc = R.render.bind(R);
  const lo = (u) => u <= 0 ? 0 : 1 - Math.exp(-6.2 * u) * Math.cos(u * 13.5), k = (t0) => Math.max(0, T < sap ? lo(T - t0) : Math.max(0, 1 - ((T - sap) / .32) ** 2));
  const back = w.layerBoxes.get("back"), far = w.layerBoxes.get("far");
  R.render = (...a) => {
    const cu = []; const dung = (c, q) => { if (!c.visible) return; const b = c.getLocalBounds(), sy = c.scale.y, y = c.y, day = y + (b.y + b.height) * sy; cu.push([c, y, sy, c.skew.x, c.alpha]); c.scale.y = sy * Math.max(q, .0001); c.y = day - (day - y) * q; if (q < .004) c.alpha = 0; };
    if (T < 90) {
      for (const n of nha) { const q = k(tNha(n.x, n.f)); if (n.bong) { cu.push([n.s, n.s.y, n.s.scale.y, n.s.skew.x, n.s.alpha]); n.s.alpha *= Math.min(1, q); } else dung(n.s, q); }
      for (const c of w.actors.children) { const q = k(tNguoi(c.x / rs, String(c.label ?? ""), c)); if (Math.abs(q - 1) > .0005) dung(c, q); }
      for (const [l, d] of [[far, -.5], [back, -.25]]) { if (!l) continue; const q = T < sap ? lo(T - (tNha(-1, "lop") + d + .5)) : 1; const y = l.y, a = l.alpha; cu.push([l, y, l.scale.y, l.skew.x, a]); const by = 1330 * rs; l.scale.y *= Math.max(q, .0001); l.y = y + by * (1 - q); if (q < .004) l.alpha = 0; }
    }
    if (T < 1.2) for (const l of [w.vfx.glowLayer, w.vfx.layer, w.atmo.lights]) if (l) { cu.push([l, l.y, l.scale.y, l.skew.x, l.alpha]); l.alpha *= Math.max(0, Math.min(1, (T - .25) / .8)); }
    try { return goc(...a); } finally { for (const [c, y, sy, sk, al] of cu.reverse()) { c.y = y; c.scale.y = sy; c.alpha = al; } }
  };
  return { dat: (o) => { if (o.nha) tNha = o.nha; if (o.nguoi) tNguoi = o.nguoi; if (o.sap !== undefined) sap = o.sap; }, t: (v) => { T = v; w.dirty = true; }, nhan: () => w.actors.children.filter((c) => c.visible).map((c) => [String(c.label), Math.round(c.x / rs), Math.round(c.y / rs)].join(" ")).join(" | ") };
})();
