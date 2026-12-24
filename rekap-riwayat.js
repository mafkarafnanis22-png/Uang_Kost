/* Tambahan Uang Kost: tab Rekap + Riwayat buka-tutup. Pasang setelah script utama. */
(() => {
    document.head.append(el('style', '', `
    details.d{background:#fff;border:1px solid var(--line);border-radius:10px;margin-top:10px;overflow:hidden}
    .d summary{display:flex;align-items:center;gap:10px;padding:14px;cursor:pointer;list-style:none}
    .d summary::-webkit-details-marker{display:none}
    .d summary::after{content:"";width:7px;height:7px;border:solid var(--mut);border-width:0 2px 2px 0;transform:rotate(45deg)}
    .d[open] summary::after{transform:rotate(225deg)}
    .d summary>span{flex:1;min-width:0;font-weight:700}
    .d summary small{display:block;font-weight:400;color:var(--mut)}
    .d .isi{padding:0 14px;border-top:1px solid var(--ink)}
    .d .isi>:last-child{border-bottom:0}
    .d .ledger{margin:0;border:0}
    .ok{color:#1f7a4d}`));

    // susun halaman: pindahkan kartu cetak ke tab Rekap
    const sec = el('section'); sec.id = 'v-rekap'; sec.hidden = true;
    const sum = el('dl', 'ledger'), list = el('div'), cetak = $('v-hist').querySelector('.card');
    cetak.querySelector('b').textContent = 'Cetak rekap';
    sec.append(el('h2', 'h', 'Rekap harian'), sum, cetak, list);
    $('v-set').before(sec);
    $('v-hist').prepend(el('h2', 'h', 'Riwayat'), el('div', 'mut', 'Ketuk tanggal untuk melihat rincian.'));

    const nb = el('button'); nb.dataset.t = 'rekap';
    nb.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20h16M7 16v-5M12 16V5M17 16v-8"/></svg>Rekap';
    nb.onclick = () => tab('rekap');
    document.querySelector('nav [data-t="set"]').before(nb);

    tab = n => {
        ['home', 'add', 'hist', 'rekap', 'set'].forEach(k => $('v-' + k).hidden = k !== n);
        document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.t === n));
        scrollTo(0, 0);
    };

    const buka = new Set();
    const total = a => a.reduce((t, i) => t + i.jumlah, 0);
    const hari = d => tgl(d, { weekday: 'long', day: 'numeric', month: 'short' });
    const jamSetor = w => w ? ' · ' + new Date(w).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '';
    const perTanggal = () => D.items.reduce((o, i) => ((o[i.tanggal] = o[i.tanggal] || []).push(i), o), {});
    const ket = n => n < 0 ? 'Lewat ' + rp(-n) : 'Hemat ' + rp(n);
    const baris = (k, v, c) => { const r = el('div'); r.append(el('dt', '', k), el('dd', c || '', v)); return r; };

    function lipat(key, judul, info, kanan, cls, isi) {
        const d = el('details', 'd'), s = el('summary'), t = el('span', '', judul), body = el('div', 'isi');
        t.append(el('small', '', info)); s.append(t, el('b', cls, kanan));
        body.append(...isi); d.append(s, body);
        d.open = buka.has(key);
        d.ontoggle = () => d.open ? buka.add(key) : buka.delete(key);
        return d;
    }

    // target harian = sisa makan+jajan di awal hari itu dibagi sisa hari
    function harian() {
        const c = D.config, now = ymd(new Date()), out = [];
        if (!c || !c.saldo || !c.mulai || !c.selesai) return out;
        const items = D.items.filter(i => i.kategori !== 'Darurat');
        const x = new Date(c.mulai + 'T00:00:00');
        for (let d = ymd(x); d <= now && d <= c.selesai; x.setDate(x.getDate() + 1), d = ymd(x)) {
            const sebelum = total(items.filter(i => i.tanggal < d || i.tanggal > now));
            const target = Math.max(0, (c.saldo * (c.makan + c.jajan + (c.kebutuhan || 0)) / 100 - sebelum) / (selisih(d, c.selesai) + 1));
            const pakai = total(items.filter(i => i.tanggal === d));
            out.push({
                d, target, pakai, beda: Math.round(target - pakai),
                darurat: total(D.items.filter(i => i.tanggal === d && i.kategori === 'Darurat')),
                sisa: c.saldo - total(D.items.filter(i => i.tanggal <= d))
            });
        }
        return out;
    }

    function renderRekap() {
        const rows = harian();
        if (!rows.length) { sum.replaceChildren(); return list.replaceChildren(el('div', 'empty', 'Belum ada rekap. Atur uang dan periode di tab Atur.')); }
        const h = rows.filter(r => r.beda > 0), l = rows.filter(r => r.beda < 0), sisa = hitung().sisaTotal;
        sum.replaceChildren(
            baris('Sisa uang', rp(sisa), sisa < 0 ? 'over' : ''),
            baris('Total hemat (' + h.length + ' hari)', rp(h.reduce((a, r) => a + r.beda, 0)), 'ok'),
            baris('Total lewat (' + l.length + ' hari)', rp(-l.reduce((a, r) => a + r.beda, 0)), 'over'));
        list.replaceChildren(...rows.reverse().map(r => {
            const dl = el('dl', 'ledger');
            const jml = k => total(D.items.filter(i => i.tanggal === r.d && i.kategori === k));
            dl.append(baris('Target harian', rp(r.target)),
                baris('Terpakai (makan + jajan)', rp(jml('Makan') + jml('Jajan'))),
                baris('Kebutuhan', rp(jml('Kebutuhan'))),
                baris('Dana darurat', rp(jml('Darurat'))),
                baris('Sisa uang', rp(r.sisa), r.sisa < 0 ? 'over' : ''));
            return lipat('r' + r.d, hari(r.d), (r.d === ymd(new Date()) ? 'Hari ini, ' : '') + 'sisa ' + rp(r.sisa), ket(r.beda), r.beda < 0 ? 'over' : 'ok', [dl]);
        }));
    }

    renderHist = () => {
        renderRekap();
        const by = perTanggal(), days = Object.keys(by).sort().reverse();
        if (!days.length) return $('hist').replaceChildren(el('div', 'empty', 'Belum ada pengeluaran. Catat lewat tab Catat.'));
        $('hist').replaceChildren(...days.map(d => lipat('h' + d, hari(d), by[d].length + ' pengeluaran', rp(total(by[d])), '', by[d].map(i => {
            const row = el('div', 'it'), dot = el('span', 'dot'), n = el('div', 'n'), del = el('button', 'del', '✕');
            dot.style.background = WARNA[i.kategori];
            n.append(el('div', '', i.catatan || i.kategori), el('small', '', i.kategori + jamSetor(i.waktu)));
            del.onclick = () => hapus(i);
            row.append(dot, n, el('b', '', rp(i.jumlah)), del);
            return row;
        }))));
    };

    gambarRekap = fmt => {
        const rows = harian(), by = perTanggal(), c = D.config;
        if (!c || !c.saldo || (!rows.length && !D.items.length)) return toast('Belum ada data untuk dicetak');
        const h = hitung(), L = []; // tiap baris: [kolom, tebal, latar]
        const judul = t => L.push([[]], [[t], true, '#d8dbd0']);
        judul('Ringkasan');
        L.push([['Kategori', 'Jatah', 'Terpakai', 'Sisa'], true]);
        KAT.forEach(k => L.push([[k, rp(h.per[k].alok), rp(h.per[k].pakai), rp(h.per[k].sisa)]]));
        L.push([['Total', rp(c.saldo), rp(c.saldo - h.sisaTotal), rp(h.sisaTotal)], true]);
        judul('Rekap harian');
        L.push([['Tanggal', 'Target', 'Terpakai', 'Hemat / lewat', 'Sisa uang'], true]);
        rows.forEach(r => L.push([[hari(r.d), rp(r.target), rp(r.pakai), ket(r.beda), rp(r.sisa)]]));
        judul('Rincian pengeluaran');
        Object.keys(by).sort().forEach(d => {
            L.push([[hari(d), rp(total(by[d]))], true, '#eceee6']);
            by[d].forEach(i => L.push([[i.catatan || i.kategori, i.kategori + jamSetor(i.waktu), rp(i.jumlah)]]));
        });
        const W = 800, H = 110 + L.length * 26, cv = document.createElement('canvas');
        cv.width = W * 2; cv.height = H * 2;
        const x = cv.getContext('2d'); x.scale(2, 2);
        x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
        x.fillStyle = '#1b2233'; x.font = '700 24px sans-serif'; x.fillText('Rekap Pengeluaran Kost - Uang ke-' + (D.ke || 1), 32, 42);
        x.font = '400 14px sans-serif'; x.fillText('Periode ' + tgl(c.mulai) + ' – ' + tgl(c.selesai), 32, 66);
        L.forEach(([k, tebal, bg], n) => {
            const y = 100 + n * 26;
            if (bg) { x.fillStyle = bg; x.fillRect(24, y - 18, W - 48, 26); }
            x.fillStyle = '#1b2233'; x.font = (tebal ? '700 ' : '400 ') + '14px sans-serif';
            k.forEach((t, j) => {
                const akhir = j && j === k.length - 1;
                x.textAlign = j ? 'right' : 'left';
                const px = !j ? 32 : akhir ? W - 32 : k.length === 3 ? 560 : k.length === 4 ? [0, 370, 550][j] : [0, 300, 420, 570][j];
                x.fillText(t, px, y, j ? 150 : k.length === 5 ? 180 : 380);
            });
            x.textAlign = 'left';
        });
        cv.toBlob(b => {
            if (!b) return toast('Gagal membuat gambar');
            const u = URL.createObjectURL(b), a = document.createElement('a');
            a.href = u; a.download = 'rekap-' + c.mulai + '_' + c.selesai + '.' + fmt;
            document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
            toast('Rekap ' + fmt.toUpperCase() + ' diunduh ✓');
        }, fmt === 'jpg' ? 'image/jpeg' : 'image/png', .92);
    };

    if (D.config) render();
})();