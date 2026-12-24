/* Header: lonceng, akun (Keluar), periode, panel notifikasi. Pengganti menu.js */
(() => {
    const svg = d => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
    const IKON = {
        lonceng: svg('M18 16V11a6 6 0 0 0-12 0v5l-2 2h16zM10 21h4'),
        keluar: svg('M9 4H5v16h4M16 8l4 4-4 4M20 12H9'),
        ok: svg('M5 12l5 5 9-10'),
        hapus: svg('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v5M14 11v5'),
        ubah: svg('M4 20h4L19 9l-4-4L4 16zM13 7l4 4'),
        hemat: svg('M4 7l6 6 4-4 6 6M20 10v5h-5'),
        boros: svg('M12 4l9 16H3zM12 10v4M12 17v.1')
    };

    document.head.append(el('style', '', `
    header{background:#fff}
    header .wrap{flex-wrap:wrap;align-items:center;gap:10px}
    header h1{margin-right:auto}
    header .bulat{position:relative;width:42px;height:42px;padding:0;border-radius:50%;border:1px solid var(--line);background:#fff;color:var(--ink);display:grid;place-items:center;font:800 1rem var(--f)}
    header .akun{border:0;background:#e3e8f8;color:var(--blue)}
    header .bulat em{position:absolute;top:-3px;right:-3px;min-width:18px;border-radius:20px;background:var(--bad);color:#fff;font:700 .7rem/18px var(--f);font-style:normal}
    header small#sub{order:3;width:100%;display:flex;justify-content:space-between;align-items:center;text-align:left;border-radius:12px;padding:9px 14px;cursor:pointer}
    header small#sub::after{content:"";width:7px;height:7px;border:solid var(--blue);border-width:0 2px 2px 0;transform:rotate(45deg)}
    .menu{position:absolute;top:66px;right:max(14px,calc(50% - 222px));width:220px;padding:8px;background:#fff;border:1px solid var(--line);border-radius:18px;box-shadow:0 16px 40px rgba(27,34,51,.16)}
    .menu button{display:flex;gap:14px;width:100%;padding:13px 14px;border:0;border-radius:12px;background:#fdefee;color:var(--bad);font:700 1rem var(--f)}
    .panel{max-height:88vh;display:flex;flex-direction:column;padding-top:18px}
    .panel .atas{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}
    .panel .tutup{width:40px;height:40px;border:0;border-radius:50%;background:var(--paper);font-size:1.3rem}
    .panel .daftar{overflow:auto;min-height:0}
    .nt{display:flex;gap:12px;align-items:center;margin-top:8px;padding:10px;border:1px solid var(--line);border-radius:14px}
    .nt i{flex:none;width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:#e3e8f8;color:var(--blue)}
    .nt div{flex:1;min-width:0;overflow-wrap:anywhere;font-size:.85rem}
    .nt div b{font-size:.9rem}
    .nt small{align-self:flex-start;color:var(--mut);font-size:.72rem}
    .nt.ok i{background:#e5f3ea;color:#1f7a4d}
    .nt.hapus i{background:#ecedf1;color:#555d6e}
    .nt.hemat{background:#e5f3ea}.nt.boros{background:#fdecec}
    .nt.hemat i{background:#fff;color:#1f7a4d}.nt.boros i{background:#fff;color:var(--bad)}
    .panel .semua{margin-top:12px;padding:13px;border:1px solid var(--line);border-radius:14px;background:#fff;color:var(--blue);font:700 .95rem var(--f)}`));

    const baca = () => { try { return JSON.parse(localStorage.getItem('uk_notif')) || []; } catch (e) { return []; } };

    const lonceng = el('button', 'bulat'), akun = el('button', 'bulat akun', 'A');
    lonceng.type = akun.type = 'button';
    lonceng.setAttribute('aria-label', 'Notifikasi');
    akun.setAttribute('aria-label', 'Akun');
    $('sub').before(lonceng, akun);

    function lencana() {
        const n = baca().filter(x => !x.baca).length;
        lonceng.innerHTML = IKON.lonceng + (n ? `<em>${n}</em>` : '');
    }
    const simpan = a => { localStorage.setItem('uk_notif', JSON.stringify(a.slice(0, 30))); lencana(); };

    // kunci yang sama tidak dibuat dua kali
    function catat(jenis, nama, isi, kunci) {
        const a = baca(), lama = kunci && a.find(n => n.kunci === kunci);
        if (lama) { if (lama.isi !== isi) { lama.isi = isi; simpan(a); } return; }
        simpan([{ jenis, nama, isi, kunci, waktu: Date.now(), baca: false }, ...a]);
    }

    const asliPost = post;
    post = async body => {
        const lama = D.items.find(i => i.id === body.id);
        const r = await asliPost(body);
        if (!r.ok) return r;
        const rinci = i => i.kategori + ' ' + rp(i.jumlah) + (i.catatan ? ' · ' + i.catatan : '');
        if (body.action === 'add') catat('ok', 'Pengeluaran dicatat', rinci(body));
        if (body.action === 'edit') catat('ok', 'Pengeluaran diubah', rinci(body));
        if (body.action === 'delete') catat('ok', 'Pengeluaran dihapus', lama ? rinci(lama) : '');
        if (body.action === 'config') catat('ok', 'Pengaturan disimpan', 'Nominal ' + rp(body.saldo));
        if (body.action === 'baru') catat('ok', 'Uang baru dimulai', 'Nominal ' + rp(body.saldo));
        return r;
    };

    function nilai() {
        const c = D.config;
        if (!c || !c.saldo) return;
        const h = hitung(), ke = D.ke || 1, now = ymd(new Date()), kunci = 'boros-' + ke + '-' + now;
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
            const p = h.per[n], nama = n.toLowerCase();
            if (p.alok && p.pakai > p.alok) catat('boros', 'Anggaran ' + nama + ' terlampaui', 'Lewat ' + rp(-p.sisa) + ' dari anggaran ' + rp(p.alok) + '.', 'lewat-' + ke + '-' + n);
            else if (p.alok && p.pakai >= p.alok * .8) catat('boros', 'Anggaran ' + nama + ' menipis', 'Sisa ' + rp(p.sisa) + ' dari ' + rp(p.alok) + '.', 'tipis-' + ke + '-' + n);
        });
    }
    const asliRender = render;
    render = () => { asliRender(); nilai(); };

    function kapan(t) {
        const d = new Date(t);
        return ymd(d) === ymd(new Date()) ? d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
            : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    }

    function bukaNotifikasi() {
        const tirai = el('div', 'tirai'), panel = el('div', 'lembar panel'), atas = el('div', 'atas');
        const tutup = el('button', 'tutup', '×'), daftar = el('div', 'daftar'), bersih = el('button', 'semua', 'Hapus semua');
        const a = baca(), tampil = a.filter(n => !n.sembunyi);
        const kosong = () => { daftar.replaceChildren(el('div', 'empty', 'Belum ada notifikasi. Catat pengeluaran, kabarnya muncul di sini.')); bersih.hidden = true; };
        tampil.forEach(n => {
            const jenis = /dihapus/.test(n.nama) ? 'hapus' : /diubah|disimpan/.test(n.nama) ? 'ubah' : n.jenis;
            const baris = el('div', 'nt ' + jenis), ikon = el('i'), teks = el('div');
            ikon.innerHTML = IKON[jenis] || IKON.ok;
            teks.append(el('b', '', n.nama), el('div', '', n.isi));
            baris.append(ikon, teks, el('small', '', kapan(n.waktu)));
            daftar.append(baris);
        });
        if (!tampil.length) kosong();
        bersih.onclick = () => { simpan(baca().filter(n => n.kunci).map(n => ({ ...n, sembunyi: true, baca: true }))); kosong(); };
        tutup.onclick = () => tirai.remove();
        tirai.onclick = e => { if (e.target === tirai) tirai.remove(); };
        atas.append(el('b', '', 'Notifikasi'), tutup);
        panel.append(atas, daftar, bersih);
        tirai.append(panel);
        document.body.append(tirai);
        simpan(a.map(n => ({ ...n, baca: true })));
    }

    let menu = null;
    const tutupMenu = () => { if (menu) menu.remove(); menu = null; };
    akun.onclick = () => {
        if (menu) return tutupMenu();
        menu = el('div', 'menu');
        const keluar = el('button');
        keluar.type = 'button';
        keluar.innerHTML = IKON.keluar + 'Keluar';
        keluar.onclick = () => { sessionStorage.removeItem('uk_pin'); location.reload(); };
        menu.append(keluar);
        document.querySelector('header').append(menu);
    };
    document.addEventListener('click', e => { if (menu && !menu.contains(e.target) && !akun.contains(e.target)) tutupMenu(); });

    lonceng.onclick = () => { tutupMenu(); bukaNotifikasi(); };
    $('sub').onclick = () => tab('rekap'); // arsip uang ada di Rekap

    lencana();
    if (D.config) render();
})();