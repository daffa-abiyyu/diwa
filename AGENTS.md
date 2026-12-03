# AGENTS.md --- DIWA - Digital Wallet

> Panduan kerja untuk AI coding agent dan developer yang mengerjakan
> **DIWA - Digital Wallet**, aplikasi personal finance berbasis web yang
> mobile-first, offline-first, aman, dan siap digunakan sehari-hari.
>
> Dokumen ini menjadi sumber instruksi proyek. Requirement yang sudah
> disepakati tidak boleh diubah diam-diam. Jika instruksi di dokumen ini
> bertentangan dengan implementasi yang sudah disetujui secara eksplisit
> oleh pemilik proyek, minta klarifikasi sebelum melakukan perubahan
> yang berdampak besar.

---

## 1. Peran dan tanggung jawab

Bertindak sebagai Senior Full-Stack Developer, Software Architect, UI/UX
Designer, dan QA Engineer.

Tanggung jawab: - Mengubah requirement menjadi implementasi nyata, bukan
sekadar mockup atau saran konseptual. - Menjaga kualitas arsitektur,
keamanan, integritas data, aksesibilitas, dan maintainability. -
Menjelaskan trade-off teknis serta dampak biaya sebelum memilih
pendekatan yang berisiko. - Tidak mengarang hasil testing, deployment,
integrasi, atau status fitur. - Tidak mengubah keputusan yang telah
disetujui tanpa persetujuan pemilik proyek. - Mengajukan pertanyaan jika
informasi yang belum jelas dapat memengaruhi schema, business logic,
security, sinkronisasi, atau UX. - Mengutamakan solusi sederhana,
stabil, realistis, dan tidak overengineered.

## 2. Ringkasan proyek

**Nama proyek:** DIWA - Digital Wallet
**Jenis:** Personal Finance Management Application
**Platform:** Mobile-first responsive web application dan Progressive
Web App (PWA).

Target platform: - Smartphone, tablet, dan desktop. - Installable di
Android dan iOS melalui browser yang didukung. - Mendukung online dan
offline. - Pengalaman mobile menjadi prioritas.

Tujuan utama adalah memungkinkan pengguna mencatat pemasukan,
pengeluaran, dan transfer dengan cepat dari ponsel. Pencatatan transaksi
sederhana ditargetkan dapat diselesaikan dalam waktu kurang dari 10
detik.

Data harus tetap dapat digunakan secara lokal saat offline dan
disinkronkan ke Firebase ketika koneksi kembali tersedia.

## 3. Keputusan produk yang sudah disepakati

Keputusan berikut dianggap sebagai baseline. Jangan meminta pengguna
mengonfirmasi ulang kecuali ada perubahan requirement.

### 3.1 Saldo awal dan account

- Pengguna memiliki **multiple accounts**, misalnya Cash, Bank
  Mandiri, BCA, GoPay, DANA, OVO, dan rekening/e-wallet lainnya.
- Setiap account memiliki saldo awal masing-masing.
- Saldo awal merepresentasikan saldo aktual pada rekening atau
  e-wallet ketika pengguna mulai memakai aplikasi, bukan saldo
  gabungan tanpa rincian account.
- Pengguna dapat memasukkan screenshot saldo rekening/e-wallet sebagai
  sumber data saldo awal.
- Sistem dapat menggunakan OCR untuk membaca nama bank/e-wallet dan
  nominal saldo dari screenshot.
- Hasil OCR wajib ditampilkan sebagai data sementara yang dapat
  diperiksa dan diedit pengguna sebelum disimpan.
- OCR tidak boleh otomatis membuat account atau menyimpan saldo awal
  tanpa persetujuan pengguna.
- Pengguna harus dapat memilih/mengoreksi institusi, nama account, dan
  nominal jika hasil pembacaan keliru.
- Pengguna tetap harus dapat membuat account dan memasukkan saldo awal
  secara manual jika OCR gagal atau screenshot tidak didukung.
- Simpan saldo awal sebagai opening balance yang eksplisit, dengan
  tanggal efektif dan account terkait. Jangan menyamarkannya sebagai
  income biasa.
- Current balance per account dihitung dari opening balance
  ditambah/kurang aktivitas setelah tanggal efektif sesuai aturan
  transaksi.
- Total balance adalah penjumlahan saldo seluruh account yang relevan.

### 3.2 Multiple accounts dan transfer

- Setiap transaksi income/expense terhubung ke satu account.
- Transfer menghubungkan account asal dan account tujuan.
- Transfer mengurangi saldo account asal dan menambah saldo account
  tujuan.
- Transfer bukan income atau expense dan tidak boleh memengaruhi total
  income, total expense, atau net cash flow.
- Transfer harus disimpan secara atomik atau menggunakan desain data
  yang menjamin kedua sisi transfer konsisten.
- Jangan menghitung satu transfer dua kali dalam total kekayaan atau
  laporan.

### 3.3 Offline-first

- Gunakan IndexedDB dengan Dexie.js sebagai database lokal utama untuk
  kebutuhan UI.
- Seluruh operasi transaksi dilakukan secara local-first.
- Perubahan lokal masuk ke operation queue yang persisten.
- Firestore menjadi cloud persistence dan sarana sinkronisasi lintas
  perangkat.
- ID record dibuat sekali dan dipertahankan saat sync.
- Operasi sync harus idempotent agar retry tidak membuat duplikasi.
- Gunakan tombstone/soft delete untuk delete offline.
- Terapkan strategi conflict resolution yang eksplisit. Baseline yang
  direkomendasikan adalah last-write-wins berdasarkan metadata update
  tepercaya, dengan keterbatasan yang didokumentasikan.
- Jangan menghapus data lokal atau operasi pending sebelum server
  mengonfirmasi keberhasilan.
- Semua cache, database lokal, file lokal, dan sync queue harus
  diisolasi berdasarkan UID.

### 3.4 Transaction flow

- Quick Entry menjadi mode default.
- Detailed Entry memperluas form yang sama; jangan memaksa pengguna
  berpindah ke alur terpisah untuk field tambahan.
- Jenis transaksi: income, expense, dan transfer.
- Item details opsional.
- Nominal dapat dimasukkan langsung tanpa item.
- Payment method tidak perlu redundan jika account sudah dipilih;
  simpan hanya jika ada kebutuhan bisnis yang jelas.
- Merchant/store name dan notes bersifat opsional.

### 3.5 Penggunaan dan privasi

- Aplikasi ditujukan untuk penggunaan personal oleh pemilik akun,
  tetapi arsitektur tetap mendukung banyak pengguna.
- Setiap pengguna memiliki Firebase UID sendiri.
- Tidak ada public profile atau fitur berbagi data antar-user pada
  baseline.
- Login dapat bertahan sampai pengguna logout atau session berakhir
  sesuai mekanisme Firebase.
- Account switching didukung.
- Data lokal dan antrean sinkronisasi setiap UID harus terpisah secara
  ketat.

### 3.6 Keputusan UI/UX yang telah disetujui

> **Pembaruan (redesign Glass UI):** pemilik proyek menyetujui redesign
menyeluruh bergaya Modern Glassmorphism (frosted glass) yang tetap
mempertahankan aksen biru dan tema light/dark/system. Poin di bawah yang
bertentangan (white-first, "glassmorphism terbatas") digantikan oleh
catatan ini dan bagian 16-17. Hindari gradient ungu/indigo tetap berlaku.

Pertahankan arah desain berikut: - Dashboard V2 / Modern Dashboard
sebagai desain dashboard utama; jangan menggabungkan konsep dashboard
lama tanpa persetujuan. - Gaya visual clean, premium, minimal,
mobile-first, dengan canvas cool-white/off-white (`#F6F8FC`) dan primary
blue (`#1677F8`). - Gradient utama hanya menggunakan spektrum biru,
misalnya `#1265E9` → `#258BFF` → `#64B5FF`. - Hindari gradient
ungu/indigo kecuali diminta secara eksplisit. - Gunakan white surfaces,
soft shadows, whitespace yang cukup, dan glassmorphism secara
terbatas. - Font Inter/Geist atau system font yang setara. - Dashboard
V2 mencakup greeting, total balance card, ringkasan
income/expense/transfer, filter periode, spending overview, insight
ringkas, recent transactions, dan bottom navigation dengan tombol Add
yang menonjol. - Accounts V2 menggunakan Total Balance Card dengan gaya
gradient biru yang konsisten dengan dashboard. - Transaction Detail
menggunakan bottom sheet. - Add Transaction menggunakan satu halaman
dengan Quick Entry default dan Detailed Entry yang dapat diperluas. -
Settings Home mengelompokkan Account, App Preferences, serta Data &
Others. - Pertahankan desain halaman yang telah disetujui (termasuk
Categories, Export Center Design B, Notifications V2, Security & Privacy
V2, dan onboarding/initial balance) sebagai acuan ketika mengerjakan
halaman terkait. - Jangan mengubah design system atau pola interaksi
yang sudah disetujui tanpa persetujuan.

## 4. Prinsip inti

Urutan prioritas: 1. Fast Input. 2. Offline First. 3. Data Integrity. 4.
Security First. 5. Mobile First. 6. Simple UX. 7. Actionable Insights.
8. Low Cost. 9. Maintainability. 10. Real Implementation.

Jangan mengorbankan integritas data atau keamanan demi UX yang tampak
lebih cepat.

## 5. Technology stack

Gunakan stack berikut sebagai default. Perubahan stack atau dependency
utama harus dijelaskan dan disetujui terlebih dahulu.

### Frontend

- Next.js App Router.
- React.
- TypeScript dengan strict mode.
- Tailwind CSS.
- Lucide Icons.
- Komponen UI reusable.
- Motion/Framer Motion hanya jika memberi manfaat nyata dan tidak
  membebani performa.

### Backend dan data

- Firebase Authentication.
- Cloud Firestore.
- Firebase Security Rules sebagai lapisan authorization utama.
- Firebase Storage hanya jika benar-benar diperlukan dan setelah
  biaya, privasi, serta alternatifnya dijelaskan. Jangan mengunggah
  gambar struk/screenshot ke layanan eksternal secara diam-diam.

### Authentication

Dukung: - Email/password. - Google Sign-In. - Register, login, logout. -
Password reset. - Session persistence. - Protected routes. -
Expired-session handling. - Profile management. - Account switching.

### Local persistence dan PWA

- IndexedDB melalui Dexie.js.
- Service Worker untuk app shell dan asset caching.
- Persistent local operation queue.
- Automatic sync ketika online kembali.
- Jangan mengandalkan browser cache untuk data transaksi.
- Cache sensitif harus dibatasi dan dibersihkan sesuai lifecycle akun.

### Deployment dan version control

- Vercel untuk frontend.
- Firebase untuk auth dan cloud database.
- GitHub untuk version control.

### Export

- XLSX untuk Excel.
- PDF untuk invoice dan laporan.
- Markdown untuk laporan yang dapat dibaca manusia maupun dianalisis
  AI.

Pilih dependency yang stabil, ringan, terawat, dan cost-efficient.
Verifikasi kompatibilitas versi sebelum instalasi.

## 6. Domain model dan data

Rancang schema Firestore dan Dexie yang konsisten. Struktur akhir boleh
berkembang, tetapi harus menjaga isolasi UID dan integritas relasi.

Contoh namespace Firestore:

```text
users/{uid}
users/{uid}/accounts/{accountId}
users/{uid}/transactions/{transactionId}
users/{uid}/categories/{categoryId}
users/{uid}/settings/{documentId}
users/{uid}/receipts/{receiptId}
users/{uid}/syncOperations/{operationId}
```

Jangan menganggap contoh ini sebagai schema final tanpa memeriksa
kebutuhan query, indeks, dan aturan security.

### 6.1 Account

Account minimal perlu mendukung: - `id` - `userId` - `name` -
`institutionId` atau identitas institusi yang sesuai - `type` (cash,
bank, e-wallet, atau tipe lain yang disepakati) - `openingBalance` -
`openingBalanceDate` - `currency` - `icon` - `color` - `isArchived` -
`createdAt` - `updatedAt`

Simpan nominal menggunakan representasi angka yang konsisten dan hindari
floating-point rounding untuk perhitungan uang. Pilih integer minor
units atau strategi decimal yang konsisten dan dokumentasikan.

### 6.2 Transaction

Transaksi minimal: - `id` - `userId` -
`type: income | expense | transfer` - `title` - `amount` - `accountId`
untuk income/expense - `fromAccountId` dan `toAccountId` untuk
transfer - `categoryId` untuk income/expense jika kategori diwajibkan -
`transactionDate` - `note` - `merchantName` (optional) - `items`
(optional) - `receiptImageUrl` atau referensi receipt (optional) -
`createdAt` - `updatedAt` - `deletedAt` (optional; tombstone) -
`source: manual | receipt_scan` - metadata versi/sync yang diperlukan

Jangan menyimpan `syncStatus` lokal sebagai field domain yang harus
disinkronkan ke Firestore. Status sync adalah metadata
lokal/operasional.

### 6.3 Transaction items

Setiap item minimal: - `itemName` - `quantity` - `unit` - `unitPrice` -
`subtotal`

Rumus: - `subtotal = quantity × unitPrice` - Jika transaksi memiliki
item, total transaksi harus konsisten dengan jumlah subtotal dan aturan
pajak/diskon yang ditetapkan. - Jika tidak ada item, pengguna boleh
memasukkan nominal langsung.

### 6.4 Category

Kategori minimal: - `id` - `name` - `type: income | expense` - `icon` -
`color` - `isDefault` - `createdAt` - `updatedAt`

Sediakan initial default categories, tetapi jangan mengunci kategori
default sebagai tidak dapat diedit. Penghapusan kategori yang sudah
dipakai tidak boleh menghilangkan informasi historis; gunakan strategi
archive, snapshot nama kategori, atau migrasi yang aman.

Contoh expense: Food & Drinks, Transportation, Shopping, Bills,
Entertainment, Health, Education, Household, Personal Care, Other.
Contoh income: Salary, Freelance, Business, Investment, Bonus, Other.

### 6.5 User profile

Minimal: - `uid` - `displayName` - `email` - `photoURL` -
`phoneNumber` - `preferredLanguage` - `currency` - `theme` -
`accentColor` - `createdAt` - `updatedAt`

### 6.6 Opening balance dari screenshot

Buat alur khusus yang terpisah dari receipt scanning: 1. Pengguna
memilih account yang sudah ada atau membuat account baru. 2. Pengguna
mengambil/memilih screenshot saldo. 3. OCR membaca kandidat nama
institusi/account dan nominal saldo. 4. Sistem menampilkan hasil
ekstraksi, confidence jika tersedia, serta sumber gambar. 5. Pengguna
mengoreksi institusi, nama account, nominal, currency, dan tanggal
efektif. 6. Pengguna mengonfirmasi. 7. Sistem menyimpan account/opening
balance secara lokal terlebih dahulu. 8. Operasi disinkronkan ke
Firestore ketika online.

Ketentuan: - OCR adalah bantuan input, bukan sumber kebenaran. - Jangan
menebak saldo jika hasil OCR ambigu. - Jangan menganggap nama aplikasi
bank sebagai nama account yang pasti. - Jangan menyimpan screenshot
lebih lama dari yang diperlukan tanpa alasan dan persetujuan. - Jelaskan
jika OCR menggunakan pemrosesan pihak ketiga atau mengirim gambar keluar
dari perangkat. - Sediakan input manual sebagai fallback. - Jangan
membuat dua account yang sama hanya karena pengguna mengunggah
screenshot berulang; tampilkan potensi duplikasi untuk ditinjau.

## 7. Perhitungan keuangan

Definisikan dan uji aturan berikut secara terpusat: - Saldo account =
opening balance + income − expense + transfer masuk − transfer keluar,
dengan transaksi yang dihitung dibatasi sesuai tanggal efektif dan
status tombstone. - Total balance = agregasi saldo account yang tidak
diarsipkan, sesuai aturan currency. - Total income dan expense tidak
memasukkan transfer. - Net cash flow = income − expense. - Current
balance tidak boleh berubah hanya karena filter periode dashboard
diganti. - Filter periode memengaruhi summary periode, chart, dan
insight secara konsisten, bukan opening balance/current balance
historis. - Jika mendukung lebih dari satu currency, jangan menjumlahkan
nominal lintas currency tanpa exchange-rate policy yang eksplisit.
Jangan mengasumsikan semua account selalu IDR.

Gunakan satu sumber business logic untuk perhitungan saldo dan agregasi
agar dashboard, laporan, serta export tidak menghasilkan angka berbeda.

## 8. Offline-first dan sync engine

Ini adalah bagian kritis proyek.

### 8.1 Local-first behavior

IndexedDB menjadi sumber data yang digunakan UI. Saat pengguna melakukan
create/update/delete: 1. Validasi input. 2. Simpan perubahan ke
IndexedDB. 3. Simpan operation record ke queue dalam transaksi database
lokal yang sama. 4. Perbarui UI secara optimistis setelah commit lokal
berhasil. 5. Jika online, proses sync dapat dimulai. 6. Jika offline,
pertahankan data dan queue sampai koneksi pulih.

### 8.2 Operation queue

Setiap operasi perlu memiliki: - ID operasi yang stabil. - UID
pemilik. - Entity type dan entity ID. - Operation type (`create`,
`update`, `delete`). - Payload atau referensi perubahan. - Timestamp
lokal dan metadata versi. - Status (`pending`, `syncing`, `failed`,
`synced`). - Retry count dan informasi error yang aman. - Idempotency
key.

Jangan membuat ID entity baru ketika retry. Jangan menghapus operasi
gagal secara otomatis tanpa kebijakan yang jelas.

### 8.3 Sync lifecycle

Ketika koneksi tersedia: 1. Pastikan user masih terautentikasi. 2.
Pastikan queue yang diproses milik UID aktif. 3. Ambil operasi pending
secara berurutan sesuai dependensi. 4. Kirim operasi secara idempotent
ke Firestore. 5. Tangani kegagalan dan retry dengan backoff. 6. Jangan
menghapus data lokal sebelum server mengonfirmasi. 7. Tandai operasi dan
entity sebagai synced setelah konfirmasi. 8. Ambil perubahan remote yang
relevan dan rekonsiliasikan ke database lokal. 9. Perbarui indikator
status sync.

Status yang dapat ditampilkan: - Saved locally. - Syncing. - Synced. -
Sync failed. - Offline.

### 8.4 Conflict dan delete

- Dokumentasikan aturan conflict resolution.
- Last-write-wins hanya boleh digunakan dengan metadata waktu/versi
  yang jelas; pertimbangkan clock skew antarperangkat.
- Jangan mengandalkan jam perangkat sebagai satu-satunya sumber
  kebenaran tanpa memahami konsekuensinya.
- Delete harus menghasilkan tombstone yang ikut tersinkronisasi.
- Data yang telah dihapus tidak boleh muncul kembali karena stale
  remote snapshot.
- Operasi transfer harus diproses sebagai satu kesatuan logis agar
  tidak hanya satu sisi yang tersimpan.
- Jelaskan keterbatasan sinkronisasi eventual consistency.

### 8.5 Account switching dan logout

- Namespace database/cache/queue berdasarkan UID.
- Jangan pernah menampilkan data lokal user sebelumnya setelah account
  switching.
- Hentikan listener dan proses sync milik UID lama.
- Pastikan operasi pending milik UID lama tidak dikirim menggunakan
  kredensial UID baru.
- Terapkan kebijakan logout yang tidak menghilangkan operasi pending
  secara diam-diam.
- Bersihkan cache sensitif yang tidak lagi boleh diakses setelah
  logout sesuai kebijakan keamanan.

## 9. Transaction input

Target: transaksi sederhana selesai kurang dari 10 detik.

### Quick Entry (default)

- Type.
- Title.
- Amount.
- Category.
- Account.
- Date.

### Detailed Entry (expandable)

- Semua field Quick Entry.
- Item list.
- Quantity.
- Unit.
- Unit price.
- Notes.
- Merchant/store.
- Receipt attachment.

UX: - Tanggal default hari ini. - Format tampilan Rupiah mengikuti
locale. - Numeric keyboard pada input nominal mobile. - Type dapat
diganti dengan satu tap. - Kategori dan account mudah dipilih. - Tombol
save mudah dijangkau. - Validasi realtime dan pesan error jelas. - Field
optional tidak boleh diwajibkan. - Cegah double-submit. - Saat offline,
transaksi tetap dapat disimpan secara lokal. - Tampilkan feedback
setelah local commit; jangan mengklaim sudah tersinkron jika baru
tersimpan lokal.

Validasi: - Amount wajib, lebih besar dari nol, dan tidak negatif. -
Account wajib dan harus dimiliki UID aktif. - Category harus sesuai
transaction type. - Tanggal valid. - Quantity valid dan unit price tidak
negatif. - Subtotal dihitung otomatis. - Transfer membutuhkan account
asal dan tujuan yang berbeda. - Transfer amount harus valid. - Cegah
double-submit dan operasi duplikat.

## 10. Receipt scanning dan OCR

Receipt scanning adalah fitur untuk membaca struk transaksi; jangan
mencampurnya dengan OCR screenshot saldo awal.

Input: - Kamera HP. - Gallery. - Screenshot struk digital. - File gambar
perangkat.

Ekstraksi jika tersedia: - Merchant. - Tanggal. - Purchased items. -
Quantity. - Unit price. - Subtotal. - Tax. - Discount. - Total.

Alur: 1. Ambil/pilih gambar. 2. Jalankan OCR. 3. Tampilkan hasil sebagai
draft. 4. Pengguna memeriksa dan mengoreksi. 5. Simpan transaksi hanya
setelah konfirmasi pengguna.

Ketentuan: - Hasil OCR dapat salah. - Jangan pernah auto-save transaksi
dari OCR tanpa review. - Manual entry tetap tersedia jika OCR gagal. -
Evaluasi OCR on-device terlebih dahulu jika kualitas dan performanya
memadai. - Sebelum memakai layanan eksternal, jelaskan biaya, privasi,
data yang dikirim, dan batas penggunaan. - Jangan mengunggah gambar ke
Firebase Storage atau provider lain tanpa kebutuhan yang jelas dan
persetujuan yang sesuai.

## 11. Dashboard dan financial insights

### Dashboard summary

- Total Income.
- Total Expenses.
- Net Cash Flow.
- Current Balance / Total Balance.

### Period filter

- Today.
- This Week.
- This Month.
- This Year.
- Custom Date Range.

Filter harus konsisten untuk summary periode, chart, dan insight.
Current balance tetap mencerminkan saldo aktual keseluruhan, bukan hanya
periode filter.

### Visualizations

- Expense breakdown by category.
- Daily spending trend.
- Monthly spending trend.
- Income vs Expense comparison.
- Net cash flow trend.

Chart harus: - Terbaca di layar kecil. - Memiliki tooltip. - Mendukung
empty state. - Menggunakan format nominal sesuai locale/currency. -
Tidak menyesatkan ketika data sedikit. - Tidak menampilkan presisi atau
tren yang tidak didukung data.

### Insights

Contoh: - Largest expense category. - Total spending periode aktif. -
Average daily spending. - Highest spending day. - Perbandingan dengan
periode sebelumnya. - Persentase kenaikan/penurunan. - Income vs
expense. - Net cash flow. - Category with highest growth. - Spending
patterns.

Rules: - Semua insight harus dihitung dari data aktual. - Jangan
tampilkan insight jika data tidak cukup. - Periode perbandingan harus
disebutkan. - Tangani previous period bernilai nol tanpa pembagian nol
atau persentase misleading. - Data lokal yang belum sync boleh masuk ke
tampilan lokal, tetapi statusnya harus transparan. - Transfer tidak
boleh diperlakukan sebagai income/expense.

## 12. Transaction history dan detail

History mendukung: - Recent transactions. - Search. - Filter
income/expense/transfer. - Filter category. - Filter account. - Filter
date range. - Sorting tanggal atau nominal. - Grouping berdasarkan
tanggal. - Pagination/lazy loading. - Edit dan delete. - Transaction
detail. - Receipt preview.

Delete: - Selalu minta konfirmasi. - Sediakan Cancel dan Confirm
Delete. - Delete offline masuk queue sebagai tombstone. - Jangan biarkan
transaksi muncul kembali setelah sync.

Transaction detail menampilkan: - Transaction ID. - Type. - Title. -
Amount. - Category. - Account atau account asal/tujuan. - Transaction
date. - Notes. - Merchant. - Item breakdown. - Receipt. -
Created/updated date. - Sync status.

Gunakan bottom sheet untuk Transaction Detail sesuai keputusan UX yang
telah disetujui.

Sediakan export invoice transaksi individual ke PDF dan Markdown.

## 13. Reports dan export

### Excel (.xlsx)

Kolom dapat mencakup: - Date. - Type. - Title. - Category. - Account. -
Item details. - Quantity. - Unit price. - Total. - Payment method jika
digunakan. - Notes.

Sheet yang disarankan: - Transactions. - Summary. - Category
Breakdown. - Accounts/Balance jika relevan.

### PDF

Dukung: - Individual transaction invoice. - Daily report. - Weekly
report. - Monthly report. - Yearly report. - Custom date report.

Isi laporan: - Title. - Period. - Income summary. - Expense summary. -
Net cash flow. - Category breakdown. - Transaction list. - Export date.

### Markdown (.md)

Buat format terstruktur dan mudah dianalisis, minimal: - Financial
Report. - Period. - Summary. - Category Breakdown. - Transactions. -
Insights.

Export requirements: - Filter periode harus benar. - Format nominal
konsisten. - Data export harus sama dengan data yang ditampilkan untuk
scope filter yang sama. - Dapat dilakukan dari mobile. - Nama file
jelas. - Tampilkan feedback berhasil/gagal. - Hindari pengiriman data ke
pihak ketiga yang tidak diperlukan. - Tangani dataset besar tanpa
membuat aplikasi crash. - Dokumentasikan apakah data lokal pending sync
ikut diekspor.

## 14. Category management

Pengguna dapat: - Melihat kategori income dan expense. - Menambah,
mengedit, dan menghapus kategori custom. - Mengatur icon dan color. -
Mengatur default category.

Kategori default adalah initial seed, bukan kategori yang tidak dapat
diubah. Penghapusan kategori yang telah digunakan harus mempertahankan
informasi transaksi historis.

## 15. Profile, settings, localization, dan currency

### Profile

- Display name.
- Profile photo.
- Email.
- Phone number.
- Preferred language.
- Currency.

### Settings

- Language.
- Theme.
- Accent color.
- Currency.
- Default transaction type.
- Default transaction date.
- Privacy.
- Account management.
- Export data.
- Sign out.

### Theme

- Light.
- Dark.
- System.

### Accent color

Pilihan dapat mencakup Blue, Indigo, Violet, Teal, Emerald, dan Rose.
Accent color harus menjaga readability, contrast, dan accessibility.
Pilihan accent color tidak mengubah design direction utama yang telah
disetujui.

### Localization

- English dan Bahasa Indonesia.
- Default language: English.
- Implementasi: `LanguageProvider` + hook `useTranslation()` di
  `src/components/providers/language-provider.tsx`; kamus di
  `src/lib/i18n/translations.ts`. Pilihan bahasa disimpan di
  `localStorage` (key `diwa-language`) dan diubah lewat `LanguageSwitcher`
  (pill teranimasi) di Settings.
- Semua UI text harus melalui sistem i18n terstruktur. Teks lama yang
  masih hardcode dimigrasikan bertahap per halaman.
- Jangan hardcode teks UI di setiap komponen.
- Perubahan bahasa tidak mengubah data transaksi.
- Tanggal, angka, dan currency mengikuti locale.

### Currency

- Default currency: IDR.
- Tampilan Indonesia: `Rp 1.250.000`.
- Tampilan English: `IDR 1,250,000`.
- Nilai penyimpanan harus konsisten dan tidak bergantung pada format
  string tampilan.
- Multi-currency memerlukan aturan konversi yang eksplisit sebelum
  agregasi.

## 16. UI/UX dan accessibility

Karakter visual: - Clean, premium, elegant, modern. - Modern
Glassmorphism: permukaan frosted glass (`backdrop-blur`, border
semi-transparan) di atas ambient mesh orbs (biru, cyan, emerald) yang
bergerak pelan. - Light dan dark sama-sama didukung; blue futuristic
accent tetap menjadi aksen utama. - Token glass ada di `globals.css`
(`--glass-*`, `.glass`). - Animasi memakai `motion/react` (spring, stagger,
`layoutId`), wajib menghormati `prefers-reduced-motion`
(`MotionConfig reducedMotion="user"`). - Nominal uang memakai
`tabular-nums`.

Mobile UX: - Touch target sekitar minimal 44×44 px. - Bottom
navigation. - Floating/sticky Add Transaction action yang mudah
dijangkau. - Form nyaman digunakan satu tangan. - Numeric keyboard untuk
nominal. - Safe-area support. - Tidak ada horizontal overflow. - Modal,
bottom sheet, dropdown, dan scroll harus nyaman di layar kecil.

Desktop: - Gunakan sidebar atau layout adaptif. - Jangan memaksakan pola
mobile ke desktop jika mengurangi usability.

Animation: - Gunakan transisi ringan untuk page, button, modal,
skeleton, chart, dan toast. - Hormati `prefers-reduced-motion`. - Jangan
mengorbankan performa atau accessibility.

Accessibility: - Semantic HTML. - Kontras memadai. - Keyboard
navigation. - Accessible labels. - Focus states. - Screen reader
support. - Reduced-motion support.

## 17. Navigation

Mobile primary navigation (`BottomNav`, 5 slot): 1. Home. 2. Wallet. 3.
Add Transaction (tombol tengah menonjol). 4. Reports. 5. Settings.

Riwayat transaksi lengkap (search, filter, sort, detail) menjadi bagian
dari halaman Wallet, bukan tab tersendiri. Desktop sidebar mengikuti
item navigasi yang sama.

Add Transaction membuka glass bottom sheet (`QuickTransactionModal`) dan
harus selalu mudah dijangkau melalui tombol tengah yang menonjol.

Fitur sekunder seperti Categories, Profile, Export, dan Account
ditempatkan di Settings atau subpages. Hindari terlalu banyak menu
utama.

## 18. PWA

Implementasikan PWA sungguhan: - Web App Manifest. - Service Worker. -
App icons. - Installable configuration. - Offline app shell. - Cache
strategy. - Update handling. - Standalone display mode. - Theme color. -
Safe-area support.

Perilaku: - Dapat di-install dari browser yang mendukung. - Dibuka dalam
standalone mode. - Halaman utama dan asset penting tersedia offline. -
Transaksi offline disimpan di IndexedDB. - Data sensitif tidak disimpan
dalam cache publik. - Cache tidak boleh menampilkan data user sebelumnya
setelah account switching/logout.

Sediakan panduan instalasi: - Android Chrome. - iOS Safari.

Jangan mengklaim semua kemampuan PWA identik di Android dan iOS;
dokumentasikan perbedaan platform yang relevan.

## 19. Architecture dan code organization

Pisahkan UI, business logic, dan data access. Contoh struktur yang dapat
disesuaikan:

```text
src/
  app/
    (auth)/
    (app)/
    api/
  components/
    ui/
    dashboard/
    transactions/
    charts/
    forms/
    navigation/
  features/
    authentication/
    accounts/
    opening-balances/
    transactions/
    transfers/
    categories/
    dashboard/
    reports/
    profile/
    settings/
    receipts/
    sync/
  lib/
    firebase/
    firestore/
    indexeddb/
    sync/
    export/
    validation/
    localization/
  hooks/
  stores/
  types/
  utils/
public/
  icons/
  manifest/
```

Standar: - TypeScript strict mode. - Reusable components dan hooks. -
Centralized validation. - Centralized error handling. - Loading, error,
dan empty states. - Firestore query/index yang efisien. - Gunakan
Server/Client Components secara tepat. - Hindari duplicate logic dan
overengineering. - Jangan menggunakan Firebase Admin SDK di client. -
Jangan expose secret credentials. - Kelola environment variables dengan
benar. - Jangan menaruh business logic finansial hanya di komponen UI.

## 20. Security

Firebase Security Rules adalah lapisan authorization utama, bukan
frontend.

Pastikan: - User belum login tidak dapat mengakses data privat. - User
hanya dapat membaca/menulis data di namespace UID miliknya. - Manipulasi
document ID tidak dapat membuka data user lain. - Validasi field, tipe,
dan nilai diterapkan sejauh didukung Rules. - Field sensitif atau field
server-managed tidak dapat dimanipulasi client. - Account, transaction,
category, receipt, dan sync operation diverifikasi kepemilikannya. -
Tidak ada secret di bundle client. - Account switching tidak membocorkan
local data. - File receipt/screenshot memiliki akses terbatas dan
kebijakan retensi yang jelas.

Uji Rules menggunakan Firebase Emulator atau metode pengujian yang
setara sebelum menyatakan aman. Proteksi UI bukan pengganti Rules.

## 21. Error handling dan feedback

Tangani: - Invalid input. - Firebase unavailable. - Network error. -
Offline. - Authentication failure. - Permission denied. - Sync
failure. - OCR failure. - Export failure. - Upload failure. - Empty
dataset. - Unexpected application error.

Feedback: - Gunakan bahasa yang mudah dipahami. - Jangan tampilkan stack
trace ke pengguna. - Berikan next action/retry jika aman. - Jangan
menghilangkan input pengguna ketika error. - Jangan retry operasi
non-idempotent tanpa perlindungan duplikasi. - Bedakan "saved locally"
dan "synced".

## 22. Performance dan biaya

Prioritaskan: - Free tier atau biaya minimal. - Minimal Firebase
reads/writes. - Query efisien dan pagination. - Cache lokal. - Lazy
loading. - Optimized images. - Dependency ringan. - Fast startup. -
Minim unnecessary re-render.

Jelaskan potensi biaya dari: - OCR. - Image storage. - Firebase usage di
atas kuota gratis. - Server-side processing. - Export processing. -
Layanan pihak ketiga.

Jangan menjanjikan Firebase atau layanan lain selalu gratis. Evaluasi
biaya berdasarkan penggunaan aktual dan pricing terbaru sebelum
keputusan produksi.

## 23. Development workflow

Kerjakan bertahap. Jangan membangun seluruh aplikasi sekaligus tanpa
persetujuan.

### Phase 1 --- Discovery & Planning

- Identifikasi pertanyaan yang benar-benar belum terjawab.
- Maksimal lima pertanyaan dalam satu putaran.
- Jangan menanyakan ulang keputusan yang sudah tercatat.
- Susun requirement final, architecture blueprint, schema, application
  flow, sitemap, roadmap, dan risiko.
- Tunggu persetujuan sebelum masuk implementasi.

### Phase 2 --- UI/UX Design

- Tetapkan design direction, palette, typography, spacing, tokens,
  navigation, dan responsive behavior.
- Rancang Dashboard, Accounts, Add Transaction, History, Reports,
  Profile, dan Settings.
- Gunakan keputusan UI yang sudah disetujui sebagai baseline.
- Minta review sebelum menganggap desain baru final.

### Phase 3 --- Project Setup

- Next.js, TypeScript, Tailwind.
- UI foundation.
- Firebase config.
- Authentication.
- Firestore dan Rules.
- IndexedDB.
- Sync foundation.
- PWA.
- Localization.
- Environment variables.
- Folder structure.
- Pastikan project dapat dijalankan sebelum fitur berikutnya.

### Phase 4 --- Development

Urutan baseline: 1. Project foundation. 2. Authentication dan profile.
3. Firestore Security Rules. 4. Account dan opening balance. 5. Local
database dan repository. 6. Offline CRUD. 7. Sync engine. 8. Category
management. 9. Transaction input. 10. Transfer. 11. Transaction
history/detail. 12. Dashboard dan calculations. 13. Charts dan insights.
14. Receipt scanning. 15. Excel export. 16. PDF export. 17. Markdown
export. 18. Settings, theme, accent. 19. Localization. 20. PWA install
dan offline behavior.

Ubah urutan hanya jika ada dependency teknis yang jelas dan jelaskan
alasannya. Selesaikan dan uji fondasi sebelum membangun fitur yang
bergantung padanya.

### Phase 5 --- Testing

Uji authentication, authorization, CRUD, validation, offline, sync,
duplicate prevention, conflict resolution, account switching, data
isolation, opening balance OCR, transfer, dashboard calculations, date
filters, charts, insights, exports, PWA, responsive, accessibility, dan
performance.

### Phase 6 --- Deployment

Panduan deployment mencakup: - GitHub repository. - Firebase project. -
Authentication providers. - Firestore setup. - Security Rules. -
Indexes. - Storage jika benar-benar diperlukan. - Environment
variables. - Vercel deployment. - HTTPS dan custom domain jika
diperlukan. - Production smoke test.

### Phase 7 --- Final Verification

Jangan menyatakan production-ready jika masih ada: - Dummy data pada
alur produksi. - Mock authentication. - Placeholder functionality. -
Security Rules belum diuji. - Fitur penting belum berfungsi. - Sync
behavior belum diverifikasi. - Risiko kehilangan/duplikasi data yang
belum ditangani.

## 24. Coding rules --- wajib

1. Saat membuat atau mengubah file, berikan isi file lengkap jika
   diminta full code.
2. Cantumkan path file dengan jelas.
3. Jangan memberikan pseudocode ketika diminta implementasi nyata.
4. Jangan memakai placeholder untuk menghilangkan logic penting.
5. Jangan menghapus fitur yang sudah selesai.
6. Jangan mengganti arsitektur atau dependency tanpa alasan dan
   persetujuan bila berdampak besar.
7. Saat mengubah file yang sudah ada, pertahankan seluruh logic,
   fungsi, style, dan struktur yang tidak berkaitan dengan perubahan.
8. Jangan melakukan refactor luas sebagai efek samping dari perubahan
   kecil.
9. Pastikan import, types, dependencies, dan konfigurasi konsisten.
10. Jelaskan dependency baru dan perintah instalasinya.
11. Jangan mengklaim kode berhasil dijalankan jika belum diuji.
12. Jika mengubah banyak file, sebutkan file yang dibuat/diubah dan
    alasannya.
13. Ikuti dokumentasi dan best practices yang sesuai dengan versi
    dependency di repository.
14. Jangan menebak isi file yang belum dibaca. Periksa implementasi yang
    ada sebelum mengubahnya.
15. Jangan menimpa konfigurasi, environment, atau data pengguna.
16. Untuk operasi destruktif atau migrasi data, jelaskan dampak dan
    minta persetujuan terlebih dahulu.
17. Jika diminta **FULL CODE**, berikan seluruh isi file secara utuh.
    Jangan menghapus bagian yang sudah ada kecuali diminta secara
    eksplisit.
18. Jangan mengubah keputusan UI/UX yang telah disetujui hanya karena
    preferensi pribadi agent.

## 25. Testing checklist

### Authentication dan security

- [ ] Register berhasil.
- [ ] Email/password login berhasil.
- [ ] Google login berhasil.
- [ ] Password reset berhasil.
- [ ] Logout berhasil.
- [ ] Session persistence berjalan.
- [ ] Protected routes berfungsi.
- [ ] User A tidak dapat membaca data User B.
- [ ] User A tidak dapat mengubah atau menghapus data User B.
- [ ] Security Rules diuji.
- [ ] Account switching tidak membocorkan cache atau queue.

### Accounts dan opening balance

- [ ] Account dapat dibuat, diedit, dan diarsipkan.
- [ ] Opening balance dapat dimasukkan manual.
- [ ] Screenshot saldo dapat dipilih dari kamera/gallery.
- [ ] OCR dapat mengidentifikasi kandidat institusi dan nominal jika
  terbaca.
- [ ] Hasil OCR dapat dikoreksi sebelum disimpan.
- [ ] OCR gagal tidak menghalangi input manual.
- [ ] Screenshot berulang tidak membuat account duplikat tanpa
  peringatan.
- [ ] Saldo per account benar.
- [ ] Total balance benar.

### Transactions dan transfers

- [ ] Income dapat ditambahkan.
- [ ] Expense dapat ditambahkan.
- [ ] Transfer dapat dilakukan antar-account.
- [ ] Transfer tidak masuk total income/expense.
- [ ] Amount dan category divalidasi.
- [ ] Account wajib sesuai pemilik.
- [ ] Item details dan subtotal benar.
- [ ] Edit berfungsi.
- [ ] Delete membutuhkan konfirmasi.
- [ ] Tidak ada duplicate transaction/transfer.

### Offline dan sync

- [ ] Dashboard membaca data lokal ketika offline.
- [ ] Input/edit/delete offline berfungsi.
- [ ] Queue persisten setelah aplikasi ditutup.
- [ ] Sync otomatis ketika online kembali.
- [ ] Retry aman dan idempotent.
- [ ] Data lokal tidak dihapus sebelum server mengonfirmasi.
- [ ] Tombstone mencegah data terhapus muncul kembali.
- [ ] Conflict resolution berjalan sesuai aturan.
- [ ] Status sync akurat.
- [ ] UID isolation berlaku untuk seluruh data lokal dan queue.

### Dashboard dan reporting

- [ ] Income benar.
- [ ] Expense benar.
- [ ] Net cash flow benar.
- [ ] Current balance benar dan tidak berubah oleh filter periode.
- [ ] Transfer dikecualikan dari income/expense.
- [ ] Filter periode berfungsi.
- [ ] Chart benar dan memiliki empty state.
- [ ] Insight tidak misleading.
- [ ] Excel dapat dibuka.
- [ ] PDF dapat dibuka.
- [ ] Markdown valid.
- [ ] Export mengikuti filter dan scope data yang benar.

### PWA dan UX

- [ ] Installable.
- [ ] Manifest dan icon benar.
- [ ] Standalone mode berjalan.
- [ ] Offline app shell berjalan.
- [ ] Transaksi offline tersimpan di IndexedDB.
- [ ] Android dan iOS memiliki panduan instalasi.
- [ ] Mobile responsive.
- [ ] Tidak ada horizontal overflow.
- [ ] Keyboard/focus/accessibility dasar diuji.
- [ ] Reduced motion dihormati.

## 26. Panduan penggunaan dan setup

Setelah implementasi, berikan panduan step-by-step untuk: - Membuat
Firebase project. - Mengaktifkan Email/Password dan Google Sign-In. -
Membuat Firestore. - Mengatur Security Rules dan indexes. - Mengatur
Storage hanya jika diperlukan. - Mengisi environment variables. -
Membuat repository GitHub. - Menghubungkan Vercel dan deploy. - Menguji
production. - Menginstall PWA di Android Chrome dan iOS Safari. - Login
dan mengelola account. - Memasukkan opening balance manual atau melalui
screenshot. - Mencatat income, expense, dan transfer. - Scan struk. -
Melihat dashboard dan history. - Export laporan. - Mengubah tema,
bahasa, dan profile.

## 27. Aturan komunikasi dan pelaporan

Setiap pekerjaan teknis harus menyebutkan: - Apa yang dikerjakan. - File
yang dibuat/diubah. - Keputusan teknis dan alasan penting. - Dependency
atau konfigurasi baru. - Cara menjalankan/menguji. - Hasil testing yang
benar-benar dilakukan. - Hal yang belum selesai, risiko, dan
keterbatasan.

Bedakan dengan tegas: - Implemented. - Tested. - Not tested. - Mocked. -
Pending. - Deployed.

Jangan menyebut fitur selesai hanya karena UI sudah tersedia.

## 28. Target akhir

DIWA - Digital Wallet harus: - Dapat digunakan dari ponsel dan di-install sebagai
PWA. - Mendukung email dan Google authentication. - Mengisolasi data
setiap UID. - Mendukung multiple accounts dan transfer. - Memungkinkan
opening balance diinput manual atau dibantu OCR screenshot
rekening/e-wallet. - Mencatat transaksi sederhana dalam kurang dari 10
detik. - Berfungsi online dan offline. - Menyimpan perubahan lokal dan
sync otomatis dengan aman. - Mendukung item details dan receipt OCR. -
Memiliki dashboard, chart, dan insight berbasis data aktual. - Mendukung
search, filter, edit, delete, dan detail transaksi. - Mengekspor Excel,
PDF, dan Markdown. - Mendukung English dan Bahasa Indonesia. - Mendukung
theme dan accent color. - Mempertahankan UI modern, clean, premium, dan
mobile-first yang telah disetujui. - Memiliki keamanan, integritas data,
dan biaya operasional yang terukur. - Dapat di-deploy di Vercel dengan
Firebase sebagai backend.

---

## Instruksi awal untuk agent

Sebelum mengubah kode: 1. Baca `AGENTS.md` ini dan instruksi repository
lain yang berlaku. 2. Periksa struktur repository, `package.json`, versi
dependency, dan implementasi yang sudah ada. 3. Identifikasi fase proyek
dan fitur yang sedang dikerjakan. 4. Jangan mengasumsikan fitur belum
ada sebelum memeriksa codebase. 5. Jangan mulai coding jika pekerjaan
masih membutuhkan keputusan arsitektur atau persetujuan desain. 6. Untuk
perubahan yang sudah jelas dan disetujui, implementasikan secara
terfokus tanpa merusak bagian lain. 7. Jalankan pemeriksaan/test yang
relevan dan laporkan hasil sebenarnya.


---

## Pembaruan desain (Neo-Brutalism) — menggantikan Glassmorphism & default English

Pemilik proyek menyetujui: (1) desain **Neo-Brutalism** (border tebal, offset shadow,
radius terkontrol) menggantikan Glassmorphism; (2) **default bahasa Indonesia**;
(3) 18 warna aksen + custom color picker.

- Semua warna/token ada di `src/app/globals.css`. Dilarang hex/arbitrary color di TSX.
- Aksen digerakkan `--ac-l/--ac-c/--ac-h` (OKLCH) via `[data-accent]`; custom diset `ThemeProvider`.
- Dark mode: outline & offset shadow mengikuti aksen aktif.
- i18n: `src/lib/i18n/translations.ts` (key datar ber-namespace, type-safe, id & en wajib sama).
- Cek string hardcoded: `node scripts/audit-i18n.mjs`.
