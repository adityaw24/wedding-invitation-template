import "server-only"; // Berisi nomor rekening, jadi tidak boleh ikut ke JavaScript browser.
import utama from "@/public/photos/utama.jpg";
import mempelai1 from "@/public/photos/mempelai-1.jpg";
import mempelai2 from "@/public/photos/mempelai-2.jpg";
import galeri1 from "@/public/photos/galeri-1.jpg";
import galeri2 from "@/public/photos/galeri-2.jpg";
import galeri3 from "@/public/photos/galeri-3.jpg";
import galeri4 from "@/public/photos/galeri-4.jpg";
import galeri5 from "@/public/photos/galeri-5.jpg";
import galeri6 from "@/public/photos/galeri-6.jpg";
import acara from "@/public/photos/acara.jpg";
import bunga from "@/public/photos/bunga.jpg";
import pembuka from "@/public/photos/pembuka.jpg";
import penutup from "@/public/photos/penutup.jpg";
import { timeZone, timeZoneLabel } from "./time-zone";

/**
 * SEMUA KONTEN UNDANGAN ADA DI FILE INI.
 *
 * Isi sekarang hanya CONTOH. Setelah semua data diganti, ubah `isPlaceholder` menjadi false
 * supaya peringatan di halaman admin hilang.
 */
export const wedding = {
  isPlaceholder: true,

  couple: {
    first: {
      nickname: "Alya",
      fullName: "Alya Contoh Prameswari",
      parents: "Putri dari Bapak Contoh dan Ibu Contoh",
    },
    second: {
      nickname: "Raka",
      fullName: "Raka Contoh Mahendra",
      parents: "Putra dari Bapak Contoh dan Ibu Contoh",
    },
  },

  opening:
    "Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberi doa restu di hari pernikahan kami.",
  closing:
    "Kehadiran dan doa Bapak/Ibu/Saudara/i adalah kebahagiaan bagi kami. Sampai jumpa di hari bahagia.",

  // Zona waktu diatur di lib/time-zone.ts.
  timeZone,
  timeZoneLabel,

  // Selalu sertakan offset zona waktu (+07:00 untuk WIB).
  events: [
    {
      name: "Akad",
      start: "2027-06-12T08:00:00+07:00",
      end: "2027-06-12T10:00:00+07:00",
      venue: "Gedung Contoh",
      address: "Jl. Contoh No. 1, Jakarta Selatan",
      // Kata kunci atau koordinat yang dicari di Google Maps.
      mapQuery: "-6.2297,106.8295",
    },
    {
      name: "Resepsi",
      start: "2027-06-12T11:00:00+07:00",
      end: "2027-06-12T14:00:00+07:00",
      venue: "Gedung Contoh",
      address: "Jl. Contoh No. 1, Jakarta Selatan",
      // Kata kunci atau koordinat yang dicari di Google Maps.
      mapQuery: "-6.2297,106.8295",
    },
  ],

  // Foto layar penuh di belakang tiap adegan. `position` mengatur bagian yang tetap terlihat
  // saat foto dipotong di layar HP (kiri-kanan, atas-bawah).
  // `shade` (0 sampai 1) menggelapkan foto yang terlalu terang supaya teks terbaca.
  scenes: {
    cover: { src: utama, position: "62% 50%" },
    event: { src: acara, position: "62% 60%", shade: 0.3 },
    opening: { src: pembuka, position: "51% 70%", shade: 0.1 },
    first: { src: mempelai1, position: "50% 30%", shade: 0.32 },
    second: { src: mempelai2, position: "52% 50%" },
    gallery: { src: galeri5, position: "70% 60%" },
    guest: { src: bunga, position: "50% 30%" },
    closing: { src: penutup, position: "48% 50%", shade: 0.4 },
  },

  gallery: [
    { src: galeri1, alt: "Kedua mempelai di antara dedaunan" },
    { src: galeri2, alt: "Kedua mempelai bergandengan tangan" },
    { src: galeri3, alt: "Kedua mempelai di depan gedung berpilar" },
    { src: galeri4, alt: "Mempelai saling menatap di padang rumput" },
    { src: galeri5, alt: "Kedua mempelai berjalan di hutan" },
    { src: galeri6, alt: "Mempelai berpelukan" },
  ],

  // Lagu latar, diputar setelah tamu menekan "Buka undangan". Contoh: "/lagu.mp3".
  // Pastikan kamu punya izin memakai lagunya. null berarti tanpa musik.
  music: null as string | null,

  // Hanya tampil di link personal tamu.
  gifts: {
    accounts: [
      { provider: "Bank Contoh", number: "0000000001", holder: "Alya Contoh" },
      { provider: "E-wallet Contoh", number: "080000000002", holder: "Raka Contoh" },
    ],
    // Contoh: "/photos/qris.png". Biarkan null jika tidak dipakai.
    // Catatan: file di folder public bisa dibuka siapa saja yang tahu alamatnya.
    qrisImage: null as string | null,
    shipping: {
      recipient: "Alya Contoh",
      address: "Jl. Contoh No. 2, Jakarta Selatan 12000",
    },
  },

  // Diganti otomatis: {nama}, {link}, {pasangan}, {panggilan}, {acara}.
  // Teks di antara *bintang* tampil tebal di WhatsApp.
  whatsappMessage: `Assalamualaikum Warahmatullahi Wabarakatuh

Yth. *{nama}*

Dengan memohon rahmat dan ridho Allah SWT, tanpa mengurangi rasa hormat, dan dengan penuh rasa syukur, kami *{panggilan}* mengundang Bapak/Ibu/Saudara/i untuk berkenan hadir di acara pernikahan kami.

Informasi lengkap mengenai waktu dan tempat pelaksanaan dapat diakses melalui undangan digital berikut:

{link}

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Dengan segala kerendahan hati, kami mohon maaf karena undangan ini hanya disampaikan melalui pesan singkat. Atas perhatian dan doa restunya, kami ucapkan terima kasih.

Wassalamualaikum Warahmatullahi Wabarakatuh

Hormat kami,
*{panggilan}*`,
};

export const coupleNames = `${wedding.couple.first.nickname} & ${wedding.couple.second.nickname}`;
