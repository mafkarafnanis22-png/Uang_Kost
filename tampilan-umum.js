/* Kartu, notifikasi singkat, dan dialog konfirmasi. Pasang setelah catat-atur-geser.js */
(() => {
    document.head.append(el('style', '', `
    header{border-bottom:1px solid var(--line)}
    header small{background:#e3e8f8;color:var(--blue);font-weight:600}

    .hero{background:var(--blue);color:#fff;border-radius:24px;padding:22px 20px;transition:background .3s}
    .hero:has(.big.over){background:var(--bad)}
    .hero .k,.hero .note{color:rgba(255,255,255,.82)}
    .hero .big,.hero .big.over{color:#fff;font-size:clamp(2.4rem,12vw,3.4rem)}
    .hero .meter{background:rgba(255,255,255,.22);border-radius:6px}
    .hero .meter i,.hero .meter i.over{background:#ffc93c;border-radius:6px}

    #v-home .ledger,#v-rekap>.ledger{display:grid;grid-template-columns:1fr 1fr;gap:10px;border:0;margin:14px 0 26px}
    #v-home .ledger>div,#v-rekap>.ledger>div{flex-direction:column;gap:4px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:13px 14px}
    #v-home .ledger dd,#v-rekap>.ledger dd{font-size:1.1rem;font-weight:800}
    #v-rekap>.ledger>div:first-child{grid-column:1/-1}

    #kats .card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;margin-top:10px}
    #kats .bar{height:9px;border-radius:6px}
    #kats .bar i{border-radius:6px}

    details.d{border-radius:18px}
    .d .isi{border-top:1px dashed var(--line)}
    .d[open] .isi{animation:muncul .25s ease}
    
        /* Tombol Edit & Hapus di Riwayat */
    #hist .it{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto auto!important;grid-template-areas:none!important;align-items:center;column-gap:8px;row-gap:8px}
    #hist .it>*{grid-area:auto!important;order:0!important;margin:0!important}
    #hist .it>.dot{grid-column:1!important;grid-row:1!important}
    #hist .it>.n{grid-column:2!important;grid-row:1!important;min-width:0;padding-left:4px}
    #hist .it>b{grid-column:3/5!important;grid-row:1!important;justify-self:end}

    #hist .it>.del{grid-column:4!important;grid-row:2!important;position:static!important;display:flex!important;align-items:center;justify-content:center;gap:6px;width:auto!important;height:38px!important;padding:0 14px!important;border:0;border-radius:12px!important;background:#fdecea!important;color:var(--bad)!important;font-size:0!important;cursor:pointer}
    #hist .it>.del[aria-label="Edit"]{grid-column:3!important;justify-self:end;background:#e3e8f8!important;color:var(--blue)!important}
    #hist .it>.del::before{content:"";width:16px;height:16px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13'/%3E%3C/svg%3E") center/contain no-repeat}
    #hist .it>.del[aria-label="Edit"]::before{-webkit-mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 20h4L19 9l-4-4L4 16zM13 7l4 4'/%3E%3C/svg%3E");mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 20h4L19 9l-4-4L4 16zM13 7l4 4'/%3E%3C/svg%3E")}
    #hist .it>.del::after{content:"Hapus";font-size:.85rem;font-weight:700}
    #hist .it>.del[aria-label="Edit"]::after{content:"Edit"}
    .empty{text-align:center;border:1.5px dashed var(--line);border-radius:18px;padding:30px 18px;margin-top:12px}

    input,select{border-radius:14px;border-color:var(--line)}
    .chips button{border-radius:14px;border-color:var(--line)}
    #v-rekap>.card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:14px;margin-bottom:18px}
    section:not([hidden]){animation:muncul .25s ease}
    @keyframes muncul{from{opacity:0;transform:translateY(6px)}}

    body #toast{top:calc(12px + env(safe-area-inset-top));bottom:auto;z-index:300;display:flex;align-items:center;gap:10px;width:max-content;max-width:calc(100% - 28px);padding:10px 16px 10px 10px;border-radius:16px;background:#fff;color:var(--ink);border:1px solid var(--line);box-shadow:0 12px 30px rgba(27,34,51,.18);text-align:left;font-weight:600;animation:turun .3s cubic-bezier(.2,.8,.2,1)}
    #toast::before{content:"!";flex:none;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:#fff3d1;color:#8a6100;font-weight:800}
    #toast.ok::before{content:"✓";background:#dcf2e6;color:#1f7a4d}
    @keyframes turun{from{opacity:0;margin-top:-16px}}

    .tirai{position:fixed;inset:0;z-index:200;background:rgba(27,34,51,.5);display:flex;align-items:flex-end;justify-content:center;padding:12px 12px calc(12px + env(safe-area-inset-bottom))}
    .lembar{width:100%;max-width:440px;background:#fff;border-radius:24px;padding:22px 20px 16px;animation:muncul .25s ease}
    .lembar b{display:block;font-size:1.2rem;font-weight:800}
    .lembar p{margin:6px 0 18px;color:var(--mut)}
    .lembar .chips button.ya{background:var(--blue);border-color:var(--blue);color:#fff}
    .lembar .chips button.ya.bahaya{background:var(--bad);border-color:var(--bad)}
    @media (prefers-reduced-motion:reduce){section,.d .isi,#toast,.lembar{animation:none!important}}`));

    // kartu utama di Beranda
    const hero = el('div', 'hero');
    $('v-home').prepend(hero);
    hero.append($('v-home').querySelector('.k'), $('jatah'), $('meter').parentElement, $('saran'));

    // notifikasi singkat
    let waktu;
    toast = pesan => {
        const t = $('toast');
        t.classList.toggle('ok', /✓|Dihapus/.test(pesan));
        t.textContent = String(pesan).replace(' ✓', '');
        t.setAttribute('role', 'status');
        t.hidden = false;
        clearTimeout(waktu);
        waktu = setTimeout(() => t.hidden = true, 2800);
    };

    // dialog konfirmasi
    const tanya = (judul, isi, ya, bahaya) => new Promise(selesai => {
        const tirai = el('div', 'tirai'), lembar = el('div', 'lembar'), baris = el('div', 'chips');
        const batal = el('button', '', 'Batal'), oke = el('button', 'ya' + (bahaya ? ' bahaya' : ''), ya);
        lembar.setAttribute('role', 'dialog');
        const tutup = hasil => { tirai.remove(); selesai(hasil); };
        batal.onclick = () => tutup(false);
        oke.onclick = () => tutup(true);
        tirai.onclick = e => { if (e.target === tirai) tutup(false); };
        tirai.onkeydown = e => { if (e.key === 'Escape') tutup(false); };
        baris.append(batal, oke);
        lembar.append(el('b', '', judul), el('p', '', isi), baris);
        tirai.append(lembar);
        document.body.append(tirai);
        batal.focus();
    });

    hapus = async i => {
        if (!await tanya('Hapus pengeluaran?', (i.catatan || i.kategori) + ', ' + rp(i.jumlah), 'Hapus', true)) return;
        try {
            const r = await post({ action: 'delete', id: i.id });
            if (!r.ok) throw new Error(r.alasan);
            await load(); toast('Dihapus');
        } catch (e) { toast(e.message); }
    };

    const baru = $('sSave').nextElementSibling, mulai = baru && baru.onclick;
    if (mulai) baru.onclick = async () => {
        const ke = D.ke || 1;
        if (!await tanya('Mulai uang ke-' + (ke + 1) + '?', 'Uang ke-' + ke + ' akan diarsipkan. Ini tidak bisa dibatalkan.', 'Mulai', false)) return;
        const asli = window.confirm;
        window.confirm = () => true; // sudah dikonfirmasi lewat dialog di atas
        mulai();
        window.confirm = asli;
    };

    if (D.config) render();
})();