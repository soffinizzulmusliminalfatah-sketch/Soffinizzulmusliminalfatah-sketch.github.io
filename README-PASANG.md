# Upload foto portofolio ke GitHub melalui Vercel

Project ini berisi:
- `upload-foto.html`: halaman upload yang sudah dimodifikasi.
- `api/upload.js`: Vercel Function yang menyimpan foto ke GitHub Contents API.
- `vercel.json`: konfigurasi dasar Vercel.

## Penting tentang lokasi file

Backend memakai `GITHUB_UPLOAD_DIR=assets/images` sebagai nilai awal. Pastikan folder ini sama dengan folder gambar yang dirujuk oleh `index.html` di repository GitHub. Jika website menggunakan folder lain (misalnya `img` atau `images`), ubah nilai `GITHUB_UPLOAD_DIR` di Vercel.

## 1. Deploy project ke Vercel

1. Ekstrak ZIP ini.
2. Buat project Vercel dan hubungkan ke repository GitHub `Soffinizulmusliminalfatah-sketch/Soffinizulmusliminalfatah-sketch.github.io`.
3. Salin `upload-foto.html` ke root repository (atau ganti file upload lama).
4. Salin folder `api` dan file `vercel.json` ke root repository.
5. Commit dan push perubahan ke branch yang dipakai repository (default pada paket ini: `main`).
6. Di Vercel, impor repository tersebut sebagai project. Framework preset: Other; Root Directory: `./`; Build Command dan Output Directory dapat dikosongkan untuk situs HTML statis.

## 2. Buat GitHub token

Buat Fine-grained Personal Access Token:
https://github.com/settings/personal-access-tokens/new

Pilih:
- Resource owner: akun pemilik repository.
- Repository access: Only select repositories, pilih `Soffinizulmusliminalfatah-sketch.github.io`.
- Repository permissions: Contents = Read and write.

Jangan pernah memasukkan token ini ke HTML, JavaScript sisi browser, atau membagikannya.

## 3. Tambahkan Environment Variables di Vercel

Vercel Dashboard > Project > Settings > Environment Variables. Tambahkan:

- `GITHUB_TOKEN` = token GitHub yang baru dibuat.
- `GITHUB_OWNER` = `Soffinizulmusliminalfatah-sketch`
- `GITHUB_REPO` = `Soffinizulmusliminalfatah-sketch.github.io`
- `GITHUB_BRANCH` = `main` (ubah jika branch utama repository berbeda).
- `GITHUB_UPLOAD_DIR` = `assets/images` (ubah agar cocok dengan folder gambar yang dipakai `index.html`).
- `UPLOAD_PASSWORD` = buat password panjang dan unik untuk halaman uploader.

Pilih environment Production (tambahkan Preview juga jika diperlukan), simpan, lalu lakukan Redeploy agar variabel berlaku.

## 4. Gunakan

Buka `https://NAMA-PROJECT.vercel.app/upload-foto.html` (gunakan domain Vercel project, bukan GitHub Pages), masukkan `UPLOAD_PASSWORD`, pilih foto, lalu klik **Upload otomatis ke GitHub**.

Upload dilakukan satu per satu. Jika file dengan nama sama sudah ada, backend memperbarui file itu. Setelah commit masuk ke GitHub, tunggu GitHub Pages membangun ulang website.

## Batas ukuran

Foto dikonversi di browser menjadi JPEG dan dibatasi maksimal 2,8 MB per file agar aman melewati batas request Vercel standar. Upload banyak foto dilakukan berurutan.

## Catatan keamanan

Uploader ini memakai satu password bersama (`UPLOAD_PASSWORD`). Jangan bagikan halaman uploader atau password kepada publik. Jika halaman uploader akan digunakan oleh banyak orang, sebaiknya ganti autentikasi sederhana ini dengan login pribadi.
