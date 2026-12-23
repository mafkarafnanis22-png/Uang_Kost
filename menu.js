/* Menu logo, notifikasi, dan keluar. Pasang paling bawah, setelah tema.js */
(() => {
    const svg = d => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
    const IKON = {
        lonceng: svg('M18 16V11a6 6 0 0 0-12 0v5l-2 2h16zM10 21h4'),
        keluar: svg('M9 4H5v16h4M16 8l4 4-4 4M20 12H9'),
        ok: svg('M5 12l5 5 9-10'),
        hemat: svg('M4 7l6 6 4-4 6 6M20 10v5h-5'),
        boros: svg('M12 4l9 16H3zM12 10v4M12 17v.1')
    };

    document.head.append(el('style', '', `
    header h1{cursor:pointer;position:relative;user-select:none}
    header h1::after{content:"";width:6px;height:6px;border:solid var(--mut);border-width:0 2px 2px 0;transform:rotate(45deg);margin:-4px 0 0 -2px}
    header h1.baru::before{content:"";position:absolute;left:23px;top:-3px;width:10px;height:10px;border-radius:50%;background:var(--bad);border:2px solid var(--paper);z-index:1}
    .menu{position:absolute;top:100%;left:max(12px,calc(50% - 228px));width:min(280px,calc(100% - 24px));margin-top:8px;padding:8px;background:#fff;border:1px solid var(--line);border-radius:18px;box-shadow:0 16px 40px rgba(27,34,51,.16)}
    .menu button{display:flex;align-items:center;gap:14px;width:100%;padding:13px 14px;border:0;border-radius:12px;background:none;color:var(--ink);font:500 1rem var(--f);text-align:left}
    .menu button:active{background:#eef0ea}
    .menu .keluar{color:var(--bad);background:#fdefee}
    .menu em{margin-left:auto;font-style:normal;font-size:.75rem;font-weight:700;background:var(--bad);color:#fff;border-radius:20px;padding:1px 8px}
    .pusat{position:fixed;inset:0;z-index:150;background:var(--paper);overflow:auto;padding:calc(env(safe-area-inset-top) + 16px) 18px calc(env(safe-area-inset-bottom) + 24px)}
    .pusat>div{max-width:444px;margin:0 auto}
    .pusat .atas{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid var(--ink);padding-bottom:10px}
    .pusat h2{margin:0;font-size:1.3rem}
    .pusat button{border:0;background:none;color:var(--blue);font:600 .95rem var(--f);padding:8px 0}
    .nt{display:flex;gap:12px;padding:14px 0;border-bottom:1px solid var(--line)}
    .nt i{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:#e3e8f8;color:var(--blue)}
    .nt.ok i,.nt.hemat i{background:#dcf2e6;color:#1f7a4d}
    .nt.boros i{background:#fdecea;color:var(--bad)}
    .nt div{flex:1;min-width:0;overflow-wrap:anywhere}
    .nt b{display:block}
    .nt small{display:block;color:var(--mut)}
    .nt.belum b::after{content:"";display:inline-block;width:7px;height:7px;margin-left:8px;border-radius:50%;background:var(--bad)}`));

    const judul = document.querySelector('header h1');
    judul.tabIndex = 0;
    judul.setAttribute('role', 'button');
    judul.setAttribute('aria-label', 'Uang Kost, buka menu');

    // penyimpanan notifikasi di HP, paling banyak 30
    const baca = () => { try { return JSON.parse(localStorage.getItem('uk_notif')) || []; } catch (e) { return []; } };
    const simpan = a => { localStorage.setItem('uk_notif', JSON.stringify(a.slice(0, 30))); judul.classList.toggle('baru', a.some(n => !n.baca)); };

    // kunci yang sama tidak dibuat dua kali
    function catat(jenis, nama, isi, kunci) {
        const a = baca(), lama = kunci && a.find(n => n.kunci === kunci);
        if (lama) { if (lama.isi !== isi) { lama.isi = isi; simpan(a); } return; }
        simpan([{ jenis, nama, isi, kunci, waktu: Date.now(), baca: false }, ...a]);
    }

    // notifikasi setelah berhasil menyimpan
    const asliPost = post;
    post = async body => {
        const lama = D.items.find(i => i.id === body.id);
        const r = await asliPost(body);
        if (!r.ok) return r;
        const rinci = i => i.kategori + ' ' + rp(i.jumlah) + (i.catatan ? ', ' + i.catatan : '');
        if (body.action === 'add') catat('ok', 'Pengeluaran dicatat', rinci(body));
        if (body.action === 'edit') catat('ok', 'Pengeluaran diubah', rinci(body));
        if (body.action === 'delete') catat('ok', 'Pengeluaran dihapus', lama ? rinci(lama) : '');
        if (body.action === 'config') catat('ok', 'Pengaturan disimpan', 'Nominal ' + rp(body.saldo));
        if (body.action === 'baru') catat('ok', 'Uang baru dimulai', 'Nominal ' + rp(body.saldo));
        return r;
    };

    // penilaian hemat atau boros
    function nilai() {
        const c = D.config;
        if (!c || !c.saldo) return;
        const h = hitung(), ke = D.ke || 1, now = ymd(new Date());
        const kunci = 'boros-' + ke + '-' + now;
        if (h.sisaHari && h.pakaiHariIni > h.batas) catat('boros', 'Hari ini boros', 'Lewat ' + rp(h.pakaiHariIni - h.batas) + ' dari batas harian.', kunci);
        else if (baca().some(n => n.kunci === kunci)) simpan(baca().filter(n => n.kunci !== kunci));

        const k = new Date(); k.setDate(k.getDate() - 1);
        const kemarin = ymd(k);
        if (kemarin >= c.mulai && kemarin <= c.selesai) {
            const harian = D.items.filter(i => i.kategori !== 'Darurat');
            const jumlah = a => a.reduce((t, i) => t + i.jumlah, 0);
            const sebelum = jumlah(harian.filter(i => i.tanggal < kemarin || i.tanggal > now));
            const target = Math.max(0, (c.saldo * (c.makan + c.jajan + (c.kebutuhan || 0)) / 100 - sebelum) / (selisih(kemarin, c.selesai) + 1));
            const beda = Math.round(target - jumlah(harian.filter(i => i.tanggal === kemarin)));
            catat(beda < 0 ? 'boros' : 'hemat', beda < 0 ? 'Kemarin boros' : 'Kemarin hemat',
                beda < 0 ? 'Lewat ' + rp(-beda) + ' dari target.' : 'Tersisa ' + rp(beda) + ' dari target. Pertahankan.', 'kemarin-' + ke + '-' + kemarin);
        }
        KAT.forEach(n => {
            const p = h.per[n];
            if (p.alok && p.pakai >= p.alok * .8) catat('boros', 'Anggaran ' + n.toLowerCase() + ' menipis', 'Sisa ' + rp(p.sisa) + ' dari ' + rp(p.alok) + '.', 'tipis-' + ke + '-' + n);
        });
    }
    const asliRender = render;
    render = () => { asliRender(); nilai(); };

    const kapan = t => Date.now() - t < 60000 ? 'Baru saja'
        : new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

    function bukaNotifikasi() {
        const layar = el('div', 'pusat'), isi = el('div'), atas = el('div', 'atas');
        const tutup = el('button', '', 'Tutup'), bersih = el('button', '', 'Hapus semua'), daftar = el('div');
        const a = baca();
        const kosong = () => daftar.replaceChildren(el('div', 'empty', 'Belum ada notifikasi. Catat pengeluaran, kabarnya muncul di sini.'));
        a.forEach(n => {
            const baris = el('div', 'nt ' + n.jenis + (n.baca ? '' : ' belum')), ikon = el('i'), teks = el('div');
            ikon.innerHTML = IKON[n.jenis] || IKON.ok;
            teks.append(el('b', '', n.nama), el('span', '', n.isi), el('small', '', kapan(n.waktu)));
            baris.append(ikon, teks);
            daftar.append(baris);
        });
        if (!a.length) kosong();
        // yang hari ini dan kemarin tetap disimpan kuncinya agar tidak muncul lagi setelah dihapus
        bersih.onclick = () => { localStorage.setItem('uk_notif', JSON.stringify(baca().filter(n => n.kunci).map(n => ({ ...n, sembunyi: true, baca: true })))); kosong(); judul.classList.remove('baru'); };
        tutup.onclick = () => layar.remove();
        daftar.querySelectorAll('.nt').forEach((baris, i) => { if (a[i].sembunyi) baris.remove(); });
        if (a.length && !daftar.children.length) kosong();
        atas.append(el('h2', '', 'Notifikasi'), tutup);
        isi.append(atas, daftar, bersih);
        layar.append(isi);
        document.body.append(layar);
        simpan(a.map(n => ({ ...n, baca: true })));
    }

    let menu = null;
    const tutupMenu = () => { if (menu) menu.remove(); menu = null; };

    function bukaMenu() {
        if (menu) return tutupMenu();
        menu = el('div', 'menu');
        const tombol = (ikon, teks, aksi, kelas) => {
            const b = el('button', kelas);
            b.type = 'button';
            b.innerHTML = IKON[ikon];
            b.append(el('span', '', teks));
            b.onclick = () => { tutupMenu(); aksi(); };
            menu.append(b);
            return b;
        };
        const belum = baca().filter(n => !n.baca).length;
        const nb = tombol('lonceng', 'Notifikasi', bukaNotifikasi);
        if (belum) nb.append(el('em', '', belum));
        tombol('keluar', 'Keluar', () => { sessionStorage.removeItem('uk_pin'); location.reload(); }, 'keluar');
        document.querySelector('header').append(menu);
    }

    judul.onclick = bukaMenu;
    judul.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bukaMenu(); } };
    document.addEventListener('click', e => { if (menu && !menu.contains(e.target) && !judul.contains(e.target)) tutupMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') tutupMenu(); });

    simpan(baca());
    if (D.config) render();
})();