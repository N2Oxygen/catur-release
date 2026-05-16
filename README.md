# Multiplayer Chess Game

Aplikasi catur multiplayer real-time berbasis web menggunakan Firebase Realtime Database. Aplikasi ini dioptimalkan untuk perangkat mobile dan desktop.

## Persiapan Awal (Firebase Configuration)

Sebelum menjalankan atau men-deploy aplikasi, Anda harus mengatur konfigurasi Firebase Anda sendiri:

1. Buat project baru di [Firebase Console](https://console.firebase.google.com/).
2. Aktifkan **Realtime Database** pada mode "Test Mode" atau atur rules agar bisa diakses.
3. Daftarkan aplikasi Web di pengaturan project Firebase untuk mendapatkan kode konfigurasi.
4. Buka file `firebase-config.js` di dalam folder ini.
5. Ganti nilai-nilai *placeholder* (`YOUR_API_KEY`, `YOUR_PROJECT_ID`, dll.) dengan konfigurasi Firebase milik Anda yang sebenarnya.

```javascript
// Contoh konfigurasi yang harus diubah di firebase-config.js
export const firebaseConfig = {
  apiKey: "API_KEY_ANDA",
  authDomain: "PROJECT_ID_ANDA.firebaseapp.com",
  projectId: "PROJECT_ID_ANDA",
  storageBucket: "PROJECT_ID_ANDA.firebasestorage.app",
  messagingSenderId: "MESSAGING_SENDER_ID_ANDA",
  appId: "APP_ID_ANDA",
  measurementId: "MEASUREMENT_ID_ANDA",
  databaseURL: "https://PROJECT_ID_ANDA-default-rtdb.asia-southeast1.firebasedatabase.app"
};
```

## Pengaturan Keamanan Database (Security Rules)

Proyek ini dilengkapi dengan file `database.rules.json` yang berisi aturan keamanan untuk Firebase Realtime Database. Aturan ini berguna untuk mencegah eksploitasi dan memastikan permainan berjalan dengan aman.

**Cara memasang aturan ini di Firebase:**
1. Buka [Firebase Console](https://console.firebase.google.com/) dan masuk ke proyek Anda.
2. Di panel sebelah kiri, pilih **Realtime Database**.
3. Klik tab **Rules** (Aturan) di bagian atas halaman.
4. Buka file `database.rules.json` yang ada di folder proyek ini, lalu salin (*copy*) seluruh isinya.
5. Tempel (*paste*) isi file tersebut ke dalam editor aturan di Firebase Console (timpa/hapus aturan yang lama).
6. Klik tombol **Publish** (Publikasikan).

## Cara Deploy ke Vercel

Vercel adalah platform yang sangat mudah untuk melakukan hosting website statis maupun framework web. Berikut cara melakukan deploy aplikasi ini ke Vercel secara gratis:

### Langkah 1: Push ke GitHub (Jika Belum)
Pastikan kode aplikasi Anda sudah di-push ke repository GitHub.
1. Buka terminal di folder project.
2. Ketik `git add .` lalu tekan Enter.
3. Ketik `git commit -m "Initial commit"` lalu tekan Enter.
4. Ketik `git push origin main` lalu tekan Enter (pastikan repository GitHub sudah disiapkan).

### Langkah 2: Proses Deploy di Vercel
1. Buka website [Vercel](https://vercel.com/) dan lakukan Login / Sign Up menggunakan akun GitHub Anda.
2. Pada halaman dashboard Vercel, klik tombol **"Add New..."** lalu pilih **"Project"**.
3. Vercel akan menampilkan daftar repository dari GitHub Anda. Cari repository catur yang baru saja Anda push, lalu klik tombol **"Import"**.
4. Di bagian *Configure Project*:
   - **Project Name**: Anda bisa mengubah namanya atau membiarkannya default.
   - **Framework Preset**: Biarkan **"Other"** (karena ini adalah project HTML/JS statis murni).
   - **Root Directory**: Biarkan default (`./`).
   - Anda **tidak perlu** menambahkan Build Command.
5. Klik tombol **"Deploy"**.
6. Tunggu beberapa saat hingga Vercel selesai memproses file Anda. Setelah selesai, Anda akan mendapatkan URL Vercel yang sudah live dan bisa dimainkan bersama teman!

## Menjalankan Secara Lokal (Local Server)
Jika Anda hanya ingin mencoba aplikasi secara lokal di komputer Anda:
Anda dapat menggunakan ekstensi seperti **Live Server** di VS Code, atau jika Anda menggunakan Python bisa menjalankan:
```bash
python -m http.server 8000
```
Lalu buka browser di `http://localhost:8000/`.
