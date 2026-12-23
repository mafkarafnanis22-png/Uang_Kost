/* Gaya tombol di tab Atur. Pasang PALING bawah, setelah kebutuhan.js */
(() => {
    const ubah = $('sSave'), baru = ubah.nextElementSibling;
    const ikon = d => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='${d}'/%3E%3C/svg%3E") center/contain no-repeat`;
    const pensil = ikon('M4 20h4L19 9l-4-4L4 16zM13 7l4 4'), panah = ikon('M9 6l6 6-6 6'), tambah = ikon('M12 5v14M5 12h14');

    document.head.append(el('style', '', `
    #sSave.ubah{display:flex;align-items:center;gap:12px;min-height:58px;margin-top:22px;padding:9px 16px 9px 9px;background:#fff;color:var(--ink);border:1px solid var(--line);border-radius:16px;font-size:.95rem;text-align:left}
    #sSave.ubah::before{content:"";flex:none;-webkit-mask:${pensil};mask:${pensil};width:22px;height:22px;margin:0 9px;border-radius:0;background:var(--blue)}
    #sSave.ubah::after{content:"";margin-left:auto;width:18px;height:18px;background:var(--mut);-webkit-mask:${panah};mask:${panah}}
    .asli-sembunyi{display:none !important}
    .mulai{position:relative;height:60px;margin-top:10px;border-radius:16px;background:#e3e8f8;overflow:hidden;user-select:none;touch-action:none}
    .mulai .jejak{position:absolute;inset:0 auto 0 0;width:0;background:var(--blue);opacity:.22}
    .mulai .tulisan{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:0 12px 0 56px;color:var(--blue);font-weight:700;font-size:.9rem;text-align:center}
    .mulai button{position:absolute;top:6px;left:6px;width:48px;height:48px;padding:0;border:0;border-radius:12px;background:var(--blue);cursor:grab;touch-action:none}
    .mulai button::before{content:"";position:absolute;inset:13px;background:#fff;-webkit-mask:${tambah};mask:${tambah}}
    .mulai.halus button{transition:transform .25s}
    .mulai.halus .jejak{transition:width .25s}
    .mulai.sibuk{opacity:.6;pointer-events:none}
    @media (prefers-reduced-motion:reduce){.mulai.halus *{transition:none}}`));

    ubah.classList.remove('aksi');
    ubah.classList.add('ubah');
    if (!baru) return;

    // tombol asli disembunyikan, fungsinya tetap dipakai
    baru.classList.remove('aksi');
    baru.classList.add('asli-sembunyi');
    const jalur = el('div', 'mulai halus'), jejak = el('div', 'jejak'), tulisan = el('div', 'tulisan'), kenop = el('button');
    kenop.type = 'button';
    jalur.append(jejak, tulisan, kenop);
    baru.after(jalur);

    const samakan = () => {
        tulisan.textContent = 'Geser: ' + baru.textContent.toLowerCase();
        kenop.setAttribute('aria-label', baru.textContent);
        jalur.hidden = baru.hidden;
        jalur.classList.toggle('sibuk', baru.disabled);
    };
    new MutationObserver(samakan).observe(baru, { childList: true, attributes: true });
    samakan();

    let awal = null, x = 0;
    const batas = () => jalur.clientWidth - 60;
    const pindah = n => {
        x = Math.max(0, Math.min(batas(), n));
        kenop.style.transform = `translateX(${x}px)`;
        jejak.style.width = x ? (x + 54) + 'px' : '0';
    };
    kenop.onpointerdown = e => { awal = e.clientX - x; jalur.classList.remove('halus'); kenop.setPointerCapture(e.pointerId); };
    kenop.onpointermove = e => { if (awal !== null) pindah(e.clientX - awal); };
    kenop.onpointerup = kenop.onpointercancel = e => {
        if (awal === null) return;
        const penuh = e.type === 'pointerup' && x > batas() * .85;
        awal = null;
        jalur.classList.add('halus');
        pindah(0);
        if (penuh) baru.click(); // dialog konfirmasi tetap muncul
    };
    kenop.onclick = e => { if (e.detail === 0) baru.click(); };
    // supaya geseran tidak dianggap usapan intro
    ['touchstart', 'touchend'].forEach(n => jalur.addEventListener(n, e => e.stopPropagation(), { passive: true }));
})();