# Template Aplikasi Backend

Ini adalah templat untuk aplikasi backend yang menyediakan REST API, dibangun dengan NestJS, TypeScript, dan Prisma.

## Fitur

- Framework NestJS yang skalabel dan modular.
- TypeScript untuk pengembangan yang aman secara tipe.
- Prisma sebagai ORM untuk interaksi database yang mudah.
- Konfigurasi untuk validasi, logging, dan exception handling.
- Swagger untuk dokumentasi API otomatis.
- Pengaturan untuk testing dengan Jest.
- Linting dan formatting dengan ESLint dan Prettier.

## Teknologi yang Digunakan

- **Framework**: [NestJS](https://nestjs.com/) (TypeScript)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Database**: PostgreSQL (dapat diganti di `schema.prisma`)
- **Server**: [Fastify](https://www.fastify.io/)
- **Dokumentasi API**: [Swagger](https://swagger.io/)
- **Testing**: [Jest](https://jestjs.io/)
- **Linting & Formatting**: [ESLint](https://eslint.org/) & [Prettier](https://prettier.io/)

## Memulai

### Prasyarat

- [Node.js](https://nodejs.org/en/) (v18 atau lebih baru)
- [npm](https://www.npmjs.com/) atau [yarn](https://yarnpkg.com/)
- [Docker](https://www.docker.com/get-started) (untuk menjalankan database PostgreSQL)

### Instalasi

1.  **Clone repositori:**
    ```bash
    git clone <URL_REPOSITORI>
    cd be-sarpras
    ```

2.  **Instal dependensi:**
    ```bash
    npm install
    ```

3.  **Konfigurasi Variabel Lingkungan:**
    Salin berkas `.env.example` menjadi `.env` dan sesuaikan nilainya.
    ```bash
    cp .env.example .env
    ```

4.  **Setup Database:**
    Jalankan migrasi Prisma untuk membuat skema database.
    ```bash
    npx prisma migrate dev --name init
    ```

## Menjalankan Aplikasi

### Mode Pengembangan

```bash
npm run start:dev
```

Aplikasi akan berjalan di `http://localhost:3000` (atau port yang ditentukan di `.env`) dengan hot-reload.

### Mode Produksi

```bash
npm run build
npm run start:prod
```

## Menjalankan Tes

```bash
npm run test
```

## Dokumentasi API

Setelah aplikasi berjalan, dokumentasi API (Swagger) dapat diakses di `http://localhost:3000/docs`.

## Variabel Lingkungan

Variabel lingkungan utama yang perlu diatur dalam berkas `.env`:

- `DATABASE_URL`: URL koneksi ke database PostgreSQL.
- `PORT`: Port untuk aplikasi.
- `JWT_SECRET`: Kunci rahasia untuk JSON Web Tokens.

## Struktur Proyek

```
src/
├── common/         # Modul bersama (guards, filters, decorators)
├── config/         # Konfigurasi aplikasi
├── infra/          # Infrastruktur (Prisma, logger, dll.)
├── modules/        # Modul-modul fitur aplikasi
├── main.ts         # Titik masuk aplikasi
└── app.module.ts   # Modul root aplikasi
```

## Kontribusi

Kontribusi sangat diterima! Silakan buat *pull request* untuk setiap perbaikan atau penambahan fitur.

## Lisensi

Proyek ini dilisensikan di bawah [UNLICENSED](LICENSE).
