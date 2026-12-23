/* Arsip uang ke-1, ke-2, dst. Pasang setelah rekap.js */
(() => {
    const judul = el('h2', 'sec', 'Arsip uang sebelumnya'), daftar = el('div');
    judul.style.marginTop = '30px';
    $('v-rekap').append(judul, daftar);

    const tombol = el('button', 'btn', 'Mulai uang baru');
    tombol.type = 'button';
    tombol.style.cssText = 'margin-top:10px;background:var(--ink)';
    $('sSave').after(tombol);

    const jumlahkan = a => a.reduce((t, i) => t + i.jumlah, 0);
    const lengkap = d => tgl(d, { day: 'numeric', month: 'short', year: 'numeric' });
    const jam = w => w ? ', ' + new Date(w).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '';
    const baris = (k, v) => { const r = el('div'); r.append(el('dt', '', k), el('dd', '', v)); return r; };

    // pinjam data arsip sebentar untuk digambar, lalu kembalikan
    function cetakArsip(a, fmt) {
        const asli = D;
        D = { config: a, items: a.items, ke: a.ke, arsip: asli.arsip };
        try { gambarRekap(fmt); } finally { D = asli; }
    }

    function kartu(a) {
        const d = el('details', 'd'), s = el('summary'), t = el('span', '', 'Uang ke-' + a.ke), isi = el('div', 'isi');
        const pakai = jumlahkan(a.items);
        t.append(el('small', '', lengkap(a.mulai) + ' – ' + lengkap(a.selesai)));
        s.append(t, el('b', a.saldo < pakai ? 'over' : 'ok', 'sisa ' + rp(a.saldo - pakai)));

        const dl = el('dl', 'ledger');
        dl.append(baris('Nominal uang', rp(a.saldo)), baris('Total terpakai', rp(pakai)));
        KAT.forEach(k => {
            const p = a[k.toLowerCase()];
            dl.append(baris(k + ' (' + p + '%)', rp(jumlahkan(a.items.filter(i => i.kategori === k))) + ' dari ' + rp(a.saldo * p / 100)));
        });
        isi.append(dl);

        [...a.items].sort((x, y) => x.tanggal.localeCompare(y.tanggal)).forEach(i => {
            const row = el('div', 'it'), n = el('div', 'n');
            n.append(el('div', '', i.catatan || i.kategori), el('small', '', i.kategori + ' · ' + tgl(i.tanggal) + jam(i.waktu)));
            row.append(n, el('b', '', rp(i.jumlah)));
            isi.append(row);
        });
        // tombol cetak khusus uang ini
        const cetak = el('div', 'chips');
        cetak.style.padding = '14px 0';
        ['png', 'jpg'].forEach(fmt => {
            const tb = el('button', '', 'Unduh ' + fmt.toUpperCase());
            tb.type = 'button';
            tb.onclick = () => cetakArsip(a, fmt);
            cetak.append(tb);
        });
        isi.prepend(cetak);

        d.append(s, isi);
        return d;
    }

    function tampilArsip() {
        const ke = D.ke || 1, c = D.config, arsip = D.arsip || [];
        if (c && c.saldo) $('sub').textContent = 'Uang ke-' + ke + ' · ' + tgl(c.mulai) + ' – ' + tgl(c.selesai);
        $('v-rekap').querySelector('h2').textContent = 'Rekap uang ke-' + ke;
        $('sSave').textContent = 'Ubah uang ke-' + ke;
        tombol.textContent = 'Mulai uang baru (ke-' + (ke + 1) + ')';
        tombol.hidden = !(c && c.saldo);
        daftar.replaceChildren(...(arsip.length ? [...arsip].reverse().map(kartu) : [el('div', 'empty', 'Belum ada arsip.')]));
    }

    const lama = renderHist;
    renderHist = () => { lama(); tampilArsip(); };

    tombol.onclick = async () => {
        const ke = D.ke || 1;
        if (!confirm('Arsipkan uang ke-' + ke + ' dan mulai uang ke-' + (ke + 1) + ' dengan isian di atas?')) return;
        tombol.disabled = true;
        try {
            const r = await post({
                action: 'baru', saldo: num($('sSaldo').value), mulai: $('sMulai').value, selesai: $('sSelesai').value,
                makan: Number($('sMakan').value) || 0, darurat: Number($('sDarurat').value) || 0, jajan: Number($('sJajan').value)
            });
            if (!r.ok) throw new Error(r.alasan);
            document.activeElement.blur(); await load(); tab('home'); toast('Uang ke-' + (ke + 1) + ' dimulai ✓');
        } catch (e) { toast(e.message); } finally { tombol.disabled = false; }
    };

    if (D.config) render();
})();