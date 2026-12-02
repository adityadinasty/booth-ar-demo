import {
  Armchair,
  BadgeCheck,
  Car,
  FolderOpen,
  LayoutGrid,
  Maximize,
  Monitor,
  PencilOff,
  Presentation,
  Ruler,
  ScanEye,
  Share2,
  Smartphone,
  SquareDashed,
  Users,
  type LucideIcon,
} from "lucide-react"

export const BRAND_NAME = "BoothView"

export const STORY = {
  eyebrow: "Konsep Desain",
  headline: "Booth otomotif modern 6×6 meter yang dirancang untuk pengalaman premium.",
  body: "Island booth terbuka empat sisi dengan area display kendaraan, meeting area, dan LED branding wall. Setiap zona disusun agar pengunjung mengalir alami dari ketertarikan awal hingga percakapan bisnis, dan meninggalkan kesan brand yang kuat.",
  highlights: [
    { icon: Car, title: "Area Display Kendaraan", description: "Turntable sebagai titik fokus utama." },
    { icon: Armchair, title: "Meeting Area", description: "Ruang diskusi semi-privat untuk calon klien." },
    { icon: Monitor, title: "LED Branding Wall", description: "Layar besar yang memperkuat identitas brand." },
  ],
} satisfies {
  eyebrow: string
  headline: string
  body: string
  highlights: { icon: LucideIcon; title: string; description: string }[]
}

export const SITE_URL = "https://booth-ar-demo.vercel.app"

export const BOOTH = {
  name: "Booth Otomotif Modern",
  size: "6 × 6 m",
  tag: "Island Booth 6 × 6 m · Siap Produksi",
  description:
    "Konsep island booth terbuka empat sisi dengan fokus pada display kendaraan dan pengalaman brand yang imersif.",
  heroImage: "/img/hero.png",
  heroAlt:
    "Render booth pameran otomotif 6x6 meter dengan layar LED melengkung, mobil di atas turntable, dan meja resepsionis",
} as const

export const CONTACT = {
  // Ganti dengan nomor WhatsApp bisnis (format internasional, tanpa "+"), mis. 6281234567890
  whatsappNumber: "",
  proposalEmail: "hello@boothview.example",
} as const

export const WHATSAPP_URL = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
  `Halo, saya tertarik dengan desain ${BOOTH.name} 6x6.`
)}`

export const PROPOSAL_URL = `mailto:${CONTACT.proposalEmail}?subject=${encodeURIComponent(
  `Request Proposal - ${BOOTH.name} 6x6`
)}`

export const NAV_LINKS = [
  { label: "Proyek", href: "#proyek" },
  { label: "Galeri", href: "#galeri" },
  { label: "3D", href: "#model-3d" },
  { label: "AR", href: "#ar" },
] as const

export type ProjectInfoItem = {
  label: string
  value: string
  icon: LucideIcon
}

export const PROJECT_INFO: ProjectInfoItem[] = [
  { label: "Nama Booth", value: BOOTH.name, icon: FolderOpen },
  { label: "Ukuran Booth", value: "6 × 6 Meter", icon: Ruler },
  { label: "Luas Area", value: "36 m²", icon: SquareDashed },
  { label: "Tipe Booth", value: "Island Booth", icon: LayoutGrid },
  { label: "Kapasitas Pengunjung", value: "10–20 Orang", icon: Users },
]

export type GalleryImage = {
  src: string
  title: string
  code: string
  alt: string
}

export const GALLERY_IMAGES: GalleryImage[] = [
  {
    src: "/img/front.png",
    title: "Perspektif Depan",
    code: "CAM_01",
    alt: "Perspektif depan booth dengan dinding LED dan meja resepsionis",
  },
  {
    src: "/img/side.png",
    title: "Perspektif Samping",
    code: "CAM_02",
    alt: "Perspektif samping booth dengan platform bercahaya biru dan kolom branding",
  },
  {
    src: "/img/meeting.png",
    title: "Area Meeting",
    code: "CAM_03",
    alt: "Area meeting dengan meja bundar putih dan kursi hitam",
  },
  {
    src: "/img/display.png",
    title: "Area Display Produk",
    code: "CAM_04",
    alt: "Area display produk dengan mobil di turntable dan kiosk interaktif",
  },
]

export const VIEWER = {
  model: "/models/modernbooth.glb",
  poster: "/images/booth-cover.jpg",
  // Opsional: file .usdz untuk iOS Quick Look, mis. "/models/booth.usdz"
  iosModel: undefined as string | undefined,
} as const

export type WalkthroughPoi = {
  id: string
  title: string
  description: string
  /** Letak penanda 3D [x, y, z] dalam meter relatif pusat booth. */
  marker: [number, number, number]
  /** Posisi berdiri saat berpindah ke titik ini [x, z]; pandangan diarahkan ke penanda. */
  stand: [number, number]
}

// Koordinat spesifik terhadap model aktif (modernbooth.glb); sesuaikan bila model diganti.
export const WALKTHROUGH_POIS: WalkthroughPoi[] = [
  {
    id: "entrance",
    title: "Pintu Masuk",
    description: "Sisi depan booth: kesan pertama bagi pengunjung yang melintas.",
    marker: [0, 2.4, 2.4],
    stand: [-1.2, 4.6],
  },
  {
    id: "display",
    title: "Area Display Utama",
    description: "Titik fokus booth untuk produk dan presentasi brand.",
    marker: [1.25, 1.3, 0],
    stand: [-1, 1.6],
  },
  {
    id: "wood-wall",
    title: "Dinding Kayu",
    description: "Aksen hangat dari panel kayu vertikal sebagai latar suasana.",
    marker: [-3, 1.7, 0],
    stand: [-1.5, 0],
  },
  {
    id: "back-panel",
    title: "Panel Belakang",
    description: "Area belakang untuk branding dan ruang diskusi bersama klien.",
    marker: [0.5, 2, -2.4],
    stand: [0.8, 0.2],
  },
]

export const AR_IMAGE = {
  src: "/img/ar.png",
  alt: "Tampilan kamera smartphone yang menempatkan model booth secara AR di lantai hall pameran",
} as const

export const AR_FEATURES = [
  {
    icon: Maximize,
    title: "Skala 1:1 yang akurat",
    description: "Rasakan proporsi 36 m² langsung di lokasi.",
  },
  {
    icon: Smartphone,
    title: "Tanpa aplikasi tambahan",
    description: "Berjalan di browser iOS & Android.",
  },
  {
    icon: Share2,
    title: "Mudah dibagikan",
    description: "Kirim satu tautan ke seluruh tim klien.",
  },
] satisfies { icon: LucideIcon; title: string; description: string }[]

export const BENEFITS = [
  {
    icon: BadgeCheck,
    title: "Persetujuan Klien Lebih Cepat",
    description:
      "Keputusan diambil dalam satu sesi presentasi, bukan berminggu-minggu bolak-balik email.",
  },
  {
    icon: PencilOff,
    title: "Mengurangi Revisi Desain",
    description:
      "Masalah proporsi dan alur pengunjung terlihat lebih awal, sebelum material dipotong.",
  },
  {
    icon: Presentation,
    title: "Presentasi Lebih Profesional",
    description:
      "Tampil beda dari kompetitor dengan pengalaman 3D & AR yang interaktif dan modern.",
  },
  {
    icon: ScanEye,
    title: "Visualisasi Lebih Realistis",
    description:
      "Klien melihat skala, material, dan pencahayaan booth secara nyata, bukan sekadar gambar 2D.",
  },
] satisfies { icon: LucideIcon; title: string; description: string }[]
