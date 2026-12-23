/* PIN dan edit pengeluaran. Pasang di bawah <body>, setelah intro.js */
(() => {
    const kirim = window.fetch.bind(window);
    let tanyaPin = null;

    // PIN diminta setiap aplikasi dibuka atau ditinggal
    sessionStorage.removeItem('uk_pin');
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) sessionStorage.removeItem('uk_pin');
        else if (typeof load === 'function') load(); // di HP halaman tidak dimuat ulang, jadi minta PIN lagi
    });
    console.log('aman.js aktif');

    const buat = (tag, kelas, teks) => {
        const e = document.createElement(tag);
        if (kelas) e.className = kelas;
        if (teks) e.textContent = teks;
        return e;
    };

    // lembar isian dari bawah (gaya dari tema.js)
    function lembar(judul, isian, teksOke, bisaBatal) {
        const tirai = buat('div', 'tirai'), form = buat('form', 'lembar'), tombol = buat('div', 'chips');
        tombol.style.marginTop = '18px';
        form.style.cssText = 'max-height:90vh;overflow:auto';
        const oke = buat('button', 'ya', teksOke);
        if (bisaBatal) {
            const batal = buat('button', '', 'Batal');
            batal.type = 'button';
            batal.onclick = () => tirai.remove();
            tombol.append(batal);
        }
        tombol.append(oke);
        form.append(buat('b', '', judul), ...isian, tombol);
        tirai.append(form);
        document.body.append(tirai);
        return { tirai, form, oke };
    }

    function mintaPin(salah) {
        if (!tanyaPin) tanyaPin = new Promise(selesai => {
            const ket = buat('p', '', salah ? 'PIN salah, coba lagi.' : 'Masukkan PIN untuk membuka data.');
            const input = buat('input');
            input.type = 'password';
            input.inputMode = 'numeric';
            input.required = true;
            input.autocomplete = 'off';
            const l = lembar('PIN Uang Kost', [ket, input], 'Buka', false);
            l.tirai.style.zIndex = 900;
            l.tirai.style.background = 'rgba(27,34,51,.25)';
            l.tirai.style.backdropFilter = 'blur(12px)';
            l.tirai.style.webkitBackdropFilter = 'blur(12px)'; // untuk iPhone
            l.form.onsubmit = e => {
                e.preventDefault();
                l.tirai.remove();
                tanyaPin = null;
                selesai(input.value.trim());
            };
            input.focus();
        });
        return tanyaPin;
    }

    // setiap permintaan ke Apps Script disisipi PIN
    window.fetch = async (url, opsi) => {
        if (!String(url).startsWith('https://script.google.com/') || !opsi || !opsi.body) return kirim(url, opsi);
        const data = JSON.parse(opsi.body);
        for (; ;) {
            data.pin = sessionStorage.getItem('uk_pin') || '';
            const r = await kirim(url, { ...opsi, body: JSON.stringify(data) });
            const hasil = await r.clone().json().catch(() => null);
            if (!hasil || hasil.alasan !== 'PIN') return r;
            // permintaan lain mungkin sudah menyimpan PIN yang benar
            if ((sessionStorage.getItem('uk_pin') || '') !== data.pin) continue;
            sessionStorage.setItem('uk_pin', await mintaPin(!!data.pin));
        }
    };

    // edit pengeluaran, dipasang setelah semua skrip siap
    document.addEventListener('DOMContentLoaded', () => {
        const pilihan = (tag, atribut) => Object.assign(document.createElement(tag), atribut);

        function ubah(i) {
            const tanggal = pilihan('input', { type: 'date', value: i.tanggal, required: true });
            const kategori = pilihan('select', {});
            KAT.forEach(k => kategori.add(new Option(k, k)));
            kategori.value = i.kategori;
            const jumlah = pilihan('input', { inputMode: 'numeric', value: i.jumlah.toLocaleString('id-ID'), required: true });
            jumlah.oninput = () => { const n = num(jumlah.value); jumlah.value = n ? n.toLocaleString('id-ID') : ''; };
            const catatan = pilihan('input', { maxLength: 100, value: i.catatan });
            const isian = [['Tanggal', tanggal], ['Kategori', kategori], ['Jumlah (Rp)', jumlah], ['Catatan', catatan]]
                .flatMap(([nama, input]) => [buat('label', '', nama), input]);

            const l = lembar('Edit pengeluaran', isian, 'Simpan', true);
            l.form.onsubmit = async e => {
                e.preventDefault();
                l.oke.disabled = true;
                try {
                    const r = await post({ action: 'edit', id: i.id, tanggal: tanggal.value, kategori: kategori.value, jumlah: num(jumlah.value), catatan: catatan.value.trim() });
                    if (!r.ok) throw new Error(r.alasan);
                    l.tirai.remove();
                    await load();
                    toast('Perubahan tersimpan ✓');
                } catch (err) { toast(err.message); l.oke.disabled = false; }
            };
        }

        const lama = renderHist;
        renderHist = () => {
            lama();
            // urutan baris sama dengan tanggal terbaru dulu
            const urut = [...D.items].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
            document.querySelectorAll('#hist .it').forEach((baris, n) => {
                const tombol = buat('button', 'del', '✎');
                tombol.type = 'button';
                tombol.setAttribute('aria-label', 'Edit');
                tombol.onclick = () => ubah(urut[n]);
                baris.querySelector('.del').before(tombol);
            });
        };

        // muat ulang data lewat fetch ber-PIN, sehingga form PIN muncul
        load();
    });
})();