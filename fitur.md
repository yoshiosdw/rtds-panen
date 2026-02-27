# Fitur & Teknologi APN (Plantation System)

Dokumen ini menjelaskan tumpukan teknologi dan konsep sinkronisasi offline yang diterapkan dalam aplikasi untuk mendukung operasional di area minim sinyal.

## 🚀 Technology Stack

### Frontend (Client-Side)

- **Framework**: React 18 (Vite)
- **Styling**: Tailwind CSS (v4)
- **State Management**: Zustand (dengan middleware Persist untuk menyimpan state)
- **Offline Storage**: [localForage](https://github.com/localforage/localforage) (Menggunakan IndexedDB)
- **UI Components**: Shadcn UI (Radix UI)
- **PWA**: `vite-plugin-pwa` (Menangani Service Worker & Manifest)

### Backend (Server-Side)

- **Runtime**: Node.js
- **Framework**: Fastify (Framework super cepat dan ringan)
- **ORM**: Prisma (Type-safe database access)
- **Database**: PostgreSQL
- **Auth**: JWT (JSON Web Token) dengan `@fastify/jwt`

---

## 🔄 Konsep Sinkronisasi Offline (Offline-First)

Aplikasi ini menggunakan pendekatan **Offline-First**, yang memungkinkan pengguna tetap bisa bekerja meskipun koneksi internet hilang total.

### 1. Metode Penyimpanan (Gudang Data HP)

Aplikasi menggunakan **IndexedDB** melalui library `localForage`. Berbeda dengan `localStorage` yang kapasitasnya kecil (5MB), IndexedDB sanggup menyimpan data besar (termasuk foto slip timbang) secara persisten di memori HP/Laptop.

### 2. Sistem Antrean (Queue System)

Setiap kali user menyimpan data saat offline:

1.  **Queue Entry**: Data dibungkus menjadi sebuah objek "Queue Item".
2.  **Persistent Storage**: Objek tersebut disimpan ke dalam tabel antrean di memori HP.
3.  **Optimistic UI**: Dashboard akan langsung menampilkan data tersebut dengan label **"Pending"** (ikon kuning), sehingga user tidak perlu menunggu loading internet.

### 3. Sinkronisasi Otomatis (Background Sync)

Sistem memantau koneksi secara cerdas:

- **Online Detector**: Begitu perangkat mendeteksi sinyal internet, sistem akan secara otomatis "menguras" isi antrean ke server satu per satu.
- **Visibility Sync**: Sinkronisasi juga dipicu setiap kali pengguna membuka kembali aplikasi atau berpindah tab.
- **Retry Mechanism**: Jika pengiriman gagal (sinyal terputus di tengah jalan), sistem akan menandai data tersebut untuk dicoba lagi nanti secara otomatis.

### 4. Sesi & Login Offline

- **Account Caching**: Profil user disimpan ke memori HP saat login pertama kali (online).
- **Offline Backdoor**: Jika sinyal hilang dan user ingin masuk lagi, sistem menggunakan kode akses cadangan (`user`) agar user tetap bisa masuk ke dashboard untuk menginput data baru.

---

**Catatan**: Fitur ini memastikan **Zero Data Loss** (tidak ada data hilang) meskipun petugas berada di tengah kebun sawit tanpa sinyal sama sekali.
