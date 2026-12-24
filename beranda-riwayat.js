/* Kartu kategori Beranda + baris Riwayat. Pasang PALING bawah */
(() => {
    const ikon = d => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='${d}'/%3E%3C/svg%3E") center/22px no-repeat`;
    const GAYA = {
        Makan: ['#2243b6', 'M6 3v6a2 2 0 0 0 4 0V3M8 3v18M17 21V3c-2 1-3 4-3 8h3'],
        Darurat: ['#c8372d', 'M12 3l8 3v5c0 5-3 8-8 10-5-2-8-5-8-10V6zM12 9v6M9 12h6'],
        Jajan: ['#9a6b00', 'M6 8h12l-1.5 13h-9zM5 8h14M12 8l2-5h3'],
        Kebutuhan: ['#1f7a4d', 'M5 8h14l-1 13H6zM9 10V6a3 3 0 0 1 6 0v4']
    };

    document.head.append(el('style', '', `
    .ik{position:relative;width:44px;height:44px;border-radius:12px;background:color-mix(in srgb,var(--w) 12%,#fff)}
    .ik::before{content:"";position:absolute;inset:0;background:var(--w);-webkit-mask:var(--m);mask:var(--m)}
    #v-home #kats .card.kc{display:grid;grid-template-columns:44px 1fr;column-gap:14px;border:1px solid var(--line)}
    .kc .ik{grid-row:1/4}
    .kc .row b small{font-weight:400;color:var(--mut);font-size:.9rem}
    .kc .bar{margin:6px 0;height:8px;background:color-mix(in srgb,var(--w) 12%,#fff)}
    .kc .mut{font-size:.78rem}
    #hist .it{display:grid;grid-template-columns:44px 1fr auto auto;gap:10px}
    #hist .it .ik{border-radius:12px;width:44px;height:44px}
    #hist .it>b{grid-column:3/5;justify-self:end}
    #hist .it .del{grid-row:2;width:44px;height:44px;border-radius:50%;background:#fdecea;color:var(--bad)}
    #hist .it .del[aria-label="Edit"]{grid-column:3;background:#e3e8f8;color:var(--blue)}`));

    const pasang = (e, k) => {
        e.style.setProperty('--w', GAYA[k][0]);
        e.style.setProperty('--m', ikon(GAYA[k][1]));
    };

    const lama = render;
    render = () => {
        lama();
        const c = D.config;
        document.querySelectorAll('#kats .card').forEach((kartu, n) => {
            const k = KAT[n], i = el('i', 'ik'), judul = kartu.querySelector('.row b');
            kartu.classList.add('kc');
            pasang(kartu, k);
            judul.textContent = k + ' ';
            judul.append(el('small', '', c[k.toLowerCase()] + '%'));
            kartu.prepend(i);
        });
        document.querySelectorAll('#hist .it').forEach(baris => {
            const k = KAT.find(x => baris.querySelector('small').textContent.startsWith(x));
            const titik = baris.querySelector('.dot');
            if (!k || !titik) return;
            titik.className = 'ik';
            titik.style.background = '';
            pasang(titik, k);
        });
    };

    if (D.config) render();
})();