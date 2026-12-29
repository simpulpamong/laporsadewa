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

export const IconKendaraan: IconComponent = (p) => (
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

export const IconReklame: IconComponent = (p) => (
  <Icon bg={BG.kuning} label="Penertiban reklame" {...p}>
    <path d="M28 56v26M62 56v26" fill="none" strokeWidth="6" />
    <rect x="12" y="17" width="68" height="42" rx="5" fill={C.putih} />
    <rect x="19" y="24" width="24" height="16" rx="2" fill={C.biruMuda} />
    <path d="M50 27h22M50 36h15M20 49h26" stroke={C.abuTua} strokeWidth="4" />
    <Larang />
  </Icon>
);

export const IconRokok: IconComponent = (p) => (
  <Icon bg={BG.merah} label="DBHCHT" {...p}>
    <path d="M27 34V15h9v19M36 34V11h9v23M45 34V17h9v17" fill={C.putih} />
    <path d="M27 15h9v8h-9zM36 11h9v8h-9zM45 17h9v8h-9z" fill={C.oranye} />
    <rect x="20" y="30" width="42" height="52" rx="5" fill={C.putih} />
    <path d="M20 45h42v19H20z" fill={C.merahTua} />
    <circle cx="41" cy="54.500" r="5" fill={C.kuning} />
    <Larang />
  </Icon>
);

export const IconKebakaran: IconComponent = (p) => (
  <Icon bg={BG.oranye} label="Kebakaran" {...p}>
    <path d="M49 10c3 16 26 24 26 48 0 16-12 26-27 26S21 74 21 58c0-11 6-18 11-24 1 8 4 11 8 13-3-14 1-27 9-37z" fill={C.merah} />
    <path d="M48 34c3 12 18 18 18 32 0 11-8 18-18 18s-17-7-17-17c0-8 5-13 9-17 1 5 3 7 6 8-2-9-1-17 2-24z" fill={C.oranye} />
    <path d="M48 56c2 8 10 10 10 19 0 5-4 9-10 9s-10-4-10-9c0-7 7-10 10-19z" fill={C.kuning} />
  </Icon>
);

export const IconNonKebakaran: IconComponent = (p) => (
  <Icon bg={BG.hijau} label="ODNK non kebakaran" {...p}>
    <path d="M62 27c-18-4-27 9-13 17s29 7 24 22-47 19-52 5 17-18 33-9" fill="none" strokeWidth="15" />
    <path d="M62 27c-18-4-27 9-13 17s29 7 24 22-47 19-52 5 17-18 33-9" fill="none" stroke={C.emas} strokeWidth="10" />
    <path d="M62 27c-18-4-27 9-13 17s29 7 24 22-47 19-52 5" fill="none" stroke={C.coklat} strokeWidth="3" strokeDasharray="2 9" />
    <path d="M78 27l8 1m0 0l4-4m-4 4l4 4" fill="none" stroke={C.merah} />
    <ellipse cx="67" cy="26" rx="13" ry="10" fill={C.emas} />
    <circle cx="69" cy="23" r="2.5" fill={INK} stroke="none" />
  </Icon>
);

export const IconPiket: IconComponent = (p) => (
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

export const IconPKL: IconComponent = (p) => (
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

export const IconPatroli: IconComponent = (p) => (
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

export const IconUnjukRasa: IconComponent = (p) => (
  <Icon bg={BG.kuning} label="Pengamanan unjuk rasa" {...p}>
    <path d="M28 55l7 24h11l-7-24z" fill={C.abuTua} />
    <path d="M14 37h16v20H14q-4 0-4-4V41q0-4 4-4z" fill={C.putih} />
    <path d="M30 37l36-20v60L30 57z" fill={C.merah} />
    <rect x="64" y="13" width="9" height="68" rx="4" fill={C.kuning} />
    <path d="M80 34l8-5M81 47h9M80 60l8 5" fill="none" strokeWidth="4" />
  </Icon>
);

export const IconPengawalan: IconComponent = (p) => (
  <Icon bg={BG.biru} label="Pengawalan" {...p}>
    <path d="M48 11l31 11v22c0 20-13 33-31 40-18-7-31-20-31-40V22z" fill={C.biru} />
    <path d="M48 19l23 8v17c0 15-9 25-23 31-14-6-23-16-23-31V27z" fill={C.putih} />
    <path d="M48 30l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill={C.kuning} />
  </Icon>
);

export const IconAset: IconComponent = (p) => (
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

export const IconPemilu: IconComponent = (p) => (
  <Icon bg={BG.merah} label="Pengamanan pemilu" {...p}>
    <path d="M33 45V14h30v31" fill={C.putih} />
    <path d="M40 28l6 6 11-12" fill="none" stroke={C.hijau} strokeWidth="5" />
    <rect x="14" y="44" width="68" height="12" rx="3" fill={C.abu} />
    <path d="M31 49h34" strokeWidth="4" />
    <path d="M19 56h58v25H19z" fill={C.merah} />
    <path d="M36 68h24" stroke={C.putih} strokeWidth="5" />
  </Icon>
);

export const IconODGJ: IconComponent = (p) => (
  <Icon bg={BG.toska} label="Penanganan ODGJ" {...p}>
    <path d="M27 82V66C16 58 13 44 19 31c7-15 27-22 42-13 10 6 14 15 13 25l8 12-8 3v9q0 7-9 6h-7v9z" fill={C.kulit} />
    <path d="M45 52C25 40 28 25 37 25q6 0 8 7 2-7 8-7c9 0 12 15-8 27z" fill={C.merah} />
  </Icon>
);

export const IconAnjal: IconComponent = (p) => (
  <Icon bg={BG.ungu} label="Anak jalanan, gelandangan, dan pengemis" {...p}>
    <circle cx="48" cy="24" r="11" fill={C.kulit} />
    <path d="M37 22c0-15 22-15 22 0z" fill={C.ungu} />
    <path d="M30 60c0-30 36-30 36 0z" fill={C.ungu} />
    <path d="M12 68h13l14-6h18q6 4 0 8H45h16l17-9q8-1 5 6L64 81q-4 3-10 3H25l-13-2z" fill={C.kulit} />
  </Icon>
);

export const IconMiras: IconComponent = (p) => (
  <Icon bg={BG.pink} label="Operasi minuman keras" {...p}>
    <path d="M30 12h14v18q10 6 10 18v30q0 5-5 5H25q-5 0-5-5V48q0-12 10-18z" fill={C.hijau} />
    <rect x="29" y="9" width="16" height="9" rx="2" fill={C.kuning} />
    <rect x="20" y="50" width="34" height="20" fill={C.krem} />
    <path d="M28 60h18" stroke={C.coklat} strokeWidth="4" />
    <Larang />
  </Icon>
);

export const IconRumahKos: IconComponent = (p) => (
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

export const IconPelajar: IconComponent = (p) => (
  <Icon bg={BG.biru} label="Penertiban pelajar bolos" {...p}>
    <path d="M36 25v-7q0-8 12-8t12 8v7" fill="none" strokeWidth="4" />
    <rect x="21" y="22" width="54" height="60" rx="18" fill={C.merah} />
    <path d="M28 41h40" fill="none" />
    <rect x="30" y="52" width="36" height="23" rx="6" fill={C.biru} />
    <path d="M39 60h18" stroke={C.putih} strokeWidth="4" />
    <rect x="43" y="37" width="10" height="9" rx="2" fill={C.kuning} />
  </Icon>
);

export const IconHiburan: IconComponent = (p) => (
  <Icon bg={BG.ungu} label="Tempat hiburan malam" {...p}>
    <path d="M70 10a18 18 0 1016 26 15 15 0 01-16-26z" fill={C.kuning} />
    <path d="M36 68V30l32-7v38" fill="none" strokeWidth="6" />
    <path d="M36 40l32-7" fill="none" strokeWidth="6" />
    <ellipse cx="27" cy="70" rx="12" ry="10" fill={C.ungu} />
    <ellipse cx="59" cy="63" rx="12" ry="10" fill={C.ungu} />
  </Icon>
);

export const IconBangunanLiar: IconComponent = (p) => (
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

export const IconParkir: IconComponent = (p) => (
  <Icon bg={BG.biru} label="Penertiban parkir liar" {...p}>
    <path d="M42 58v24M30 82h24" fill="none" strokeWidth="5" />
    <rect x="17" y="12" width="50" height="50" rx="10" fill={C.biru} />
    <path d="M33 51V23h11a10 10 0 010 20H33" fill="none" stroke={C.putih} strokeWidth="7" />
    <Larang />
  </Icon>
);

export const IconAduan: IconComponent = (p) => (
  <Icon bg={BG.pink} label="Aduan masyarakat" {...p}>
    <path d="M18 14h54q8 0 8 8v30q0 8-8 8H42L22 78l4-18h-8q-8 0-8-8V22q0-8 8-8z" fill={C.putih} />
    <path d="M45 24v17" stroke={C.merah} strokeWidth="8" />
    <circle cx="45" cy="50" r="4.5" fill={C.merah} stroke="none" />
  </Icon>
);

export const IconBencana: IconComponent = (p) => (
  <Icon bg={BG.toska} label="Deteksi dini bencana" {...p}>
    <path d="M25 37h46v30H25z" fill={C.krem} />
    <path d="M16 40L48 13l32 27z" fill={C.merah} />
    <path d="M33 45h11v11H33zM53 45h11v11H53z" fill={C.biruMuda} />
    <path d="M10 63q10-8 19 0t19 0 19 0 19 0v16q0 5-5 5H15q-5 0-5-5z" fill={C.biru} />
    <path d="M20 74q7-5 14 0t14 0 14 0 14 0" fill="none" stroke={C.putih} strokeWidth="3" />
  </Icon>
);

export const IconPedestrian: IconComponent = (p) => (
  <Icon bg={BG.abu} label="Satgas pedestrian" {...p}>
    <path d="M24 14h48l14 68H10z" fill={C.abu} />
    <path d="M22 66h52M18 76h60" fill="none" stroke={C.putih} strokeWidth="5" />
    <circle cx="50" cy="21" r="8" fill={C.kulit} />
    <path d="M46 34L37 46M50 34l13 11M45 54l-9 22M47 54l13 9 3 14" fill="none" strokeWidth="7" />
    <path d="M42 32q8-5 13 2l-5 23-10-3z" fill={C.biru} />
  </Icon>
);

export const IconPoskamling: IconComponent = (p) => (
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

export const IconPosyandu: IconComponent = (p) => (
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

export const IconPelayanan: IconComponent = (p) => (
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

export const IconLainnya: IconComponent = (p) => (
  <Icon bg={BG.abu} label="Lainnya" {...p}>
    <rect x="17" y="15" width="27" height="27" rx="8" fill={C.biru} />
    <rect x="52" y="15" width="27" height="27" rx="8" fill={C.kuning} />
    <rect x="17" y="50" width="27" height="27" rx="8" fill={C.hijau} />
    <circle cx="65.5" cy="63.5" r="13.5" fill={C.putih} />
    <path d="M65.5 57v13M59 63.5h13" fill="none" strokeWidth="4" />
  </Icon>
);

/* ---------- kategori baru per bidang ---------- */

export const IconRumah: IconComponent = (p) => (
  <Icon bg={BG.merah} label="Kebakaran Rumah" {...p}>
    <rect x="20" y="42" width="52" height="39" rx="2" fill={C.krem} /><path d="M12 45L46 16l34 29z" fill={C.abuTua} /><g transform="translate(48 60) scale(1)"><path d="M2-20C4-8 16-4 16 8a16 16 0 01-32 0c0-8 4-11 7-15 1 5 3 6 5 7-3-8 0-15 6-20z" fill={C.oranye} /><path d="M0 2c2 6 8 8 8 13a8 8 0 01-16 0c0-5 5-7 8-13z" fill={C.kuning} /></g>
  </Icon>
);

export const IconKarhutla: IconComponent = (p) => (
  <Icon bg={BG.oranye} label="Kebakaran Hutan & Lahan" {...p}>
    <path d="M30 12L12 44h9L9 64h42L39 44h9z" fill={C.hijau} /><path d="M30 64v17" fill="none" strokeWidth="5" /><g transform="translate(64 58) scale(1.3)"><path d="M2-20C4-8 16-4 16 8a16 16 0 01-32 0c0-8 4-11 7-15 1 5 3 6 5 7-3-8 0-15 6-20z" fill={C.oranye} /><path d="M0 2c2 6 8 8 8 13a8 8 0 01-16 0c0-5 5-7 8-13z" fill={C.kuning} /></g>
  </Icon>
);

export const IconMobilTerbakar: IconComponent = (p) => (
  <Icon bg={BG.merah} label="Kebakaran Kendaraan" {...p}>
    <path d="M10 70V56l12-4 10-14h22l12 14 12 4v14z" fill={C.biru} /><circle cx="28" cy="71" r="9" fill={INK} /><circle cx="66" cy="71" r="9" fill={INK} /><g transform="translate(48 30) scale(1)"><path d="M2-20C4-8 16-4 16 8a16 16 0 01-32 0c0-8 4-11 7-15 1 5 3 6 5 7-3-8 0-15 6-20z" fill={C.oranye} /><path d="M0 2c2 6 8 8 8 13a8 8 0 01-16 0c0-5 5-7 8-13z" fill={C.kuning} /></g>
  </Icon>
);

export const IconListrik: IconComponent = (p) => (
  <Icon bg={BG.kuning} label="Korsleting Listrik" {...p}>
    <rect x="24" y="16" width="48" height="62" rx="9" fill={C.putih} /><path d="M52 22L32 51h14l-4 23 22-32H50z" fill={C.kuning} />
  </Icon>
);

export const IconGas: IconComponent = (p) => (
  <Icon bg={BG.hijau} label="Kebocoran Gas" {...p}>
    <rect x="38" y="14" width="20" height="12" rx="4" fill={C.abuTua} /><rect x="22" y="26" width="52" height="54" rx="20" fill={C.hijau} /><path d="M36 46q6-6 12 0t12 0M36 60q6-6 12 0t12 0" fill="none" stroke={C.putih} strokeWidth="4" />
  </Icon>
);

export const IconTolong: IconComponent = (p) => (
  <Icon bg={BG.merah} label="Pertolongan Manusia" {...p}>
    <path d="M48 80C20 62 12 49 12 35c0-22 28-26 36-8 8-18 36-14 36 8 0 14-8 27-36 45z" fill={C.merah} /><path d="M48 34v26M35 47h26" fill="none" stroke={C.putih} strokeWidth="10" />
  </Icon>
);

export const IconKucing: IconComponent = (p) => (
  <Icon bg={BG.toska} label="Evakuasi Kucing" {...p}>
    <path d="M22 46V14l16 12h20l16-12v32c0 40-52 40-52 0z" fill={C.oranye} /><circle cx="37" cy="44" r="3" fill={INK} /><circle cx="59" cy="44" r="3" fill={INK} /><path d="M44 55h8l-4 5z" fill={C.merah} /><path d="M14 52l18 4M14 66l19-4M82 52l-18 4M82 66l-19-4" fill="none" strokeWidth="2.5" />
  </Icon>
);

export const IconTawon: IconComponent = (p) => (
  <Icon bg={BG.kuning} label="Evakuasi Sarang Tawon" {...p}>
    <circle cx="36" cy="30" r="14" fill={C.biruMuda} /><circle cx="60" cy="30" r="14" fill={C.biruMuda} /><ellipse cx="48" cy="56" rx="21" ry="26" fill={C.kuning} /><path d="M29 49h38M28 63h40" fill="none" strokeWidth="7" /><path d="M42 31l-6-16M54 31l6-16" fill="none" strokeWidth="3" />
  </Icon>
);

export const IconBuaya: IconComponent = (p) => (
  <Icon bg={BG.hijau} label="Evakuasi Buaya / Biawak" {...p}>
    <path d="M10 52l8-12h20q8-14 18 0l28 8v10l-20 2 4 14H56l-6-12H36l-6 12H18l4-16z" fill={C.hijau} /><circle cx="24" cy="42" r="5" fill={C.kuning} /><path d="M12 53h22" fill="none" strokeWidth="2.5" />
  </Icon>
);

export const IconCincin: IconComponent = (p) => (
  <Icon bg={BG.ungu} label="Pelepasan Cincin" {...p}>
    <circle cx="42" cy="54" r="24" fill="none" stroke={INK} strokeWidth="14" /><circle cx="42" cy="54" r="24" fill="none" stroke={C.kuning} strokeWidth="9" /><path d="M56 40L82 14M60 22l22 22" fill="none" strokeWidth="6" />
  </Icon>
);

export const IconSumur: IconComponent = (p) => (
  <Icon bg={BG.abu} label="Evakuasi dari Sumur" {...p}>
    <path d="M16 36L48 12l32 24z" fill={C.coklat} /><path d="M24 36v24M72 36v24" fill="none" strokeWidth="5" /><path d="M48 36v18" fill="none" strokeWidth="2.5" /><rect x="40" y="48" width="16" height="13" rx="4" fill={C.kuning} /><rect x="16" y="60" width="64" height="22" rx="4" fill={C.abu} /><path d="M36 60v11M60 60v11M48 71v11M16 71h64" fill="none" strokeWidth="2.5" />
  </Icon>
);

export const IconPohon: IconComponent = (p) => (
  <Icon bg={BG.hijau} label="Pohon Tumbang" {...p}>
    <g transform="rotate(62 48 56)"><rect x="41" y="44" width="14" height="44" rx="4" fill={C.coklat} /><circle cx="48" cy="30" r="23" fill={C.hijau} /></g><path d="M10 80h76" fill="none" strokeWidth="5" />
  </Icon>
);

export const IconLaka: IconComponent = (p) => (
  <Icon bg={BG.oranye} label="Kecelakaan Lalu Lintas" {...p}>
    <path d="M8 68V54l10-12h16l6 14 4 12z" fill={C.biru} /><path d="M88 68V54l-10-12H62l-6 14-4 12z" fill={C.merah} /><circle cx="22" cy="70" r="8" fill={INK} /><circle cx="74" cy="70" r="8" fill={INK} /><path d="M48 8l4 13 13-6-7 12 11 7-14 1-7 11-5-13-14 2 10-10-8-12 13 4z" fill={C.kuning} />
  </Icon>
);

export const IconBanjir: IconComponent = (p) => (
  <Icon bg={BG.biru} label="Evakuasi Banjir" {...p}>
    <circle cx="36" cy="28" r="9" fill={C.kulit} /><path d="M26 26c0-14 20-14 20 0z" fill={C.merah} /><path d="M20 66c0-34 32-34 32 0z" fill={C.oranye} /><circle cx="62" cy="36" r="9" fill={C.kulit} /><path d="M52 34c0-14 20-14 20 0z" fill={C.biru} /><path d="M46 74c0-34 32-34 32 0z" fill={C.kuning} /><path d="M12 58h72l-12 18H24z" fill={C.merah} /><path d="M10 72q10-8 19 0t19 0 19 0 19 0v8H10z" fill={C.biru} />
  </Icon>
);

export const IconTenggelam: IconComponent = (p) => (
  <Icon bg={BG.toska} label="Pencarian Orang Tenggelam" {...p}>
    <circle cx="48" cy="40" r="24" fill="none" stroke={INK} strokeWidth="18" /><circle cx="48" cy="40" r="24" fill="none" stroke={C.putih} strokeWidth="13" /><circle cx="48" cy="40" r="24" fill="none" stroke={C.merah} strokeWidth="13" strokeDasharray="19 18.7" /><path d="M10 66q10-8 19 0t19 0 19 0 19 0v14H10z" fill={C.biru} />
  </Icon>
);

export const IconKunci: IconComponent = (p) => (
  <Icon bg={BG.kuning} label="Buka Pintu Terkunci" {...p}>
    <rect x="18" y="12" width="44" height="70" rx="4" fill={C.coklat} /><circle cx="51" cy="48" r="4" fill={C.kuning} /><circle cx="68" cy="44" r="13" fill={C.kuning} /><circle cx="68" cy="41" r="4" fill={C.putih} /><path d="M68 57v23M68 70h9M68 79h7" fill="none" strokeWidth="6" />
  </Icon>
);

export const IconApar: IconComponent = (p) => (
  <Icon bg={BG.merah} label="Sosialisasi APAR" {...p}>
    <rect x="30" y="30" width="30" height="52" rx="11" fill={C.merah} /><rect x="38" y="18" width="14" height="13" rx="4" fill={C.abu} /><path d="M38 20H26M52 22q22 0 18 36" fill="none" strokeWidth="4" /><rect x="36" y="48" width="18" height="14" rx="4" fill={C.putih} />
  </Icon>
);

export const IconHydrant: IconComponent = (p) => (
  <Icon bg={BG.biru} label="Inspeksi Hydrant" {...p}>
    <rect x="32" y="30" width="32" height="50" rx="4" fill={C.merah} /><path d="M32 32c0-28 32-28 32 0z" fill={C.merah} /><rect x="20" y="44" width="12" height="16" rx="4" fill={C.kuning} /><rect x="64" y="44" width="12" height="16" rx="4" fill={C.kuning} /><circle cx="48" cy="52" r="9" fill={C.abu} /><rect x="26" y="76" width="44" height="8" rx="4" fill={C.abuTua} />
  </Icon>
);

export const IconBalap: IconComponent = (p) => (
  <Icon bg={BG.abu} label="Balap Liar" {...p}>
    <circle cx="24" cy="66" r="15" fill={INK} /><circle cx="72" cy="66" r="15" fill={INK} /><circle cx="24" cy="66" r="5" fill={C.abu} /><circle cx="72" cy="66" r="5" fill={C.abu} /><path d="M22 58l14-18h20l8 8 12-2-6 14-12 8H40z" fill={C.merah} /><path d="M60 46l-4-18h-10" fill="none" strokeWidth="4" /><path d="M8 26h22M12 38h14" fill="none" strokeWidth="4" />
  </Icon>
);

export const IconTernak: IconComponent = (p) => (
  <Icon bg={BG.hijau} label="Hewan Ternak Liar" {...p}>
    <path d="M24 38L6 30q2 18 20 19M72 38l18-8q-2 18-20 19" fill={C.coklat} /><path d="M26 26q22-16 44 0l-5 40q-17 20-34 0z" fill={C.krem} /><ellipse cx="48" cy="66" rx="18" ry="13" fill={C.kulit} /><circle cx="38" cy="42" r="3" fill={INK} /><circle cx="58" cy="42" r="3" fill={INK} /><circle cx="42" cy="66" r="3" fill={INK} /><circle cx="54" cy="66" r="3" fill={INK} />
  </Icon>
);

export const IconBising: IconComponent = (p) => (
  <Icon bg={BG.ungu} label="Gangguan Kebisingan" {...p}>
    <path d="M14 38h16l24-20v60L30 58H14z" fill={C.ungu} /><path d="M64 36q10 12 0 24M73 27q19 21 0 42" fill="none" strokeWidth="5" />
  </Icon>
);

export const IconRonda: IconComponent = (p) => (
  <Icon bg={BG.ungu} label="Ronda Malam" {...p}>
    <path d="M70 8a14 14 0 1012 21 12 12 0 01-12-21z" fill={C.kuning} /><path d="M50 44l36-10v36L50 56z" fill={C.kuning} /><rect x="12" y="40" width="26" height="22" rx="4" fill={C.abuTua} /><path d="M38 42l14-6v30l-14-6z" fill={C.abu} /><path d="M20 50h10" fill="none" strokeWidth="4" />
  </Icon>
);

export const IconLatihLinmas: IconComponent = (p) => (
  <Icon bg={BG.zaitun} label="Pelatihan Linmas" {...p}>
    <circle cx="26" cy="38" r="9" fill={C.kulit} /><path d="M16 36c0-14 20-14 20 0z" fill={C.khaki} /><path d="M10 76c0-34 32-34 32 0z" fill={C.khaki} /><circle cx="70" cy="38" r="9" fill={C.kulit} /><path d="M60 36c0-14 20-14 20 0z" fill={C.khaki} /><path d="M54 76c0-34 32-34 32 0z" fill={C.khaki} /><circle cx="48" cy="26" r="9" fill={C.kulit} /><path d="M38 24c0-14 20-14 20 0z" fill={C.hijau} /><path d="M32 64c0-34 32-34 32 0z" fill={C.hijau} />
  </Icon>
);

export const IconAmanWarga: IconComponent = (p) => (
  <Icon bg={BG.hijau} label="Pengamanan Kegiatan Warga" {...p}>
    <path d="M48 14l30 11v20c0 19-13 31-30 37-17-6-30-18-30-37V25z" fill={C.hijau} /><circle cx="48" cy="40" r="9" fill={C.kulit} /><path d="M38 38c0-14 20-14 20 0z" fill={C.hijau} /><path d="M32 78c0-34 32-34 32 0z" fill={C.putih} />
  </Icon>
);

export const IconDapurUmum: IconComponent = (p) => (
  <Icon bg={BG.oranye} label="Dapur Umum" {...p}>
    <path d="M36 26q-6-6 0-14M50 26q-6-6 0-14M64 26q-6-6 0-14" fill="none" strokeWidth="3" /><path d="M20 40h56v30q0 12-12 12H32q-12 0-12-12z" fill={C.abu} /><rect x="16" y="33" width="64" height="10" rx="4" fill={C.abuTua} /><path d="M20 52h-9M76 52h9" fill="none" strokeWidth="5" />
  </Icon>
);

export const IconTeguran: IconComponent = (p) => (
  <Icon bg={BG.kuning} label="Surat Teguran" {...p}>
    <rect x="22" y="13" width="50" height="68" rx="6" fill={C.putih} /><path d="M32 30h30M32 42h30M32 54h18" fill="none" stroke={C.abuTua} strokeWidth="4" /><Lencana warna={C.kuning}><path d="M69 59v9M69 75v.5" fill="none" strokeWidth="5" /></Lencana>
  </Icon>
);

export const IconSegel: IconComponent = (p) => (
  <Icon bg={BG.merah} label="Penyegelan" {...p}>
    <rect x="20" y="42" width="52" height="39" rx="2" fill={C.krem} /><path d="M12 45L46 16l34 29z" fill={C.merah} /><g transform="rotate(-18 48 60)"><rect x="8" y="52" width="80" height="17" rx="2" fill={C.kuning} /><path d="M20 53l-8 15M42 53l-8 15M64 53l-8 15M84 53l-8 15" fill="none" strokeWidth="4" /></g>
  </Icon>
);

export const IconSidang: IconComponent = (p) => (
  <Icon bg={BG.abu} label="Sidang Tipiring" {...p}>
    <g transform="rotate(-40 46 34)"><rect x="30" y="22" width="34" height="22" rx="4" fill={C.coklat} /><rect x="43" y="44" width="8" height="34" rx="4" fill={C.coklat} /></g><rect x="34" y="72" width="48" height="11" rx="4" fill={C.abuTua} />
  </Icon>
);

export const IconPerizinan: IconComponent = (p) => (
  <Icon bg={BG.hijau} label="Pemeriksaan Perizinan" {...p}>
    <rect x="22" y="13" width="50" height="68" rx="6" fill={C.putih} /><path d="M32 30h30M32 42h30M32 54h18" fill="none" stroke={C.abuTua} strokeWidth="4" /><Lencana warna={C.hijau}><path d="M62 67l5 5 9-10" fill="none" stroke={C.putih} strokeWidth="5" /></Lencana>
  </Icon>
);

export const IconSosper: IconComponent = (p) => (
  <Icon bg={BG.biru} label="Sosialisasi Perda" {...p}>
    <path d="M48 24q-18-12-36-4v54q18-8 36 4 18-12 36-4V20q-18-8-36 4z" fill={C.putih} /><path d="M48 24v54M22 36h16M22 48h16M58 36h16M58 48h16" fill="none" strokeWidth="3" />
  </Icon>
);

export const IconPPNS: IconComponent = (p) => (
  <Icon bg={BG.ungu} label="Penyidikan PPNS" {...p}>
    <rect x="22" y="13" width="50" height="68" rx="6" fill={C.putih} /><path d="M32 30h30M32 42h30M32 54h18" fill="none" stroke={C.abuTua} strokeWidth="4" /><circle cx="60" cy="56" r="17" fill={C.biruMuda} /><path d="M72 69l13 13" fill="none" strokeWidth="8" />
  </Icon>
);

export const IconApel: IconComponent = (p) => (
  <Icon bg={BG.zaitun} label="Apel Pasukan" {...p}>
    <path d="M22 10v72" fill="none" strokeWidth="4" /><rect x="24" y="12" width="46" height="28" rx="1" fill={C.putih} /><rect x="24" y="12" width="46" height="14" rx="1" fill={C.merah} /><circle cx="56" cy="52" r="9" fill={C.kulit} /><path d="M46 50c0-14 20-14 20 0z" fill={C.khaki} /><path d="M40 90c0-34 32-34 32 0z" fill={C.khaki} />
  </Icon>
);

export const IconRapat: IconComponent = (p) => (
  <Icon bg={BG.biru} label="Rapat Koordinasi" {...p}>
    <circle cx="24" cy="24" r="9" fill={C.kulit} /><path d="M14 22c0-14 20-14 20 0z" fill={INK} /><path d="M8 62c0-34 32-34 32 0z" fill={C.biru} /><circle cx="72" cy="24" r="9" fill={C.kulit} /><path d="M62 22c0-14 20-14 20 0z" fill={INK} /><path d="M56 62c0-34 32-34 32 0z" fill={C.hijau} /><circle cx="48" cy="20" r="9" fill={C.kulit} /><path d="M38 18c0-14 20-14 20 0z" fill={INK} /><path d="M32 58c0-34 32-34 32 0z" fill={C.oranye} /><rect x="10" y="56" width="76" height="14" rx="4" fill={C.coklat} /><path d="M22 70v12M74 70v12" fill="none" strokeWidth="5" />
  </Icon>
);

/* ---------- Daftar dan tampilan ---------- */
const LOGO_SATPOL = "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%22522 124 956 1252%22 width=%22956%22 height=%221252%22%3E%3Cg id=%22perisai%22%3E%3Cpath d=%22M651,124H1349C1355,195 1408,250 1478,252V1192C1340,1315 1175,1376 1000,1376C825,1376 660,1315 522,1192V252C592,250 645,195 651,124Z%22 fill=%22%23000000%22/%3E%3Cpath d=%22M668,142H1332C1342,208 1394,260 1460,270V1180C1330,1292 1170,1353 1000,1353C830,1353 670,1292 540,1180V270C606,260 658,208 668,142Z%22 fill=%22%230D0D8C%22/%3E%3C/g%3E%3Cg id=%22kemudi%22%3E%3Cg transform=%22translate(1000 623) rotate(0)%22%3E%3Cpath d=%22M-8,-384C-8,-387 -11,-390 -14,-391C-23,-401 -19,-419 0,-419C19,-419 23,-401 14,-391C11,-390 8,-387 8,-384Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-23,-338L-17,-384H17L23,-338Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-246L-14,-208C-3,-200 -9,-187 -26,-189V-140H26V-189C9,-187 3,-200 14,-208L17,-246Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(1000 623) rotate(45)%22%3E%3Cpath d=%22M-8,-384C-8,-387 -11,-390 -14,-391C-23,-401 -19,-419 0,-419C19,-419 23,-401 14,-391C11,-390 8,-387 8,-384Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-23,-338L-17,-384H17L23,-338Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-246L-14,-208C-3,-200 -9,-187 -26,-189V-140H26V-189C9,-187 3,-200 14,-208L17,-246Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(1000 623) rotate(90)%22%3E%3Cpath d=%22M-8,-384C-8,-387 -11,-390 -14,-391C-23,-401 -19,-419 0,-419C19,-419 23,-401 14,-391C11,-390 8,-387 8,-384Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-23,-338L-17,-384H17L23,-338Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-246L-14,-208C-3,-200 -9,-187 -26,-189V-140H26V-189C9,-187 3,-200 14,-208L17,-246Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(1000 623) rotate(135)%22%3E%3Cpath d=%22M-8,-384C-8,-387 -11,-390 -14,-391C-23,-401 -19,-419 0,-419C19,-419 23,-401 14,-391C11,-390 8,-387 8,-384Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-23,-338L-17,-384H17L23,-338Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-246L-14,-208C-3,-200 -9,-187 -26,-189V-140H26V-189C9,-187 3,-200 14,-208L17,-246Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(1000 623) rotate(180)%22%3E%3Cpath d=%22M-8,-384C-8,-387 -11,-390 -14,-391C-23,-401 -19,-419 0,-419C19,-419 23,-401 14,-391C11,-390 8,-387 8,-384Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-23,-338L-17,-384H17L23,-338Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-246L-14,-208C-3,-200 -9,-187 -26,-189V-140H26V-189C9,-187 3,-200 14,-208L17,-246Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(1000 623) rotate(225)%22%3E%3Cpath d=%22M-8,-384C-8,-387 -11,-390 -14,-391C-23,-401 -19,-419 0,-419C19,-419 23,-401 14,-391C11,-390 8,-387 8,-384Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-23,-338L-17,-384H17L23,-338Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-246L-14,-208C-3,-200 -9,-187 -26,-189V-140H26V-189C9,-187 3,-200 14,-208L17,-246Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(1000 623) rotate(270)%22%3E%3Cpath d=%22M-8,-384C-8,-387 -11,-390 -14,-391C-23,-401 -19,-419 0,-419C19,-419 23,-401 14,-391C11,-390 8,-387 8,-384Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-23,-338L-17,-384H17L23,-338Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-246L-14,-208C-3,-200 -9,-187 -26,-189V-140H26V-189C9,-187 3,-200 14,-208L17,-246Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(1000 623) rotate(315)%22%3E%3Cpath d=%22M-8,-384C-8,-387 -11,-390 -14,-391C-23,-401 -19,-419 0,-419C19,-419 23,-401 14,-391C11,-390 8,-387 8,-384Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-23,-338L-17,-384H17L23,-338Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-246L-14,-208C-3,-200 -9,-187 -26,-189V-140H26V-189C9,-187 3,-200 14,-208L17,-246Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cpath d=%22M658,623a342,342 0 1,0 684,0a342,342 0 1,0 -684,0ZM756,623a244,244 0 1,1 488,0a244,244 0 1,1 -488,0Z%22 fill=%22%23FFFFFF%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22 fill-rule=%22evenodd%22/%3E%3C/g%3E%3Cg id=%22bunga%22%3E%3Cpath d=%22M0,0L-80,-112C-92,-132 -83,-150 -58,-159C-40,-165 -18,-169 0,-188C18,-169 40,-165 58,-159C83,-150 92,-132 80,-112Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22 transform=%22translate(1000 623) rotate(0)%22/%3E%3Cpath d=%22M0,0L-80,-112C-92,-132 -83,-150 -58,-159C-40,-165 -18,-169 0,-188C18,-169 40,-165 58,-159C83,-150 92,-132 80,-112Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22 transform=%22translate(1000 623) rotate(72)%22/%3E%3Cpath d=%22M0,0L-80,-112C-92,-132 -83,-150 -58,-159C-40,-165 -18,-169 0,-188C18,-169 40,-165 58,-159C83,-150 92,-132 80,-112Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22 transform=%22translate(1000 623) rotate(144)%22/%3E%3Cpath d=%22M0,0L-80,-112C-92,-132 -83,-150 -58,-159C-40,-165 -18,-169 0,-188C18,-169 40,-165 58,-159C83,-150 92,-132 80,-112Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22 transform=%22translate(1000 623) rotate(216)%22/%3E%3Cpath d=%22M0,0L-80,-112C-92,-132 -83,-150 -58,-159C-40,-165 -18,-169 0,-188C18,-169 40,-165 58,-159C83,-150 92,-132 80,-112Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22 transform=%22translate(1000 623) rotate(288)%22/%3E%3Ccircle cx=%221000%22 cy=%22623%22 r=%2247%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%225%22/%3E%3Ccircle cx=%221000%22 cy=%22623%22 r=%2227%22 fill=%22%23000000%22 stroke=%22%23FF0000%22 stroke-width=%224%22/%3E%3C/g%3E%3Cg id=%22kapas%22%3E%3Cpath d=%22M712,590C703,650 712,697 736,740C790,840 885,915 1000,915%22 fill=%22none%22 stroke=%22%23009933%22 stroke-width=%226%22 stroke-linejoin=%22round%22/%3E%3Cg transform=%22translate(683 612) rotate(22)%22%3E%3Cpath d=%22M-21,0C-10,-13 9,-13 21,0C9,13 -10,13 -21,0Z%22 fill=%22%23009933%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-21,0H14M-9,0l8,-5M-9,0l8,5M1,0l8,-5M1,0l8,5%22 fill=%22none%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(726 634) rotate(-45)%22%3E%3Cpath d=%22M-21,0C-10,-13 9,-13 21,0C9,13 -10,13 -21,0Z%22 fill=%22%23009933%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-21,0H14M-9,0l8,-5M-9,0l8,5M1,0l8,-5M1,0l8,5%22 fill=%22none%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(694 687) rotate(22)%22%3E%3Cpath d=%22M-21,0C-10,-13 9,-13 21,0C9,13 -10,13 -21,0Z%22 fill=%22%23009933%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-21,0H14M-9,0l8,-5M-9,0l8,5M1,0l8,-5M1,0l8,5%22 fill=%22none%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(750 722) rotate(-35)%22%3E%3Cpath d=%22M-21,0C-10,-13 9,-13 21,0C9,13 -10,13 -21,0Z%22 fill=%22%23009933%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-21,0H14M-9,0l8,-5M-9,0l8,5M1,0l8,-5M1,0l8,5%22 fill=%22none%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(724 773) rotate(8)%22%3E%3Cpath d=%22M-21,0C-10,-13 9,-13 21,0C9,13 -10,13 -21,0Z%22 fill=%22%23009933%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-21,0H14M-9,0l8,-5M-9,0l8,5M1,0l8,-5M1,0l8,5%22 fill=%22none%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(789 792) rotate(-55)%22%3E%3Cpath d=%22M-21,0C-10,-13 9,-13 21,0C9,13 -10,13 -21,0Z%22 fill=%22%23009933%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-21,0H14M-9,0l8,-5M-9,0l8,5M1,0l8,-5M1,0l8,5%22 fill=%22none%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(779 848) rotate(-18)%22%3E%3Cpath d=%22M-21,0C-10,-13 9,-13 21,0C9,13 -10,13 -21,0Z%22 fill=%22%23009933%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-21,0H14M-9,0l8,-5M-9,0l8,5M1,0l8,-5M1,0l8,5%22 fill=%22none%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(843 841) rotate(-70)%22%3E%3Cpath d=%22M-21,0C-10,-13 9,-13 21,0C9,13 -10,13 -21,0Z%22 fill=%22%23009933%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-21,0H14M-9,0l8,-5M-9,0l8,5M1,0l8,-5M1,0l8,5%22 fill=%22none%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(849 903) rotate(-28)%22%3E%3Cpath d=%22M-21,0C-10,-13 9,-13 21,0C9,13 -10,13 -21,0Z%22 fill=%22%23009933%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-21,0H14M-9,0l8,-5M-9,0l8,5M1,0l8,-5M1,0l8,5%22 fill=%22none%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(912 877) rotate(82)%22%3E%3Cpath d=%22M-21,0C-10,-13 9,-13 21,0C9,13 -10,13 -21,0Z%22 fill=%22%23009933%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-21,0H14M-9,0l8,-5M-9,0l8,5M1,0l8,-5M1,0l8,5%22 fill=%22none%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22translate(713 578) rotate(0)%22%3E%3Cpath d=%22M0,15V23%22 fill=%22none%22 stroke=%22%23009933%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-14,-3C-17,-11 -9,-15 -6,-13C-6,-21 6,-21 6,-13C9,-15 17,-11 14,-3Z%22 fill=%22%23FFFFFF%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-6C-10,-5 -5,-1 0,-6C5,-1 10,-5 17,-6C13,-2 17,5 11,11C6,17 -6,17 -11,11C-17,5 -13,-2 -17,-6Z%22 fill=%22%23009933%22/%3E%3C/g%3E%3Cg transform=%22translate(687 649) rotate(-60)%22%3E%3Cpath d=%22M0,15V23%22 fill=%22none%22 stroke=%22%23009933%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-14,-3C-17,-11 -9,-15 -6,-13C-6,-21 6,-21 6,-13C9,-15 17,-11 14,-3Z%22 fill=%22%23FFFFFF%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-6C-10,-5 -5,-1 0,-6C5,-1 10,-5 17,-6C13,-2 17,5 11,11C6,17 -6,17 -11,11C-17,5 -13,-2 -17,-6Z%22 fill=%22%23009933%22/%3E%3C/g%3E%3Cg transform=%22translate(739 686) rotate(35)%22%3E%3Cpath d=%22M0,15V23%22 fill=%22none%22 stroke=%22%23009933%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-14,-3C-17,-11 -9,-15 -6,-13C-6,-21 6,-21 6,-13C9,-15 17,-11 14,-3Z%22 fill=%22%23FFFFFF%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-6C-10,-5 -5,-1 0,-6C5,-1 10,-5 17,-6C13,-2 17,5 11,11C6,17 -6,17 -11,11C-17,5 -13,-2 -17,-6Z%22 fill=%22%23009933%22/%3E%3C/g%3E%3Cg transform=%22translate(708 731) rotate(-65)%22%3E%3Cpath d=%22M0,15V23%22 fill=%22none%22 stroke=%22%23009933%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-14,-3C-17,-11 -9,-15 -6,-13C-6,-21 6,-21 6,-13C9,-15 17,-11 14,-3Z%22 fill=%22%23FFFFFF%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-6C-10,-5 -5,-1 0,-6C5,-1 10,-5 17,-6C13,-2 17,5 11,11C6,17 -6,17 -11,11C-17,5 -13,-2 -17,-6Z%22 fill=%22%23009933%22/%3E%3C/g%3E%3Cg transform=%22translate(766 756) rotate(20)%22%3E%3Cpath d=%22M0,15V23%22 fill=%22none%22 stroke=%22%23009933%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-14,-3C-17,-11 -9,-15 -6,-13C-6,-21 6,-21 6,-13C9,-15 17,-11 14,-3Z%22 fill=%22%23FFFFFF%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-6C-10,-5 -5,-1 0,-6C5,-1 10,-5 17,-6C13,-2 17,5 11,11C6,17 -6,17 -11,11C-17,5 -13,-2 -17,-6Z%22 fill=%22%23009933%22/%3E%3C/g%3E%3Cg transform=%22translate(749 808) rotate(-65)%22%3E%3Cpath d=%22M0,15V23%22 fill=%22none%22 stroke=%22%23009933%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-14,-3C-17,-11 -9,-15 -6,-13C-6,-21 6,-21 6,-13C9,-15 17,-11 14,-3Z%22 fill=%22%23FFFFFF%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-6C-10,-5 -5,-1 0,-6C5,-1 10,-5 17,-6C13,-2 17,5 11,11C6,17 -6,17 -11,11C-17,5 -13,-2 -17,-6Z%22 fill=%22%23009933%22/%3E%3C/g%3E%3Cg transform=%22translate(811 816) rotate(0)%22%3E%3Cpath d=%22M0,15V23%22 fill=%22none%22 stroke=%22%23009933%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-14,-3C-17,-11 -9,-15 -6,-13C-6,-21 6,-21 6,-13C9,-15 17,-11 14,-3Z%22 fill=%22%23FFFFFF%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-6C-10,-5 -5,-1 0,-6C5,-1 10,-5 17,-6C13,-2 17,5 11,11C6,17 -6,17 -11,11C-17,5 -13,-2 -17,-6Z%22 fill=%22%23009933%22/%3E%3C/g%3E%3Cg transform=%22translate(810 872) rotate(-75)%22%3E%3Cpath d=%22M0,15V23%22 fill=%22none%22 stroke=%22%23009933%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-14,-3C-17,-11 -9,-15 -6,-13C-6,-21 6,-21 6,-13C9,-15 17,-11 14,-3Z%22 fill=%22%23FFFFFF%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-6C-10,-5 -5,-1 0,-6C5,-1 10,-5 17,-6C13,-2 17,5 11,11C6,17 -6,17 -11,11C-17,5 -13,-2 -17,-6Z%22 fill=%22%23009933%22/%3E%3C/g%3E%3Cg transform=%22translate(872 862) rotate(0)%22%3E%3Cpath d=%22M0,15V23%22 fill=%22none%22 stroke=%22%23009933%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-14,-3C-17,-11 -9,-15 -6,-13C-6,-21 6,-21 6,-13C9,-15 17,-11 14,-3Z%22 fill=%22%23FFFFFF%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-6C-10,-5 -5,-1 0,-6C5,-1 10,-5 17,-6C13,-2 17,5 11,11C6,17 -6,17 -11,11C-17,5 -13,-2 -17,-6Z%22 fill=%22%23009933%22/%3E%3C/g%3E%3Cg transform=%22translate(890 914) rotate(-90)%22%3E%3Cpath d=%22M0,15V23%22 fill=%22none%22 stroke=%22%23009933%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-14,-3C-17,-11 -9,-15 -6,-13C-6,-21 6,-21 6,-13C9,-15 17,-11 14,-3Z%22 fill=%22%23FFFFFF%22 stroke=%22%23000000%22 stroke-width=%221.2%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M-17,-6C-10,-5 -5,-1 0,-6C5,-1 10,-5 17,-6C13,-2 17,5 11,11C6,17 -6,17 -11,11C-17,5 -13,-2 -17,-6Z%22 fill=%22%23009933%22/%3E%3C/g%3E%3C/g%3E%3Cg id=%22padi%22%3E%3Cpath d=%22M1000,915C1100,915 1180,865 1232,795C1282,725 1298,645 1285,566%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M1289,604.9Q1288.6,596.9 1288.3,596.7%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.1, -7.3 23.7, -7.3 36.4,0C23.7,7.3 9.1,7.3 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1288.3 596.7) rotate(-98.9)%22/%3E%3Cpath d=%22M1289.3,621.6Q1289.3,613.6 1281.7,614%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.3, -7.4 24.1, -7.4 37,0C24.1,7.4 9.3,7.4 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1281.7 614.0) rotate(-133.9)%22/%3E%3Cpath d=%22M1289.2,624.8Q1289.3,616.8 1294.7,616.7%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.1, -7.3 23.6, -7.3 36.3,0C23.6,7.3 9.1,7.3 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1294.7 616.7) rotate(-47.2)%22/%3E%3Cpath d=%22M1287.4,652.4Q1288.2,644.4 1280.7,644%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.4, -7.5 24.4, -7.5 37.6,0C24.4,7.5 9.4,7.5 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1280.7 644.0) rotate(-127.1)%22/%3E%3Cpath d=%22M1287.1,654.7Q1288,646.8 1293.3,647.3%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.7, -7.8 25.3, -7.8 38.9,0C25.3,7.8 9.7,7.8 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1293.3 647.3) rotate(-48.1)%22/%3E%3Cpath d=%22M1282.4,682.8Q1284,674.9 1279.3,674%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C10.5, -8.4 27.3, -8.4 42,0C27.3,8.4 10.5,8.4 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1279.3 674.0) rotate(-124.3)%22/%3E%3Cpath d=%22M1282.4,682.8Q1284,674.9 1291.3,676.7%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.9, -7.9 25.7, -7.9 39.6,0C25.7,7.9 9.9,7.9 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1291.3 676.7) rotate(-45.0)%22/%3E%3Cpath d=%22M1274.9,710.4Q1277.2,702.8 1273.3,701.7%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C10.5, -8.4 27.3, -8.4 42,0C27.3,8.4 10.5,8.4 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1273.3 701.7) rotate(-117.4)%22/%3E%3Cpath d=%22M1274.6,711.2Q1277,703.5 1287.3,706.7%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.3, -7.5 24.3, -7.5 37.4,0C24.3,7.5 9.3,7.5 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1287.3 706.7) rotate(-31.1)%22/%3E%3Cpath d=%22M1265.6,735.3Q1268.6,727.9 1265,726.7%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C10.2, -8.1 26.5, -8.1 40.7,0C26.5,8.1 10.2,8.1 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1265.0 726.7) rotate(-116.8)%22/%3E%3Cpath d=%22M1264.7,737.5Q1267.7,730.1 1278.3,734.3%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.8, -7.9 25.6, -7.9 39.4,0C25.6,7.9 9.8,7.9 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1278.3 734.3) rotate(-25.0)%22/%3E%3Cpath d=%22M1253.2,761Q1256.9,754 1256.7,754%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C10.7, -8.6 27.9, -8.6 43,0C27.9,8.6 10.7,8.6 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1256.7 754.0) rotate(-113.8)%22/%3E%3Cpath d=%22M1251.2,764.7Q1255,757.6 1266,763.3%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C10, -8 25.9, -8 39.9,0C25.9,8 10,8 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1266.0 763.3) rotate(-20.6)%22/%3E%3Cpath d=%22M1239.5,784Q1243.8,777.2 1246.7,779.3%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C11.3, -9.1 29.5, -9.1 45.3,0C29.5,9.1 11.3,9.1 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1246.7 779.3) rotate(-116.2)%22/%3E%3Cpath d=%22M1236.2,788.9Q1240.7,782.3 1250,788.3%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C10.1, -8.1 26.4, -8.1 40.6,0C26.4,8.1 10.1,8.1 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1250.0 788.3) rotate(-14.3)%22/%3E%3Cpath d=%22M1225,804.1Q1229.9,797.8 1234,800.7%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C11, -8.8 28.5, -8.8 43.8,0C28.5,8.8 11,8.8 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1234.0 800.7) rotate(-117.1)%22/%3E%3Cpath d=%22M1219.4,810.9Q1224.5,804.7 1231.7,810%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C10.1, -8.1 26.3, -8.1 40.4,0C26.3,8.1 10.1,8.1 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1231.7 810.0) rotate(-3.3)%22/%3E%3Cpath d=%22M1206.6,825.2Q1212,819.4 1215,822%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C10.6, -8.4 27.5, -8.4 42.2,0C27.5,8.4 10.6,8.4 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1215.0 822.0) rotate(-113.7)%22/%3E%3Cpath d=%22M1199.2,832.7Q1204.8,827 1211.7,833.3%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.9, -7.9 25.8, -7.9 39.7,0C25.8,7.9 9.9,7.9 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1211.7 833.3) rotate(2.4)%22/%3E%3Cpath d=%22M1188.3,842.9Q1194.2,837.5 1196.7,840%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C10.2, -8.1 26.4, -8.1 40.6,0C26.4,8.1 10.2,8.1 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1196.7 840.0) rotate(-113.2)%22/%3E%3Cpath d=%22M1178.9,850.9Q1185.1,845.7 1191.7,854%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.4, -7.5 24.5, -7.5 37.7,0C24.5,7.5 9.4,7.5 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1191.7 854.0) rotate(11.2)%22/%3E%3Cpath d=%22M1167.9,859.6Q1174.2,854.7 1176,856.7%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.5, -7.6 24.7, -7.6 37.9,0C24.7,7.6 9.5,7.6 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1176.0 856.7) rotate(-108.4)%22/%3E%3Cpath d=%22M1155.6,868.2Q1162.2,863.7 1168.3,872.7%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.3, -7.4 24.1, -7.4 37,0C24.1,7.4 9.3,7.4 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1168.3 872.7) rotate(15.7)%22/%3E%3Cpath d=%22M1145.2,874.8Q1151.9,870.6 1152.7,871.7%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C8.8, -7.1 22.9, -7.1 35.3,0C22.9,7.1 8.8,7.1 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1152.7 871.7) rotate(-103.1)%22/%3E%3Cpath d=%22M1127.3,884.8Q1134.4,881 1138.7,888.3%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C10, -8 26, -8 40,0C26,8 10,8 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1138.7 888.3) rotate(21.0)%22/%3E%3Cpath d=%22M1120.1,888.3Q1127.3,884.8 1128.3,886.7%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.1, -7.3 23.7, -7.3 36.4,0C23.7,7.3 9.1,7.3 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1128.3 886.7) rotate(-98.9)%22/%3E%3Cpath d=%22M1101.1,896.5Q1108.6,893.5 1113.3,904%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.1, -7.3 23.7, -7.3 36.4,0C23.7,7.3 9.1,7.3 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1113.3 904.0) rotate(23.7)%22/%3E%3Cpath d=%22M1092.6,899.6Q1100.2,896.8 1101,898.3%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.3, -7.4 24.1, -7.4 37.1,0C24.1,7.4 9.3,7.4 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1101.0 898.3) rotate(-93.6)%22/%3E%3Cpath d=%22M1072.5,905.7Q1080.3,903.6 1083.3,913.3%22 fill=%22none%22 stroke=%22%23FFCC00%22 stroke-width=%223.5%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M0,0C9.5, -7.6 24.7, -7.6 38,0C24.7,7.6 9.5,7.6 0,0Z%22 fill=%22%23FFCC00%22 stroke=%22%23000000%22 stroke-width=%221%22 stroke-linejoin=%22round%22 transform=%22translate(1083.3 913.3) rotate(28.8)%22/%3E%3C/g%3E%3Crect x=%22970.0%22 y=%22898%22 width=%229.6%22 height=%2235%22 rx=%224.8%22 fill=%22%23000000%22/%3E%3Crect x=%22982.6%22 y=%22898%22 width=%229.6%22 height=%2235%22 rx=%224.8%22 fill=%22%23000000%22/%3E%3Crect x=%22995.2%22 y=%22898%22 width=%229.6%22 height=%2235%22 rx=%224.8%22 fill=%22%23000000%22/%3E%3Crect x=%221007.8%22 y=%22898%22 width=%229.6%22 height=%2235%22 rx=%224.8%22 fill=%22%23000000%22/%3E%3Crect x=%221020.4%22 y=%22898%22 width=%229.6%22 height=%2235%22 rx=%224.8%22 fill=%22%23000000%22/%3E%3Cg id=%22pita%22%3E%3Cg%3E%3Cpath d=%22M646,944C670,970 697,993 726,1014L688,1073L810,1139L808,1176C715,1141 640,1088 570,1011L625,1027L608,977L657,1000Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%228%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M653,968L668,1015L628,996L641,1038L592,1024C645,1077 718,1128 796,1163L732,1102%22 fill=%22none%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg transform=%22matrix(-1 0 0 1 2000 0)%22%3E%3Cpath d=%22M646,944C670,970 697,993 726,1014L688,1073L810,1139L808,1176C715,1141 640,1088 570,1011L625,1027L608,977L657,1000Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%228%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M653,968L668,1015L628,996L641,1038L592,1024C645,1077 718,1128 796,1163L732,1102%22 fill=%22none%22 stroke=%22%23FF0000%22 stroke-width=%225%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cpath d=%22M740,993C900,1102 1100,1102 1260,993L1312,1073C1120,1200 880,1200 688,1073Z%22 fill=%22%23FFCC00%22 stroke=%22%23FF0000%22 stroke-width=%229%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg id=%22tulisan%22%3E%3Cpath d=%22M78 0V1760H543Q689 1760 774.5 1695Q860 1630 897 1510Q934 1390 934 1224Q934 1064 903 945.5Q872 827 792.5 762Q713 697 567 697H424V0ZM424 1013H444Q542 1013 564 1068Q586 1123 586 1230Q586 1330 564.5 1384.5Q543 1439 463 1439H424Z%22 fill=%22%23FF0000%22 transform=%22translate(757.4 521.5) rotate(-67.29) translate(-17.0 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M498 -16Q287 -16 175.5 111.5Q64 239 64 480V1316Q64 1542 174.5 1659Q285 1776 498 1776Q711 1776 821.5 1659Q932 1542 932 1316V480Q932 239 820.5 111.5Q709 -16 498 -16ZM501 308Q581 308 581 463V1322Q581 1452 503 1452Q415 1452 415 1319V461Q415 379 435 343.5Q455 308 501 308Z%22 fill=%22%23FF0000%22 transform=%22translate(774.3 488.0) rotate(-59.11) translate(-17.5 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M78 0V1760H430V300H792V0Z%22 fill=%22%23FF0000%22 transform=%22translate(794.1 459.4) rotate(-51.53) translate(-14.3 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M62 0V1760H402V0Z%22 fill=%22%23FF0000%22 transform=%22translate(810.9 440.2) rotate(-45.98) translate(-8.2 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M496 -16Q255 -16 148.5 104Q42 224 42 486V658H390V438Q390 377 408.5 342.5Q427 308 473 308Q521 308 539.5 336Q558 364 558 428Q558 509 542 563.5Q526 618 486.5 667.5Q447 717 377 783L219 933Q42 1100 42 1315Q42 1540 146.5 1658Q251 1776 449 1776Q691 1776 792.5 1647Q894 1518 894 1255H536V1376Q536 1412 515.5 1432Q495 1452 460 1452Q418 1452 398.5 1428.5Q379 1405 379 1368Q379 1331 399 1288Q419 1245 478 1189L681 994Q742 936 793 871.5Q844 807 875 721.5Q906 636 906 513Q906 265 814.5 124.5Q723 -16 496 -16Z%22 fill=%22%23FF0000%22 transform=%22translate(831.2 421.3) rotate(-39.93) translate(-16.6 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M62 0V1760H402V0Z%22 fill=%22%23FF0000%22 transform=%22translate(853.4 404.6) rotate(-33.88) translate(-8.2 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M78 0V1760H543Q689 1760 774.5 1695Q860 1630 897 1510Q934 1390 934 1224Q934 1064 903 945.5Q872 827 792.5 762Q713 697 567 697H424V0ZM424 1013H444Q542 1013 564 1068Q586 1123 586 1230Q586 1330 564.5 1384.5Q543 1439 463 1439H424Z%22 fill=%22%23FF0000%22 transform=%22translate(895.5 381.7) rotate(-23.42) translate(-17.0 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M30 0 200 1760H797L964 0H631L606 284H394L372 0ZM419 565H579L502 1460H486Z%22 fill=%22%23FF0000%22 transform=%22translate(930.8 369.3) rotate(-15.25) translate(-17.5 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M78 0V1760H614L762 687L909 1760H1450V0H1128V1268L926 0H610L396 1268V0Z%22 fill=%22%23FF0000%22 transform=%22translate(977.4 361.0) rotate(-4.93) translate(-26.9 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M498 -16Q287 -16 175.5 111.5Q64 239 64 480V1316Q64 1542 174.5 1659Q285 1776 498 1776Q711 1776 821.5 1659Q932 1542 932 1316V480Q932 239 820.5 111.5Q709 -16 498 -16ZM501 308Q581 308 581 463V1322Q581 1452 503 1452Q415 1452 415 1319V461Q415 379 435 343.5Q455 308 501 308Z%22 fill=%22%23FF0000%22 transform=%22translate(1024.8 361.2) rotate(5.40) translate(-17.5 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M78 0V1760H440L602 917V1760H942V0H598L422 880V0Z%22 fill=%22%23FF0000%22 transform=%22translate(1062.6 367.6) rotate(13.78) translate(-18.0 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M441 -16Q64 -16 64 524V1283Q64 1776 496 1776Q674 1776 769 1704.5Q864 1633 900 1496Q936 1359 936 1162H592V1318Q592 1375 576.5 1413.5Q561 1452 512 1452Q451 1452 431.5 1411Q412 1370 412 1321V468Q412 397 430.5 352.5Q449 308 503 308Q559 308 577.5 352.5Q596 397 596 470V721H502V1025H932V0H791L731 148Q639 -16 441 -16Z%22 fill=%22%23FF0000%22 transform=%22translate(1099.2 379.4) rotate(22.15) translate(-17.5 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M78 0V1760H543Q689 1760 774.5 1695Q860 1630 897 1510Q934 1390 934 1224Q934 1064 903 945.5Q872 827 792.5 762Q713 697 567 697H424V0ZM424 1013H444Q542 1013 564 1068Q586 1123 586 1230Q586 1330 564.5 1384.5Q543 1439 463 1439H424Z%22 fill=%22%23FF0000%22 transform=%22translate(1149.5 406.6) rotate(34.64) translate(-17.0 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M78 0V1760H618Q753 1760 822 1698.5Q891 1637 914.5 1526.5Q938 1416 938 1267Q938 1123 901.5 1037Q865 951 764 918Q847 901 880.5 835.5Q914 770 914 666V0H567V689Q567 766 535.5 784.5Q504 803 434 803V0ZM436 1108H521Q594 1108 594 1267Q594 1370 578 1402Q562 1434 518 1434H436Z%22 fill=%22%23FF0000%22 transform=%22translate(1178.5 429.8) rotate(42.74) translate(-17.2 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M30 0 200 1760H797L964 0H631L606 284H394L372 0ZM419 565H579L502 1460H486Z%22 fill=%22%23FF0000%22 transform=%22translate(1204.2 457.3) rotate(50.94) translate(-17.5 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M468 -16Q349 -16 251 30Q153 76 95.5 166.5Q38 257 38 389V830H386V410Q386 364 404.5 336Q423 308 464 308Q543 308 543 405V1760H898V440Q898 300 843 197.5Q788 95 691 39.5Q594 -16 468 -16Z%22 fill=%22%23FF0000%22 transform=%22translate(1225.6 487.8) rotate(59.07) translate(-16.8 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M30 0 200 1760H797L964 0H631L606 284H394L372 0ZM419 565H579L502 1460H486Z%22 fill=%22%23FF0000%22 transform=%22translate(1242.4 521.0) rotate(67.19) translate(-17.5 0) scale(0.03523 -0.03523)%22/%3E%3Cpath d=%22M78 0V1760H543Q689 1760 774.5 1695Q860 1630 897 1510Q934 1390 934 1224Q934 1064 903 945.5Q872 827 792.5 762Q713 697 567 697H424V0ZM424 1013H444Q542 1013 564 1068Q586 1123 586 1230Q586 1330 564.5 1384.5Q543 1439 463 1439H424Z%22 fill=%22%23FF0000%22 transform=%22translate(754.1 1093.9) rotate(26.98) translate(-16.8 0) scale(0.03466 -0.03466)%22/%3E%3Cpath d=%22M78 0V1760H618Q753 1760 822 1698.5Q891 1637 914.5 1526.5Q938 1416 938 1267Q938 1123 901.5 1037Q865 951 764 918Q847 901 880.5 835.5Q914 770 914 666V0H567V689Q567 766 535.5 784.5Q504 803 434 803V0ZM436 1108H521Q594 1108 594 1267Q594 1370 578 1402Q562 1434 518 1434H436Z%22 fill=%22%23FF0000%22 transform=%22translate(796.1 1113.3) rotate(22.57) translate(-16.9 0) scale(0.03466 -0.03466)%22/%3E%3Cpath d=%22M30 0 200 1760H797L964 0H631L606 284H394L372 0ZM419 565H579L502 1460H486Z%22 fill=%22%23FF0000%22 transform=%22translate(840.0 1129.5) rotate(17.85) translate(-17.2 0) scale(0.03466 -0.03466)%22/%3E%3Cpath d=%22M468 -16Q349 -16 251 30Q153 76 95.5 166.5Q38 257 38 389V830H386V410Q386 364 404.5 336Q423 308 464 308Q543 308 543 405V1760H898V440Q898 300 843 197.5Q788 95 691 39.5Q594 -16 468 -16Z%22 fill=%22%23FF0000%22 transform=%22translate(884.8 1141.8) rotate(12.94) translate(-16.5 0) scale(0.03466 -0.03466)%22/%3E%3Cpath d=%22M30 0 200 1760H797L964 0H631L606 284H394L372 0ZM419 565H579L502 1460H486Z%22 fill=%22%23FF0000%22 transform=%22translate(930.4 1150.2) rotate(7.85) translate(-17.2 0) scale(0.03466 -0.03466)%22/%3E%3Cpath d=%22M216 0 27 1760H371L468 649L567 1760H895L989 649L1083 1760H1431L1239 0H817L729 847L645 0Z%22 fill=%22%23FF0000%22 transform=%22translate(1014.6 1154.8) rotate(-1.65) translate(-25.3 0) scale(0.03466 -0.03466)%22/%3E%3Cpath d=%22M62 0V1760H402V0Z%22 fill=%22%23FF0000%22 transform=%22translate(1060.4 1151.4) rotate(-6.81) translate(-8.0 0) scale(0.03466 -0.03466)%22/%3E%3Cpath d=%22M78 0V1760H555Q747 1760 834.5 1666.5Q922 1573 922 1358V1281Q922 1157 877.5 1080Q833 1003 742 979Q861 949 901.5 838.5Q942 728 942 569Q942 398 910 270Q878 142 794 71Q710 0 555 0ZM422 1097H494Q543 1097 557 1135Q571 1173 571 1226V1403Q571 1488 496 1488H422ZM457 310Q594 310 594 440V660Q594 735 571.5 778.5Q549 822 487 822H422V312Q444 310 457 310Z%22 fill=%22%23FF0000%22 transform=%22translate(1097.6 1145.6) rotate(-10.98) translate(-17.0 0) scale(0.03466 -0.03466)%22/%3E%3Cpath d=%22M30 0 200 1760H797L964 0H631L606 284H394L372 0ZM419 565H579L502 1460H486Z%22 fill=%22%23FF0000%22 transform=%22translate(1143.1 1134.6) rotate(-16.01) translate(-17.2 0) scale(0.03466 -0.03466)%22/%3E%3Cpath d=%22M216 0 27 1760H371L468 649L567 1760H895L989 649L1083 1760H1431L1239 0H817L729 847L645 0Z%22 fill=%22%23FF0000%22 transform=%22translate(1195.2 1116.8) rotate(-21.65) translate(-25.3 0) scale(0.03466 -0.03466)%22/%3E%3Cpath d=%22M30 0 200 1760H797L964 0H631L606 284H394L372 0ZM419 565H579L502 1460H486Z%22 fill=%22%23FF0000%22 transform=%22translate(1245.5 1094.1) rotate(-26.94) translate(-17.2 0) scale(0.03466 -0.03466)%22/%3E%3Cpath d=%22M243 0V1356Q207 1313 144 1286.5Q81 1260 25 1260V1541Q78 1549 139 1575.5Q200 1602 252.5 1648.5Q305 1695 333 1761H616V0Z%22 fill=%22%23FF0000%22 transform=%22translate(877.5 1297) scale(0.06598 -0.05739)%22/%3E%3Cpath d=%22M503 -16Q392 -16 296 22.5Q200 61 141 138Q82 215 82 329V519H421V483Q421 439 425.5 395Q430 351 448.5 322Q467 293 509 293Q568 293 591 325.5Q614 358 614 419V772Q589 726 539 697Q489 668 417 668Q272 668 193 726.5Q114 785 84 901Q54 1017 54 1191Q54 1367 97 1498.5Q140 1630 240.5 1703Q341 1776 513 1776Q697 1776 800 1713.5Q903 1651 945.5 1525.5Q988 1400 988 1211V735Q988 552 972.5 412Q957 272 908 177Q859 82 762 33Q665 -16 503 -16ZM521 979Q614 979 614 1104V1322Q614 1452 526 1452Q464 1452 452 1399.5Q440 1347 440 1265V1123Q440 979 521 979Z%22 fill=%22%23FF0000%22 transform=%22translate(922.2 1297) scale(0.06598 -0.05739)%22/%3E%3Cpath d=%22M506 -25Q303 -25 174.5 75.5Q46 176 46 384V646H412V495Q412 448 417.5 404Q423 360 443 332Q463 304 506 304Q563 304 581 342.5Q599 381 599 441V787Q599 830 593.5 872Q588 914 569 942Q550 970 508 970Q408 970 408 825H85V1761H924V1431H419V1183Q445 1215 489.5 1239.5Q534 1264 594 1264Q714 1264 789.5 1218Q865 1172 905.5 1090Q946 1008 961.5 900Q977 792 977 668Q977 509 960.5 381.5Q944 254 895.5 163Q847 72 753.5 23.5Q660 -25 506 -25Z%22 fill=%22%23FF0000%22 transform=%22translate(988.9 1297) scale(0.06598 -0.05739)%22/%3E%3Cpath d=%22M506 -16Q283 -16 161.5 109Q40 234 40 469V1263Q40 1511 155.5 1643.5Q271 1776 506 1776Q742 1776 857 1643.5Q972 1511 972 1263V469Q972 234 851 109Q730 -16 506 -16ZM506 308Q547 308 570 345Q593 382 593 428V1297Q593 1359 579.5 1405.5Q566 1452 506 1452Q446 1452 432.5 1405.5Q419 1359 419 1297V428Q419 382 442.5 345Q466 308 506 308Z%22 fill=%22%23FF0000%22 transform=%22translate(1055.7 1297) scale(0.06598 -0.05739)%22/%3E%3C/g%3E%3C/svg%3E";
const LOGO_DAMKAR = "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1650 1607%22 width=%221650%22 height=%221607%22%3E%3Cg id=%22kelopak%22%3E%3Cpath d=%22M472,247C515,135 610,95 700,90C760,88 800,75 828,58C860,80 900,90 950,95C1060,108 1135,165 1170,246C1295,248 1345,330 1370,380C1400,440 1420,480 1456,499C1436,530 1438,560 1448,600C1462,660 1464,700 1464,740C1458,825 1420,880 1381,911C1392,1000 1390,1060 1340,1110C1290,1165 1235,1185 1221,1260C1180,1250 1140,1265 1090,1300C1030,1340 1000,1355 950,1355C900,1355 860,1330 826,1302C790,1335 745,1350 695,1350C645,1350 610,1330 560,1295C515,1265 475,1262 443,1270C430,1190 370,1165 320,1120C260,1060 252,1000 254,970C255,945 258,925 265,914C215,875 175,830 172,750C170,700 195,650 198,610C200,560 200,545 192,522C230,495 245,450 270,385C300,305 360,255 472,247Z%22 fill=%22%23273D91%22 stroke=%22%23FFE300%22 stroke-width=%2219%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M472,247L560,364M1170,246L1085,362M265,914L410,861M1381,911L1232,857M826,1150V1302%22 fill=%22none%22 stroke=%22%23FFE300%22 stroke-width=%2219%22/%3E%3C/g%3E%3Cg id=%22tali%22%3E%3Ccircle cx=%22819%22 cy=%22707%22 r=%22432%22 fill=%22none%22 stroke=%22%23342B2B%22 stroke-width=%2248%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(0.000 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(3.214 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(6.429 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(9.643 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(12.857 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(16.071 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(19.286 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(22.500 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(25.714 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(28.929 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(32.143 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(35.357 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(38.571 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(41.786 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(45.000 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(48.214 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(51.429 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(54.643 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(57.857 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(61.071 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(64.286 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(67.500 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(70.714 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(73.929 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(77.143 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(80.357 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(83.571 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(86.786 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(90.000 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(93.214 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(96.429 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(99.643 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(102.857 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(106.071 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(109.286 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(112.500 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(115.714 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(118.929 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(122.143 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(125.357 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(128.571 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(131.786 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(135.000 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(138.214 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(141.429 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(144.643 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(147.857 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(151.071 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(154.286 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(157.500 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(160.714 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(163.929 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(167.143 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(170.357 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(173.571 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(176.786 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(180.000 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(183.214 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(186.429 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(189.643 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(192.857 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(196.071 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(199.286 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(202.500 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(205.714 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(208.929 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(212.143 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(215.357 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(218.571 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(221.786 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(225.000 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(228.214 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(231.429 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(234.643 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(237.857 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(241.071 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(244.286 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(247.500 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(250.714 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(253.929 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(257.143 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(260.357 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(263.571 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(266.786 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(270.000 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(273.214 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(276.429 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(279.643 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(282.857 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(286.071 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(289.286 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(292.500 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(295.714 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(298.929 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(302.143 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(305.357 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(308.571 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(311.786 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(315.000 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(318.214 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(321.429 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(324.643 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(327.857 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(331.071 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(334.286 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(337.500 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(340.714 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(343.929 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(347.143 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(350.357 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(353.571 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3Cpath d=%22M-13,17C-3,15 -5,-1 1,-9C5,-16 10,-19 16,-18C9,-11 11,2 4,10C0,16 -6,19 -13,17Z%22 fill=%22%23FFE300%22 transform=%22rotate(356.786 819 707) translate(819 275) scale(1.18 1.08)%22/%3E%3C/g%3E%3Cg id=%22piringan%22 fill=%22none%22 stroke=%22%23342B2B%22 stroke-width=%225%22%3E%3Ccircle cx=%22819%22 cy=%22706%22 r=%22269%22 fill=%22%23FFFFFF%22/%3E%3Ccircle cx=%22819%22 cy=%22706%22 r=%22231%22/%3E%3Ccircle cx=%22819%22 cy=%22706%22 r=%22194%22/%3E%3Ccircle cx=%22819%22 cy=%22706%22 r=%22156%22/%3E%3Ccircle cx=%22819%22 cy=%22706%22 r=%22119%22/%3E%3C/g%3E%3Cg id=%22api%22%3E%3Cpath d=%22M710,48C640,40 560,75 500,140C420,220 360,310 310,425C295,380 300,320 330,260C270,285 230,350 222,450C218,500 225,560 230,595C195,580 175,520 185,435C140,500 115,560 115,640C115,700 130,760 150,805C105,775 80,720 68,665C45,700 50,760 70,800C100,860 120,900 120,975C80,955 50,910 35,868C20,940 25,1000 60,1091H290C322,1040 325,960 308,915C300,960 275,1000 230,1025C218,990 240,930 265,880C272,860 272,835 272,815C260,850 230,880 190,900C195,820 230,740 300,670C370,600 440,590 500,500C440,495 405,520 380,540C355,560 335,572 312,572C345,520 390,480 455,465C540,450 600,430 635,365C590,385 530,405 465,390C490,350 525,322 560,322C690,318 750,300 800,265C860,225 900,170 930,118C890,115 860,130 820,160C790,185 775,205 760,205C745,205 735,198 732,192C750,140 800,100 880,57C820,45 760,50 720,80C670,115 650,190 610,220C585,230 560,215 548,200C590,140 640,90 710,48Z%22 fill=%22%23E62129%22 transform=%22translate(400 330) scale(.3937)%22/%3E%3Cpath d=%22M22,0H300C300,70 285,180 275,250C310,230 335,190 333,145C360,170 370,215 360,245C350,290 325,330 305,352C340,340 375,310 388,272C400,300 395,330 370,355C345,380 332,395 332,415C335,450 350,465 373,480C395,440 380,370 400,340C420,315 450,330 488,383L470,420C430,450 385,490 382,520C385,560 405,620 437,650C460,630 470,560 456,508L660,742C620,735 560,725 515,730C490,740 480,760 455,762C430,762 410,750 400,745C370,710 340,675 300,665C250,650 215,620 195,573C230,595 260,610 290,608C320,600 315,570 290,555C220,525 170,500 123,450C160,465 200,475 240,470C170,445 80,370 57,253C90,290 140,350 197,362C180,310 150,280 110,245C70,210 40,170 22,100V60C60,130 100,180 145,198C145,150 110,100 70,50C55,30 45,15 40,0Z%22 fill=%22%23E62129%22 transform=%22translate(400 700) scale(.3937)%22/%3E%3Cg transform=%22matrix(-1 0 0 1 1638 0)%22%3E%3Cpath d=%22M710,48C640,40 560,75 500,140C420,220 360,310 310,425C295,380 300,320 330,260C270,285 230,350 222,450C218,500 225,560 230,595C195,580 175,520 185,435C140,500 115,560 115,640C115,700 130,760 150,805C105,775 80,720 68,665C45,700 50,760 70,800C100,860 120,900 120,975C80,955 50,910 35,868C20,940 25,1000 60,1091H290C322,1040 325,960 308,915C300,960 275,1000 230,1025C218,990 240,930 265,880C272,860 272,835 272,815C260,850 230,880 190,900C195,820 230,740 300,670C370,600 440,590 500,500C440,495 405,520 380,540C355,560 335,572 312,572C345,520 390,480 455,465C540,450 600,430 635,365C590,385 530,405 465,390C490,350 525,322 560,322C690,318 750,300 800,265C860,225 900,170 930,118C890,115 860,130 820,160C790,185 775,205 760,205C745,205 735,198 732,192C750,140 800,100 880,57C820,45 760,50 720,80C670,115 650,190 610,220C585,230 560,215 548,200C590,140 640,90 710,48Z%22 fill=%22%23E62129%22 transform=%22translate(400 330) scale(.3937)%22/%3E%3Cpath d=%22M22,0H300C300,70 285,180 275,250C310,230 335,190 333,145C360,170 370,215 360,245C350,290 325,330 305,352C340,340 375,310 388,272C400,300 395,330 370,355C345,380 332,395 332,415C335,450 350,465 373,480C395,440 380,370 400,340C420,315 450,330 488,383L470,420C430,450 385,490 382,520C385,560 405,620 437,650C460,630 470,560 456,508L660,742C620,735 560,725 515,730C490,740 480,760 455,762C430,762 410,750 400,745C370,710 340,675 300,665C250,650 215,620 195,573C230,595 260,610 290,608C320,600 315,570 290,555C220,525 170,500 123,450C160,465 200,475 240,470C170,445 80,370 57,253C90,290 140,350 197,362C180,310 150,280 110,245C70,210 40,170 22,100V60C60,130 100,180 145,198C145,150 110,100 70,50C55,30 45,15 40,0Z%22 fill=%22%23E62129%22 transform=%22translate(400 700) scale(.3937)%22/%3E%3C/g%3E%3C/g%3E%3Cg id=%22kapak%22%3E%3Cpath d=%22M680,322L1040,62V215L680,455C640,485 600,520 568,570L470,435Z%22 fill=%22%23FFE300%22 stroke=%22%23342B2B%22 stroke-width=%2213%22 transform=%22translate(400 700) scale(.3937)%22/%3E%3Cpath d=%22M583,420L270,802L462,975C450,860 490,745 567,717C620,770 690,820 745,865L1080,1100V975L618,645C605,590 600,480 583,420Z%22 fill=%22%23FFE300%22 stroke=%22%23342B2B%22 stroke-width=%2213%22 transform=%22translate(400 330) scale(.3937)%22/%3E%3Cg transform=%22matrix(-1 0 0 1 1638 0)%22%3E%3Cpath d=%22M680,322L1040,62V215L680,455C640,485 600,520 568,570L470,435Z%22 fill=%22%23FFE300%22 stroke=%22%23342B2B%22 stroke-width=%2213%22 transform=%22translate(400 700) scale(.3937)%22/%3E%3Cpath d=%22M583,420L270,802L462,975C450,860 490,745 567,717C620,770 690,820 745,865L1080,1100V975L618,645C605,590 600,480 583,420Z%22 fill=%22%23FFE300%22 stroke=%22%23342B2B%22 stroke-width=%2213%22 transform=%22translate(400 330) scale(.3937)%22/%3E%3C/g%3E%3C/g%3E%3Cg id=%22helm%22 transform=%22translate(640 560) scale(.33333)%22 stroke=%22%23342B2B%22 stroke-width=%2216%22%3E%3Cpath fill=%22%23FFE300%22 stroke-linejoin=%22miter%22 d=%22M45,554L139,465C147,385 170,296 214,226C270,138 362,86 466,86L640,127C730,167 796,247 822,318C842,373 835,425 835,470C835,510 833,532 846,558C884,634 950,705 1026,767C940,776 850,772 780,756C737,745 700,726 668,708L560,575C450,552 360,535 265,537C190,538 115,544 45,554Z%22/%3E%3Cpath fill=%22none%22 d=%22M137,514C172,488 194,452 195,410C199,305 258,192 345,154C385,136 425,133 466,133M650,185C700,210 734,245 754,292C777,345 789,410 788,470C788,498 780,522 786,547C803,625 872,686 949,724%22/%3E%3C/g%3E%3Cg id=%22roda%22%3E%3Cpath d=%22M722,916L747,896L755,906L730,926ZM660,968L642,983L650,993L668,978Z%22 fill=%22%23FFE300%22 stroke=%22%23342B2B%22 stroke-width=%225%22/%3E%3Ccircle cx=%22691%22 cy=%22942%22 r=%2248%22 fill=%22%23FFE300%22 stroke=%22%23342B2B%22 stroke-width=%227%22/%3E%3Ccircle cx=%22691%22 cy=%22942%22 r=%2230%22 fill=%22%23342B2B%22/%3E%3Cg transform=%22matrix(-1 0 0 1 1638 0)%22%3E%3Cpath d=%22M722,916L747,896L755,906L730,926ZM660,968L642,983L650,993L668,978Z%22 fill=%22%23FFE300%22 stroke=%22%23342B2B%22 stroke-width=%225%22/%3E%3Ccircle cx=%22691%22 cy=%22942%22 r=%2248%22 fill=%22%23FFE300%22 stroke=%22%23342B2B%22 stroke-width=%227%22/%3E%3Ccircle cx=%22691%22 cy=%22942%22 r=%2230%22 fill=%22%23342B2B%22/%3E%3C/g%3E%3C/g%3E%3Cg id=%22air%22 transform=%22translate(400 700) scale(.3937)%22%3E%3Cpath d=%22M385,750C385,820 518,820 518,750M563,750C563,820 697,820 697,750M765,750C765,820 900,820 900,750M488,850C488,918 622,918 622,850M690,850C690,918 825,918 825,850M710,930C710,998 843,998 843,930%22 fill=%22none%22 stroke=%22%23FFFFFF%22 stroke-width=%2223%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M385,750C385,820 518,820 518,750M563,750C563,820 697,820 697,750M765,750C765,820 900,820 900,750M488,850C488,918 622,918 622,850M690,850C690,918 825,918 825,850M710,930C710,998 843,998 843,930%22 fill=%22none%22 stroke=%22%23FFFFFF%22 stroke-width=%2223%22 stroke-linecap=%22round%22 transform=%22matrix(-1 0 0 1 2128.5 0)%22/%3E%3C/g%3E%3Cg id=%22nosel%22%3E%3Cpath d=%22M802,344H850L868,1024H785Z%22 fill=%22%23FFE300%22 stroke=%22%23342B2B%22 stroke-width=%226%22/%3E%3Crect x=%22793%22 y=%22317%22 width=%2267%22 height=%2227%22 fill=%22%23FFE300%22 stroke=%22%23342B2B%22 stroke-width=%226%22/%3E%3Crect x=%22779%22 y=%22474%22 width=%2295%22 height=%2235%22 fill=%22%23FFE300%22 stroke=%22%23342B2B%22 stroke-width=%226%22/%3E%3Crect x=%22774%22 y=%221025%22 width=%22103%22 height=%2228%22 fill=%22%23FFE300%22 stroke=%22%23342B2B%22 stroke-width=%226%22/%3E%3Cpath d=%22M760,1053H827V1062H778V1091H789V1082H803V1101H760Z%22 fill=%22%23FFE300%22 stroke=%22%23342B2B%22 stroke-width=%225%22/%3E%3Cg transform=%22matrix(-1 0 0 1 1652 0)%22%3E%3Cpath d=%22M760,1053H827V1062H778V1091H789V1082H803V1101H760Z%22 fill=%22%23FFE300%22 stroke=%22%23342B2B%22 stroke-width=%225%22/%3E%3C/g%3E%3C/g%3E%3Cg id=%22pita%22%3E%3Cpath d=%22M16,944L118,1012L163,928C185,995 220,1060 265,1113L105,1150C70,1080 40,1010 16,944Z%22 fill=%22%23FFFFFF%22 stroke=%22%23342B2B%22 stroke-width=%2216%22 stroke-linejoin=%22round%22/%3E%3Cg transform=%22matrix(-1 0 0 1 1650 0)%22%3E%3Cpath d=%22M16,944L118,1012L163,928C185,995 220,1060 265,1113L105,1150C70,1080 40,1010 16,944Z%22 fill=%22%23FFFFFF%22 stroke=%22%23342B2B%22 stroke-width=%2216%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cpath d=%22M80,1150L216,1097C360,1300 600,1428 825,1428C1050,1428 1290,1300 1434,1097L1570,1150C1400,1400 1120,1563 825,1563C530,1563 250,1400 80,1150Z%22 fill=%22%23FFFFFF%22 stroke=%22%23342B2B%22 stroke-width=%2216%22 stroke-linejoin=%22round%22/%3E%3C/g%3E%3Cg id=%22moto%22%3E%3Cpath d=%22M681 578V0H440V578L29 1409H282L559 813L840 1409H1093Z%22 fill=%22%23342B2B%22 transform=%22translate(224.5 1218.1) rotate(47.49) translate(-42.9 54) scale(0.07665 -0.07665)%22/%3E%3Cpath d=%22M592 -20Q484 -20 394 11.5Q304 43 239 109.5Q174 176 137.5 280Q101 384 101 528V1409H343V551Q343 462 361 397.5Q379 333 412.5 291.5Q446 250 493.5 230.5Q541 211 599 211Q658 211 707.5 231.5Q757 252 792.5 295Q828 338 848 404Q868 470 868 561V1409H1110V543Q1110 398 1071.5 292Q1033 186 964 116.5Q895 47 800 13.5Q705 -20 592 -20Z%22 fill=%22%23342B2B%22 transform=%22translate(292.9 1285.1) rotate(41.36) translate(-46.4 54) scale(0.07665 -0.07665)%22/%3E%3Cpath d=%22M1142 715Q1142 539 1098.5 405.5Q1055 272 979.5 182Q904 92 801 46Q698 0 579 0H112V1409H530Q664 1409 776.5 1368Q889 1327 970 1242Q1051 1157 1096.5 1026Q1142 895 1142 715ZM898 715Q898 838 870.5 926Q843 1014 794 1070.5Q745 1127 676.5 1154Q608 1181 525 1181H354V228H559Q632 228 694 259Q756 290 801.5 351.5Q847 413 872.5 504Q898 595 898 715Z%22 fill=%22%23342B2B%22 transform=%22translate(370.9 1346.4) rotate(34.97) translate(-46.4 54) scale(0.07665 -0.07665)%22/%3E%3Cpath d=%22M857 0V604H354V0H112V1409H354V848H857V1409H1099V0Z%22 fill=%22%23342B2B%22 transform=%22translate(455.3 1398.6) rotate(28.46) translate(-46.4 54) scale(0.07665 -0.07665)%22/%3E%3Cpath d=%22M928 0 826 360H386L284 0H42L463 1409H748L1168 0ZM658 987Q658 987 638 1058Q629 1093 622 1122L610 1171Q606 1190 606 1192Q605 1189 601 1170Q597 1151 590 1122Q583 1093 574 1058L554 987L440 582H772Z%22 fill=%22%23342B2B%22 transform=%22translate(545.2 1440.7) rotate(21.72) translate(-46.4 54) scale(0.07665 -0.07665)%22/%3E%3Cpath d=%22M1136 402Q1136 295 1100.5 218.5Q1065 142 1004 93.5Q943 45 862 22.5Q781 0 690 0H112V1409H641Q743 1409 823 1387.5Q903 1366 958 1322Q1013 1278 1041 1211.5Q1069 1145 1069 1055Q1069 935 1014.5 852.5Q960 770 849 741Q989 721 1062.5 633.5Q1136 546 1136 402ZM826 1015Q826 1110 776.5 1150Q727 1190 629 1190H354V841H631Q733 841 779.5 884.5Q826 928 826 1015ZM893 425Q893 481 875 519Q857 557 825.5 580Q794 603 752 613Q710 623 660 623H354V219H670Q718 219 758.5 228.5Q799 238 829 261.5Q859 285 876 325Q893 365 893 425Z%22 fill=%22%23342B2B%22 transform=%22translate(680.5 1481.3) rotate(11.49) translate(-46.4 54) scale(0.07665 -0.07665)%22/%3E%3Cpath d=%22M906 0 638 535H354V0H112V1409H689Q797 1409 878 1379.5Q959 1350 1013 1295.5Q1067 1241 1093.5 1163.5Q1120 1086 1120 989Q1120 910 1101 844.5Q1082 779 1048 728Q1014 677 967 642.5Q920 608 865 592L1178 0ZM877 977Q877 1080 821.5 1130Q766 1180 664 1180H354V764H670Q724 764 763 779.5Q802 795 827 823.5Q852 852 864.5 891Q877 930 877 977Z%22 fill=%22%23342B2B%22 transform=%22translate(778.9 1494.5) rotate(3.76) translate(-46.4 54) scale(0.07665 -0.07665)%22/%3E%3Cpath d=%22M928 0 826 360H386L284 0H42L463 1409H748L1168 0ZM658 987Q658 987 638 1058Q629 1093 622 1122L610 1171Q606 1190 606 1192Q605 1189 601 1170Q597 1151 590 1122Q583 1093 574 1058L554 987L440 582H772Z%22 fill=%22%23342B2B%22 transform=%22translate(878.1 1494.0) rotate(-4.32) translate(-46.4 54) scale(0.07665 -0.07665)%22/%3E%3Cpath d=%22M1072 0V854Q1072 905 1073 959Q1074 1013 1076 1058Q1076 1058 1080 1161Q1080 1161 1047 1011Q1047 1011 1033 949L1019 887L1006 831L994 786L786 0H613L405 786Q400 805 394 831L381 887L366 949L352 1011Q352 1011 317 1161Q319 1103 322 1047Q324 999 325.5 946Q327 893 327 854V0H112V1409H436L643 621Q651 590 660 545L679 458Q679 458 700 356Q700 356 722 456Q722 456 732 499L742 542Q747 563 752 582L761 616L964 1409H1287V0Z%22 fill=%22%23342B2B%22 transform=%22translate(983.3 1478.3) rotate(-12.55) translate(-53.6 54) scale(0.07665 -0.07665)%22/%3E%3Cpath d=%22M928 0 826 360H386L284 0H42L463 1409H748L1168 0ZM658 987Q658 987 638 1058Q629 1093 622 1122L610 1171Q606 1190 606 1192Q605 1189 601 1170Q597 1151 590 1122Q583 1093 574 1058L554 987L440 582H772Z%22 fill=%22%23342B2B%22 transform=%22translate(1085.3 1448.2) rotate(-20.26) translate(-46.4 54) scale(0.07665 -0.07665)%22/%3E%3Cpath d=%22M430 -20Q343 -20 275 2Q207 24 157 72Q107 120 74.5 196.5Q42 273 25 382L266 425Q274 366 288.5 325.5Q303 285 324 259.5Q345 234 372 222.5Q399 211 431 211Q503 211 540.5 270Q578 329 578 439V1178H348V1409H819V446Q819 339 793.5 252.5Q768 166 718.5 105.5Q669 45 596.5 12.5Q524 -20 430 -20Z%22 fill=%22%23342B2B%22 transform=%22translate(1204.0 1393.5) rotate(-29.17) translate(-35.8 54) scale(0.07665 -0.07665)%22/%3E%3Cpath d=%22M928 0 826 360H386L284 0H42L463 1409H748L1168 0ZM658 987Q658 987 638 1058Q629 1093 622 1122L610 1171Q606 1190 606 1192Q605 1189 601 1170Q597 1151 590 1122Q583 1093 574 1058L554 987L440 582H772Z%22 fill=%22%23342B2B%22 transform=%22translate(1279.1 1346.4) rotate(-34.97) translate(-46.4 54) scale(0.07665 -0.07665)%22/%3E%3Cpath d=%22M681 578V0H440V578L29 1409H282L559 813L840 1409H1093Z%22 fill=%22%23342B2B%22 transform=%22translate(1354.4 1287.4) rotate(-41.13) translate(-42.9 54) scale(0.07665 -0.07665)%22/%3E%3Cpath d=%22M928 0 826 360H386L284 0H42L463 1409H748L1168 0ZM658 987Q658 987 638 1058Q629 1093 622 1122L610 1171Q606 1190 606 1192Q605 1189 601 1170Q597 1151 590 1122Q583 1093 574 1058L554 987L440 582H772Z%22 fill=%22%23342B2B%22 transform=%22translate(1423.1 1220.7) rotate(-47.26) translate(-46.4 54) scale(0.07665 -0.07665)%22/%3E%3C/g%3E%3C/svg%3E";
const LOGO_LINMAS = "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 version=%221.1%22 id=%22svg10%22 viewBox=%2224.57 34.22 234.32 215.03%22%3E%3Cdefs id=%22defs10%22 fill=%22%23000000%22%3E%3C/defs%3E%3Cg id=%22Layer1000%22%3E%3Cpath d=%22 M258.88,64.21 C259.06,87.59 257.29,111.48 251.33,134.15 C244.63,159.6 235.02,181.68 218.4,202.29 L218.23,202.51 L207.38,214.31 L207.16,214.52 C206.29,215.34 205.45,216.19 204.54,216.97 C203.73,217.66 202.98,218.42 202.15,219.11 C201.27,219.84 200.44,220.63 199.53,221.34 C194.18,225.48 189.12,229.52 183.23,232.93 C179.33,235.2 175.37,237.35 171.31,239.33 C167.01,241.43 162.55,243.2 158.05,244.81 C155.73,245.64 153.37,246.35 151.01,247.08 C148.01,248 143.37,249.63 140.29,249.17 L139.78,249.09 L132.4,247.07 L132.32,247.05 C116.87,242.54 101.42,234.88 88.65,225.06 C84.28,221.7 80.01,218.19 76.08,214.32 C75.5,213.75 74.96,213.04 74.35,212.52 C73.28,211.6 72.36,210.57 71.41,209.51 C69.25,207.09 67.03,204.71 64.99,202.18 C34.88,164.88 24.32,115.76 24.58,68.72 L24.65,55.08 L33.77,55.62 C36.01,55.76 38.3,56.04 40.54,55.96 L40.69,55.96 L40.84,55.96 C47.42,55.94 53.95,54.63 59.69,51.31 C64.06,48.78 67.45,45.25 68.95,40.35 L70.82,34.22 L212.71,34.23 L214.55,40.41 C217.9,51.62 232.06,55.95 242.54,55.96 C244.96,55.96 247.38,55.75 249.8,55.63 L258.81,55.19 L258.88,64.21 Z%22 style=%22fill-rule: evenodd; fill: %23000000; %22 id=%22path1%22%3E%3C/path%3E%3Cpath d=%22 M256.28,64.23 C256.46,87.31 254.7,111.1 248.81,133.48 C242.19,158.67 232.81,180.28 216.38,200.66 L216.26,200.81 L205.53,212.49 L205.37,212.63 C204.54,213.43 203.73,214.24 202.85,214.99 C202.05,215.68 201.31,216.43 200.49,217.11 C199.63,217.82 198.83,218.59 197.93,219.28 C192.5,223.5 187.97,227.18 181.93,230.68 C178.03,232.95 174.23,235.02 170.17,237 C165.96,239.05 161.58,240.78 157.18,242.36 C154.92,243.17 152.55,243.89 150.25,244.59 C147.84,245.33 143.11,246.96 140.68,246.6 L140.32,246.54 L133.1,244.57 L133.05,244.56 C117.95,240.13 102.71,232.59 90.23,223 C85.95,219.71 81.76,216.26 77.9,212.46 C77.29,211.87 76.68,211.09 76.05,210.55 C75.04,209.68 74.23,208.76 73.35,207.78 C71.21,205.38 69.04,203.06 67.01,200.55 C37.28,163.72 26.92,115.16 27.18,68.74 L27.23,57.84 L33.62,58.22 C35.93,58.36 38.32,58.65 40.63,58.56 L40.74,58.56 L40.84,58.56 C47.89,58.54 54.85,57.12 60.99,53.56 C65.93,50.7 69.75,46.65 71.44,41.1 L72.75,36.82 L210.77,36.83 L212.06,41.15 C215.77,53.57 230.81,58.55 242.54,58.56 C244.99,58.56 247.48,58.35 249.93,58.23 L256.23,57.92 L256.28,64.23 Z%22 style=%22fill-rule: evenodd; fill: %23fff500; %22 id=%22path2%22%3E%3C/path%3E%3Cpath d=%22 M33.23,68.77 C33.14,117.48 44.55,163.08 71.72,196.75 C73.97,199.53 75.66,201.27 77.87,203.74 C78.57,204.53 79.15,205.24 79.99,205.96 C80.75,206.61 81.38,207.39 82.15,208.15 C85.8,211.74 89.81,215.04 93.92,218.2 C105.54,227.12 120.16,234.47 134.75,238.74 L141.57,240.61 C142.6,240.76 153.56,237.22 155.14,236.66 C159.43,235.12 163.61,233.46 167.52,231.55 C172.25,229.24 174.4,228.05 178.89,225.45 C185.7,221.49 188.75,218.74 194.22,214.5 C195.08,213.83 195.79,213.14 196.63,212.44 C197.45,211.76 198.11,211.07 198.91,210.39 C199.71,209.71 200.47,208.93 201.21,208.23 L211.66,196.86 C227.46,177.27 236.45,156.7 242.96,131.94 C248.57,110.58 250.4,87.23 250.23,64.28 C247.81,64.4 244.9,64.61 242.54,64.61 C227.47,64.6 210.69,57.74 206.26,42.88 L77.23,42.87 C75.06,49.97 70.22,55.21 64.03,58.8 C57.59,62.52 49.85,64.59 40.86,64.61 C38.33,64.71 35.78,64.41 33.26,64.26 L33.23,68.77 Z%22 style=%22fill-rule: evenodd; fill: %23da251d; %22 id=%22path3%22%3E%3C/path%3E%3Cpath d=%22 M87.18,158.5 C86.89,161.36 86.89,164.52 87.29,167.37 C87.72,170.36 88.43,172 89.4,174.44 C87.2,174.12 82.97,172.03 81.14,171.11 C78.37,169.71 76.34,168.06 74.14,166.53 C74.27,167.2 75.49,169.57 75.87,170.32 C77.82,174.23 79.83,177.24 82.43,180.55 C82.86,181.11 83.27,181.62 83.72,182.12 L87.76,186.43 C89.87,188.5 91.86,189.8 93.89,191.51 C93.81,191.62 93.85,191.57 93.72,191.69 C93.45,191.95 93.12,192.11 92.9,192.42 C93.44,192.81 97.49,194.18 98.5,194.54 C113.15,199.72 127.73,203.12 143.7,203.17 C160.22,203.23 174.02,199.78 189.01,194.54 L194.59,192.47 C194.27,191.86 192.67,191.14 192.13,190.59 C192.23,190.43 192.14,190.55 192.29,190.4 L195.8,187.51 C200.17,183.55 204.23,178.66 207.24,173.46 C207.92,172.28 210.5,167.55 210.74,166.41 L207.38,168.8 C204.63,170.68 198.63,173.78 195.48,174.32 C195.79,173.3 196.39,172.21 196.77,170.98 C197.94,167.14 198.11,162.39 197.69,158.41 C197.41,158.5 196.38,159.8 196.14,160.08 C195.88,160.39 195.57,160.65 195.3,160.95 C189.32,167.67 182.15,171.14 173.36,173.75 C171.66,174.25 169.96,174.75 168.23,175.25 C166.68,175.7 164.68,176.22 163.22,176.8 L165.17,182.26 C158.19,183.95 149.98,184.73 142.44,184.71 C138.39,184.69 134.48,184.42 130.55,183.97 C128.72,183.76 121.12,182.68 119.78,182.12 L121.61,176.91 C120.08,176.32 118.2,175.84 116.55,175.35 C105.84,172.19 98.17,170.04 90.27,161.85 L87.18,158.5 Z%22 style=%22fill-rule: evenodd; fill: %23000000; %22 id=%22path4%22%3E%3C/path%3E%3Cpath d=%22 M192.61,176.41 C196.33,176.08 201.98,173.52 205.42,171.64 C206,171.33 206.56,170.9 207.14,170.67 C206.47,172.96 201.41,179.49 200.01,181.2 C198.77,182.73 192.44,189.11 190.77,189.7 L177.5,180.67 C176.33,179.83 176.33,179.58 174.66,179.05 C173.74,178.76 168.36,177.11 167.92,176.78 C173.4,175.26 179.31,173.6 184.06,171.19 C188.6,168.89 190.36,167.39 193.7,164.49 L196.47,161.81 C196.82,165.14 195.85,170.36 194.31,173.45 C193.77,174.55 193.09,175.44 192.61,176.41 Z Z M95.71,191.96 L100.18,188.43 C101.68,187.26 103.19,186.1 104.67,184.93 C106.19,183.72 107.64,182.63 109.15,181.42 C109.79,180.91 109.76,181.01 110.62,181.28 C120.52,184.32 133.22,186.19 143.81,186.1 C153.6,186.02 163.02,184.52 171.73,182.06 C172.83,181.75 173.73,181.49 174.83,181.14 C175.71,180.86 176.06,181.43 177.37,182.29 C178.99,183.34 180.55,184.43 182.13,185.52 L189.28,190.37 C189.94,190.8 191.19,191.59 191.66,192.06 C190.25,192.74 188.01,193.44 186.4,193.99 C184.57,194.63 182.8,195.19 180.97,195.78 C155.58,203.88 131.83,203.63 106.43,195.72 C104.64,195.16 102.84,194.59 101.02,193.95 L96.97,192.52 C96.71,192.42 96.58,192.38 96.3,192.28 L95.71,191.96 Z Z M88.41,161.92 C89.28,162.72 90.18,163.79 91.1,164.57 C94.64,167.59 96.16,168.94 100.81,171.32 C104.67,173.29 108.59,174.47 112.79,175.7 C113.55,175.92 116.44,176.65 116.96,176.98 C114.77,177.62 112.43,178.46 110.31,179.14 C108.13,179.84 107.04,181.12 104.93,182.68 C103.04,184.07 96.38,189.41 94.9,190.37 C93.81,190.1 88.62,185.37 87.42,184.14 C85.21,181.86 83.09,179.29 81.22,176.62 C80.53,175.63 78.04,171.94 77.74,170.81 L81.01,172.61 C83.49,173.95 89.71,176.42 92.26,176.52 C91.79,175.58 91.12,174.76 90.58,173.66 C89.09,170.61 87.98,165.09 88.41,161.92 Z%22 style=%22fill-rule: evenodd; fill: %23fff500; %22 id=%22path5%22%3E%3C/path%3E%3Cpath d=%22 M147.92,195.33 C147.44,194.67 146.34,189.71 145.75,188.56 L142.61,188.62 L142.96,199.08 L144.86,199.08 C145.07,198.29 144.68,192.66 144.67,191.32 C144.7,191.35 144.73,191.36 144.74,191.41 C144.75,191.46 144.78,191.47 144.8,191.5 C145.1,192.05 146.93,198.69 146.98,198.97 L148.99,198.92 L149.93,194.87 C150.15,193.85 150.45,191.69 150.87,190.89 L151.15,198.81 L153.04,198.79 C153.21,197.96 152.97,194.63 152.93,193.56 C152.87,191.79 152.82,190.04 152.74,188.27 C152.06,188.29 150.45,188.26 149.88,188.36 C149.34,188.45 149.34,189.33 149.09,190.48 C148.85,191.57 148.33,194.57 147.92,195.33 Z Z M128.33,198.25 L130.29,198.39 L130.87,191.72 C131.5,192.37 133.87,197.92 134.56,198.79 L136.61,198.95 C136.79,198.26 137.56,188.89 137.47,188.49 L135.6,188.32 C135.44,189.47 135.2,194.67 134.9,195.12 L131.31,187.99 L129.25,187.76 L128.33,198.25 Z Z M173.18,192.25 C172.58,192.36 171.74,192.66 171.33,192.99 C171.7,194.52 173.32,195.61 175.24,195.46 C177.06,195.32 178.72,194.41 179.35,193.22 C180.3,191.44 179.26,189.53 177.92,188.93 C176.23,188.18 173.16,189.24 172.38,188.08 C171.91,186.93 174.96,185.22 176.03,187.4 L178.01,186.75 C177.86,185.79 176.93,184.96 176.11,184.69 C175.03,184.33 173.64,184.63 172.72,184.99 C170.17,185.98 169.73,188.29 171.04,189.76 C172.8,191.75 176.69,189.96 177.43,191.26 C178.1,192.45 176.76,193.29 175.86,193.51 C174.3,193.9 173.8,193.07 173.18,192.25 Z Z M160.89,193.75 C161.01,192.89 161.42,190.47 161.79,189.87 L163.6,193.33 C163.01,193.63 161.64,193.71 160.89,193.75 Z Z M157.73,198.4 L159.87,198.13 C160.06,197.75 160.4,195.42 160.57,195.7 L164.61,195.09 L165.84,197.25 L168.1,196.98 C167.79,196.1 163.28,188.7 162.55,187.17 C162,187.19 161.33,187.28 160.79,187.37 C160.29,187.45 160.34,187.39 160.2,187.78 C160.11,188.07 160.07,188.41 160.01,188.65 C159.45,191.02 157.98,196.69 157.73,198.4 Z Z M107.82,194.01 C108.31,194.27 114.31,195.96 114.96,196.03 L115.4,194.36 L110.37,192.94 L112.7,184.66 C112.17,184.36 111.29,184.16 110.65,184.04 L107.82,194.01 Z Z M120.22,197.02 L122.31,197.36 L124.12,187.03 L122.1,186.66 C121.81,187.22 120.36,195.83 120.22,197.02 Z%22 style=%22fill-rule: evenodd; fill: %23000000; %22 id=%22path6%22%3E%3C/path%3E%3Cpath d=%22 M142.09,142.07 C143.43,137.61 146.75,120.26 151.16,140.43 C153.2,131.92 159.73,124.76 163.25,142.31 C166.64,124 173.9,127.75 174.87,139.76 C177.16,126.89 184.52,125.61 184.69,140.02 C187.72,127.04 190.14,124.14 194.68,142.01 L193.75,128.42 L193.74,121.69 C198.33,112.24 194.12,99.44 182.38,91.97 C180.09,81.45 173.64,71.76 158.92,70.41 C154.48,64.8 149.2,62.12 142.19,61.34 C135.1,62.08 129.75,64.77 125.26,70.43 C110.54,71.78 104.09,81.47 101.8,91.99 C90.06,99.46 85.85,112.26 90.44,121.71 L90.43,128.44 L89.5,142.03 C94.04,124.16 96.46,127.06 99.49,140.04 C99.66,125.63 107.02,126.91 109.31,139.78 C110.28,127.77 117.54,124.02 120.93,142.33 C124.45,124.78 130.98,131.94 133.02,140.45 C138.06,119.24 142.08,141.99 142.09,142.07 Z%22 style=%22fill-rule: evenodd; fill: %23fff500; %22 id=%22path7%22%3E%3C/path%3E%3Cpath d=%22 M117.69,83.69 C125.15,79.44 128.61,79.4 136.88,83.28 C130.02,76.21 124.12,76.05 117.69,83.69 Z Z M122.01,93.07 C129.47,88.81 132.93,88.78 141.2,92.65 C134.34,85.58 128.44,85.43 122.01,93.07 Z Z M148.61,93.8 C156.07,89.55 159.52,89.52 167.79,93.39 C160.94,86.32 155.03,86.16 148.61,93.8 Z Z M161.49,102.37 C168.95,98.12 172.4,98.09 180.67,101.96 C173.82,94.89 167.92,94.74 161.49,102.37 Z Z M147.12,112.16 C154.57,107.91 158.03,107.88 166.3,111.75 C159.44,104.68 153.54,104.52 147.12,112.16 Z Z M134.13,102.86 C141.59,98.6 145.05,98.57 153.31,102.44 C146.46,95.37 140.56,95.22 134.13,102.86 Z Z M105.77,98.42 C113.22,94.17 116.68,94.13 124.95,98.01 C118.09,90.94 112.19,90.78 105.77,98.42 Z Z M95.47,121.28 C102.93,117.02 106.38,116.99 114.65,120.86 C107.8,113.79 101.89,113.64 95.47,121.28 Z Z M108.11,125.52 C115.56,121.26 119.02,121.23 127.29,125.1 C120.43,118.03 114.53,117.88 108.11,125.52 Z Z M120.76,109.47 C128.22,105.22 131.68,105.19 139.94,109.06 C133.09,101.99 127.19,101.83 120.76,109.47 Z Z M134.59,122.22 C142.05,117.97 145.51,117.94 153.78,121.81 C146.92,114.74 141.02,114.58 134.59,122.22 Z Z M172.79,121.88 C180.24,117.63 183.7,117.59 191.97,121.47 C185.11,114.4 179.21,114.24 172.79,121.88 Z Z M134.18,87.3 C141.64,83.05 145.1,83.01 153.37,86.89 C146.51,79.81 140.61,79.66 134.18,87.3 Z Z M153.86,84.86 C161.32,80.61 164.78,80.57 173.05,84.45 C166.19,77.38 160.29,77.22 153.86,84.86 Z Z M191.81,127.91 L191.8,121.44 C196.21,112.36 192.16,100.07 180.88,92.89 C178.68,82.78 172.48,73.48 158.35,72.18 C154.08,66.79 149.01,64.21 142.27,63.47 C135.46,64.17 130.32,66.76 126.01,72.2 C111.87,73.5 105.67,82.8 103.47,92.91 C92.19,100.09 88.15,112.38 92.55,121.46 L92.55,127.92 C139.8,128 152.28,128.15 191.81,127.91 Z%22 style=%22fill-rule: evenodd; fill: %2300923f; %22 id=%22path8%22%3E%3C/path%3E%3Cpath d=%22 M92.73,101.88 C93.19,102.44 93.86,102.79 94.1,103.28 C94.41,103.42 94.71,103.78 94.98,104.01 C97.95,106.61 101.53,110.24 104.43,112.73 L107.64,115.69 C107.85,115.94 107.7,115.72 107.86,116.01 C108.26,116.21 109.33,117.22 109.65,117.56 C109.97,117.9 110.2,118.08 110.55,118.38 C110.86,118.65 111.16,119.01 111.48,119.25 C111.8,119.45 112.21,119.89 112.51,120.18 C112.87,120.53 113.33,120.93 113.57,121.21 C113.96,121.48 114.73,122.26 115.12,122.62 L120.98,128.09 C121.34,128.31 125.26,131.95 125.51,132.3 C125.92,132.53 127.37,133.92 127.8,134.37 C128.17,134.76 128.56,135.04 128.95,135.4 L131.13,137.45 C131.83,138.09 134.09,139.99 134.35,140.56 C133.62,141.03 133.03,141.78 132.33,142.43 L110.45,163.17 C110.01,163.57 109.69,163.58 109.86,164.3 C110.2,165.72 110.9,167.21 111.71,168.29 C112.51,169.35 114.39,171.1 116.16,171.5 L136.37,152.89 C136.22,154.35 134.82,157.48 134.23,158.61 C133.25,160.44 132.24,161.81 131.09,163.25 L128.27,166.25 C126.84,167.56 123.23,170.26 122.92,170.57 C124,170.48 127.13,169.3 127.85,170.25 C128.04,170.98 126.99,172.34 126.71,172.87 C127.68,172.62 129.26,171.22 130.75,171.65 C131.96,172 132.05,174.08 132.3,175.37 C133.77,174.93 136.7,170.94 139.45,174.27 L140.95,176.34 C141.23,176.13 141.65,175.63 141.91,175.32 C145.97,170.45 149.01,173.51 150.89,174.21 C151.56,173.55 151.68,172.79 152.94,172.42 C154.24,172.03 155.23,172.5 156.41,172.71 C156.65,168.83 160.18,170.71 162.04,170.67 C161.76,170.45 161.32,170.03 161.06,169.79 C160.66,169.42 160.43,169.19 160.05,168.87 C158.48,167.55 156.57,165.44 155.13,164.08 C153.03,162.08 148.82,156.26 148.37,153.44 C149.11,153.87 167.38,171.12 168.03,171.5 C171.09,170.61 173.77,167.44 174.38,163.85 C174.33,163.62 168.55,158.23 168.23,157.94 C166.11,156.02 164.19,154.03 162.08,152.1 L151.28,141.86 C150.82,141.44 150.19,140.96 149.81,140.45 L159.02,131.96 C159.36,131.46 160.57,130.5 161.07,130.03 C161.48,129.64 162.85,128.25 163.22,128.11 C163.44,127.71 163.69,127.6 164.04,127.28 C164.36,126.98 164.54,126.76 164.85,126.49 C166.75,124.84 169.16,122.41 170.84,120.95 C171.17,120.66 171.46,120.45 171.76,120.14 L183.75,109.06 C184.8,108.12 190.17,102.95 190.68,102.68 C190.82,102.46 191.72,101.59 192.01,101.45 L203.45,90.82 C204.87,89.48 214.5,80.76 214.84,80.12 C209.42,80.16 203.95,80.39 198.54,80.44 C197.36,80.45 197.39,80.76 196.73,81.36 L185.52,91.97 C185.05,92.4 184.67,92.93 184.16,93.24 L183.11,94.25 L177.73,99.32 L176.7,100.29 C175.9,101.29 174.91,101.96 173.98,102.94 C173.53,103.42 173.05,103.82 172.56,104.26 C172.08,104.7 171.64,105.17 171.16,105.61 C169.95,106.72 166.38,110.23 165.5,110.93 L165.3,111.18 C164.27,112.13 163.48,112.93 162.48,113.84 L158.26,117.85 C157.77,118.29 157.28,118.7 156.83,119.17 C156.28,119.74 155.96,120.02 155.43,120.5 C155.17,120.74 154.97,120.91 154.72,121.16 C154.29,121.58 154.44,121.6 153.93,121.84 L153.91,121.86 L147.32,128.13 L142.1,133.1 C141.85,132.97 137.04,128.44 136.88,128.18 L132.44,124.03 C131.07,122.54 129.33,121.23 127.97,119.81 C126.53,118.3 125.02,117.13 123.59,115.62 C122.67,114.65 119.89,112.26 119.12,111.4 L114.74,107.22 C112.97,105.42 110.16,102.94 108.12,100.93 L101.41,94.61 L100.28,93.46 C99.84,93.25 95.48,88.94 94.49,88.04 L88.78,82.66 C88.22,82.08 87.87,81.77 87.32,81.27 C86.57,80.59 86.82,80.45 85.42,80.44 C82.69,80.41 70.75,80.02 69.23,80.14 C69.46,80.42 70.28,81.19 70.63,81.5 L75.09,85.62 C77.08,87.39 78.99,89.18 80.96,91.06 L92.73,101.88 Z%22 style=%22fill-rule: evenodd; fill: %23000000; %22 id=%22path9%22%3E%3C/path%3E%3Cpath d=%22 M72.99,81.6 L85.64,81.83 C86.16,81.9 89.54,85.27 89.66,85.45 C88.93,87.18 85.67,90.75 83.82,91.67 C83.35,91.48 75.38,83.94 74.35,83.04 L73.17,81.9 C73.15,81.87 73.02,81.63 72.99,81.6 Z Z M200.37,91.68 C198.54,90.83 195.16,87.06 194.51,85.45 C194.81,84.94 195.34,84.59 195.79,84.19 C196.29,83.74 197.92,81.94 198.45,81.84 C198.91,81.75 200.39,81.77 200.94,81.77 C204.35,81.75 207.78,81.59 211.19,81.6 C210.92,82.13 210.27,82.64 209.88,82.97 L201.8,90.42 C201.29,90.9 200.99,91.34 200.37,91.68 Z Z M87.02,94.67 C86.72,94.51 85.14,93.05 84.93,92.77 C85.03,92.64 84.97,92.71 85.11,92.58 L86.59,91.42 C87.18,90.95 87.62,90.41 88.15,89.9 C89.16,88.93 90.45,86.79 90.79,86.51 C91.53,87.06 92.13,87.72 92.83,88.43 C92.55,89.37 90.88,91.23 90.29,91.93 C89.67,92.66 88.05,94.2 87.02,94.67 Z Z M191.34,88.43 C191.69,88.03 193.04,86.69 193.4,86.52 C194.26,87.44 195.29,89.51 197.52,91.39 L199.24,92.77 C198.82,93.28 197.68,94.3 197.17,94.67 C195.48,94.09 192.24,90.27 191.34,88.43 Z Z M93.85,101.1 L88.14,95.74 C88.25,95.56 88.14,95.7 88.3,95.54 C88.92,94.96 90.07,94.35 91.29,92.92 C92.14,91.92 93.18,90.73 93.88,89.46 C94.24,89.63 99.15,94.34 99.56,94.83 C99.16,95.81 97.73,97.5 97.1,98.28 C96.55,98.98 94.73,100.76 93.85,101.1 Z Z M184.62,94.83 C184.82,94.54 185.62,93.79 185.97,93.45 L190.18,89.47 C190.63,89.85 191.08,90.69 191.45,91.18 C191.89,91.77 192.38,92.36 192.83,92.88 C193.97,94.19 194.79,94.6 195.81,95.5 L195.93,95.61 C195.94,95.63 195.97,95.66 195.98,95.68 C195.99,95.69 196.02,95.72 196.03,95.74 L190.2,101.08 C188.58,100.09 185.47,96.81 184.62,94.83 Z Z M181.45,97.8 C181.76,97.37 183.16,96.04 183.6,95.85 C184.39,97.45 186.21,99.51 187.51,100.72 L189.1,102.14 C188.9,102.42 187.3,103.9 187,104.06 C185.4,103.25 181.9,99.18 181.45,97.8 Z Z M97.06,104.06 C96.77,103.78 96.43,103.41 96.09,103.12 C95.73,102.81 95.37,102.55 95.05,102.14 C95.14,101.99 97.32,100.17 98.09,99.27 C99.1,98.1 100.23,96.31 100.62,95.87 C100.92,95.99 102.49,97.51 102.71,97.8 C102.13,99.41 98.41,103.64 97.06,104.06 Z Z M104.05,110.46 L98.26,105.11 C98.42,104.87 100.47,103.24 101.28,102.23 L103.82,98.85 C104.22,99.15 104.95,99.81 105.31,100.2 C106.13,101.09 109.43,103.96 109.65,104.42 C108.93,106.02 105.45,110 104.05,110.46 Z Z M174.52,104.42 C174.71,104.07 176.96,101.99 177.41,101.57 L180.38,98.85 C181.34,99.84 181.94,101.87 185.48,104.68 L185.89,105.11 C185.56,105.54 180.36,110.32 180.03,110.46 C177.91,109.22 175.92,106.72 174.52,104.42 Z Z M171.35,107.4 C171.53,107.15 173.11,105.61 173.41,105.43 L174.62,107.1 C177.16,110.44 178.11,110.52 178.97,111.51 C178.78,111.8 177.22,113.28 176.83,113.44 C175.2,112.57 171.93,108.9 171.35,107.4 Z Z M107.36,113.44 C106.9,113.25 105.6,111.95 105.2,111.51 C105.73,110.87 107.48,109.93 109.56,107.08 C109.95,106.56 110.35,105.87 110.75,105.39 C111.37,105.95 112.28,106.72 112.82,107.4 C112.41,108.27 111.04,110.1 110.45,110.72 C109.5,111.72 108.59,112.65 107.36,113.44 Z Z M114.67,120.28 L109.99,115.97 C109.43,115.44 109,115.08 108.41,114.48 C109.22,113.56 112.26,111.57 113.84,108.4 C114.23,108.57 114.35,108.83 114.67,109.12 L117.02,111.34 C118.07,112.29 119.04,113.21 120.11,114.25 C120.01,114.99 118.25,117.01 117.78,117.59 C117.27,118.2 115.53,119.99 114.67,120.28 Z Z M164.02,114.22 C165.48,113.11 169.36,108.95 170.34,108.39 C170.77,109.51 173.15,112.26 174.18,113.14 C174.46,113.38 175.61,114.27 175.76,114.48 L169.55,120.3 C168.81,120.08 166.94,118.23 166.44,117.67 C165.67,116.8 164.55,115.45 164.02,114.22 Z Z M160.87,117.34 C161.14,116.95 162.53,115.53 163.01,115.4 C165.26,118.4 164.3,117.45 166.84,120.02 C167.29,120.48 168.02,120.89 168.35,121.34 C167.72,122.02 167.02,122.63 166.35,123.27 C164.98,122.85 161.55,118.84 160.87,117.34 Z Z M118.02,123.27 C117.5,123.06 116.24,121.81 115.82,121.34 C116.13,120.92 116.89,120.43 117.3,120.08 C118.18,119.32 119.31,117.99 120,117.06 C120.38,116.54 120.76,115.87 121.19,115.38 C121.62,115.58 122.93,116.84 123.29,117.34 C122.77,118.49 120.59,121.15 119.57,122.01 C119.12,122.38 118.46,122.86 118.02,123.27 Z Z M124.61,129.47 L119.04,124.31 C119.34,123.88 120.8,122.97 121.91,121.6 C122.35,121.06 122.75,120.59 123.18,120.02 C123.59,119.48 123.95,118.8 124.39,118.36 C124.92,118.65 125.28,119.18 125.76,119.62 L128.59,122.27 C129.11,122.75 129.45,123.09 129.95,123.62 C129.67,124.39 128.14,126.27 127.63,126.87 C127.1,127.5 125.41,129.13 124.61,129.47 Z Z M154.22,123.62 C154.47,123.32 155.17,122.64 155.52,122.31 C156.26,121.62 159.53,118.47 159.81,118.37 C160.19,118.77 160.61,119.53 160.94,119.97 C162.94,122.62 164.87,123.95 165.14,124.31 L159.58,129.46 C158.28,129.07 154.81,125.09 154.22,123.62 Z Z M127.72,132.38 C127.34,132.06 125.92,130.79 125.75,130.48 C126.43,129.81 127.3,129.23 128.61,127.85 C129.35,127.08 130.38,125.65 130.98,124.64 C131.4,124.83 132.68,126.15 133.03,126.5 C132.41,128.03 129.29,131.55 127.72,132.38 Z Z M151.14,126.47 C151.73,125.91 152.51,125.32 153.03,124.63 C153.53,124.92 153.87,125.73 154.24,126.22 C154.67,126.78 155.04,127.29 155.52,127.79 L157.61,129.82 C157.9,130.04 158.19,130.23 158.42,130.48 C158.23,130.8 156.75,132.14 156.4,132.38 C154.78,131.37 151.75,128.07 151.14,126.47 Z Z M128.86,133.34 C130.01,132.24 130.21,132.28 131.7,130.71 C132.62,129.75 133.72,127.93 134.1,127.58 C134.71,127.95 147.16,139.93 148,140.69 C148.68,141.3 152.34,144.66 152.58,145.11 C151.73,146.88 149.07,149.71 147.47,150.56 L128.86,133.34 Z Z M148.72,139.41 L143.16,134.14 C143.38,133.76 149.73,127.76 150.09,127.59 C150.48,128.04 150.84,128.64 151.21,129.14 C151.63,129.72 151.96,130.14 152.43,130.66 C154.07,132.47 154.19,132.24 155.28,133.34 C155.06,133.8 152.59,135.97 152.05,136.44 C151.41,137 149.28,139.18 148.72,139.41 Z Z M131.58,144.98 C132.5,144.32 134.73,141.77 135.47,141.46 C136.35,142.3 137.35,143.13 138.22,143.96 C138.75,144.47 139.11,144.77 139.58,145.22 C139.99,145.61 140.75,146.27 140.99,146.59 C140.77,146.97 137.07,150.36 136.73,150.56 C135.26,149.95 132.23,146.64 131.58,144.98 Z Z M125.29,151.05 L127.9,148.51 C128.78,147.72 129.69,146.85 130.51,146.07 C131.84,147.71 131.92,148.43 134.16,150.42 C134.59,150.81 135.19,151.16 135.65,151.59 L130.33,156.49 C129.14,156.07 125.79,152.39 125.29,151.05 Z Z M153.87,156.5 L148.56,151.62 L149.27,151.02 C149.54,150.81 149.79,150.61 150.02,150.41 C152,148.74 152.41,147.62 153.64,146.13 C153.99,146.31 158.59,150.64 158.88,151.05 C158.28,152.53 155.13,155.92 153.87,156.5 Z Z M122.35,153.79 C122.71,153.37 123.87,152.25 124.28,152.07 C124.98,153.5 127.99,156.93 129.23,157.42 C128.99,157.89 127.67,159.09 127.24,159.28 C126.77,158.99 126.19,158.52 125.81,158.19 C125.05,157.52 123.94,156.23 123.34,155.41 C122.74,154.59 122.74,154.64 122.35,153.79 Z Z M156.84,159.28 C156.19,158.78 155.53,158.1 154.93,157.54 C155.51,156.88 158.6,154.75 159.89,152.07 L161.84,153.78 C161.42,155.17 158.02,158.85 156.84,159.28 Z Z M119.81,166.18 C118.14,165.15 116.02,162.77 114.98,160.88 C115.15,160.56 120.63,155.36 121.21,154.87 C121.53,155.17 122.73,157.01 123.47,157.79 C123.99,158.34 124.27,158.6 124.78,159.11 C125.15,159.49 125.88,159.92 126.19,160.31 C125.79,160.8 125.17,161.32 124.68,161.75 L119.81,166.18 Z Z M157.98,160.31 C159.52,158.76 159.65,159.27 161.83,156.39 C162.2,155.89 162.53,155.32 162.91,154.87 L167.66,159.31 C168.08,159.69 168.9,160.34 169.19,160.88 C168.19,162.69 165.95,165.24 164.35,166.2 C163.77,165.85 163.31,165.26 162.76,164.78 L157.98,160.31 Z Z M111.33,164.15 C112.15,163.57 113.26,162.25 113.87,161.87 L114.15,162.2 C114.29,162.38 114.31,162.44 114.43,162.61 C114.61,162.87 114.75,163.06 114.96,163.34 C116.31,165.14 116.97,165.68 118.73,167.16 C118.49,167.61 116.47,169.34 115.93,169.88 C114.19,169.44 111.48,166.43 111.33,164.15 Z Z M168.26,169.86 C167.77,169.49 165.57,167.45 165.44,167.16 C167.19,165.64 167.7,165.34 169.17,163.39 L170.32,161.87 C170.79,162.17 172.01,163.57 172.84,164.16 C172.61,166.35 170.02,169.52 168.26,169.86 Z%22 style=%22fill-rule: evenodd; fill: %23fff500; %22 id=%22path10%22%3E%3C/path%3E%3C/g%3E%3C/svg%3E";

const logo = (src: string, bg: string, nama: string): IconComponent => (p) => {
  const { bg: warna = bg, label = nama, size = 96, children: _children, ...props } = p || {};
  return (
    <svg viewBox="0 0 96 96" width={size} height={size} role="img" aria-label={label} {...props}>
      <rect width="96" height="96" rx="24" fill={warna} />
      <image href={src} x="10" y="10" width="76" height="76" />
    </svg>
  );
};

const IconSatpolLogo = logo(LOGO_SATPOL, BG.biru, "Satpol PP");
const IconDamkarLogo = logo(LOGO_DAMKAR, BG.merah, "Damkar");
const IconLinmas = logo(LOGO_LINMAS, BG.hijau, "Linmas");

export const KATEGORI = [
  { id: "damkar-logo", nama: "Damkar", grup: "damkar", Icon: IconDamkarLogo },
  { id: "kebakaran", nama: "Kebakaran", grup: "damkar", Icon: IconKebakaran },
  { id: "non-kebakaran", nama: "Evakuasi Ular", grup: "damkar", Icon: IconNonKebakaran },
  { id: "kebakaran-rumah", nama: "Kebakaran Rumah", grup: "damkar", Icon: IconRumah },
  { id: "karhutla", nama: "Kebakaran Hutan & Lahan", grup: "damkar", Icon: IconKarhutla },
  { id: "kebakaran-kendaraan", nama: "Kebakaran Kendaraan", grup: "damkar", Icon: IconMobilTerbakar },
  { id: "korsleting", nama: "Korsleting Listrik", grup: "damkar", Icon: IconListrik },
  { id: "kebocoran-gas", nama: "Kebocoran Gas", grup: "damkar", Icon: IconGas },
  { id: "pertolongan-manusia", nama: "Pertolongan Manusia", grup: "damkar", Icon: IconTolong },
  { id: "evakuasi-kucing", nama: "Evakuasi Kucing", grup: "damkar", Icon: IconKucing },
  { id: "sarang-tawon", nama: "Evakuasi Sarang Tawon", grup: "damkar", Icon: IconTawon },
  { id: "evakuasi-reptil", nama: "Evakuasi Buaya / Biawak", grup: "damkar", Icon: IconBuaya },
  { id: "lepas-cincin", nama: "Pelepasan Cincin", grup: "damkar", Icon: IconCincin },
  { id: "evakuasi-sumur", nama: "Evakuasi dari Sumur", grup: "damkar", Icon: IconSumur },
  { id: "pohon-tumbang", nama: "Pohon Tumbang", grup: "damkar", Icon: IconPohon },
  { id: "kecelakaan", nama: "Kecelakaan Lalu Lintas", grup: "damkar", Icon: IconLaka },
  { id: "evakuasi-banjir", nama: "Evakuasi Banjir", grup: "damkar", Icon: IconBanjir },
  { id: "orang-tenggelam", nama: "Pencarian Orang Tenggelam", grup: "damkar", Icon: IconTenggelam },
  { id: "buka-pintu", nama: "Buka Pintu Terkunci", grup: "damkar", Icon: IconKunci },
  { id: "sosialisasi-apar", nama: "Sosialisasi APAR", grup: "damkar", Icon: IconApar },
  { id: "inspeksi-proteksi", nama: "Inspeksi Hydrant", grup: "damkar", Icon: IconHydrant },
  { id: "satpolpp", nama: "Satpol PP", grup: "tibum", Icon: IconSatpolLogo },
  { id: "piket", nama: "Piket Mako", grup: "tibum", Icon: IconPiket },
  { id: "kendaraan", nama: "Penggunaan Kendaraan", grup: "tibum", Icon: IconKendaraan },
  { id: "patroli", nama: "Patroli Wilayah", grup: "tibum", Icon: IconPatroli },
  { id: "pkl", nama: "Penertiban PKL", grup: "tibum", Icon: IconPKL },
  { id: "unjuk-rasa", nama: "Pengamanan Unjuk Rasa", grup: "tibum", Icon: IconUnjukRasa },
  { id: "pengawalan", nama: "Pengawalan", grup: "tibum", Icon: IconPengawalan },
  { id: "odgj", nama: "Penanganan ODGJ", grup: "tibum", Icon: IconODGJ },
  { id: "anjal-gepeng", nama: "Anjal dan Gepeng", grup: "tibum", Icon: IconAnjal },
  { id: "parkir", nama: "Parkir Liar", grup: "tibum", Icon: IconParkir },
  { id: "pelajar", nama: "Pelajar Bolos", grup: "tibum", Icon: IconPelajar },
  { id: "pedestrian", nama: "Satgas Pedestrian", grup: "tibum", Icon: IconPedestrian },
  { id: "balap-liar", nama: "Balap Liar", grup: "tibum", Icon: IconBalap },
  { id: "hewan-ternak", nama: "Hewan Ternak Liar", grup: "tibum", Icon: IconTernak },
  { id: "kebisingan", nama: "Gangguan Kebisingan", grup: "tibum", Icon: IconBising },
  { id: "apel", nama: "Apel Pasukan", grup: "tibum", Icon: IconApel },
  { id: "rapat", nama: "Rapat Koordinasi", grup: "tibum", Icon: IconRapat },
  { id: "aduan", nama: "Aduan Masyarakat", grup: "linmas", Icon: IconAduan },
  { id: "posyandu", nama: "Posyandu", grup: "linmas", Icon: IconPosyandu },
  { id: "pelayanan", nama: "Pelayanan Masyarakat", grup: "linmas", Icon: IconPelayanan },
  { id: "lainnya", nama: "Lainnya", grup: "linmas", Icon: IconLainnya },
  { id: "linmas", nama: "Linmas", grup: "linmas", Icon: IconLinmas },
  { id: "poskamling", nama: "Poskamling", grup: "linmas", Icon: IconPoskamling },
  { id: "pemilu", nama: "Pengamanan Pemilu", grup: "linmas", Icon: IconPemilu },
  { id: "bencana", nama: "Deteksi Dini Bencana", grup: "linmas", Icon: IconBencana },
  { id: "ronda", nama: "Ronda Malam", grup: "linmas", Icon: IconRonda },
  { id: "pelatihan-linmas", nama: "Pelatihan Linmas", grup: "linmas", Icon: IconLatihLinmas },
  { id: "pengamanan-kegiatan", nama: "Pengamanan Kegiatan Warga", grup: "linmas", Icon: IconAmanWarga },
  { id: "dapur-umum", nama: "Dapur Umum", grup: "linmas", Icon: IconDapurUmum },
  { id: "aset", nama: "Pengamanan Aset", grup: "gakda", Icon: IconAset },
  { id: "dbhcht", nama: "DBHCHT", grup: "tibum", Icon: IconRokok },
  { id: "reklame", nama: "Penertiban Reklame", grup: "gakda", Icon: IconReklame },
  { id: "miras", nama: "Operasi Miras", grup: "gakda", Icon: IconMiras },
  { id: "rumah-kos", nama: "Razia Rumah Kos", grup: "gakda", Icon: IconRumahKos },
  { id: "hiburan", nama: "Hiburan Malam", grup: "gakda", Icon: IconHiburan },
  { id: "bangunan-liar", nama: "Bangunan Liar", grup: "gakda", Icon: IconBangunanLiar },
  { id: "surat-teguran", nama: "Surat Teguran", grup: "gakda", Icon: IconTeguran },
  { id: "penyegelan", nama: "Penyegelan", grup: "gakda", Icon: IconSegel },
  { id: "sidang-tipiring", nama: "Sidang Tipiring", grup: "gakda", Icon: IconSidang },
  { id: "cek-perizinan", nama: "Pemeriksaan Perizinan", grup: "gakda", Icon: IconPerizinan },
  { id: "sosialisasi-perda", nama: "Sosialisasi Perda", grup: "gakda", Icon: IconSosper },
  { id: "penyidikan", nama: "Penyidikan PPNS", grup: "gakda", Icon: IconPPNS },
];

export const GRUP = [
  { id: "damkar", nama: "Damkar & Penyelamatan" },
  { id: "tibum", nama: "Ketertiban Umum (Tibum)" },
  { id: "linmas", nama: "Perlindungan Masyarakat (Linmas)" },
  { id: "gakda", nama: "Penegakan Perda (Gakda)" },
];

export const getKategoriByGrup = (grup: string) => KATEGORI.filter((k) => k.grup === grup);

// Pemetaan id numerik lama (1..10) ke id ikon terbaru, agar data lama tetap tampil.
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

export default function GaleriKategori() {
  return (
    <div style={{ padding: 16, fontFamily: "system-ui, sans-serif" }}>
      {GRUP.map((g) => (
        <section key={g.id}>
          <h2>{g.nama}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", gap: 16 }}>
            {getKategoriByGrup(g.id).map(({ id, nama, Icon }) => (
              <figure key={id} style={{ margin: 0, textAlign: "center", fontSize: 12 }}>
                <Icon size={80} />
                <figcaption>{nama}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
