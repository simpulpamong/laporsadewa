// Ikon kategori laporan Satpol PP.
// Satu gaya untuk semua: kanvas 96x96, garis INK 2.5, bayangan lantai, palet yang sama.

import type { ReactElement, ReactNode, SVGProps } from 'react';

const INK = "#1f2a37";
const C = {
  putih: "#ffffff",
  abu: "#cbd5e1",
  abuTua: "#64748b",
  merah: "#ef4444",
  merahTua: "#b91c1c",
  oranye: "#f97316",
  kuning: "#facc15",
  emas: "#d4a017",
  hijau: "#22a06b",
  khaki: "#667a35",
  biru: "#3b82f6",
  biruMuda: "#bfdbfe",
  coklat: "#a16207",
  krem: "#fde7c2",
  kulit: "#f2c29b",
  ungu: "#8b5cf6",
};

// Warna latar ikon
const BG = {
  biru: "#dbeafe",
  kuning: "#fef3c7",
  merah: "#fee2e2",
  oranye: "#ffedd5",
  hijau: "#d1fae5",
  zaitun: "#e7ecd8",
  ungu: "#ede9fe",
  toska: "#ccfbf1",
  pink: "#fce7f3",
  abu: "#e2e8f0",
};

interface IconProps extends SVGProps<SVGSVGElement> {
  bg?: string;
  label?: string;
  size?: number;
  children?: ReactNode;
}

type IconComponent = (p?: IconProps) => ReactElement;

function Icon({ bg, label, size = 96, children, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 96 96" width={size} height={size} role="img" aria-label={label} {...props}>
      <rect width="96" height="96" rx="24" fill={bg || '#e2e8f0'} />
      <circle cx="48" cy="44" r="36" fill="#fff" opacity="0.45" />
      <ellipse cx="48" cy="84" rx="30" ry="4" fill={INK} opacity="0.12" />
      <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

// Tanda "dilarang" di pojok kanan bawah
const Larang = () => (
  <g>
    <circle cx="69" cy="67" r="15" fill={C.putih} />
    <circle cx="69" cy="67" r="12" fill="none" stroke={C.merah} strokeWidth="4.5" />
    <path d="M60.5 58.5l17 17" stroke={C.merah} strokeWidth="4.5" />
  </g>
);

// Lencana bulat di pojok kanan bawah
const Lencana = ({ warna, children }: { warna: string; children: ReactNode }) => (
  <g>
    <circle cx="69" cy="67" r="15" fill={warna} />
    {children}
  </g>
);

/* ---------- 6 kategori awal ---------- */

const IconKendaraan: IconComponent = (p) => (
  <Icon bg={BG.biru} label="Penggunaan kendaraan" {...p}>
    <rect x="39" y="20" width="10" height="8" rx="2" fill={C.biru} />
    <rect x="49" y="20" width="10" height="8" rx="2" fill={C.merah} />
    <path d="M10 70V53q0-3 3-4l15-3 9-15q2-3 5-3h21q4 0 5 4l4 17 11 3q3 1 3 4v14z" fill={C.khaki} />
    <path d="M41 34h10v13H33zM57 34h5q2 0 2 2l3 11H57z" fill={C.biruMuda} />
    <path d="M13 58h70" stroke={C.kuning} strokeWidth="5" />
    <circle cx="28" cy="71" r="10" fill={INK} />
    <circle cx="69" cy="71" r="10" fill={INK} />
    <circle cx="28" cy="71" r="3.5" fill={C.abu} />
    <circle cx="69" cy="71" r="3.5" fill={C.abu} />
  </Icon>
);

const IconReklame: IconComponent = (p) => (
  <Icon bg={BG.kuning} label="Penertiban reklame" {...p}>
    <path d="M28 56v26M62 56v26" fill="none" strokeWidth="6" />
    <rect x="12" y="17" width="68" height="42" rx="5" fill={C.putih} />
    <rect x="19" y="24" width="24" height="16" rx="2" fill={C.biruMuda} />
    <path d="M50 27h22M50 36h15M20 49h26" stroke={C.abuTua} strokeWidth="4" />
    <Larang />
  </Icon>
);

const IconRokok: IconComponent = (p) => (
  <Icon bg={BG.merah} label="DBHCHT" {...p}>
    <path d="M27 34V15h9v19M36 34V11h9v23M45 34V17h9v17" fill={C.putih} />
    <path d="M27 15h9v8h-9zM36 11h9v8h-9zM45 17h9v8h-9z" fill={C.oranye} />
    <rect x="20" y="30" width="42" height="52" rx="5" fill={C.putih} />
    <path d="M20 45h42v19H20z" fill={C.merahTua} />
    <circle cx="41" cy="54.500" r="5" fill={C.kuning} />
    <Larang />
  </Icon>
);

const IconKebakaran: IconComponent = (p) => (
  <Icon bg={BG.oranye} label="Kebakaran" {...p}>
    <path d="M49 10c3 16 26 24 26 48 0 16-12 26-27 26S21 74 21 58c0-11 6-18 11-24 1 8 4 11 8 13-3-14 1-27 9-37z" fill={C.merah} />
    <path d="M48 34c3 12 18 18 18 32 0 11-8 18-18 18s-17-7-17-17c0-8 5-13 9-17 1 5 3 7 6 8-2-9-1-17 2-24z" fill={C.oranye} />
    <path d="M48 56c2 8 10 10 10 19 0 5-4 9-10 9s-10-4-10-9c0-7 7-10 10-19z" fill={C.kuning} />
  </Icon>
);

const IconNonKebakaran: IconComponent = (p) => (
  <Icon bg={BG.hijau} label="ODNK non kebakaran" {...p}>
    <path d="M62 27c-18-4-27 9-13 17s29 7 24 22-47 19-52 5 17-18 33-9" fill="none" strokeWidth="15" />
    <path d="M62 27c-18-4-27 9-13 17s29 7 24 22-47 19-52 5 17-18 33-9" fill="none" stroke={C.emas} strokeWidth="10" />
    <path d="M62 27c-18-4-27 9-13 17s29 7 24 22-47 19-52 5" fill="none" stroke={C.coklat} strokeWidth="3" strokeDasharray="2 9" />
    <path d="M78 27l8 1m0 0l4-4m-4 4l4 4" fill="none" stroke={C.merah} />
    <ellipse cx="67" cy="26" rx="13" ry="10" fill={C.emas} />
    <circle cx="69" cy="23" r="2.5" fill={INK} stroke="none" />
  </Icon>
);

const IconPiket: IconComponent = (p) => (
  <Icon bg={BG.zaitun} label="Piket mako" {...p}>
    <path d="M26 62c0-22 44-22 44 0z" fill={C.khaki} />
    <circle cx="48" cy="34" r="13" fill={C.kulit} />
    <path d="M34 29c-1-20 29-20 28 0z" fill={C.khaki} />
    <path d="M32 29h32" strokeWidth="4" />
    <circle cx="48" cy="19" r="3" fill={C.kuning} />
    <circle cx="43" cy="36" r="1.8" fill={INK} stroke="none" />
    <circle cx="53" cy="36" r="1.8" fill={INK} stroke="none" />
    <path d="M44 41q4 3 8 0" fill="none" />
    <rect x="12" y="59" width="72" height="24" rx="5" fill={C.coklat} />
    <text x="48" y="76" textAnchor="middle" fontSize="14" fontWeight="800" letterSpacing="1" fontFamily="system-ui, sans-serif" fill={C.putih} stroke="none">PIKET</text>
  </Icon>
);

/* ---------- kategori tambahan ---------- */

const IconPKL: IconComponent = (p) => (
  <Icon bg={BG.oranye} label="Penertiban PKL" {...p}>
    <path d="M22 38v16M70 38v16" fill="none" />
    <path d="M14 38q4-26 32-26t32 26z" fill={C.merah} />
    <path d="M36 38q0-24 10-26 10 2 10 26z" fill={C.putih} />
    <rect x="16" y="52" width="60" height="20" rx="3" fill={C.biru} />
    <path d="M23 62h46" stroke={C.putih} strokeWidth="4" />
    <path d="M76 56h9" fill="none" />
    <circle cx="30" cy="74" r="8" fill={C.abu} />
    <circle cx="62" cy="74" r="8" fill={C.abu} />
  </Icon>
);

const IconPatroli: IconComponent = (p) => (
  <Icon bg={BG.zaitun} label="Patroli wilayah" {...p}>
    <path d="M25 26h14v14H25zM57 26h14v14H57z" fill={C.khaki} />
    <rect x="41" y="44" width="14" height="14" fill={C.abuTua} />
    <path d="M24 38h18v26H14zM54 38h18l10 26H54z" fill={C.khaki} />
    <circle cx="28" cy="65" r="17" fill={C.khaki} />
    <circle cx="68" cy="65" r="17" fill={C.khaki} />
    <circle cx="28" cy="65" r="10" fill={C.biruMuda} />
    <circle cx="68" cy="65" r="10" fill={C.biruMuda} />
    <path d="M23 63q1-4 5-5M63 63q1-4 5-5" fill="none" stroke={C.putih} />
  </Icon>
);

const IconUnjukRasa: IconComponent = (p) => (
  <Icon bg={BG.kuning} label="Pengamanan unjuk rasa" {...p}>
    <path d="M28 55l7 24h11l-7-24z" fill={C.abuTua} />
    <path d="M14 37h16v20H14q-4 0-4-4V41q0-4 4-4z" fill={C.putih} />
    <path d="M30 37l36-20v60L30 57z" fill={C.merah} />
    <rect x="64" y="13" width="9" height="68" rx="4" fill={C.kuning} />
    <path d="M80 34l8-5M81 47h9M80 60l8 5" fill="none" strokeWidth="4" />
  </Icon>
);

const IconPengawalan: IconComponent = (p) => (
  <Icon bg={BG.biru} label="Pengawalan" {...p}>
    <path d="M48 11l31 11v22c0 20-13 33-31 40-18-7-31-20-31-40V22z" fill={C.biru} />
    <path d="M48 19l23 8v17c0 15-9 25-23 31-14-6-23-16-23-31V27z" fill={C.putih} />
    <path d="M48 30l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill={C.kuning} />
  </Icon>
);

const IconAset: IconComponent = (p) => (
  <Icon bg={BG.abu} label="Pengamanan aset daerah" {...p}>
    <path d="M10 34L44 14l34 20z" fill={C.merahTua} />
    <rect x="16" y="34" width="56" height="44" fill={C.putih} />
    <path d="M25 43h9v11h-9zM54 43h9v11h-9z" fill={C.biruMuda} />
    <path d="M38 78V62h12v16" fill={C.coklat} />
    <path d="M10 79h68" fill="none" />
    <path d="M62 62v-5a8 8 0 0116 0v5" fill="none" strokeWidth="4" />
    <rect x="57" y="62" width="26" height="21" rx="4" fill={C.kuning} />
    <path d="M70 69v7" strokeWidth="4" />
  </Icon>
);

const IconPemilu: IconComponent = (p) => (
  <Icon bg={BG.merah} label="Pengamanan pemilu" {...p}>
    <path d="M33 45V14h30v31" fill={C.putih} />
    <path d="M40 28l6 6 11-12" fill="none" stroke={C.hijau} strokeWidth="5" />
    <rect x="14" y="44" width="68" height="12" rx="3" fill={C.abu} />
    <path d="M31 49h34" strokeWidth="4" />
    <path d="M19 56h58v25H19z" fill={C.merah} />
    <path d="M36 68h24" stroke={C.putih} strokeWidth="5" />
  </Icon>
);

const IconODGJ: IconComponent = (p) => (
  <Icon bg={BG.toska} label="Penanganan ODGJ" {...p}>
    <path d="M27 82V66C16 58 13 44 19 31c7-15 27-22 42-13 10 6 14 15 13 25l8 12-8 3v9q0 7-9 6h-7v9z" fill={C.kulit} />
    <path d="M45 52C25 40 28 25 37 25q6 0 8 7 2-7 8-7c9 0 12 15-8 27z" fill={C.merah} />
  </Icon>
);

const IconAnjal: IconComponent = (p) => (
  <Icon bg={BG.ungu} label="Anak jalanan, gelandangan, dan pengemis" {...p}>
    <circle cx="48" cy="24" r="11" fill={C.kulit} />
    <path d="M37 22c0-15 22-15 22 0z" fill={C.ungu} />
    <path d="M30 60c0-30 36-30 36 0z" fill={C.ungu} />
    <path d="M12 68h13l14-6h18q6 4 0 8H45h16l17-9q8-1 5 6L64 81q-4 3-10 3H25l-13-2z" fill={C.kulit} />
  </Icon>
);

const IconMiras: IconComponent = (p) => (
  <Icon bg={BG.pink} label="Operasi minuman keras" {...p}>
    <path d="M30 12h14v18q10 6 10 18v30q0 5-5 5H25q-5 0-5-5V48q0-12 10-18z" fill={C.hijau} />
    <rect x="29" y="9" width="16" height="9" rx="2" fill={C.kuning} />
    <rect x="20" y="50" width="34" height="20" fill={C.krem} />
    <path d="M28 60h18" stroke={C.coklat} strokeWidth="4" />
    <Larang />
  </Icon>
);

const IconRumahKos: IconComponent = (p) => (
  <Icon bg={BG.ungu} label="Razia rumah kos" {...p}>
    <path d="M18 40h52v41H18z" fill={C.krem} />
    <path d="M10 43L44 14l34 29z" fill={C.ungu} />
    <path d="M25 50h13v12H25z" fill={C.biruMuda} />
    <path d="M25 81V68h13v13" fill={C.coklat} />
    <path d="M73 70l11 12" strokeWidth="7" />
    <circle cx="64" cy="60" r="15" fill={C.biruMuda} />
    <path d="M56 58q1-6 7-7" fill="none" stroke={C.putih} strokeWidth="3" />
  </Icon>
);

const IconPelajar: IconComponent = (p) => (
  <Icon bg={BG.biru} label="Penertiban pelajar bolos" {...p}>
    <path d="M36 25v-7q0-8 12-8t12 8v7" fill="none" strokeWidth="4" />
    <rect x="21" y="22" width="54" height="60" rx="18" fill={C.merah} />
    <path d="M28 41h40" fill="none" />
    <rect x="30" y="52" width="36" height="23" rx="6" fill={C.biru} />
    <path d="M39 60h18" stroke={C.putih} strokeWidth="4" />
    <rect x="43" y="37" width="10" height="9" rx="2" fill={C.kuning} />
  </Icon>
);

const IconHiburan: IconComponent = (p) => (
  <Icon bg={BG.ungu} label="Tempat hiburan malam" {...p}>
    <path d="M70 10a18 18 0 1016 26 15 15 0 01-16-26z" fill={C.kuning} />
    <path d="M36 68V30l32-7v38" fill="none" strokeWidth="6" />
    <path d="M36 40l32-7" fill="none" strokeWidth="6" />
    <ellipse cx="27" cy="70" rx="12" ry="10" fill={C.ungu} />
    <ellipse cx="59" cy="63" rx="12" ry="10" fill={C.ungu} />
  </Icon>
);

const IconBangunanLiar: IconComponent = (p) => (
  <Icon bg={BG.oranye} label="Penertiban bangunan liar" {...p}>
    <path d="M16 42h48v39H16z" fill={C.coklat} />
    <path d="M28 43v37M52 43v37" fill="none" />
    <path d="M10 45l5-18 55-8 4 18z" fill={C.abu} />
    <path d="M27 26l2 16M43 24l2 16M57 22l3 16" fill="none" />
    <path d="M34 81V59h12v22" fill={C.krem} />
    <path d="M68 49l18 32H50z" fill={C.kuning} />
    <path d="M68 60v9" strokeWidth="4.5" />
    <circle cx="68" cy="75" r="2.5" fill={INK} stroke="none" />
  </Icon>
);

const IconParkir: IconComponent = (p) => (
  <Icon bg={BG.biru} label="Penertiban parkir liar" {...p}>
    <path d="M42 58v24M30 82h24" fill="none" strokeWidth="5" />
    <rect x="17" y="12" width="50" height="50" rx="10" fill={C.biru} />
    <path d="M33 51V23h11a10 10 0 010 20H33" fill="none" stroke={C.putih} strokeWidth="7" />
    <Larang />
  </Icon>
);

const IconAduan: IconComponent = (p) => (
  <Icon bg={BG.pink} label="Aduan masyarakat" {...p}>
    <path d="M18 14h54q8 0 8 8v30q0 8-8 8H42L22 78l4-18h-8q-8 0-8-8V22q0-8 8-8z" fill={C.putih} />
    <path d="M45 24v17" stroke={C.merah} strokeWidth="8" />
    <circle cx="45" cy="50" r="4.5" fill={C.merah} stroke="none" />
  </Icon>
);

const IconBencana: IconComponent = (p) => (
  <Icon bg={BG.toska} label="Deteksi dini bencana" {...p}>
    <path d="M25 37h46v30H25z" fill={C.krem} />
    <path d="M16 40L48 13l32 27z" fill={C.merah} />
    <path d="M33 45h11v11H33zM53 45h11v11H53z" fill={C.biruMuda} />
    <path d="M10 63q10-8 19 0t19 0 19 0 19 0v16q0 5-5 5H15q-5 0-5-5z" fill={C.biru} />
    <path d="M20 74q7-5 14 0t14 0 14 0 14 0" fill="none" stroke={C.putih} strokeWidth="3" />
  </Icon>
);

const IconPedestrian: IconComponent = (p) => (
  <Icon bg={BG.abu} label="Satgas pedestrian" {...p}>
    <path d="M24 14h48l14 68H10z" fill={C.abu} />
    <path d="M22 66h52M18 76h60" fill="none" stroke={C.putih} strokeWidth="5" />
    <circle cx="50" cy="21" r="8" fill={C.kulit} />
    <path d="M46 34L37 46M50 34l13 11M45 54l-9 22M47 54l13 9 3 14" fill="none" strokeWidth="7" />
    <path d="M42 32q8-5 13 2l-5 23-10-3z" fill={C.biru} />
  </Icon>
);

const IconPoskamling: IconComponent = (p) => (
  <Icon bg={BG.kuning} label="Poskamling" {...p}>
    <path d="M17 40v42M65 40v42" fill="none" strokeWidth="5" />
    <rect x="17" y="58" width="48" height="18" fill={C.krem} />
    <path d="M29 58v18M41 58v18M53 58v18" fill="none" />
    <path d="M7 41l34-28 34 28z" fill={C.coklat} />
    <path d="M73 39v12" fill="none" />
    <rect x="66" y="49" width="15" height="31" rx="7" fill={C.emas} />
    <path d="M73.5 56v17" strokeWidth="4" />
  </Icon>
);

const IconPosyandu: IconComponent = (p) => (
  <Icon bg={BG.pink} label="Posyandu" {...p}>
    <circle cx="44" cy="35" r="23" fill={C.kulit} />
    <path d="M44 12q-2-8 7-6" fill="none" />
    <circle cx="36" cy="34" r="2.5" fill={INK} stroke="none" />
    <circle cx="52" cy="34" r="2.5" fill={INK} stroke="none" />
    <path d="M38 43q6 5 12 0" fill="none" />
    <path d="M20 82c0-34 48-34 48 0z" fill={C.biruMuda} />
    <Lencana warna={C.hijau}>
      <path d="M69 59v16M61 67h16" fill="none" stroke={C.putih} strokeWidth="5" />
    </Lencana>
  </Icon>
);

const IconPelayanan: IconComponent = (p) => (
  <Icon bg={BG.biru} label="Pelayanan masyarakat" {...p}>
    <circle cx="48" cy="28" r="14" fill={C.kulit} />
    <path d="M34 28c-2-24 30-24 28 0" fill="none" strokeWidth="5" />
    <rect x="30" y="24" width="7" height="13" rx="3" fill={C.biru} />
    <rect x="59" y="24" width="7" height="13" rx="3" fill={C.biru} />
    <path d="M62 37q-2 9-12 8" fill="none" />
    <path d="M24 62c2-20 46-20 48 0z" fill={C.biru} />
    <rect x="11" y="60" width="74" height="22" rx="5" fill={C.coklat} />
    <path d="M36 71h24" stroke={C.putih} strokeWidth="5" />
  </Icon>
);

const IconLainnya: IconComponent = (p) => (
  <Icon bg={BG.abu} label="Lainnya" {...p}>
    <rect x="17" y="15" width="27" height="27" rx="8" fill={C.biru} />
    <rect x="52" y="15" width="27" height="27" rx="8" fill={C.kuning} />
    <rect x="17" y="50" width="27" height="27" rx="8" fill={C.hijau} />
    <circle cx="65.5" cy="63.5" r="13.5" fill={C.putih} />
    <path d="M65.5 57v13M59 63.5h13" fill="none" strokeWidth="4" />
  </Icon>
);

/* ---------- Daftar dan tampilan ---------- */

const IconLinmas: IconComponent = (p) => (
  <svg viewBox="0 0 96 96" width={p?.size || 96} height={p?.size || 96} role="img" aria-label={p?.label || 'Linmas'} {...p}>
    <rect width="96" height="96" rx="24" fill="#d1fae5" />
    <image href="/assets/linmas.webp" x="10" y="10" width="76" height="76" preserveAspectRatio="xMidYMid meet" />
  </svg>
);
const IconDamkarLogo: IconComponent = (p) => (
  <svg viewBox="0 0 96 96" width={p?.size || 96} height={p?.size || 96} role="img" aria-label={p?.label || 'Damkar'} {...p}>
    <rect width="96" height="96" rx="24" fill="#fee2e2" />
    <image href="/assets/damkar.webp" x="10" y="10" width="76" height="76" preserveAspectRatio="xMidYMid meet" />
  </svg>
);
const IconSatpolLogo: IconComponent = (p) => (
  <svg viewBox="0 0 96 96" width={p?.size || 96} height={p?.size || 96} role="img" aria-label={p?.label || 'Satpol PP'} {...p}>
    <rect width="96" height="96" rx="24" fill="#dbeafe" />
    <image href="/assets/satpol.webp" x="10" y="10" width="76" height="76" preserveAspectRatio="xMidYMid meet" />
  </svg>
);

const KATEGORI = [
  { id: "satpolpp", nama: "Satpol PP (Logo)", Icon: IconSatpolLogo },
  { id: "damkar-logo", nama: "Damkar (Logo)", Icon: IconDamkarLogo },
  { id: "linmas", nama: "Linmas (Logo)", Icon: IconLinmas },
  { id: "kendaraan", nama: "Penggunaan Kendaraan", Icon: IconKendaraan },
  { id: "reklame", nama: "Penertiban Reklame", Icon: IconReklame },
  { id: "dbhcht", nama: "DBHCHT", Icon: IconRokok },
  { id: "kebakaran", nama: "Kebakaran", Icon: IconKebakaran },
  { id: "non-kebakaran", nama: "ODNK Non Kebakaran", Icon: IconNonKebakaran },
  { id: "piket", nama: "Piket Mako", Icon: IconPiket },
  { id: "pkl", nama: "Penertiban PKL", Icon: IconPKL },
  { id: "patroli", nama: "Patroli Wilayah", Icon: IconPatroli },
  { id: "unjuk-rasa", nama: "Pengamanan Unjuk Rasa", Icon: IconUnjukRasa },
  { id: "pengawalan", nama: "Pengawalan", Icon: IconPengawalan },
  { id: "aset", nama: "Pengamanan Aset", Icon: IconAset },
  { id: "pemilu", nama: "Pengamanan Pemilu", Icon: IconPemilu },
  { id: "odgj", nama: "Penanganan ODGJ", Icon: IconODGJ },
  { id: "anjal-gepeng", nama: "Anjal dan Gepeng", Icon: IconAnjal },
  { id: "miras", nama: "Operasi Miras", Icon: IconMiras },
  { id: "rumah-kos", nama: "Razia Rumah Kos", Icon: IconRumahKos },
  { id: "pelajar", nama: "Pelajar Bolos", Icon: IconPelajar },
  { id: "hiburan", nama: "Hiburan Malam", Icon: IconHiburan },
  { id: "bangunan-liar", nama: "Bangunan Liar", Icon: IconBangunanLiar },
  { id: "parkir", nama: "Parkir Liar", Icon: IconParkir },
  { id: "aduan", nama: "Aduan Masyarakat", Icon: IconAduan },
  { id: "bencana", nama: "Deteksi Dini Bencana", Icon: IconBencana },
  { id: "pedestrian", nama: "Satgas Pedestrian", Icon: IconPedestrian },
  { id: "poskamling", nama: "Poskamling", Icon: IconPoskamling },
  { id: "posyandu", nama: "Posyandu", Icon: IconPosyandu },
  { id: "pelayanan", nama: "Pelayanan Masyarakat", Icon: IconPelayanan },
  { id: "lainnya", nama: "Lainnya", Icon: IconLainnya },
];

// Pemetaan id numerik lama (1..10) ke id ikon admin, agar data lama tetap tampil.
const LEGACY_NUMERIC_ICON: Record<string, string> = {
  '1': 'kebakaran',
  '2': 'non-kebakaran',
  '3': 'reklame',
  '4': 'piket',
  '5': 'kendaraan',
  '6': 'patroli',
  '7': 'aduan',
  '8': 'bencana',
  '9': 'parkir',
  '10': 'sampah',
};

export function getKategoriIcon(id?: string | number | null): IconComponent | null {
  if (id === null || id === undefined || id === '') return null;
  const raw = String(id).trim();
  if (!raw) return null;
  const key = LEGACY_NUMERIC_ICON[raw] || raw;
  return KATEGORI.find((item) => item.id === key)?.Icon || null;
}

