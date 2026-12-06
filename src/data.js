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
