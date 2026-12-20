# Starter Fallback: Task Manager (Modul 13)

Gunakan starter ini **hanya jika proyek Task Manager Anda sendiri belum berjalan** (misalnya login gagal atau `AiModule` dari materi belum ada). Memakai starter ini tidak mengurangi nilai Jurnal.

Isi starter:

| Folder | Isi |
|---|---|
| `backend/` | NestJS + PostgreSQL (Prisma): login JWT, CRUD task, `ValidationPipe` global, CORS, `ConfigModule`, dan kerangka `AiModule` (`AiService`, `AiController` dengan `JwtAuthGuard`) |
| `frontend/` | React + Vite: halaman login, form tambah task, daftar task |

Data disimpan di **PostgreSQL**. Tabel `users` dan `tasks` dibuat melalui migrasi Prisma. Akun demo **`demo` / `demo123`** dibuat otomatis hanya di luar production.

## Kebutuhan

- Node.js **22.12 atau lebih baru** (cek dengan `node -v`)
- PostgreSQL (sudah terpasang di komputer lab). Tanyakan password user `postgres` kepada asisten jika belum tahu.
- Postman atau aplikasi sejenis untuk menguji endpoint

## Menjalankan (sekitar 5 menit, tergantung kecepatan internet)

`npm install` mengunduh paket dari internet. Jika jaringan lab lambat, jalankan `npm install` di kedua folder segera setelah starter diterima, sebelum mengerjakan langkah lain.

**0. Buat database** (cukup sekali)

Buat database kosong bernama `task_manager_prisma`. Database `task_manager` yang lama tidak perlu diubah. Pilih salah satu cara:

- **pgAdmin**: klik kanan **Databases** → **Create** → **Database...**, isi nama `task_manager_prisma`, lalu **Save**.
- **SQL Shell (psql)** dari Start Menu: tekan Enter untuk server, database, port, dan username bawaan, masukkan password user `postgres` saat diminta, lalu jalankan:

```sql
CREATE DATABASE task_manager_prisma;
```

Tabelnya tidak perlu dibuat manual.

**1. Backend** (terminal pertama)

```bash
cd backend
npm install
cp .env.example .env      # Windows PowerShell: copy .env.example .env
```

Buka `backend/.env`, lalu isi:

- `JWT_SECRET`: teks acak bebas.
- `DATABASE_URL` dan `DIRECT_URL`: URL PostgreSQL untuk database `task_manager_prisma`. Masukkan username dan password PostgreSQL; encode karakter khusus dalam username atau password sebagai URL encoding. Untuk koneksi lokal langsung, kedua URL dapat sama.
- `AI_API_KEY`, `AI_API_URL`, `AI_MODEL`: nilai dari TP (bagian Persiapan).

Terapkan migrasi dan generate Prisma Client, lalu jalankan:

```bash
npx prisma migrate dev
npx prisma generate
npm run start:dev
```

Backend berjalan di `http://localhost:3001` secara default. Jika koneksi database gagal, lihat bagian **Jika backend gagal terhubung ke database** di bawah.

**2. Frontend** (terminal kedua)

```bash
cd frontend
npm install
npm run dev
```

Buka alamat yang tampil di terminal (biasanya `http://localhost:5173`), lalu login dengan `demo` / `demo123`.

**3. Salin hasil TP Anda**

| File TP | Taruh di |
|---|---|
| Soal 2: `suggest-priority.dto.ts` | `backend/src/ai/dto/suggest-priority.dto.ts` |
| Soal 3 dan 5: `ai.utils.ts` | `backend/src/ai/ai.utils.ts` |

**4. Buat repositori Git sendiri** (dibutuhkan untuk pengumpulan Jurnal)

Dari folder utama starter (folder yang berisi `backend/` dan `frontend/`):

```bash
git init
git add .
git status                # pastikan tidak ada file .env dan folder node_modules
git commit -m "Starter fallback Modul 13"
```

Lalu buat repositori kosong di GitHub/GitLab dan ikuti petunjuk push di sana. Cek juga dengan `git check-ignore backend/.env`; jika perintah itu mencetak `backend/.env`, artinya file tersebut sudah aman (diabaikan Git).

## Tempat mengerjakan Jurnal

| Jurnal | File | Penanda |
|---|---|---|
| Tugas 1: method `suggestPriority()` | `backend/src/ai/ai.service.ts` | komentar `Jurnal Tugas 1` |
| Tugas 1: route `POST /ai/suggest-priority` | `backend/src/ai/ai.controller.ts` | komentar `Jurnal Tugas 1` |
| Tugas 2: state, `handleSuggest()`, tombol, alasan AI (TODO 7) | `frontend/src/components/TaskForm.tsx` | tiga komentar `===== Jurnal Tugas 2` |

Di `TaskForm.tsx`, variabel `title`, `description`, `priority`, `setPriority`, `token`, dan `API_URL` sudah tersedia dengan nama yang sama seperti di Jurnal.

## Endpoint yang sudah ada

| Method | Path | Keterangan |
|---|---|---|
| POST | `/auth/register` | body `{ "username", "password" }` (password minimal 6 karakter) |
| POST | `/auth/login` | mengembalikan `{ "access_token", "username" }` |
| GET | `/tasks` | butuh token |
| POST | `/tasks` | butuh token, body `{ "title", "description?", "priority" }` |
| PATCH | `/tasks/:id/toggle` | butuh token |
| DELETE | `/tasks/:id` | butuh token |

Token dikirim lewat header `Authorization: Bearer <access_token>`.

## Jika backend gagal terhubung ke database

Terminal akan menampilkan error koneksi Prisma. Perbaiki konfigurasi sesuai pesan, lalu jalankan lagi.

| Pesan error | Penyebab dan solusi |
|---|---|
| Autentikasi gagal | Periksa username dan password dalam `DATABASE_URL` dan `DIRECT_URL`. |
| Database tidak ditemukan | Buat `task_manager_prisma` seperti pada langkah 0. |
| Server tidak dapat dihubungi | PostgreSQL tidak berjalan atau host/port pada URL salah. Cek service `postgresql-x64-...` di aplikasi **Services** Windows, dan pastikan port sesuai (bawaan `5432`). |

## Penting

- File `.env` **tidak boleh di-commit**. File ini sudah tercantum di `.gitignore`; periksa dengan `git status` sebelum push.
- Simpan `backend/prisma/migrations/` dalam Git. Di production, terapkan migrasi dengan `npx prisma migrate deploy` sebelum menjalankan backend.
- Setiap kali `.env` diubah, restart backend (hentikan dengan `Ctrl+C`, lalu jalankan `npm run start:dev` lagi).
- Jika backend menggunakan alamat selain `http://localhost:3001`, salin `frontend/.env.example` menjadi `frontend/.env` lalu sesuaikan `VITE_API_URL`. Sesuaikan `PORT` dan `CORS_ORIGIN` di backend bila diperlukan.
