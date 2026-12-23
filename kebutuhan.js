/* Kategori Kebutuhan dan tombol ringkas. Pasang PALING bawah, setelah menu.js */
(() => {
    KAT.push('Kebutuhan');
    WARNA.Kebutuhan = '#1f7a4d';

    document.head.append(el('style', '', `
    #kats .card:nth-child(4){border-left-color:#1f7a4d}
    #aKat{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    #aKat button,#v-rekap .chips button{min-height:44px;padding:10px 6px;border-radius:12px;font-size:.9rem}
    .persen{display:grid;grid-template-columns:1fr 1fr;column-gap:10px}
    .persen label{font-size:.85rem;margin-top:14px}
    #v-set .btn.aksi{display:block;min-height:48px;margin-top:16px;padding:12px;border-radius:12px;font-size:.95rem;text-align:center}
    #v-set .btn.aksi + .btn.aksi{margin-top:8px}
    #v-set .btn.aksi::before,#v-set .btn.aksi::after{content:none}`));

    // tombol kategori di tab Catat
    const b = el('button', '', 'Kebutuhan');
    b.type = 'button';
    b.onclick = () => { kat = 'Kebutuhan';[...$('aKat').children].forEach(x => x.classList.toggle('on', x === b)); };
    $('aKat').append(b);

    // isian persen di tab Atur, disusun dua kolom
    const kotak = el('div', 'persen');
    $('sMakan').previousElementSibling.before(kotak);
    const bidang = (nama, input) => {
        const d = el('div'), label = input.previousElementSibling || el('label');
        label.textContent = nama;
        d.append(label, input);
        kotak.append(d);
    };
    const baru = el('input');
    Object.assign(baru, { id: 'sKebutuhan', type: 'number', min: 0, max: 100, inputMode: 'numeric' });
    bidang('Makan (%)', $('sMakan'));
    bidang('Darurat (%)', $('sDarurat'));
    bidang('Kebutuhan (%)', baru);
    bidang('Jajan (%) otomatis', $('sJajan'));

    prev = () => {
        const s = num($('sSaldo').value), m = Number($('sMakan').value) || 0, d = Number($('sDarurat').value) || 0;
        const k = Number($('sKebutuhan').value) || 0, j = 100 - m - d - k;
        $('sJajan').value = j;
        const hari = $('sMulai').value && $('sSelesai').value ? selisih($('sMulai').value, $('sSelesai').value) + 1 : 0;
        $('sPrev').textContent = j < 0 ? 'Total persen melebihi 100%.' : !s ? '' :
            'Makan ' + rp(s * m / 100) + ', darurat ' + rp(s * d / 100) + ', kebutuhan ' + rp(s * k / 100) + ', jajan ' + rp(s * j / 100)
            + (hari > 0 ? '. Sekitar ' + rp(s * (m + j + k) / 100 / hari) + ' per hari untuk makan, jajan, dan kebutuhan.' : '.');
    };
    ['sSaldo', 'sMulai', 'sSelesai', 'sMakan', 'sDarurat', 'sKebutuhan'].forEach(i => $(i).oninput = prev);

    const isiLama = fillSet;
    fillSet = () => {
        if (D.config && !document.activeElement.closest('#v-set')) $('sKebutuhan').value = D.config.kebutuhan || 0;
        isiLama();
    };

    const kirimLama = post;
    post = body => kirimLama(body.action === 'config' || body.action === 'baru'
        ? { ...body, kebutuhan: Number($('sKebutuhan').value) || 0 } : body);

    // Kebutuhan ikut jatah harian: sisa anggarannya ikut dibagi sisa hari
    const hitungLama = hitung;
    hitung = () => {
        const h = hitungLama();
        if (h.sisaHari) h.batas += h.per.Kebutuhan.sisa / h.sisaHari;
        return h;
    };

    if (D.config) render();
})();