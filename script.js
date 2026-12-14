
 // ============================================
 // LECORA 🎀
 // SUPABASE DATABASE
 // ============================================

 let penggunaAktif = null;
 let profilAktif = null;
 let roleAktif = null;

 let jadwalKuliah = [];
 let daftarNotifikasi = [];

 const daftarHari = [
     "Senin", "Selasa", "Rabu",
     "Kamis", "Jumat", "Sabtu", "Minggu"
 ];

 // ============================================
 // FUNGSI BANTU
 // ============================================

 function aman(teks) {
     return String(teks ?? "").replace(/[&<>"']/g, karakter => ({
         "&": "&amp;",
         "<": "&lt;",
         ">": "&gt;",
         '"': "&quot;",
         "'": "&#39;"
     })[karakter]);
 }

 function namaPengguna() {
     return profilAktif?.nama ||
         penggunaAktif?.user_metadata?.nama ||
         penggunaAktif?.email ||
         "Mahasiswa";
 }

 function pesan(teks) {
     alert(teks);
 }

 // ============================================
 // JAM DIGITAL LECORA 🎀
 // ============================================

 function perbaruiJam() {
     const sekarang = new Date();

     const jam = document.getElementById("jam-digital");
     const tanggal = document.getElementById("tanggal-digital");

     if (jam) {
         jam.textContent = sekarang.toLocaleTimeString("id-ID", {
             hour: "2-digit",
             minute: "2-digit",
             second: "2-digit"
         });
     }

     if (tanggal) {
         tanggal.textContent = sekarang.toLocaleDateString("id-ID", {
             weekday: "long",
             day: "numeric",
             month: "long",
             year: "numeric"
         });
     }
 }

 perbaruiJam();
 setInterval(perbaruiJam, 1000);

 function hariSekarang() {
     return [
         "Minggu", "Senin", "Selasa",
         "Rabu", "Kamis", "Jumat", "Sabtu"
     ][new Date().getDay()];
 }

 // ============================================
 // DAFTAR MAHASISWA MPI 3E
 // ============================================

 const daftarMahasiswa = [
     "DELA PUTRI NUR ABDILAH",
     "VIENDRA PRATAMA KUSUMA",
     "SYEILA FASHA MAULIDIAH AULIA NIDA'AN KHOFIA",
     "VINA ANINDIA",
     "FAISAL KHOERUDIN",
     "AKBAR MAULANA",
     "MUHAMMAD AL-FAIZ",
     "RESA SITI AJAHRA",
     "FARRAH RIZKA RENNA FADILLAH",
     "NURANI RAHMAT DANI",
     "INDI FAHMATUN AMANAH",
     "AZIZAH",
     "TRIA WAROKA",
     "RAHMA FAUZIAWATI",
     "DELA FADILLA FAUZIAH",
     "IMAS NURHASANAH",
     "BUDI ARYA KUSUMA",
     "UUM UMNIATUNNISA",
     "SHOFIA DWI MAOLA",
     "DADANG DARNIYAH",
     "AUDIA PRAMUDITA",
     "FAUZIAH NURAULIA"
 ];

 // ============================================
 // LOGIN
 // ============================================

 document.getElementById("form-login")
 .addEventListener("submit", async function(e) {

     e.preventDefault();

     const email = document
         .getElementById("email-login")
         .value.trim();

     const password = document
         .getElementById("password-login")
         .value;

     const rolePilihan = document
         .getElementById("role-login")
         .value;

     if (!rolePilihan) {
         return pesan("Silakan pilih jenis akun!");
     }

     const { data, error } = await supabaseClient.auth
         .signInWithPassword({
             email,
             password
         });

     if (error) {
    console.log("DETAIL LOGIN:", error);
    return pesan("Login gagal: " + error.message);
}

     const roleDatabase =
         data.user.app_metadata?.role || "mahasiswa";

     if (rolePilihan !== roleDatabase) {
         await supabaseClient.auth.signOut();

         return pesan(
             "Jenis akun tidak sesuai dengan akun yang kamu gunakan!"
         );
     }

     penggunaAktif = data.user;
     roleAktif = roleDatabase;

     await bukaDashboard();
 });

 // ============================================
 // PENDAFTARAN AKUN MAHASISWA
 // ============================================

 document.getElementById("form-daftar")
 .addEventListener("submit", async function(e) {

     e.preventDefault();

     const nama = document
         .getElementById("nama-daftar")
         .value.trim();

     const email = document
         .getElementById("email-daftar")
         .value.trim().toLowerCase();

     const password = document
         .getElementById("password-daftar")
         .value;

     const konfirmasi = document
         .getElementById("konfirmasi-password")
         .value;

     if (!nama) {
         return pesan("Nama lengkap harus diisi!");
     }

     if (!daftarMahasiswa.includes(nama.toUpperCase())) {
         return pesan(
             "Nama belum terdaftar dalam daftar mahasiswa MPI 3E!"
         );
     }

     if (password.length < 6) {
         return pesan("Password minimal 6 karakter!");
     }

     if (password !== konfirmasi) {
         return pesan("Konfirmasi password tidak cocok!");
     }

     const { data, error } = await supabaseClient.auth.signUp({
         email,
         password,
         options: {
             data: {
                 nama: nama,
                 kelas: "MPI 3E"
             }
         }
     });

     if (error) {
         return pesan("Pendaftaran gagal: " + error.message);
     }

     this.reset();

     tampilkanLogin();

     if (data.session) {
         penggunaAktif = data.user;
         roleAktif = "mahasiswa";

         pesan("Pendaftaran berhasil! Selamat datang di Lecora 💗");

         await bukaDashboard();
     } else {
         pesan(
             "Pendaftaran berhasil! Silakan verifikasi email kamu, kemudian login ke Lecora. 💗"
         );
     }
 });

 // ============================================
 // PINDAH HALAMAN LOGIN DAN DAFTAR
 // ============================================

 function tampilkanDaftar() {
     document.getElementById("halaman-login").style.display = "none";
     document.getElementById("halaman-daftar").style.display = "flex";
 }

 function tampilkanLogin() {
     document.getElementById("halaman-daftar").style.display = "none";
     document.getElementById("halaman-login").style.display = "flex";
 }

 // ============================================
 // MEMBUKA DASHBOARD
 // ============================================

 async function bukaDashboard() {

     document.getElementById("halaman-login").style.display = "none";
     document.getElementById("halaman-daftar").style.display = "none";

     document.querySelector(".app").style.display = "flex";

     await ambilProfil();
     await ambilJadwal();
     await ambilNotifikasi();

     const menuAdmin = document.getElementById("menu-admin");

     if (menuAdmin) {
         menuAdmin.style.display =
             roleAktif === "admin" ? "block" : "none";
     }

     document.getElementById("sapaan-pengguna").textContent =
         "Halo, " + namaPengguna() + "! 🎀";

     tampilkanProfilInfo();

     tampilkanHalaman(
         roleAktif === "admin" ? "admin" : "mahasiswa"
     );
 }

 // ============================================
 // AMBIL PROFIL DARI SUPABASE
 // ============================================

 async function ambilProfil() {

     const { data, error } = await supabaseClient
         .from("profiles")
         .select("*")
         .eq("id", penggunaAktif.id)
         .maybeSingle();

     if (error) {
         pesan("Gagal mengambil profil: " + error.message);
         return;
     }

     profilAktif = data || {
         nama: penggunaAktif.user_metadata?.nama || "Pengguna",
         kelas: "MPI 3E"
     };
 }

 // ============================================
 // TAMPILKAN INFORMASI PROFIL
 // ============================================

 function tampilkanProfilInfo() {

     document.getElementById("profil-nama").textContent =
         namaPengguna();

     document.getElementById("profil-email").textContent =
         penggunaAktif.email;

     document.getElementById("profil-role").textContent =
         roleAktif === "admin"
         ? "Administrator Lecora"
         : "Mahasiswa MPI 3E";

     document.getElementById("profil-keterangan").textContent =
         roleAktif === "admin"
         ? "Pengelola Lecora"
         : "MPI 3E";
 }

 // ============================================
 // PINDAH HALAMAN SIDEBAR
 // ============================================

 function tampilkanHalaman(halaman, tombol) {

     if (halaman === "admin" && roleAktif !== "admin") {
         return pesan("Halaman khusus admin!");
     }

     document.getElementById("halaman-profil").style.display =
         halaman === "profil" ? "block" : "none";

     document.getElementById("halaman-mahasiswa").style.display =
         halaman === "mahasiswa" ? "block" : "none";

     document.getElementById("halaman-admin").style.display =
         halaman === "admin" ? "block" : "none";

     document.querySelectorAll(".nav-button").forEach(button => {
         button.classList.remove("active");
     });

     if (tombol) {
         tombol.classList.add("active");
     } else if (halaman === "mahasiswa") {
         document.querySelectorAll(".nav-button")[0]
             ?.classList.add("active");
     } else if (halaman === "admin") {
         document.querySelectorAll(".nav-button")[1]
             ?.classList.add("active");
     }
 }

 // ============================================
 // AMBIL JADWAL DARI SUPABASE
 // ============================================

 async function ambilJadwal() {

     const { data, error } = await supabaseClient
         .from("jadwal_kuliah")
         .select("*")
         .order("id", { ascending: true });

     if (error) {
         pesan("Gagal mengambil jadwal: " + error.message);
         return;
     }

     jadwalKuliah = data || [];

     tampilkanJadwal();
     tampilkanJadwalAdmin();
     tampilkanRingkasan();
     hitungJadwalHariIni();
 }

 // ============================================
 // TAMPILKAN JADWAL MAHASISWA
 // ============================================

 function tampilkanJadwal() {

     const tempat = document.getElementById("jadwal-list");

     tempat.innerHTML = "";

     daftarHari.forEach(hari => {

         const jadwalHarian = jadwalKuliah
             .filter(j => j.hari.toLowerCase() === hari.toLowerCase())
             .sort((a, b) => a.waktu.localeCompare(b.waktu));

         let isiJadwal = "";

         if (jadwalHarian.length === 0) {

             isiJadwal = `
                 <p class="empty-schedule">
                     Belum ada jadwal kuliah 🌷
                 </p>
             `;

         } else {

             jadwalHarian.forEach(jadwal => {

                 isiJadwal += `
                     <div class="menu-card">

                         <h3>📚 ${aman(jadwal.mata_kuliah)}</h3>

                         <p>🕒 ${aman(jadwal.waktu)}</p>

                         <p>👩‍🎓 ${aman(jadwal.nama_kelas)}</p>

                         <p>📍 ${aman(jadwal.ruang)}</p>

                     </div>
                 `;

             });
         }

         tempat.innerHTML += `
             <div class="day-schedule">

                 <h3 class="day-title">🌸 ${hari}</h3>

                 <div class="day-courses">
                     ${isiJadwal}
                 </div>

             </div>
         `;
     });
 }

 // ============================================
 // TAMPILKAN JADWAL ADMIN
 // ============================================

 function tampilkanJadwalAdmin() {

     const tempat = document.getElementById("admin-jadwal-list");

     tempat.innerHTML = "";

     if (jadwalKuliah.length === 0) {
         tempat.innerHTML =
             "<p>Belum ada jadwal kuliah. 🌷</p>";
     }

     const jadwalUrut = [...jadwalKuliah].sort((a, b) => {
         return daftarHari.indexOf(a.hari) -
             daftarHari.indexOf(b.hari);
     });

     jadwalUrut.forEach(jadwal => {

         tempat.innerHTML += `
             <div class="menu-card">

                 <h3>📚 ${aman(jadwal.mata_kuliah)}</h3>

                 <p>📅 ${aman(jadwal.hari)}</p>

                 <p>🕒 ${aman(jadwal.waktu)}</p>

                 <p>👩‍🎓 ${aman(jadwal.nama_kelas)}</p>

                 <p>📍 ${aman(jadwal.ruang)}</p>

                 <button onclick="editJadwal(${jadwal.id})">
                     ✏️ Edit
                 </button>

                 <button onclick="hapusJadwal(${jadwal.id})">
                     🗑️ Hapus
                 </button>

             </div>
         `;
     });
 }

 // ============================================
 // RINGKASAN DASHBOARD
 // ============================================

 function tampilkanRingkasan() {

     document.getElementById("total-jadwal").textContent =
         jadwalKuliah.length;

     document.getElementById("total-notifikasi").textContent =
         daftarNotifikasi.length;
 }

 // ============================================
 // HITUNG JADWAL HARI INI
 // ============================================

 function hitungJadwalHariIni() {

     const jumlah = jadwalKuliah.filter(jadwal =>
         jadwal.hari.toLowerCase() ===
         hariSekarang().toLowerCase()
     ).length;

     document.getElementById("jumlah-hari-ini").textContent =
         jumlah + " Jadwal";
 }

 // ============================================
 // TAMBAH JADWAL
 // ============================================

 document.getElementById("form-jadwal")
 .addEventListener("submit", async function(e) {

     e.preventDefault();

     if (roleAktif !== "admin") {
         return pesan("Hanya admin yang boleh menambahkan jadwal!");
     }

     const jadwalBaru = {

         mata_kuliah: document
             .getElementById("mata-kuliah").value.trim(),

         nama_kelas: document
             .getElementById("nama-kelas").value.trim(),

         hari: document
             .getElementById("hari").value,

         waktu: document
             .getElementById("waktu").value.trim(),

         ruang: document
             .getElementById("ruang").value.trim()
     };

     const { error } = await supabaseClient
         .from("jadwal_kuliah")
         .insert([jadwalBaru]);

     if (error) {
         return pesan("Gagal menambahkan jadwal: " + error.message);
     }

     this.reset();

     await ambilJadwal();

     pesan("Jadwal berhasil ditambahkan! 💗");
 });

 // ============================================
 // EDIT JADWAL
 // ============================================

 async function editJadwal(id) {

     if (roleAktif !== "admin") {
         return pesan("Akses ditolak!");
     }

     const jadwal = jadwalKuliah.find(item => item.id === id);

     if (!jadwal) return;

     const hariBaru = prompt(
         "Masukkan hari baru:",
         jadwal.hari
     );

     if (hariBaru === null || !daftarHari.includes(hariBaru.trim())) {
         return pesan("Hari tidak valid!");
     }

     const waktuBaru = prompt(
         "Masukkan waktu baru:",
         jadwal.waktu
     );

     if (waktuBaru === null || !waktuBaru.trim()) return;

     const perubahan =
         `${jadwal.mata_kuliah} (${jadwal.nama_kelas}) berubah dari ${jadwal.hari}, ${jadwal.waktu} menjadi ${hariBaru}, ${waktuBaru}.`;

     const { error } = await supabaseClient
         .from("jadwal_kuliah")
         .update({
             hari: hariBaru.trim(),
             waktu: waktuBaru.trim()
         })
         .eq("id", id);

     if (error) {
         return pesan("Gagal mengubah jadwal: " + error.message);
     }

     const hasilNotifikasi = await supabaseClient
         .from("notifikasi")
         .insert([{ pesan: perubahan }]);

     if (hasilNotifikasi.error) {
         pesan(
             "Jadwal berubah, tetapi notifikasi gagal disimpan: " +
             hasilNotifikasi.error.message
         );
     } else {
         pesan("Jadwal berhasil diperbarui! 💗");
     }

     await ambilJadwal();
     await ambilNotifikasi();
 }

 // ============================================
 // HAPUS JADWAL
 // ============================================

 async function hapusJadwal(id) {

     if (roleAktif !== "admin") {
         return pesan("Akses ditolak!");
     }

     const yakin = confirm(
         "Yakin ingin menghapus jadwal ini?"
     );

     if (!yakin) return;

     const { error } = await supabaseClient
         .from("jadwal_kuliah")
         .delete()
         .eq("id", id);

     if (error) {
         return pesan("Gagal menghapus jadwal: " + error.message);
     }

     await ambilJadwal();

     pesan("Jadwal berhasil dihapus! 💗");
 }

 // ============================================
 // AMBIL NOTIFIKASI
 // ============================================

 async function ambilNotifikasi() {

     const { data, error } = await supabaseClient
         .from("notifikasi")
         .select("*")
         .order("created_at", { ascending: false });

     if (error) {
         pesan("Gagal mengambil notifikasi: " + error.message);
         return;
     }

     daftarNotifikasi = data || [];

     tampilkanNotifikasi();
     tampilkanRingkasan();
 }

 // ============================================
 // TAMPILKAN NOTIFIKASI
 // ============================================

 function tampilkanNotifikasi() {

     const tempat = document.getElementById("notifikasi-list");

     tempat.innerHTML = "";

     if (daftarNotifikasi.length === 0) {

         tempat.innerHTML = `
             <div class="menu-card">
                 <p>💗 Belum ada pemberitahuan.</p>
             </div>
         `;

         return;
     }

     daftarNotifikasi.forEach(item => {

         const waktu = item.created_at
             ? new Date(item.created_at).toLocaleString("id-ID")
             : "";

         tempat.innerHTML += `
             <div class="menu-card">

                 <h3>🔔 Perubahan Jadwal</h3>

                 <p>${aman(item.pesan)}</p>

                 <small>${aman(waktu)}</small>

             </div>
         `;
     });
 }

 // ============================================
 // PROFIL PENGGUNA
 // ============================================

 function tampilkanProfil() {

     if (!penggunaAktif) return;

     tampilkanProfilInfo();
     tampilkanHalaman("profil");
 }

 // ============================================
 // EDIT PROFIL
 // ============================================

 async function editProfil() {

     if (!penggunaAktif) return;

     const namaBaru = prompt(
         "Masukkan nama baru:",
         namaPengguna()
     );

     if (namaBaru === null || !namaBaru.trim()) return;

     const nama = namaBaru.trim();

     const { data, error } = await supabaseClient
         .from("profiles")
         .update({ nama })
         .eq("id", penggunaAktif.id)
         .select()
         .maybeSingle();

     if (error) {
         return pesan("Gagal mengubah profil: " + error.message);
     }

     if (!data) {
         return pesan(
             "Data profil belum tersedia. Hubungi admin untuk memperbaikinya."
         );
     }

     profilAktif = data;

     await supabaseClient.auth.updateUser({
         data: { nama }
     });

     tampilkanProfilInfo();

     document.getElementById("sapaan-pengguna").textContent =
         "Halo, " + namaPengguna() + "! 🎀";

     pesan("Profil berhasil diperbarui! 💗");
 }

 // ============================================
 // LOGOUT
 // ============================================

 async function logoutLecora() {

     const yakin = confirm(
         "Yakin ingin keluar dari akun Lecora?"
     );

     if (!yakin) return;

     const { error } = await supabaseClient.auth.signOut();

     if (error) {
         return pesan("Gagal logout: " + error.message);
     }

     penggunaAktif = null;
     profilAktif = null;
     roleAktif = null;

     jadwalKuliah = [];
     daftarNotifikasi = [];

     document.querySelector(".app").style.display = "none";

     document.getElementById("halaman-login").style.display = "flex";

     document.getElementById("form-login").reset();
     document.getElementById("form-daftar").reset();
 }

 // ============================================
 // KALENDER (JIKA DIGUNAKAN)
 // ============================================

 function tampilkanKalender() {

     const kalender = document.getElementById("kalender");
     const namaBulan = document.getElementById("nama-bulan");

     if (!kalender || !namaBulan) return;

     const sekarang = new Date();

     const tahun = sekarang.getFullYear();
     const bulan = sekarang.getMonth();

     namaBulan.textContent = sekarang.toLocaleDateString("id-ID", {
         month: "long",
         year: "numeric"
     });

     const namaHari = [
         "Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"
     ];

     kalender.innerHTML = namaHari.map(hari =>
         `<div class="calendar-day-name">${hari}</div>`
     ).join("");

     const hariPertama = new Date(tahun, bulan, 1).getDay();
     const jumlahHari = new Date(tahun, bulan + 1, 0).getDate();

     for (let i = 0; i < hariPertama; i++) {
         kalender.innerHTML +=
             `<div class="calendar-date empty"></div>`;
     }

     for (let tanggal = 1; tanggal <= jumlahHari; tanggal++) {

         const aktif =
             tanggal === sekarang.getDate() ? "today" : "";

         kalender.innerHTML += `
             <div class="calendar-date ${aktif}">
                 ${tanggal}
             </div>
         `;
     }
 }

 tampilkanKalender();

 // ============================================
 // MEMERIKSA LOGIN SAAT HALAMAN DIBUKA
 // ============================================

 async function periksaLogin() {

     document.querySelector(".app").style.display = "none";

     const { data, error } =
         await supabaseClient.auth.getSession();

     if (error) {
         return pesan("Gagal memeriksa sesi: " + error.message);
     }
if (error) {
    console.error("ERROR PENDAFTARAN:", error);
    return pesan("Pendaftaran gagal: " + error.message);
}

if (data.session) {
     if (data.session) {

         penggunaAktif = data.session.user;

         roleAktif =
             penggunaAktif.app_metadata?.role || "mahasiswa";

         await bukaDashboard();

     } else {

         document.getElementById("halaman-login").style.display =
             "flex";
     }
 }

 // ============================================
 // PANTAU STATUS LOGIN
 // ============================================

 supabaseClient.auth.onAuthStateChange((event) => {

     if (event === "SIGNED_OUT") {

         penggunaAktif = null;
         profilAktif = null;
         roleAktif = null;

         jadwalKuliah = [];
         daftarNotifikasi = [];

     }
 });

 // ============================================
 // JALANKAN LECORA
 // ============================================

 periksaLogin();
