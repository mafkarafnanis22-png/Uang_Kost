/* Geser untuk simpan (menu Catat) dan font judul */
(() => {
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&display=swap';
    document.head.append(font);

    const ikon = d => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='${d}'/%3E%3C/svg%3E") center/22px no-repeat`;

    document.head.append(el('style', '', `
    header h1, #splash .wm { font-family: "Baloo 2", var(--f) !important }
    header h1 { font-size: 1.5rem; letter-spacing: -.01em; line-height: 1 }
    .geser { position: relative; height: 62px; margin-top: 24px; border-radius: 31px; background: #e3e8f8; overflow: hidden; user-select: none; touch-action: none }
    .geser .isian { position: absolute; top: 0; bottom: 0; left: 0; width: 62px; border-radius: 31px; background: var(--blue); opacity: .22 }
    .geser .teks { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding-left: 40px; font-weight: 700; color: var(--blue) }
    .geser .kenop { position: absolute; top: 5px; left: 5px; width: 52px; height: 52px; padding: 0; border: 0; border-radius: 50%; background: var(--blue); cursor: grab; touch-action: none }
    .geser .kenop::before { content: ""; position: absolute; inset: 0; background: #fff; -webkit-mask: ${ikon('M6 6l6 6-6 6M13 6l6 6-6 6')}; mask: ${ikon('M6 6l6 6-6 6M13 6l6 6-6 6')} }
    .geser.halus .kenop { transition: transform .25s }
    .geser.halus .isian { transition: width .25s }
    .geser.sibuk { opacity: .65; pointer-events: none }
    @media (prefers-reduced-motion: reduce) { .geser.halus * { transition: none } }`));

    const tombol = $('aSave'), simpan = tombol.onclick;
    const jalur = el('div', 'geser halus'), isian = el('div', 'isian'), teks = el('div', 'teks', 'Geser untuk simpan'), kenop = el('button', 'kenop');
    kenop.type = 'button';
    kenop.setAttribute('aria-label', 'Simpan pengeluaran');
    jalur.append(isian, teks, kenop);
    tombol.after(jalur);
    tombol.hidden = true;

    let awalX = null, x = 0, sibuk = false;
    const batas = () => jalur.clientWidth - 62;
    const pindah = n => {
        x = Math.max(0, Math.min(batas(), n));
        kenop.style.transform = `translateX(${x}px)`;
        isian.style.width = (x + 62) + 'px';
    };

    async function jalankan() {
        if (sibuk) return;
        sibuk = true;
        jalur.classList.add('halus', 'sibuk');
        pindah(batas());
        teks.textContent = 'Menyimpan…';
        try { await simpan(); }
        finally {
            sibuk = false;
            jalur.classList.remove('sibuk');
            teks.textContent = 'Geser untuk simpan';
            pindah(0);
        }
    }

    kenop.onpointerdown = e => {
        awalX = e.clientX - x;
        jalur.classList.remove('halus');
        kenop.setPointerCapture(e.pointerId);
    };
    kenop.onpointermove = e => { if (awalX !== null) pindah(e.clientX - awalX); };
    kenop.onpointerup = kenop.onpointercancel = e => {
        if (awalX === null) return;
        awalX = null;
        jalur.classList.add('halus');
        if (e.type === 'pointerup' && x > batas() * .85) jalankan(); else pindah(0);
    };
    kenop.onclick = e => { if (e.detail === 0) jalankan(); };
    // supaya menggeser tombol tidak dianggap usapan intro
    ['touchstart', 'touchend'].forEach(n => jalur.addEventListener(n, e => e.stopPropagation(), { passive: true }));
})();