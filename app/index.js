import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, shadow } from '../src/theme';
import { SERVICES, ServiceIcon } from '../src/data';
import Logo from '../src/components/Logo';
import BottomNav from '../src/components/BottomNav';

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // AI chatbot path (hero card, search bar).
  const goEstimator = (serviceId) =>
    router.push({ pathname: '/estimator', params: serviceId ? { serviceId } : {} });

  // Service tiles use the step-by-step wizard (Halodoc/Sejasa style).
  const goWizard = (serviceId) =>
    router.push({ pathname: '/wizard', params: { serviceId } });

  return (
    <View style={styles.screen}>
      {/* Navy header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerTop}>
          <Logo size={22} light />
          <View style={styles.headerIcons}>
            <Ionicons name="heart-outline" size={22} color={colors.white} />
            <Ionicons name="notifications-outline" size={22} color={colors.white} />
          </View>
        </View>
        <Text style={styles.tagline}>Terhubung dengan tukang terverifikasi.</Text>

        <Pressable style={styles.search} onPress={() => goEstimator()}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <Text style={styles.searchText}>Mau perbaiki apa hari ini?</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* AI Estimator hero */}
        <Pressable style={styles.aiHero} onPress={() => goEstimator()}>
          <View style={styles.aiHeroLeft}>
            <View style={styles.aiBadge}>
              <MaterialCommunityIcons name="robot-happy" size={16} color={colors.white} />
              <Text style={styles.aiBadgeText}>FITUR UTAMA</Text>
            </View>
            <Text style={styles.aiTitle}>Estimasi Harga AI</Text>
            <Text style={styles.aiDesc}>
              Foto atau ceritakan kerusakanmu — AI kami beri harga pasti sebelum
              tukang datang. Tanpa negosiasi.
            </Text>
            <View style={styles.aiCta}>
              <Text style={styles.aiCtaText}>Coba sekarang</Text>
              <Ionicons name="arrow-forward" size={14} color={colors.navy} />
            </View>
          </View>
          <MaterialCommunityIcons
            name="chat-processing"
            size={56}
            color={colors.accentSoft}
          />
        </Pressable>

        {/* Services grid */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Layanan Spesialis</Text>
          <Text style={styles.sectionSub}>Mitra tersertifikasi & ter-background check</Text>
        </View>

        <View style={styles.grid}>
          {SERVICES.map((s) => (
            <Pressable
              key={s.id}
              style={styles.serviceCard}
              onPress={() => (s.id === 'more' ? goEstimator() : goWizard(s.id))}
            >
              <View style={styles.serviceIconWrap}>
                <ServiceIcon service={s} size={26} color={colors.navy} />
              </View>
              <Text style={styles.serviceName}>{s.name}</Text>
              <Text style={styles.serviceDesc} numberOfLines={1}>
                {s.desc}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Trust strip */}
        <View style={styles.trustRow}>
          <TrustItem icon="shield-check" label="Mitra Terverifikasi" />
          <TrustItem icon="cash-check" label="Harga Pasti" />
          <TrustItem icon="medal-outline" label="Garansi Hasil" />
        </View>

        {/* Promo banner */}
        <View style={styles.promo}>
          <View style={{ flex: 1 }}>
            <View style={styles.promoTag}>
              <Text style={styles.promoTagText}>NEW</Text>
            </View>
            <Text style={styles.promoTitle}>Darurat pipa bocor?</Text>
            <Text style={styles.promoDesc}>
              Mitra siaga 24 jam untuk wilayah Jakarta & Tangerang.
            </Text>
          </View>
          <MaterialCommunityIcons name="pipe-leak" size={46} color={colors.white} />
        </View>
      </ScrollView>

      <BottomNav
        active="home"
        onEstimator={() => goEstimator()}
        onTab={(k) => {
          if (k === 'orders') router.push('/orders');
          if (k === 'chat') router.push('/estimator');
        }}
      />
    </View>
  );
}

function TrustItem({ icon, label }) {
  return (
    <View style={styles.trustItem}>
      <MaterialCommunityIcons name={icon} size={22} color={colors.accent} />
      <Text style={styles.trustLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    backgroundColor: colors.navy,
    paddingHorizontal: spacing(4),
    paddingBottom: spacing(5),
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerIcons: { flexDirection: 'row', gap: 16 },
  tagline: { color: '#C5D4E3', fontSize: 13, marginTop: spacing(2) },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
    marginTop: spacing(4),
  },
  searchText: { color: colors.textMuted, fontSize: 14 },

  aiHero: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.navyLight,
    margin: spacing(4),
    marginBottom: 0,
    padding: spacing(4),
    borderRadius: radius.lg,
    ...shadow,
  },
  aiHeroLeft: { flex: 1, paddingRight: spacing(2) },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: colors.accent,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  aiBadgeText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  aiTitle: { color: colors.white, fontSize: 19, fontWeight: '900', marginTop: spacing(2) },
  aiDesc: { color: '#D4E0EC', fontSize: 12, marginTop: 4, lineHeight: 17 },
  aiCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    marginTop: spacing(3),
  },
  aiCtaText: { color: colors.navy, fontWeight: '800', fontSize: 12 },

  sectionHead: { paddingHorizontal: spacing(4), marginTop: spacing(5) },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  sectionSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing(3),
    marginTop: spacing(3),
  },
  serviceCard: {
    width: '25%',
    alignItems: 'center',
    paddingVertical: spacing(3),
    paddingHorizontal: spacing(1),
  },
  serviceIconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  serviceName: { fontSize: 12, fontWeight: '700', color: colors.text, marginTop: 6 },
  serviceDesc: { fontSize: 9, color: colors.textMuted, textAlign: 'center' },

  trustRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.card,
    marginHorizontal: spacing(4),
    marginTop: spacing(4),
    paddingVertical: spacing(4),
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  trustItem: { alignItems: 'center', gap: 5 },
  trustLabel: { fontSize: 11, color: colors.text, fontWeight: '600' },

  promo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent,
    margin: spacing(4),
    padding: spacing(4),
    borderRadius: radius.lg,
  },
  promoTag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  promoTagText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  promoTitle: { color: colors.white, fontSize: 17, fontWeight: '900', marginTop: 6 },
  promoDesc: { color: '#E4F6F4', fontSize: 12, marginTop: 2 },
});
