// Static prototype data for FixedFixes.
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';

// Service categories from the Value Proposition Canvas (deck page 8).
// basePrice/unit figures are illustrative prototype values in IDR.
export const SERVICES = [
  {
    id: 'all-fix',
    name: 'All-Fix',
    desc: 'Serba perbaikan umum',
    iconSet: 'mci',
    icon: 'toolbox',
    basePrice: 120000,
  },
  {
    id: 'pipe-fix',
    name: 'Pipe-Fix',
    desc: 'Pipa & saluran air',
    iconSet: 'mci',
    icon: 'pipe-wrench',
    basePrice: 150000,
  },
  {
    id: 'wall-fix',
    name: 'Wall-Fix',
    desc: 'Dinding & cat',
    iconSet: 'mci',
    icon: 'wall',
    basePrice: 135000,
  },
  {
    id: 'e-fix',
    name: 'E-Fix',
    desc: 'Listrik & kelistrikan',
    iconSet: 'mci',
    icon: 'flash',
    basePrice: 160000,
  },
  {
    id: 'roof-fix',
    name: 'Roof-Fix',
    desc: 'Atap & talang',
    iconSet: 'mci',
    icon: 'home-roof',
    basePrice: 200000,
  },
  {
    id: 'tile-fix',
    name: 'Tile-Fix',
    desc: 'Keramik & lantai',
    iconSet: 'mci',
    icon: 'grid',
    basePrice: 175000,
  },
  {
    id: 'weld-it',
    name: 'Weld-It',
    desc: 'Pengelasan besi',
    iconSet: 'mci',
    icon: 'fire',
    basePrice: 210000,
  },
  {
    id: 'more',
    name: 'Lainnya',
    desc: 'Lihat semua',
    iconSet: 'ion',
    icon: 'grid-outline',
    basePrice: 120000,
  },
];

// Keyword table the mock AI uses to guess the service + complexity from text.
export const KEYWORD_MAP = [
  { service: 'pipe-fix', weight: 1.0, words: ['pipa', 'bocor', 'air', 'wastafel', 'kran', 'keran', 'saluran', 'mampet', 'wc', 'toilet', 'pipe', 'leak', 'faucet', 'drain', 'sink'] },
  { service: 'e-fix', weight: 1.1, words: ['listrik', 'korslet', 'korsleting', 'stop kontak', 'kabel', 'lampu', 'saklar', 'mcb', 'electric', 'wiring', 'outlet', 'short'] },
  { service: 'wall-fix', weight: 0.9, words: ['dinding', 'tembok', 'retak', 'cat', 'bocor dinding', 'plafon', 'wall', 'crack', 'paint', 'ceiling'] },
  { service: 'roof-fix', weight: 1.3, words: ['atap', 'genteng', 'talang', 'bocor atap', 'roof', 'gutter', 'tile roof'] },
  { service: 'tile-fix', weight: 1.0, words: ['keramik', 'lantai', 'ubin', 'nat', 'tile', 'floor', 'granite', 'marmer'] },
  { service: 'weld-it', weight: 1.2, words: ['las', 'besi', 'pagar', 'baja', 'weld', 'steel', 'iron', 'gate'] },
];

// Words that signal a bigger / more urgent job (bumps the estimate).
export const SEVERITY_WORDS = {
  high: ['parah', 'banjir', 'besar', 'seluruh', 'total', 'darurat', 'urgent', 'emergency', 'severe', 'flood', 'runtuh', 'patah'],
  medium: ['beberapa', 'agak', 'lumayan', 'sedang', 'medium', 'cukup'],
};

// Mock partner pool for the matching screen.
export const PARTNERS = [
  {
    id: 'p1',
    name: 'Budi Santoso',
    rating: 4.9,
    jobs: 842,
    specialty: 'Spesialis Pipa & Air',
    vehicle: 'B 3482 KXT',
    photo: 'https://i.pravatar.cc/150?img=12',
    verified: true,
  },
  {
    id: 'p2',
    name: 'Agus Pratama',
    rating: 4.8,
    jobs: 613,
    specialty: 'Spesialis Listrik',
    vehicle: 'B 9021 UYZ',
    photo: 'https://i.pravatar.cc/150?img=33',
    verified: true,
  },
  {
    id: 'p3',
    name: 'Slamet Wijaya',
    rating: 5.0,
    jobs: 1204,
    specialty: 'Spesialis Atap & Dinding',
    vehicle: 'B 1157 POL',
    photo: 'https://i.pravatar.cc/150?img=51',
    verified: true,
  },
];

// Order status timeline (Gojek-style).
export const ORDER_STAGES = [
  { key: 'searching', label: 'Mencari mitra terdekat', icon: 'magnify' },
  { key: 'confirmed', label: 'Mitra dikonfirmasi', icon: 'check-decagram' },
  { key: 'enroute', label: 'Mitra menuju lokasi', icon: 'moped' },
  { key: 'arrived', label: 'Mitra tiba di lokasi', icon: 'map-marker-check' },
  { key: 'working', label: 'Pengerjaan berlangsung', icon: 'hammer-wrench' },
  { key: 'done', label: 'Pekerjaan selesai', icon: 'party-popper' },
];

// Extended partner pool for the Halodoc-style picker. Each has price, distance,
// ETA and tags so the wizard can filter/sort by the user's chosen criteria.
// `serviceIds` = which service categories this mitra handles.
export const MITRA = [
  {
    id: 'm1',
    name: 'Budi Santoso',
    rating: 4.9,
    jobs: 842,
    photo: 'https://i.pravatar.cc/150?img=12',
    verified: true,
    serviceIds: ['pipe-fix', 'all-fix'],
    specialty: 'Spesialis Pipa & Air',
    yearsExp: 8,
    priceFrom: 120000,
    distanceKm: 1.2,
    etaMin: 12,
    available: true,
    fast: true,
    badges: ['Respon Cepat', 'Garansi 30 Hari'],
  },
  {
    id: 'm2',
    name: 'Agus Pratama',
    rating: 4.8,
    jobs: 613,
    photo: 'https://i.pravatar.cc/150?img=33',
    verified: true,
    serviceIds: ['e-fix', 'all-fix'],
    specialty: 'Spesialis Listrik',
    yearsExp: 6,
    priceFrom: 135000,
    distanceKm: 2.8,
    etaMin: 20,
    available: true,
    fast: true,
    badges: ['Bersertifikat', 'Pilihan Pengguna'],
  },
  {
    id: 'm3',
    name: 'Slamet Wijaya',
    rating: 5.0,
    jobs: 1204,
    photo: 'https://i.pravatar.cc/150?img=51',
    verified: true,
    serviceIds: ['roof-fix', 'wall-fix', 'tile-fix'],
    specialty: 'Spesialis Atap & Dinding',
    yearsExp: 12,
    priceFrom: 180000,
    distanceKm: 4.5,
    etaMin: 30,
    available: true,
    fast: false,
    badges: ['Top Rated', 'Pengalaman 12 Thn'],
  },
  {
    id: 'm4',
    name: 'Rizky Hidayat',
    rating: 4.7,
    jobs: 329,
    photo: 'https://i.pravatar.cc/150?img=7',
    verified: true,
    serviceIds: ['tile-fix', 'wall-fix', 'all-fix'],
    specialty: 'Spesialis Keramik & Lantai',
    yearsExp: 5,
    priceFrom: 150000,
    distanceKm: 3.1,
    etaMin: 25,
    available: true,
    fast: false,
    badges: ['Harga Hemat'],
  },
  {
    id: 'm5',
    name: 'Dedi Kurniawan',
    rating: 4.9,
    jobs: 977,
    photo: 'https://i.pravatar.cc/150?img=68',
    verified: true,
    serviceIds: ['weld-it', 'roof-fix'],
    specialty: 'Spesialis Las & Besi',
    yearsExp: 10,
    priceFrom: 200000,
    distanceKm: 5.9,
    etaMin: 38,
    available: true,
    fast: false,
    badges: ['Bersertifikat', 'Alat Lengkap'],
  },
  {
    id: 'm6',
    name: 'Hendra Wijaya',
    rating: 4.6,
    jobs: 188,
    photo: 'https://i.pravatar.cc/150?img=15',
    verified: true,
    serviceIds: ['pipe-fix', 'e-fix', 'all-fix'],
    specialty: 'Tukang Serbabisa',
    yearsExp: 4,
    priceFrom: 110000,
    distanceKm: 0.8,
    etaMin: 9,
    available: true,
    fast: true,
    badges: ['Respon Cepat', 'Harga Hemat'],
  },
];

// Returns mitra that can handle a given service id (falls back to all-fix pros).
export function mitraForService(serviceId) {
  const matched = MITRA.filter((m) => m.serviceIds.includes(serviceId));
  return matched.length ? matched : MITRA.filter((m) => m.serviceIds.includes('all-fix'));
}

// Wizard question steps (Halodoc/Sejasa-style sequential disclosure).
export const SEVERITY_OPTIONS = [
  { key: 'ringan', label: 'Ringan', desc: 'Masalah kecil, cepat selesai', icon: 'emoticon-happy-outline', mult: 1.0 },
  { key: 'sedang', label: 'Sedang', desc: 'Perlu beberapa jam pengerjaan', icon: 'alert-circle-outline', mult: 1.3 },
  { key: 'berat', label: 'Berat', desc: 'Kerusakan besar / menyebar', icon: 'alert-octagon-outline', mult: 1.7 },
];

export const URGENCY_OPTIONS = [
  { key: 'flexible', label: 'Fleksibel', desc: 'Bisa dijadwalkan kapan saja', icon: 'calendar-month-outline', fee: 0 },
  { key: 'today', label: 'Hari ini', desc: 'Datang hari ini juga', icon: 'calendar-today', fee: 20000 },
  { key: 'urgent', label: 'Darurat', desc: 'Secepatnya, prioritas utama', icon: 'lightning-bolt', fee: 50000 },
];

export const SORT_OPTIONS = [
  { key: 'recommended', label: 'Rekomendasi' },
  { key: 'rating', label: 'Rating' },
  { key: 'price', label: 'Termurah' },
  { key: 'distance', label: 'Terdekat' },
];

// Mock order history for the Pesanan tab.
export const ORDER_HISTORY = [
  {
    id: 'FF-820194',
    serviceId: 'pipe-fix',
    serviceName: 'Pipe-Fix',
    title: 'Pipa wastafel bocor',
    mitraName: 'Budi Santoso',
    mitraPhoto: 'https://i.pravatar.cc/150?img=12',
    date: '6 Des 2026, 14:20',
    price: 243000,
    status: 'ongoing',
    rating: null,
  },
  {
    id: 'FF-817705',
    serviceId: 'e-fix',
    serviceName: 'E-Fix',
    title: 'Stop kontak kamar korslet',
    mitraName: 'Agus Pratama',
    mitraPhoto: 'https://i.pravatar.cc/150?img=33',
    date: '2 Des 2026, 10:05',
    price: 198000,
    status: 'completed',
    rating: 5,
  },
  {
    id: 'FF-813341',
    serviceId: 'roof-fix',
    serviceName: 'Roof-Fix',
    title: 'Genteng bocor saat hujan',
    mitraName: 'Slamet Wijaya',
    mitraPhoto: 'https://i.pravatar.cc/150?img=51',
    date: '24 Nov 2026, 09:30',
    price: 465000,
    status: 'completed',
    rating: 5,
  },
  {
    id: 'FF-809920',
    serviceId: 'tile-fix',
    serviceName: 'Tile-Fix',
    title: 'Keramik dapur pecah 3 buah',
    mitraName: 'Rizky Hidayat',
    mitraPhoto: 'https://i.pravatar.cc/150?img=7',
    date: '15 Nov 2026, 16:45',
    price: 312000,
    status: 'completed',
    rating: 4,
  },
  {
    id: 'FF-804418',
    serviceId: 'wall-fix',
    serviceName: 'Wall-Fix',
    title: 'Cat dinding ruang tamu mengelupas',
    mitraName: 'Slamet Wijaya',
    mitraPhoto: 'https://i.pravatar.cc/150?img=51',
    date: '3 Nov 2026, 11:00',
    price: 540000,
    status: 'cancelled',
    rating: null,
  },
];

export const ORDER_STATUS_META = {
  ongoing: { label: 'Berlangsung', color: '#17A398', icon: 'progress-wrench' },
  completed: { label: 'Selesai', color: '#2BA84A', icon: 'check-circle' },
  cancelled: { label: 'Dibatalkan', color: '#D9534F', icon: 'close-circle' },
};

// Helper that renders the right icon family for a service.
export function ServiceIcon({ service, size, color }) {
  if (service.iconSet === 'ion') {
    return <Ionicons name={service.icon} size={size} color={color} />;
  }
  if (service.iconSet === 'fa5') {
    return <FontAwesome5 name={service.icon} size={size} color={color} />;
  }
  return <MaterialCommunityIcons name={service.icon} size={size} color={color} />;
}
