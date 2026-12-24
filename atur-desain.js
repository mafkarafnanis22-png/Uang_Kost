/* Desain halaman Atur. Pasang paling akhir, setelah script lainnya */
(() => {
    const hal = document.getElementById('v-set');
    const baku = ['sSaldo', 'sMulai', 'sSelesai', 'sMakan', 'sDarurat', 'sJajan'];
    // input Kebutuhan ditambahkan kategori-kebutuhan.js, id-nya dicari otomatis
    const lain = [...hal.querySelectorAll('input:not([type=hidden]):not([type=checkbox])')].filter(i => !baku.includes(i.id));
    const keb = lain.find(i => /butuh/i.test(i.id + ' ' + (i.previousElementSibling?.textContent || ''))) || lain[0];

    document.head.append(el('style', '', `
    #v-set .h{margin:0 0 14px}
    #v-set .kotak{background:#fff;border:1px solid var(--line);border-radius:20px;padding:16px;margin-bottom:12px}
    #v-set .kotak h3{margin:0;font-size:1.05rem;font-weight:800}
    #v-set label{margin:10px 0 5px;font-size:.85rem;color:var(--mut)}
    #v-set input{display:block;min-width:0;min-height:46px;margin:0;padding:10px 12px;border-radius:14px;font-weight:600;-webkit-appearance:none;appearance:none}
    #v-set #sSaldo{min-height:56px;font-size:1.5rem;font-weight:800}
    #v-set input[readonly]{background:#eceee6;color:var(--mut)}
    #v-set .dua{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:10px;align-items:end}
    #v-set .batang{display:flex;gap:2px;height:12px;margin:12px 0 2px;border-radius:6px;overflow:hidden;background:#dfe2d8}
    #v-set .rinci{margin-top:14px;border-top:1px solid #eceee6}
    #v-set .rinci div{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #eceee6}
    #v-set .rinci i{width:10px;height:10px;border-radius:50%}
    #v-set .rinci b{margin-left:auto}
    #v-set .info{margin-top:12px;padding:12px;border-radius:14px;background:#eef1fa;color:var(--blue);font-size:.85rem}
    #v-set .info.salah{background:#fbeceb;color:var(--bad)}
    #v-set #sPrev{display:none}`));

    const kolom = (input, teks) => {
        const d = el('div'), l = input.previousElementSibling;
        if (l && l.tagName === 'LABEL') { l.textContent = teks; l.htmlFor = input.id; d.append(l); }
        d.append(input);
        return d;
    };
    const dua = (...isi) => { const d = el('div', 'dua'); d.append(...isi); return d; };

    const bagian = [
        ['Makan', $('sMakan'), '#2243b6'],
        ['Darurat', $('sDarurat'), '#c8372d'],
        ['Kebutuhan', keb, '#1f7a4d'],
        ['Jajan', $('sJajan'), '#d89a00']
    ].filter(b => b[1]);

    const uang = el('div', 'kotak'), bagi = el('div', 'kotak');
    const batang = el('div', 'batang'), rinci = el('div', 'rinci'), info = el('div', 'info');
    uang.append(el('h3', '', 'Uang dan periode'),
        kolom($('sSaldo'), 'Nominal uang (Rp)'),
        dua(kolom($('sMulai'), 'Mulai tanggal'), kolom($('sSelesai'), 'Sampai tanggal')));
    bagi.append(el('h3', '', 'Pembagian (%)'), batang,
        dua(...bagian.map(([nama, input]) => kolom(input, nama + (nama === 'Jajan' ? ' (%) otomatis' : ' (%)')))),
        rinci, info);
    $('sSave').before(uang, bagi);

    function gambar() {
        const uangnya = num($('sSaldo').value);
        const persen = bagian.map(b => Number(b[1].value) || 0);
        const lebih = Number($('sJajan').value) < 0;

        batang.replaceChildren(...bagian.map((b, n) => {
            const i = el('i');
            i.style.cssText = `flex:0 1 ${Math.max(0, Math.min(100, persen[n]))}%;background:${b[2]}`;
            return i;
        }));
        rinci.replaceChildren(...bagian.map(([nama, , warna], n) => {
            const baris = el('div'), titik = el('i');
            titik.style.background = warna;
            baris.append(titik, el('span', '', nama), el('b', '', rp(uangnya * Math.max(0, persen[n]) / 100)));
            return baris;
        }));

        const a = $('sMulai').value, z = $('sSelesai').value;
        const hari = a && z ? selisih(a, z) + 1 : 0;
        const harian = persen.reduce((t, p, n) => bagian[n][0] === 'Darurat' ? t : t + p, 0);
        info.classList.toggle('salah', lebih);
        info.hidden = !lebih && (!uangnya || hari <= 0);
        info.textContent = lebih ? 'Total persen melebihi 100%. Kurangi salah satu bagian.'
            : 'Sekitar ' + rp(uangnya * harian / 100 / (hari || 1)) + ' per hari untuk makan, jajan, dan kebutuhan.';
    }

    hal.addEventListener('input', gambar);
    // prev() menulis ke #sPrev saat data dimuat, jadi ikut digambar ulang
    new MutationObserver(gambar).observe($('sPrev'), { childList: true });
    gambar();
})();