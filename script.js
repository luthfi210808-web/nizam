/* ============================================================
   script.js: semua interaksi website portofolio
   Bagian yang paling sering kamu ubah ada di nomor 1 & 2.
   ============================================================ */

/* ---------- 1. DATA PROYEK (ubah/tambah di sini) ----------
   cat   : jaringan | hardware | pkl  (harus sama dengan data-filter di tombol filter)
   cls   : kelas warna Tailwind untuk kartu
   Isi di bawah adalah contoh, ganti dengan proyek aslimu. */
const projects = [
  { id:1, cat:'jaringan', emoji:'🛜', cls:'bg-mint', title:'Konfigurasi Wi-Fi Access Point',
    desc:'Mengatur SSID, password, dan keamanan access point.',
    detail:'Saya mengatur access point dari awal: nama jaringan, password WPA2, dan penempatan agar sinyal merata. Hasilnya diuji dari beberapa titik ruangan.',
    tags:['Wi-Fi','Access Point','Keamanan dasar'] },
  { id:2, cat:'jaringan', emoji:'🔌', cls:'bg-sun', title:'Instalasi & Crimping Kabel LAN',
    desc:'Crimping kabel straight dan cross, dites dengan LAN tester.',
    detail:'Memasang konektor RJ45 dengan urutan T568B, lalu mengecek tiap pin dengan LAN tester supaya koneksi tidak putus-putus.',
    tags:['RJ45','T568B','LAN tester'] },
  { id:3, cat:'hardware', emoji:'🖥️', cls:'bg-blush', title:'Perakitan PC',
    desc:'Merakit PC dari komponen sampai berhasil menyala.',
    detail:'Memasang prosesor, RAM, storage, dan PSU, merapikan kabel, lalu mengecek BIOS dan instalasi sistem operasi.',
    tags:['Motherboard','RAM','BIOS'] },
  { id:4, cat:'hardware', emoji:'🧰', cls:'bg-white', title:'Perawatan & Troubleshooting PC',
    desc:'Membersihkan dan mencari penyebab PC yang bermasalah.',
    detail:'Membersihkan debu, memeriksa komponen satu per satu, dan menemukan penyebab PC tidak menyala atau lambat.',
    tags:['Maintenance','Diagnosa'] },
  { id:5, cat:'pkl', emoji:'📋', cls:'bg-cobalt text-white', title:'Pendataan BMN di BBGTK Jabar',
    desc:'Membantu pengelolaan data Barang Milik Negara saat PKL.',
    detail:'Selama PKL di BBGTK Jabar saya berperan aktif di bagian BMN: membantu mendata dan mengecek aset kantor.',
    tags:['BMN','Administrasi','PKL'] }
];

/* ---------- 2. KALIMAT TYPING DI HERO (ubah sesuka hati) ---------- */
const phrases = [
  'si pemburu kabel rapi',
  'teman saat Wi-Fi ngadat',
  'perakit PC dari nol',
  'calon teknisi jaringan'
];

/* ---------- Helper: scroll reveal (elemen muncul halus saat terlihat) ---------- */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    // Kalau di dalam elemen ada bar skill, isi lebarnya
    e.target.querySelectorAll('.bar').forEach(b => b.style.width = b.dataset.level + '%');
    revealObs.unobserve(e.target);
  });
}, { threshold: 0.15 });
const watch = el => revealObs.observe(el);
document.querySelectorAll('.reveal').forEach(watch);

/* ---------- 3. Typing effect ---------- */
const typedEl = document.getElementById('typed');
let pi = 0, ci = 0, deleting = false;
(function type() {
  const word = phrases[pi];
  ci += deleting ? -1 : 1;
  typedEl.textContent = word.slice(0, ci);
  let delay = deleting ? 40 : 80;
  if (!deleting && ci === word.length) { deleting = true; delay = 1400; }   // jeda setelah selesai ngetik
  else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 300; }
  setTimeout(type, delay);
})();

/* ---------- 4. Kabel LAN hero: tampilkan nama pin saat disentuh ---------- */
const wireLabel = document.getElementById('wireLabel');
const defaultLabel = wireLabel.textContent;
document.querySelectorAll('.wire').forEach(w => {
  const show = () => wireLabel.textContent = w.dataset.name;
  w.addEventListener('mouseenter', show);
  w.addEventListener('touchstart', show, { passive: true });
  w.addEventListener('mouseleave', () => wireLabel.textContent = defaultLabel);
});

/* ---------- 5. Navbar: tandai menu sesuai bagian yang sedang dilihat ---------- */
const links = document.querySelectorAll('.nav-link');
const navObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-40% 0px -50% 0px' });
document.querySelectorAll('section[id]').forEach(s => navObs.observe(s));

/* ---------- 6. Tombol magnetik (hanya di perangkat dengan mouse) ---------- */
if (window.matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.25;   // 0.25 = kekuatan tarikan
      const y = (e.clientY - r.top - r.height / 2) * 0.25;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener('mouseleave', () => btn.style.transform = '');
  });
}

/* ---------- 7. Proyek: render kartu + filter ---------- */
const grid = document.getElementById('projectGrid');

function renderProjects(filter = 'all') {
  const list = filter === 'all' ? projects : projects.filter(p => p.cat === filter);
  grid.innerHTML = list.map(p => `
    <button class="pcard reveal ${p.cls} rounded-3xl p-6 flex flex-col gap-3 min-h-[14rem]" data-id="${p.id}">
      <span class="text-5xl">${p.emoji}</span>
      <h3 class="font-display font-bold text-xl leading-tight">${p.title}</h3>
      <p class="opacity-80 text-sm">${p.desc}</p>
      <span class="mt-auto text-sm font-bold underline">Lihat detail</span>
    </button>`).join('');
  grid.querySelectorAll('.pcard').forEach(card => {
    watch(card);
    card.addEventListener('click', () => openModal(+card.dataset.id));
  });
}

document.getElementById('filters').addEventListener('click', e => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  renderProjects(btn.dataset.filter);
});
renderProjects();

/* ---------- 8. Modal detail proyek ---------- */
const modal = document.getElementById('modal');
function openModal(id) {
  const p = projects.find(x => x.id === id);
  document.getElementById('modalContent').innerHTML = `
    <div class="${p.cls} rounded-2xl p-6 text-6xl w-fit mb-4">${p.emoji}</div>
    <h3 class="font-display font-bold text-3xl pr-12">${p.title}</h3>
    <p class="mt-3 text-ink/80 leading-relaxed">${p.detail}</p>
    <div class="flex flex-wrap gap-2 mt-5 text-sm font-medium">${p.tags.map(t => `<span class="badge">${t}</span>`).join('')}</div>`;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';          // kunci scroll halaman
}
function closeModal() { modal.classList.remove('open'); document.body.style.overflow = ''; }
document.getElementById('modalClose').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });   // klik area gelap = tutup
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ---------- 9. Form kontak: buka aplikasi email dengan pesan terisi ---------- */
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const subject = encodeURIComponent('Pesan dari portofolio: ' + f.get('nama'));
  const body = encodeURIComponent(f.get('pesan'));
  window.location.href = `mailto:nnjamhfz@gmail.com?subject=${subject}&body=${body}`;
});

/* ---------- 10. Tahun otomatis di footer ---------- */
document.getElementById('year').textContent = new Date().getFullYear();
