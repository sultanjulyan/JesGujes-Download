// Isi RILIS dengan "pemilik/repo" yang publik di GitHub dan punya Releases. Tautan dan
// jumlah download-nya dibaca dari sana: GitHub yang menghitung tiap kali filenya diambil.
// Nama filenya harus tetap sama di tiap versi, karena tombolnya langsung ke file itu.
const RILIS = "sultanjulyan/JesGujes-Download";
// Pilihan lain: tautan langsung ke hosting lain. Jumlah download-nya tidak bisa ditampilkan.
// Selama RILIS dan UNDUH kosong, halaman menulis bahwa download-nya belum dibuka.
const UNDUH = { mac: "", windows: "" };
const BERKAS = { mac: "Jes-Gujes-Mac.zip", windows: "Jes-Gujes-Windows.zip" };

{
const $ = id => document.getElementById(id);
const angka = (n, d = 0) => n.toLocaleString(bahasa === "en" ? "en-US" : "id-ID", { maximumFractionDigits: d });
const rupiah = juta => juta >= 1000 ? t("Rp {} miliar", angka(juta / 1000, 2)) : t("Rp {} juta", angka(juta));
const tenang = matchMedia("(prefers-reduced-motion: reduce)");

// --- Bahasa ----------------------------------------------------------------
// Tiap bagian mendaftarkan fungsi gambarnya lewat lukis(), lalu dipanggil lagi saat bahasanya diganti.
let bahasa = "id";
const t = (teks, ...isi) => {
  const hasil = bahasa === "en" ? INGGRIS[teks] ?? teks : teks;
  return isi.length ? hasil.replace(/\{\}/g, () => isi.shift()) : hasil;
};
// Nama muatan di tengah kalimat. BBM tetap kapital di Indonesia, "fuel" tidak.
const muatanKecil = k => bahasa === "en" ? t(k).toLowerCase() : k;
const lukisan = [];
const lukis = f => { lukisan.push(f); f(); };

// Teks tetap di index.html: dicari sekali, sebelum bagian lain diisi.
const tetap = [];
for (const e of document.querySelectorAll("body *")) {
  const isi = e.innerHTML.trim();
  if (isi && INGGRIS[isi]) tetap.push(() => { e.innerHTML = t(isi); });
  for (const a of ["aria-label", "alt"]) {
    const v = e.getAttribute(a);
    if (v && INGGRIS[v]) tetap.push(() => e.setAttribute(a, t(v)));
  }
}
function pakaiBahasa(b) {
  bahasa = document.documentElement.lang = b;
  for (const k of $("bahasa").children) k.setAttribute("aria-pressed", k.dataset.b === b);
  for (const f of tetap) f();
  for (const f of lukisan) f();
}
$("bahasa").onclick = e => {
  const b = e.target.closest("button")?.dataset.b;
  if (!b) return;
  pakaiBahasa(b);
  try { localStorage.setItem("bahasa", b); } catch {}
};
{
  // Pilihan sendiri lebih dulu. Setelah itu Indonesia untuk yang browser atau jamnya Indonesia.
  let b;
  try { b = localStorage.getItem("bahasa"); } catch {}
  const zona = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const lokal = navigator.languages.some(x => /^(id|jv|su)\b/.test(x)) || ["Asia/Jakarta", "Asia/Pontianak", "Asia/Makassar", "Asia/Jayapura"].includes(zona);
  pakaiBahasa(b === "id" || b === "en" ? b : lokal ? "id" : "en");
}

// --- Suara ---------------------------------------------------------------
const suara = {};
function bunyikan(nama, keras = .7) {
  for (const s of Object.values(suara)) s.pause();
  const s = suara[nama] ??= new Audio(`suara/${nama}.wav`);
  s.currentTime = 0;
  s.volume = keras;
  s.play().catch(() => {});
  return s;
}
// --- Slideshow di atas: [gambar, bagian yang harus kelihatan, keterangan] ---
const SLIDE = [
  ["pembuka", "30% 20%", "Lokomotif CC 206 di pinggir sawah"],
  ["kereta-senja", "50% 30%", "Kereta penumpang lewat waktu sore"],
  ["a380", "55% 30%", "Airbus A380 parkir di bandara"],
  ["candi", "50% 0%", "Candi di kaki gunung berapi"],
  ["kota", "50% 45%", "Kereta malam melewati jembatan dekat Jakarta"],
  ["pinisi", "50% 45%", "Kapal pinisi waktu sore"],
  ["jembatan", "50% 30%", "Kereta di jembatan di atas sungai"],
];
{
  const JEDA = 3000, n = SLIDE.length, wadah = $("slide");
  const kecil = matchMedia("(max-width: 700px)").matches ? "-kecil" : "";
  let kini = 0, henti = tenang.matches, waktu, diam, gerak = 0, tarik = null;
  $("titik").innerHTML = SLIDE.map((s, i) => `<button type="button" data-i="${i}"></button>`).join("") + `<button type="button" id="jeda"></button>`;

  // Gambar terakhir disalin ke depan dan gambar pertama ke belakang, supaya
  // geserannya bisa berputar terus. Jadi gambar ke-i ada di kolom i + 1.
  const buat = (i, salinan) => {
    const g = new Image();
    g.alt = "";
    g.draggable = false;
    g.style.objectPosition = SLIDE[i][1];
    g.dataset.src = `img/${SLIDE[i][0]}${kecil}.webp`;
    return g;
  };
  wadah.querySelector("img").draggable = false;
  wadah.prepend(buat(n - 1, true));
  for (let i = 1; i < n; i++) wadah.append(buat(i));
  wadah.append(buat(0, true));
  const isi = () => wadah.querySelectorAll("img[data-src]").forEach(g => { g.src = g.dataset.src; g.removeAttribute("data-src"); });
  if (document.readyState === "complete") isi(); else addEventListener("load", isi);

  const lompat = () => wadah.scrollTo({ left: (kini + 1) * wadah.clientWidth, behavior: "instant" });
  const tandai = () => {
    [...$("titik").children].forEach((e, i) => { if (i < n) e.setAttribute("aria-current", i === kini); });
    [...wadah.children].forEach((g, k) => g.setAttribute("aria-hidden", k !== kini + 1));
    $("jeda").className = henti ? "main" : "";
    $("jeda").setAttribute("aria-label", t(henti ? "Jalankan slideshow" : "Pause slideshow"));
  };
  const atur = () => {
    clearTimeout(waktu);
    if (!henti) waktu = setTimeout(() => document.hidden ? atur() : geser(kini + 1), JEDA);
    tandai();
  };
  // i boleh -1 atau n: kolom salinan, lalu dipindah ke gambar aslinya saat berhenti.
  const geser = i => {
    if (gerak) { berhenti(); lompat(); }
    const dari = wadah.scrollLeft, ke = (i + 1) * wadah.clientWidth, mulai = performance.now();
    kini = (i + n) % n;
    wadah.classList.add("ditarik");
    const maju = t => {
      const p = tenang.matches ? 1 : Math.min(1, Math.max(0, t - mulai) / 500);
      wadah.scrollLeft = dari + (ke - dari) * (1 - (1 - p) ** 3);
      if (p < 1) { gerak = requestAnimationFrame(maju); return; }
      berhenti();
      lompat();
    };
    gerak = requestAnimationFrame(maju);
    atur();
  };
  const berhenti = () => { cancelAnimationFrame(gerak); gerak = 0; wadah.classList.remove("ditarik"); };
  wadah.addEventListener("scroll", () => {
    clearTimeout(diam);
    diam = setTimeout(() => {
      const k = wadah.scrollLeft / wadah.clientWidth;
      if (tarik || gerak || Math.abs(k - Math.round(k)) > .02) return;
      const baru = (Math.round(k) - 1 + n) % n, pindah = baru !== kini;
      kini = baru;
      lompat();
      // Waktu yang sudah berjalan jangan diulang, kecuali gambarnya digeser pengunjung.
      if (pindah || !waktu) atur();
    }, 90);
  }, { passive: true });

  // Jari memakai scroll bawaan browser. Mouse perlu ditangani sendiri.
  wadah.onpointerdown = e => {
    clearTimeout(waktu);
    waktu = 0;
    if (gerak) berhenti();
    if (e.pointerType !== "mouse" || e.button) return;
    tarik = { x: e.clientX, kiri: wadah.scrollLeft };
    wadah.setPointerCapture(e.pointerId);
    wadah.classList.add("ditarik");
  };
  wadah.onpointermove = e => { if (tarik) wadah.scrollLeft = tarik.kiri + tarik.x - e.clientX; };
  wadah.onpointerup = wadah.onpointercancel = e => {
    if (!tarik) { if (e.type === "pointerup") atur(); return; }
    const d = tarik.x - e.clientX;
    tarik = null;
    geser(kini + (d > 40 ? 1 : d < -40 ? -1 : 0));
  };
  wadah.onkeydown = e => { const a = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (a) { e.preventDefault(); geser(kini + a); } };
  $("titik").onclick = e => {
    const t = e.target.closest("button");
    if (t?.id === "jeda") { henti = !henti; atur(); }
    else if (t) geser(+t.dataset.i);
  };
  new ResizeObserver(() => { if (gerak) berhenti(); lompat(); }).observe(wadah);
  lukis(() => {
    SLIDE.forEach(([, , k], i) => {
      $("titik").children[i].setAttribute("aria-label", t(k));
      if (i) wadah.children[i + 1].alt = t(k);
    });
    tandai();
  });
  lompat();
  atur();
}

// --- Klip gameplay ---------------------------------------------------------
const KLIP = [
  ["rel", "Bikin jalur", "Klik stasiun asal, terus klik stasiun tujuan. Jalurnya dicari otomatis, atau kamu tentukan sendiri titik demi titik. Kalau lewat sungai, jembatannya jadi sendiri. Biayanya kelihatan sebelum kamu bangun."],
  ["kabin", "Naik di kabin", "Tekan F buat masuk kabin dan lihat jalur dari kursi masinis."],
  ["senja", "Ikutin keretanya", "Kamera bisa nempel ke kereta mana pun, tinggal diputar dan di-zoom."],
  ["hari", "Siang jadi malam", "Waktu jalan terus. Begitu gelap, gedung-gedung mulai nyala."],
];
{
  const v = $("klip");
  let tampak = false, dijeda = tenang.matches;
  let klip = 0;
  const daftar = () => {
    $("pilih-klip").innerHTML = KLIP.map(([, n, k], i) => `<button type="button" data-i="${i}" aria-pressed="${i === klip}"><b>${t(n)}</b>${t(k)}</button>`).join("");
    v.setAttribute("aria-label", t("Klip gameplay: {}", t(KLIP[klip][1])));
  };
  const pasang = i => {
    v.poster = `video/${KLIP[i][0]}.webp`;
    v.src = `video/${KLIP[i][0]}.mp4`;
    klip = i;
    daftar();
  };
  const putar = () => v.play().catch(() => {});
  $("pilih-klip").onclick = e => {
    const t = e.target.closest("button");
    if (t) { pasang(+t.dataset.i); dijeda = false; putar(); }
  };
  // Jeda yang ditekan pengunjung tetap berlaku saat halamannya di-scroll balik.
  v.onpause = () => { if (tampak && !v.ended) dijeda = true; };
  v.onplay = () => { dijeda = false; };
  pasang(0);
  lukis(daftar);
  new IntersectionObserver(([e]) => {
    tampak = e.isIntersecting;
    if (!tampak) v.pause(); else if (!dijeda) putar();
  }, { threshold: .35 }).observe(v);
}

$("horn-awal").onclick = e => {
  bunyikan("horn_cc206");
  const b = e.currentTarget;
  b.classList.remove("bunyi");
  void b.offsetWidth;
  b.classList.add("bunyi");
};

// --- Depo: angka dari Train.PARTS di scripts/train.gd ----------------------
const BAGIAN = {
  cc206: { nama: "CC 206", guna: "Serba bisa", tarik: 248000, kosong: 90, laju: 120, harga: 2700, biaya: 20, panjang: 16, horn: "horn_cc206" },
  cc201: { nama: "CC 201", guna: "Murah, buat kereta pendek", tarik: 206000, kosong: 84, laju: 100, harga: 1900, biaya: 16, panjang: 15.4, horn: "horn_cc201" },
  cc205: { nama: "CC 205", guna: "Paling kuat narik barang", tarik: 420000, kosong: 108, laju: 90, harga: 2950, biaya: 22, panjang: 17.5, horn: "horn_cc205" },
  krl: { nama: "KRL", guna: "Butuh rel listrik", tarik: 74000, kosong: 34, laju: 100, harga: 1700, biaya: 16, panjang: 20, horn: "klakson_kereta", isi: "penumpang", muat: 80, berat: 0 },
  krl_tengah: { nama: "Kereta KRL", tarik: 74000, kosong: 33, laju: 100, harga: 900, biaya: 16, panjang: 20, isi: "penumpang", muat: 100, berat: 0 },
  eksekutif: { nama: "Eksekutif", kosong: 42, laju: 120, harga: 660, biaya: 18, panjang: 20.55, isi: "penumpang", muat: 68, berat: 0 },
  ekonomi: { nama: "Ekonomi", kosong: 42, laju: 120, harga: 660, biaya: 18, panjang: 20.55, isi: "penumpang", muat: 68, berat: 0 },
  batubara: { nama: "Batu bara", kosong: 18, laju: 80, harga: 300, biaya: 10, panjang: 14.2, isi: "batu bara", muat: 45, berat: 1 },
  datar: { nama: "Kayu", kosong: 16, laju: 80, harga: 270, biaya: 10, panjang: 14.2, isi: "kayu", muat: 35, berat: 1 },
  tertutup: { nama: "Mebel", kosong: 20, laju: 90, harga: 315, biaya: 10, panjang: 14.2, isi: "mebel", muat: 30, berat: .12 },
  ketel: { nama: "Minyak mentah", kosong: 19, laju: 80, harga: 320, biaya: 10, panjang: 14.2, isi: "minyak mentah", muat: 42, berat: 1 },
  ketel_bbm: { nama: "BBM", kosong: 19, laju: 80, harga: 330, biaya: 10, panjang: 14.2, isi: "BBM", muat: 36, berat: 1 },
  datar_beras: { nama: "Beras", kosong: 16, laju: 80, harga: 280, biaya: 10, panjang: 14.2, isi: "beras", muat: 34, berat: 1 },
};
const LOKO = ["cc206", "cc201", "cc205", "krl"];
const GERBONG = ["eksekutif", "ekonomi", "batubara", "datar", "tertutup", "ketel", "ketel_bbm", "datar_beras"];
const SATUAN = { penumpang: "orang", mebel: "peti" };
const TERBANYAK = 13, PERON = 124;
let rangkaian = ["cc206", "eksekutif", "eksekutif", "ekonomi", "ekonomi"];
let pergi = false;

const foto = n => `img/armada/${n}.webp`;

const listrik = () => rangkaian[0] === "krl";
const banyak = () => listrik() ? rangkaian.length : rangkaian.length - 1;

function gambarPilihan() {
  $("loko").innerHTML = LOKO.map(n => `<button type="button" data-n="${n}"><img src="${foto(n)}" alt="" width="240" height="99" loading="lazy">${t(BAGIAN[n].nama)}<small>${t(BAGIAN[n].guna)}</small></button>`).join("");
  const pilihan = listrik() ? ["krl_tengah"] : GERBONG;
  $("gerbong").innerHTML = pilihan.map(n => `<button type="button" data-n="${n}" aria-label="${t("Tambah {}", t(BAGIAN[n].nama))}"><img src="${foto(n)}" alt="" width="160" height="66">${t(BAGIAN[n].nama)}<small>${BAGIAN[n].muat} ${t(SATUAN[BAGIAN[n].isi] ?? "ton")}</small></button>`).join("");
}

function gambarDepo() {
  const b = rangkaian.map(n => BAGIAN[n]);
  const jumlah = k => b.reduce((a, x) => a + (x[k] ?? 0), 0);
  const panjang = jumlah("panjang"), kotak = $("rel").clientWidth - 60;
  const skala = Math.min(13, Math.max(8, kotak / panjang));
  $("rangkaian").innerHTML = rangkaian.map((n, i) => {
    const rupa = listrik() && i > 0 && i === rangkaian.length - 1 ? "krl_ekor" : n;
    const nama = i ? t("Copot {}", t(BAGIAN[n].nama)) : t(BAGIAN[n].nama);
    return `<button type="button" data-i="${i}" ${i ? `title="${nama}"` : "disabled"} aria-label="${nama}"><img src="${foto(rupa + "_samping")}" alt="" style="width:${BAGIAN[n].panjang * skala}px;height:${4.4 * skala}px"></button>`;
  }).join("");
  for (const e of $("loko").children) e.setAttribute("aria-pressed", e.dataset.n === rangkaian[0]);
  for (const e of $("gerbong").children) e.disabled = banyak() >= TERBANYAK;

  const isi = {};
  for (const x of b) if (x.isi) isi[x.isi] = (isi[x.isi] ?? 0) + x.muat;
  const penuh = b.reduce((a, x) => a + x.kosong + (x.muat ?? 0) * (x.berat ?? 0), 0);
  // Sama dengan Train.too_heavy, diselesaikan untuk tanjakannya. Tanjakan paling curam di game 3%.
  const tanjak = (jumlah("tarik") / (penuh * 1000 * 9.81) - .0015) * 100;
  const muatan = Object.entries(isi).map(([k, v]) => `${angka(v)} ${t(SATUAN[k] ?? "ton")}${k === "penumpang" ? "" : (bahasa === "en" ? " of " : " ") + muatanKecil(k)}`).join(", ") || t("kosong");
  $("angka").innerHTML = [["Muatan", muatan], ["Top speed", t("{} km/jam", Math.min(...b.map(x => x.laju)))], ["Panjang", angka(panjang) + " m"],
    ["Harga", rupiah(jumlah("harga"))], ["Biaya per bulan", rupiah(jumlah("biaya"))], [listrik() ? "Kereta" : "Gerbong", t("{} dari {}", banyak(), TERBANYAK)]]
    .map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join("");

  const kata = [];
  if (!listrik() && banyak() === 0) kata.push(t("Lokomotifnya belum narik apa-apa. Tambah gerbong dulu di atas."));
  else if (tanjak < 3) kata.push(t(`Keberatan. Di tanjakan lebih dari {}% keretanya bakal ngesot${rangkaian[0] === "cc205" ? "" : ", coba ganti CC 205"}.`, angka(tanjak, 1)));
  else kata.push(t("Aman, kuat nanjak di semua jalur walau penuh."));
  if (panjang > PERON) kata.push(t("Keretanya lebih panjang dari peron, jadi sebagian gerbong nggak kebagian tempat."));
  else if (banyak()) kata.push(t("Panjangnya pas di peron."));
  if (listrik()) kata.push(t("KRL cuma bisa disambung sama sesama KRL."));
  $("depo-pesan").textContent = kata.join(" ");
}

$("loko").onclick = e => {
  const n = e.target.closest("button")?.dataset.n;
  if (!n || pergi) return;
  const dulu = listrik();
  rangkaian = n === "krl" ? ["krl", "krl_tengah", "krl_tengah", "krl_tengah"] : dulu ? [n, "eksekutif", "eksekutif", "ekonomi", "ekonomi"] : [n, ...rangkaian.slice(1)];
  if (dulu !== listrik()) gambarPilihan();
  gambarDepo();
};
$("gerbong").onclick = e => {
  const n = e.target.closest("button")?.dataset.n;
  if (!n || pergi || banyak() >= TERBANYAK) return;
  rangkaian.push(n);
  gambarDepo();
  $("rel").scrollTo({ left: 1e5, behavior: tenang.matches ? "auto" : "smooth" });
};
$("rangkaian").onclick = e => {
  const i = +e.target.closest("button")?.dataset.i;
  if (!i || pergi) return;
  rangkaian.splice(i, 1);
  gambarDepo();
};
$("kosongkan").onclick = () => { if (!pergi) { rangkaian.length = 1; gambarDepo(); } };
$("berangkat").onclick = () => {
  if (pergi) return;
  bunyikan(BAGIAN[rangkaian[0]].horn);
  if (tenang.matches) return;
  const r = $("rangkaian"), tombol = $("berangkat");
  pergi = tombol.disabled = true;
  $("rel").scrollTo({ left: 0 });
  $("rel").scrollIntoView({ block: "center", behavior: "smooth" });
  r.style.setProperty("--x", `-${r.scrollWidth + 60}px`);
  r.classList.add("jalan");
  setTimeout(() => {
    r.classList.remove("jalan");
    pergi = tombol.disabled = false;
  }, 5000);
};
lukis(() => { gambarPilihan(); gambarDepo(); });
let lebar = innerWidth;
addEventListener("resize", () => { if (innerWidth !== lebar) { lebar = innerWidth; if (!pergi) gambarDepo(); } });

// --- Siang, senja, malam, hujan ------------------------------------------
const lapis = Object.fromEntries([...document.querySelectorAll("#langit-foto img")].map(i => [i.dataset.s, i]));
let hujan = false;
function gambarWaktu() {
  const v = +$("jam").value;
  lapis.senja.style.opacity = Math.min(1, v / 100);
  lapis.malam.style.opacity = Math.max(0, v / 100 - 1);
  lapis.hujan.style.opacity = hujan ? 1 : 0;
  const teks = t(hujan ? "siang, hujan" : v < 50 ? "siang" : v < 150 ? "sore" : "malam");
  $("jam-teks").textContent = teks;
  $("jam").setAttribute("aria-valuetext", teks);
  $("hujan").setAttribute("aria-pressed", hujan);
  $("hujan").textContent = t(hujan ? "Stop hujan" : "Bikin hujan");
}
$("jam").oninput = () => { hujan = false; gambarWaktu(); };
$("hujan").onclick = () => { hujan = !hujan; if (hujan) $("jam").value = 0; gambarWaktu(); };
lukis(gambarWaktu);

// --- Armada: [foto, nama, muat, satuan, laju, harga, keterangan] -----------
// Angkanya dari KINDS di road_traffic.gd, air_traffic.gd, sea_traffic.gd, dan Train.PARTS.
const ARMADA = {
  Rel: [
    ["cc206", "CC 206", 0, "", 120, 2700, "Serba bisa dan paling kencang dibanding lokomotif lain."],
    ["cc201", "CC 201", 0, "", 100, 1900, "Lokomotif paling murah. Cocok buat kereta pendek di jalur baru."],
    ["cc205", "CC 205", 0, "", 90, 2950, "Tarikan awalnya paling kuat, pas buat batu bara dan kayu."],
    ["krl", "KRL", 80, "penumpang", 100, 1700, "Kereta listrik buat jarak dekat. Jalurnya harus dipasangi listrik dulu."],
  ],
  Jalan: [
    ["angkot", "Angkot", 12, "penumpang", 60, 140, "Kendaraan paling murah, enak buat modal awal."],
    ["bus", "Bus", 45, "penumpang", 70, 420, "Andalan buat rute dalam kota."],
    ["bus_antarkota", "Bus antarkota", 58, "penumpang", 95, 680, "Bus paling kencang, buat rute antarkota yang jauh."],
    ["bus_gandeng", "Bus gandeng", 120, "penumpang", 60, 1050, "Kapasitasnya paling besar, bodinya ikut nekuk di tikungan."],
    ["truk_batu_bara", "Truk batu bara", 28, "ton batu bara", 60, 480, "Bawa batu bara ke PLTU atau ke stasiun terdekat."],
    ["dump_truck", "Dump truck", 44, "ton batu bara", 70, 740, "Muat jauh lebih banyak dari truk batu bara biasa."],
    ["truk_kayu", "Truk kayu", 26, "ton kayu", 60, 460, "Bawa kayu dari hutan ke pabrik mebel."],
    ["truk_hino", "Truk kayu besar", 40, "ton kayu", 70, 690, "Buat hutan yang produksinya sudah tinggi."],
    ["truk_minyak", "Truk minyak mentah", 30, "ton minyak", 65, 560, "Dari ladang minyak ke kilang."],
    ["truk_bbm", "Truk BBM", 26, "ton BBM", 70, 560, "Dari kilang ke kota."],
    ["truk_beras", "Truk beras", 24, "ton beras", 65, 440, "Bawa beras karungan dari sawah ke kota."],
    ["truk_elf", "Truk boks ringan", 22, "peti mebel", 80, 310, "Kecil tapi kencang, buat kirim mebel."],
    ["truk_mebel", "Truk mebel", 34, "peti mebel", 65, 470, "Boksnya besar, buat pabrik yang lagi ramai."],
  ],
  Udara: [
    ["n219", "N219", 19, "penumpang", 360, 900, "Pesawat kecil buatan Indonesia, biaya operasinya murah."],
    ["mi8", "Mi-8", 24, "penumpang", 250, 1300, "Helikopter, jadi nggak perlu antre runway."],
    ["pesawat", "ATR 72", 70, "penumpang", 430, 3600, "Pesawat baling-baling buat kota ukuran sedang."],
    ["b737", "Boeing 737", 160, "penumpang", 510, 9000, "Buat rute yang penumpangnya sudah ramai."],
    ["a380", "Airbus A380", 500, "penumpang", 520, 26000, "Kendaraan paling mahal di game. Parkirnya saja punya tempat khusus."],
    ["c17", "C-17", 120, "peti mebel", 480, 6800, "Pesawat kargo buat ekspor mebel."],
    ["f22", "F-22", 2, "tamu", 740, 7800, "Cuma muat 2 orang, tapi tiketnya 25 kali lipat."],
    ["su57", "Su-57", 2, "tamu", 700, 7200, "Jet tempur juga, sedikit lebih murah dari F-22."],
  ],
  Laut: [
    ["pinisi", "Pinisi", 70, "penumpang", 52, 850, "Kapal layar murah, cakep pula."],
    ["feri", "Feri", 260, "penumpang", 78, 3000, "Andalan buat nyeberang antarpelabuhan."],
    ["kapal_penumpang", "Kapal penumpang", 700, "penumpang", 84, 8200, "Kapal dengan kapasitas penumpang paling besar."],
    ["kapal_batu_bara", "Kapal batu bara", 320, "ton batu bara", 62, 3200, "Tongkang penuh batu bara, lengkap sama tugboat-nya."],
    ["kapal_curah", "Kapal curah", 520, "ton batu bara", 60, 5100, "Kapal kargo dengan kapasitas paling besar."],
    ["kapal_bbm", "Kapal tanker", 420, "ton BBM", 62, 5000, "Bawa BBM ke kota-kota di pesisir."],
    ["kapal_kayu", "Kapal kayu", 260, "ton kayu", 62, 3000, "Kirim kayu ke luar pulau."],
    ["kapal_mebel", "Kapal peti kemas", 260, "peti mebel", 66, 3200, "Kirim mebel ke luar pulau."],
  ],
};
let kelompok = "Rel", terpilih = 0;
lukis(() => { $("tab").innerHTML = Object.keys(ARMADA).map(k => `<button type="button" role="tab" id="tab-${k}" aria-controls="garasi" data-k="${k}">${t(k)}</button>`).join(""); });
function pilih(i) {
  const semua = ARMADA[kelompok], [f, nama, muat, satuan, laju, harga, guna] = semua[i];
  terpilih = i;
  const batas = k => Math.max(...semua.map(x => x[k]));
  $("foto").src = foto(f);
  $("foto").alt = $("nama").textContent = t(nama);
  $("guna").textContent = t(guna);
  const baris = [["Top speed", t("{} km/jam", angka(laju)), laju / batas(4)], ["Harga", rupiah(harga), harga / batas(5)]];
  if (muat) baris.unshift(["Muatan", `${angka(muat)} ${t(satuan)}`, muat / batas(2)]);
  $("batang").innerHTML = baris.map(([k, v, p]) => `<div><dt>${t(k)}</dt><dd>${v}</dd><i><b style="width:${Math.max(2, p * 100)}%"></b></i></div>`).join("");
  [...$("daftar").children].forEach((e, n) => e.setAttribute("aria-pressed", n === i));
}
function buka(k, i = 0) {
  kelompok = k;
  for (const e of $("tab").children) {
    e.setAttribute("aria-selected", e.dataset.k === k);
    e.tabIndex = e.dataset.k === k ? 0 : -1;
  }
  $("garasi").setAttribute("aria-labelledby", "tab-" + k);
  $("daftar").innerHTML = ARMADA[k].map(([f, n], i) => `<button type="button" data-i="${i}"><img src="${foto(f)}" alt="" width="160" height="66" loading="lazy">${t(n)}</button>`).join("");
  pilih(i);
}
$("tab").onclick = e => { const k = e.target.dataset.k; if (k) buka(k); };
$("tab").onkeydown = e => {
  const arah = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!arah) return;
  const nama = Object.keys(ARMADA);
  buka(nama[(nama.indexOf(kelompok) + arah + nama.length) % nama.length]);
  $("tab-" + kelompok).focus();
};
$("daftar").onclick = e => { const t = e.target.closest("button"); if (t) pilih(+t.dataset.i); };
lukis(() => buka(kelompok, terpilih));

// --- Rantai muatan: tempat dan angkutan berselang-seling -------------------
const RANTAI = [
  ["Tambang", ["batubara", "batu bara"], "PLTU"],
  ["Hutan", ["datar", "kayu"], "Pabrik mebel", ["tertutup", "mebel"], "Kota"],
  ["Ladang minyak", ["ketel", "minyak mentah"], "Kilang", ["ketel_bbm", "BBM"], "Kota"],
  ["Sawah", ["datar_beras", "beras"], "Kota"],
  ["Kota", ["eksekutif", "penumpang"], "Kota lain atau tempat wisata"],
];
lukis(() => { $("rantai").innerHTML = RANTAI.map((r, j) => `<div class="jalur">${r.map((x, i) => {
  if (typeof x === "string") return `<b>${t(x)}</b>`;
  const lama = r.length > 3 ? 9 : 16;
  return `<div class="bawa" style="--t:${lama}s">${[0, 1].map(n => `<img src="${foto(x[0] + "_samping")}" alt="" loading="lazy" style="--d:-${(n * lama / 2 + j * 1.7 + i).toFixed(1)}s;transform:scaleX(-1)">`).join("")}<span>${muatanKecil(x[1])}</span></div>`;
}).join("")}</div>`).join(""); });

// --- Pulau: kota dan industri menurut WorldPlan.SIZES ----------------------
const UKURAN = [["kecil", "Kecil", 1.5, 4, 6], ["sedang", "Sedang", 2, 6, 6], ["besar", "Besar", 3.1, 10, 12], ["raksasa", "Raksasa", 4.1, 16, 18], ["benua", "Benua", 6.1, 28, 34], ["dunia", "Dunia", 8.2, 42, 46]];
// Nama kota menurut kode, diambil dari game. Pulau yang lebih besar meneruskan daftar yang sama.
const KODE = {
  1037: "Jakarta Manokwari Semarang Salatiga Makassar Samarinda Denpasar Probolinggo",
  2045: "Jakarta Bengkulu Pekanbaru Balikpapan Samarinda Pekalongan Cirebon Salatiga",
  17845: "Jakarta Metro Tarakan Semarang Blitar Bukittinggi Dumai Ternate",
  80808: "Jakarta Serang Binjai Tasikmalaya Singkawang Banjarmasin Bengkulu Ambon",
};
let besar = 3, kode = 0;
function gambarPulau() {
  const [id, nama, km, kota, industri] = UKURAN[besar], k = Object.keys(KODE)[kode];
  $("ukuran").innerHTML = UKURAN.map((u, i) => `<button type="button" data-i="${i}" aria-pressed="${i === besar}">${t(u[1])}</button>`).join("");
  $("peta-gambar").src = `img/pulau/${id}-${k}.webp`;
  $("peta-gambar").alt = t("Map seed {}, ukuran {}", k, t(nama));
  // Lebar gambarnya sebanding dengan lebar pulaunya, dengan batas bawah supaya tetap terbaca.
  $("peta-gambar").style.width = `${44 + 56 * (km - 1.5) / 6.7}%`;
  $("peta-teks").textContent = t("Seed {}, ukuran {}", k, t(nama));
  $("fakta").innerHTML = [["lebar", angka(km, 1) + " km"], ["kota", kota], ["industri", industri]].map(([a, b]) => `<div><dt>${t(a)}</dt><dd>${b}</dd></div>`).join("");
  const nk = KODE[k].split(" ").slice(0, Math.min(6, kota)), sisa = kota - nk.length;
  $("kota-kota").textContent = sisa ? t("Kotanya ada {}, dan {} lagi.", nk.join(", "), sisa) : t("Kotanya ada {}.", nk.join(", "));
}
$("ukuran").onclick = e => { const i = e.target.dataset.i; if (i) { besar = +i; gambarPulau(); $("ukuran").children[besar].focus(); } };
$("acak").onclick = () => { kode = (kode + 1) % Object.keys(KODE).length; gambarPulau(); };
lukis(gambarPulau);

// --- Screenshot: [gambar, keterangan, 1 bila ditampilkan besar] ------------
const GALERI = [
  ["candi", "Candi di kaki gunung berapi, salah satu tempat wisata di map", 1],
  ["kereta-senja", "Dua kereta jalan bareng waktu sore"],
  ["a380", "Airbus A380 di apron, kereta batu bara lewat di belakangnya"],
  ["jembatan", "Jembatan rel di atas sungai"],
  ["pinisi", "Pinisi, kapal penumpang paling murah"],
  ["sawah", "Sawah terasering, berasnya bisa diangkut ke kota"],
  ["kilang", "Kilang minyak waktu sore"],
  ["kota", "Kereta malam di dekat Jakarta", 1],
  ["layar", "Tampilan waktu main, lengkap dengan toolbar dan info kota"],
  ["b737", "Boeing 737 di depan terminal"],
  ["kapal", "Kapal barang baru keluar dari pelabuhan"],
  ["pltu", "PLTU, tujuan semua batu bara"],
  ["sawah-senja", "Kereta ekonomi lewat pinggir sawah", 1],
  ["stasiun", "Stasiun kota malam-malam"],
  ["desa", "Desa wisata di tengah sawah"],
  ["batubara", "Kereta batu bara ditarik CC 206"],
  ["sumur", "Ladang minyak"],
  ["pulau", "Map dilihat dari atas", 1],
  ["bus", "Halte bus di kota kecil"],
  ["kampung", "Jalan kampung, lengkap dengan motor dan pejalan kaki"],
];
{
  const kotak = $("besar");
  let kini = 0;
  lukis(() => { $("galeri").innerHTML = GALERI.map(([f, k, b], i) => `<button type="button" data-i="${i}"${b ? ' class="lebar"' : ""}><img src="img/${f}-kecil.webp" alt="${t(k)}" width="960" height="527" loading="lazy"></button>`).join(""); });
  const tampil = i => {
    kini = (i + GALERI.length) % GALERI.length;
    $("besar-gambar").src = `img/${GALERI[kini][0]}.webp`;
    $("besar-gambar").alt = $("besar-teks").textContent = t(GALERI[kini][1]);
  };
  $("galeri").onclick = e => { const t = e.target.closest("button"); if (t) { tampil(+t.dataset.i); kotak.showModal(); } };
  $("besar-maju").onclick = () => tampil(kini + 1);
  $("besar-mundur").onclick = () => tampil(kini - 1);
  $("besar-tutup").onclick = () => kotak.close();
  kotak.onclick = e => { if (e.target === kotak) kotak.close(); };
  kotak.onkeydown = e => { const a = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (a) { e.preventDefault(); tampil(kini + a); } };
}

// --- Spek: dari kebutuhan Godot 4.8 (Forward+) dan pemakaian memori yang diukur di Mac M2 ---
const SPEK = [
  ["Windows", "Windows 10 64-bit", "Windows 11 64-bit"],
  ["Mac", "macOS 13 (Apple Silicon) atau macOS 12 (Intel)", "macOS 14 ke atas"],
  ["Processor", "Apple M1, atau Intel/AMD 64-bit yang support SSE4.2", "Apple M2, atau Intel Core i5-6600K / AMD Ryzen 5 1600"],
  ["GPU", "GPU onboard yang support Vulkan 1.0. Kalau belum support, pakai mode OpenGL 3.3", "GPU Apple M2, atau GPU terpisah yang support Vulkan 1.2, VRAM 2 GB"],
  ["RAM", "8 GB", "16 GB"],
  ["Storage", "500 MB", "500 MB"],
  ["Setting", "Preset Rendah, map Kecil atau Sedang", "Preset Tinggi, semua ukuran map"],
];
lukis(() => { $("tabel-spek").innerHTML = SPEK.map(([a, b, c]) => `<tr><th scope="row">${t(a)}</th><td data-l="Minimum">${t(b)}</td><td data-l="${t("Rekomendasi")}">${t(c)}</td></tr>`).join(""); });

// --- Skenario dari scripts/scenario.gd -------------------------------------
const SKENARIO = [
  ["Kereta perdana", "Map kecil dan modalnya banyak. Cocok buat yang baru mulai.", "Antar 3.000 penumpang", 12, "Santai"],
  ["Pulang kampung", "Kamu mulai Agustus, mudiknya awal Februari. Siapin armada dari sekarang.", "Antar 2.400 penumpang", 6, "Normal"],
  ["Lumbung beras", "Sawahnya luas, tapi kotanya jauh.", "Antar 650 ton beras", 15, "Normal"],
  ["Emas hitam", "PLTU-nya butuh banyak batu bara dari tambang.", "Antar 3.800 ton batu bara", 18, "Normal"],
  ["Kota baru", "Bikin satu kota kecil jadi besar. Kirimi penumpang, mebel, dan BBM.", "Kota berisi 1.400 jiwa", 30, "Normal"],
  ["Raja angkutan", "Modal sedikit, biaya mahal, dan kamu tetap harus untung besar.", "Untung Rp 9 miliar dalam 12 bulan", 36, "Sulit"],
];
lukis(() => { $("daftar-skenario").innerHTML = SKENARIO.map(([n, c, tuju, b, s]) => `<li><h3>${t(n)}</h3><p>${t(c)}</p><p class="tuju">${t(tuju)}</p><p class="medali">${[["#ffc21f", .5, "Emas {} bulan"], ["#d1dbeb", .75, "Perak {} bulan"], ["#db945c", 1, "Perunggu {} bulan"]].map(([w, x, m]) => `<span style="--m:${w}">${t(m, angka(b * x, 1))}</span>`).join("")}</p><p>Difficulty: ${t(s)}</p></li>`).join(""); });

// --- Unduhan: tautan dan jumlahnya -----------------------------------------
const tautan = { ...UNDUH }, jumlah = { mac: 0, windows: 0 };
if (RILIS) for (const k in tautan) tautan[k] ||= `https://github.com/${RILIS}/releases/latest/download/${BERKAS[k]}`;
function gambarUnduh() {
  const ada = Object.values(tautan).some(Boolean), total = jumlah.mac + jumlah.windows;
  $("unduh-status").textContent = t(ada ? "Pilih yang sesuai sama komputermu." : "Gamenya sudah jadi, tapi link download-nya belum dibuka. Nanti tombolnya muncul di sini.");
  // Jangan menjanjikan download yang belum ada.
  for (const e of document.querySelectorAll("[data-ajak]")) e.textContent = t(ada ? "Download" : "Info download");
  $("unduh-total").hidden = !total;
  $("unduh-total").textContent = t("Total download: {}", angka(total));
  for (const e of document.querySelectorAll("[data-unduh]")) {
    const k = e.dataset.unduh;
    e.textContent = "";
    if (tautan[k]) {
      const a = document.createElement("a");
      a.className = "tombol kuning";
      a.href = tautan[k];
      a.textContent = t("Download buat {}", k === "mac" ? "Mac" : "Windows");
      e.append(a);
    } else e.innerHTML = `<span class="belum">${t("Belum dibuka")}</span>`;
    if (jumlah[k]) {
      const b = document.createElement("span");
      b.className = "hitung";
      b.textContent = t("{}× didownload", angka(jumlah[k]));
      e.append(b);
    }
  }
}
lukis(gambarUnduh);
// GitHub membatasi 60 permintaan per jam untuk satu alamat internet, dan satu alamat bisa
// dipakai banyak orang. Jadi jumlahnya disimpan 10 menit di browser, dan tombolnya tidak
// bergantung padanya. Kalau ditolak, jumlah terakhir yang tersimpan tetap dipakai.
function simpananJumlah() {
  try { return JSON.parse(localStorage.getItem("unduhan")); } catch { return null; }
}
function pakaiJumlah(baru) {
  for (const k in jumlah) jumlah[k] = Number(baru[k]) || 0;
  gambarUnduh();
}
if (RILIS) {
  const lama = simpananJumlah();
  if (lama) pakaiJumlah(lama);
  if (!lama || Date.now() - lama.saat > 600000) fetch(`https://api.github.com/repos/${RILIS}/releases?per_page=100`)
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(rilis => {
      // Jumlah dari semua versi.
      const baru = { mac: 0, windows: 0, saat: Date.now() };
      for (const { assets } of rilis) for (const f of assets) {
        const k = /mac|\.dmg$/i.test(f.name) ? "mac" : /win/i.test(f.name) ? "windows" : "";
        if (k) baru[k] += f.download_count;
      }
      pakaiJumlah(baru);
      try { localStorage.setItem("unduhan", JSON.stringify(baru)); } catch {}
    })
    .catch(() => {});
}

// --- Kredit ------------------------------------------------------------------
lukis(() => $("kredit").replaceChildren(...KREDIT.map(([judul, url, oleh, lisensi, lisensiUrl]) => {
  const li = document.createElement("li"), a = document.createElement("a"), b = document.createElement("a");
  a.href = url; a.textContent = judul;
  b.href = lisensiUrl; b.textContent = lisensi;
  li.append(a, ` ${t("oleh {}", oleh)}, `, b);
  return li;
})));
}
