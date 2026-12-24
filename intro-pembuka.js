/* Semua urusan intro: animasi logo, terbang ke header, layar privasi.
   Dipasang tepat setelah <body>. */
(() => {
    if (window.introTerpasang) return; // cegah intro dobel
    window.introTerpasang = true;
    const tanpaGerak = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const garis = 'fill="none" stroke="#f4f5f0" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"';

    const gaya = document.createElement('style');
    gaya.textContent = `
    body{touch-action:pan-y pinch-zoom}
    #splash{position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#f4f5f0;touch-action:none;background:#2243b6 repeating-linear-gradient(to bottom,transparent 0 39px,rgba(255,255,255,.07) 39px 40px);transition:opacity .5s ease,visibility .5s}
    #splash.out{opacity:0;visibility:hidden}
    #splash .lg{overflow:visible}
    #splash .roof,#splash .cup{stroke-dasharray:1 1;animation:draw .6s cubic-bezier(.6,0,.2,1) .2s both}
    #splash .cup{animation-delay:.55s}
    #splash .coin{animation:drop .75s 1s both}
    #splash .ring{fill:none;stroke:#d89a00;stroke-width:6;opacity:0;transform-origin:256px 274px;animation:ring .8s ease-out 1.45s both}
    #splash .wm{margin-top:30px;font:800 2.3rem/1 "Bricolage Grotesque",system-ui,sans-serif;animation:wm .8s cubic-bezier(.2,.7,.2,1) 1.65s both}
    #splash .tg{margin-top:10px;font-size:.92rem;color:#c9d1e8;animation:fade .6s ease 2.1s both}
    @keyframes draw{0%{stroke-dashoffset:1;opacity:0}1%{opacity:1}100%{stroke-dashoffset:0;opacity:1}}
    @keyframes drop{0%{transform:translateY(-240px);opacity:0;animation-timing-function:cubic-bezier(.55,0,1,.45)}12%{opacity:1}60%{transform:translateY(0);animation-timing-function:ease-out}78%{transform:translateY(-16px);animation-timing-function:ease-in}100%{transform:translateY(0);opacity:1}}
    @keyframes ring{0%{opacity:.85;transform:scale(1)}100%{opacity:0;transform:scale(3.4)}}
    @keyframes wm{0%{opacity:0;letter-spacing:.35em;transform:translateY(8px)}100%{opacity:1;letter-spacing:-.02em;transform:none}}
    @keyframes fade{from{opacity:0}to{opacity:1}}
    @media (prefers-reduced-motion:reduce){#splash *{animation-duration:.01s!important;animation-delay:0s!important}}`;
    document.head.append(gaya);

    const layar = document.createElement('div');
    layar.id = 'splash';
    layar.innerHTML = `
    <svg class="lg" viewBox="0 0 512 512" width="140" height="140">
        <circle class="ring" cx="256" cy="274" r="26"/>
        <g ${garis}>
            <path class="roof" pathLength="1" d="M92 228 256 100 420 228"/>
            <path class="cup" pathLength="1" d="M176 278v62a80 80 0 0 0 160 0v-62"/>
        </g>
        <circle class="coin" cx="256" cy="274" r="26" fill="#d89a00"/>
    </svg>
    <div class="wm">Uang Kost</div>
    <div class="tg">Atur uang bulanan anda, tetap cukup.</div>`;
    const isiIntro = layar.innerHTML;
    document.body.prepend(layar);
    // buang layar intro lama kalau masih tertinggal di index.html
    document.addEventListener('DOMContentLoaded', () =>
        document.querySelectorAll('#splash').forEach(x => { if (x !== layar) x.remove(); }));

    let tertutup = true, terbang = null, otomatis;

    function bersihkan() {
        if (terbang) terbang.remove();
        terbang = null;
        const logoAtas = document.querySelector('header h1 svg');
        if (logoAtas) logoAtas.style.visibility = '';
        const logoBesar = layar.querySelector('.lg');
        if (logoBesar) logoBesar.style.visibility = '';
    }

    // buka layar: logo meluncur dari tengah ke logo di header
    function buka() {
        if (!tertutup) return;
        tertutup = false;
        clearTimeout(otomatis);
        const logoAtas = document.querySelector('header h1 svg');
        const logoBesar = layar.querySelector('.lg');
        const dari = logoBesar.getBoundingClientRect();
        layar.style.transition = '';
        layar.classList.add('out');
        if (tanpaGerak || !logoAtas || !logoAtas.animate) return;

        const ke = logoAtas.getBoundingClientRect();
        const ns = 'http://www.w3.org/2000/svg';
        terbang = document.createElementNS(ns, 'svg');
        const isi = document.createElementNS(ns, 'use');
        isi.setAttribute('href', '#logo');
        terbang.append(isi);
        terbang.style.cssText = `position:fixed;z-index:1000;pointer-events:none;left:${dari.left}px;top:${dari.top}px;width:${dari.width}px;height:${dari.height}px;transform-origin:0 0`;
        document.body.append(terbang);
        logoAtas.style.visibility = 'hidden';
        logoBesar.style.visibility = 'hidden';

        terbang.animate([
            { transform: 'none' },
            { transform: `translate(${ke.left - dari.left}px, ${ke.top - dari.top}px) scale(${ke.width / dari.width})` }
        ], { duration: 700, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' }).onfinish = bersihkan;
    }

    // tampilkan layar seketika dan ulangi intro dari awal, lalu terbuka sendiri
    function putar() {
        clearTimeout(otomatis);
        bersihkan();
        tertutup = true;
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        layar.style.transition = 'none';
        layar.classList.remove('out');
        layar.innerHTML = isiIntro; // isi baru = animasi mulai lagi
        otomatis = setTimeout(buka, tanpaGerak ? 900 : 2700);
    }

    putar();

    // keluar aplikasi = tutup; kembali = intro ulang dan data dimuat ulang
    document.addEventListener('visibilitychange', () => {
        putar();
        if (document.hidden) clearTimeout(otomatis);
        else if (typeof load === 'function') load();
    });

    // usap ke kiri atau kanan = tertutup (atas-bawah tetap untuk scroll)
    let awal = null;
    document.addEventListener('touchstart', e => {
        const t = e.touches[0];
        awal = e.touches.length === 1 && !e.target.closest('input, select, #splash')
            ? { x: t.clientX, y: t.clientY } : null;
    }, { passive: true });
    document.addEventListener('touchend', e => {
        if (!awal || tertutup) return;
        const t = e.changedTouches[0], dx = t.clientX - awal.x, dy = t.clientY - awal.y;
        awal = null;
        if (Math.abs(dx) > 90 && Math.abs(dx) > Math.abs(dy) * 2) {
            putar();
            if (typeof load === 'function') load();
        }
    }, { passive: true });
})();