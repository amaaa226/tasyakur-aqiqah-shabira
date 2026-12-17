// ===== GANTI DATA DI SINI =====
const DATA = {
    panggilan: "Shabira",
    nama: "Shabira Humaira Nur Diman",
    lahir: "Lahir di Sukabumi, 16 Desember 2026",
    ayah: "Bapak Diman Sukandar",
    ibu: "Ibu Siti Nursadi'ah",
    tanggal: "Selasa, 22 Desember 2026",
    pukul: "10.00 WIB - selesai",
    alamat: "Jl. Sawahbera, Kel. Dayeuhluhur, Kec. Warudoyong, Kota Sukabumi, Jawa Barat 43291",
};
const WAKTU_ACARA = "2026-12-22T10:00:00+07:00";
const LINK_MAPS = "https://maps.app.goo.gl/hpuddLuPSZiW9iVt8";
const NO_WA = "6285724423480"; // awali 62, tanpa + atau 0
const REKENING = [
    { bank: "BSI", nomor: "7139778628", an: "Siti Nursadiah" },
    { bank: "DANA", nomor: "085724423480", an: "Diman Sukandar" },
];
// ==============================

const $ = (s) => document.querySelector(s);

document.querySelectorAll("[data-isi]").forEach((el) => (el.textContent = DATA[el.dataset.isi]));
if ($("#peta")) $("#peta").href = LINK_MAPS;

// Nama tamu dari link: home.html?to=Budi
const tamu = new URLSearchParams(location.search).get("to");
if (tamu && $("#tamu")) $("#tamu").textContent = tamu;

// ===== MUSIK =====
const lagu = $("#lagu");
const tombolMusik = $("#musik");
const mulaiDetik = 20; // Mulai dari detik ke-20

const putar = () => {
    if (!lagu) return;
    if (lagu.currentTime < mulaiDetik) {
        lagu.currentTime = mulaiDetik;
    }
    lagu.play().catch((err) => console.log("Gagal memutar:", err));
};

if (lagu && tombolMusik) {
    lagu.onplay = () => tombolMusik.classList.add("putar");
    lagu.onpause = () => tombolMusik.classList.remove("putar");

    // Cukup 1 event klik saja (tidak dobel)
    tombolMusik.addEventListener("click", () => {
        if (lagu.paused) {
            putar();
        } else {
            lagu.pause();
        }
    });
}

// ===== AUTO-SCROLL =====
let autoScrollAktif = false;
let timerScroll;

const mulaiAutoScroll = (kecepatan = 0.7) => {
    autoScrollAktif = true;

    const jalan = () => {
        if (!autoScrollAktif) return;

        const mentokBawah = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
        if (mentokBawah) {
            autoScrollAktif = false;
            return;
        }

        window.scrollBy(0, kecepatan);
        timerScroll = requestAnimationFrame(jalan);
    };

    timerScroll = requestAnimationFrame(jalan);
};

const stopAutoScroll = () => {
    autoScrollAktif = false;
    cancelAnimationFrame(timerScroll);
};

// Otomatis berhenti kalau pengunjung scroll manual / sentuh layar
window.addEventListener("wheel", stopAutoScroll, { passive: true });
window.addEventListener("touchstart", stopAutoScroll, { passive: true });

// ===== BUKA UNDANGAN =====
if ($("#buka")) {
    $("#buka").onclick = () => {
        $("#cover").classList.add("buka");
        document.body.classList.remove("terkunci");
        if (tombolMusik) tombolMusik.hidden = false;
        putar();

        // Mulai auto-scroll setelah jeda 1 detik
        setTimeout(() => {
            mulaiAutoScroll(0.7);
        }, 1000);
    };
}

// ===== COUNTDOWN =====
function hitungMundur() {
    const sisa = Math.max(0, new Date(WAKTU_ACARA) - Date.now()) / 1000;
    if ($("#hari")) $("#hari").textContent = Math.floor(sisa / 86400);
    if ($("#jam")) $("#jam").textContent = Math.floor(sisa / 3600) % 24;
    if ($("#menit")) $("#menit").textContent = Math.floor(sisa / 60) % 60;
    if ($("#detik")) $("#detik").textContent = Math.floor(sisa) % 60;
}
hitungMundur();
setInterval(hitungMundur, 1000);

// ===== RSVP KE WHATSAPP =====
if ($("#rsvp")) {
    $("#rsvp").onsubmit = (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        const teks = `Assalamu'alaikum, saya ${f.get("nama")}. ${f.get("hadir")} (${f.get("jumlah")} orang) di acara aqiqah ${DATA.panggilan}.`;
        window.open(`https://wa.me/${NO_WA}?text=${encodeURIComponent(teks)}`, "_blank");
    };
}

// ===== BUKU TAMU =====
let ucapan = [];
try { ucapan = JSON.parse(localStorage.getItem("ucapan")) || []; } catch { }

function tampilkan() {
    if (!$("#daftar")) return;
    $("#daftar").replaceChildren(...ucapan.map((u) => {
        const li = document.createElement("li");
        const b = document.createElement("b");
        b.textContent = u.nama;
        li.append(b, document.createElement("br"), u.pesan);
        return li;
    }));
}
tampilkan();

if ($("#doa")) {
    $("#doa").onsubmit = (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        ucapan.unshift({ nama: f.get("nama"), pesan: f.get("pesan") });
        try { localStorage.setItem("ucapan", JSON.stringify(ucapan)); } catch { }
        tampilkan();
        e.target.reset();
    };
}

// ===== KARTU REKENING + TOMBOL SALIN =====
if ($("#rekening")) {
    REKENING.forEach((r) => {
        const kartu = document.createElement("div");
        kartu.className = "kartu";
        kartu.innerHTML = `<b>🎁 ${r.bank}</b><span class="norek">${r.nomor}</span><span>a.n. ${r.an}</span><button>📋 Salin Nomor</button>`;
        const tombol = kartu.querySelector("button");
        tombol.onclick = async () => {
            try {
                await navigator.clipboard.writeText(r.nomor);
                tombol.textContent = "✅ Tersalin!";
            } catch {
                getSelection().selectAllChildren(kartu.querySelector(".norek"));
                tombol.textContent = "Tekan lama nomor untuk salin";
            }
            setTimeout(() => (tombol.textContent = "📋 Salin Nomor"), 2000);
        };
        $("#rekening").append(kartu);
    });
}