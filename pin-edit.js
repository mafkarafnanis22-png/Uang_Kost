/* Layar PIN dan edit pengeluaran. Pengganti aman.js, dipasang setelah intro-pembuka.js */
(() => {
    const kirim = window.fetch.bind(window);
    const PANJANG = 6; // jumlah angka PIN
    let tanyaPin = null;

    sessionStorage.removeItem('uk_pin');
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) sessionStorage.removeItem('uk_pin');
        else if (typeof load === 'function') load();
    });

    const buat = (tag, kelas, teks) => {
        const e = document.createElement(tag);
        if (kelas) e.className = kelas;
        if (teks) e.textContent = teks;
        return e;
    };

    const gaya = buat('style', '', `
    .kunci{position:fixed;inset:0;z-index:900;background:#2243b6;color:#f4f5f0;display:flex;flex-direction:column;overflow:auto}
    .kunci .merek{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px}
    .kunci .merek b{font:800 2rem "Baloo 2",system-ui,sans-serif}
    .kunci .papan{width:100%;max-width:480px;margin:0 auto;background:#fff;color:#1b2233;border-radius:28px 28px 0 0;padding:18px 24px calc(18px + env(safe-area-inset-bottom));text-align:center}
    .kunci h2{margin:0;font-size:1.35rem}
    .kunci p{margin:6px 0 14px;color:#6b7385}
    .kunci .titik{display:flex;justify-content:center;gap:14px;margin-bottom:18px}
    .kunci .titik i{width:16px;height:16px;border-radius:50%;border:2px solid #2243b6}
    .kunci .titik i.isi{background:#2243b6}
    .kunci .angka{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
    .kunci .angka button{height:56px;border:0;border-radius:16px;background:#f4f5f0;color:#1b2233;font:700 1.2rem "Bricolage Grotesque",system-ui,sans-serif;touch-action:manipulation}
    .kunci .angka button:active{background:#e3e8f8}`);
    document.head.append(gaya);

    const BATAS = 10;              // maksimal salah
    const LAMA_KUNCI = 10 * 60000; // 10 menit

    document.head.append(buat('style', '', `
    .kunci .info{position:absolute;top:calc(12px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 28px);padding:10px 16px;border-radius:14px;background:#fff;color:#c0392b;font-weight:700;font-size:.9rem;text-align:center;box-shadow:0 10px 24px rgba(0,0,0,.2)}
    .kunci .info[hidden]{display:none}
    .kunci .titik.salah i{border-color:#c0392b;background:#c0392b}
    .kunci .titik.salah{animation:goyang .4s}
    .kunci .angka.mati{opacity:.45}
    @keyframes goyang{25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}`));

    function layarPin(coba) {
        return new Promise(selesai => {
            const layar = buat('div', 'kunci'), merek = buat('div', 'merek'), papan = buat('div', 'papan');
            const titik = buat('div', 'titik'), angka = buat('div', 'angka'), info = buat('div', 'info');
            const ket = buat('p');
            merek.innerHTML = '<svg width="100" height="100" viewBox="0 0 512 512"><use href="#logo"/></svg><b>Uang Kost</b><span>Atur uang bulanan anda, tetap cukup.</span>';
            for (let n = 0; n < PANJANG; n++) titik.append(buat('i'));
            info.hidden = true;
            info.setAttribute('role', 'alert');
            let pin = '', sibuk = false, waktuInfo, menitTampil = 0;

            const sampai = () => Number(localStorage.getItem('uk_kunci')) || 0;
            const sisaMenit = () => Math.ceil((sampai() - Date.now()) / 60000);
            const gambar = () => [...titik.children].forEach((x, n) => x.classList.toggle('isi', n < pin.length));
            const beritahu = teks => {
                info.textContent = teks;
                info.hidden = false;
                clearTimeout(waktuInfo);
                waktuInfo = setTimeout(() => info.hidden = true, 3000);
            };
            const belumBisa = () => beritahu('Masih belum bisa. Tunggu ' + sisaMenit() + ' menit lagi.');

            // memeriksa status terkunci tiap detik
            const cekKunci = () => {
                if (sampai() > Date.now()) {
                    angka.classList.add('mati');
                    ket.textContent = 'Terkunci. Coba lagi dalam ' + sisaMenit() + ' menit.';
                    if (menitTampil && menitTampil !== sisaMenit()) belumBisa();
                    menitTampil = sisaMenit();
                } else {
                    if (sampai()) {
                        localStorage.removeItem('uk_kunci');
                        localStorage.removeItem('uk_salah');
                        ket.textContent = 'Silakan coba lagi.';
                    }
                    angka.classList.remove('mati');
                    menitTampil = 0;
                }
            };

            const tekan = async t => {
                if (sampai() > Date.now()) return belumBisa();
                if (sibuk) return;
                if (t === 'Ulang') pin = '';
                else if (t === '⌫') pin = pin.slice(0, -1);
                else if (pin.length < PANJANG) pin += t;
                gambar();
                if (pin.length < PANJANG) return;

                sibuk = true;
                ket.textContent = 'Memeriksa…';
                try {
                    const hasil = await coba(pin);
                    if (hasil) { // PIN benar
                        localStorage.removeItem('uk_salah');
                        clearInterval(detak);
                        document.removeEventListener('keydown', ketik);
                        layar.remove();
                        return selesai(hasil);
                    }
                    const salah = (Number(localStorage.getItem('uk_salah')) || 0) + 1;
                    localStorage.setItem('uk_salah', salah);
                    titik.classList.add('salah');
                    if (salah >= BATAS) {
                        localStorage.setItem('uk_kunci', Date.now() + LAMA_KUNCI);
                        cekKunci();
                        beritahu('Sudah ' + BATAS + ' kali salah. Tunggu 10 menit.');
                    } else {
                        ket.textContent = 'PIN salah, coba lagi.';
                        beritahu('PIN salah ' + salah + ' dari ' + BATAS + ' kali');
                    }
                    await new Promise(r => setTimeout(r, 700));
                } catch (e) {
                    ket.textContent = e.server ? e.message : 'Gagal terhubung, coba lagi.';
                    if (e.server) { beritahu(e.message); cekKunci(); }
                }
                titik.classList.remove('salah');
                pin = '';
                gambar();
                sibuk = false;
            };

            const ketik = e => {
                if (/^\d$/.test(e.key)) tekan(e.key);
                else if (e.key === 'Backspace') tekan('⌫');
            };
            ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Ulang', '0', '⌫'].forEach(t => {
                const b = buat('button', '', t);
                b.type = 'button';
                b.onclick = () => tekan(t);
                angka.append(b);
            });
            document.addEventListener('keydown', ketik);
            ket.textContent = 'Untuk membuka data Uang Kost.';
            papan.append(buat('h2', '', 'Masukkan PIN'), ket, titik, angka);
            layar.append(info, merek, papan);
            document.body.append(layar);
            const detak = setInterval(cekKunci, 1000);
            cekKunci();
        });
    }

    // setiap permintaan ke Apps Script disisipi PIN
    window.fetch = async (url, opsi) => {
        if (!String(url).startsWith('https://script.google.com/') || !opsi || !opsi.body) return kirim(url, opsi);
        const data = JSON.parse(opsi.body);
        const kirimPin = async pin => {
            const r = await kirim(url, { ...opsi, body: JSON.stringify({ ...data, pin }) });
            const hasil = await r.clone().json().catch(() => null);
            return { r, hasil };
        };
        for (; ;) {
            const lama = sessionStorage.getItem('uk_pin') || '';
            const { r, hasil } = await kirimPin(lama);
            const terkunci = /tunggu|menit|kunci|terlalu|banyak/i.test((hasil && hasil.alasan) || '');
            if (!hasil || (hasil.alasan !== 'PIN' && !terkunci)) return r;
            if ((sessionStorage.getItem('uk_pin') || '') !== lama) continue;
            if (tanyaPin) { await tanyaPin; continue; }

            tanyaPin = layarPin(async pin => {
                const jawab = await kirimPin(pin);
                if (!jawab.hasil) throw new Error('Jawaban server tidak terbaca');
                if (jawab.hasil.alasan === 'PIN') return null;
                if (jawab.hasil.ok === false || jawab.hasil.alasan) { // ditolak server
                    const pesan = String(jawab.hasil.alasan || 'Ditolak server');
                    const menit = pesan.match(/(\d+)\s*menit/i);
                    if (menit) localStorage.setItem('uk_kunci', Date.now() + menit[1] * 60000);
                    throw Object.assign(new Error(pesan), { server: true });
                }
                sessionStorage.setItem('uk_pin', pin);
                return jawab.r;
            }).finally(() => tanyaPin = null);
            return tanyaPin;
        }
    };

    // lembar isian dari bawah (gaya dari tampilan-umum.js)
    function lembar(judul, isian) {
        const tirai = buat('div', 'tirai'), form = buat('form', 'lembar'), tombol = buat('div', 'chips');
        tombol.style.marginTop = '18px';
        form.style.cssText = 'max-height:90vh;overflow:auto';
        const batal = buat('button', '', 'Batal'), oke = buat('button', 'ya', 'Simpan');
        batal.type = 'button';
        batal.onclick = () => tirai.remove();
        tombol.append(batal, oke);
        form.append(buat('b', '', judul), ...isian, tombol);
        tirai.append(form);
        document.body.append(tirai);
        return { tirai, form, oke };
    }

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

            const l = lembar('Edit pengeluaran', isian);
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
            const urut = [...D.items].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
            document.querySelectorAll('#hist .it').forEach((baris, n) => {
                const tombol = buat('button', 'del', '✎');
                tombol.type = 'button';
                tombol.setAttribute('aria-label', 'Edit');
                tombol.onclick = () => ubah(urut[n]);
                baris.querySelector('.del').before(tombol);
            });
        };

        load();
    });
})();