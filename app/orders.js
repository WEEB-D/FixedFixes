import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, formatRupiah } from '../src/theme';
import { ORDER_HISTORY, ORDER_STATUS_META } from '../src/data';
import BottomNav from '../src/components/BottomNav';

const FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'ongoing', label: 'Berlangsung' },
  { key: 'completed', label: 'Selesai' },
  { key: 'cancelled', label: 'Dibatalkan' },
];

// Mock order history (Pesanan tab).
export default function Orders() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState('all');

  const orders =
    filter === 'all' ? ORDER_HISTORY : ORDER_HISTORY.filter((o) => o.status === filter);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Text style={styles.headerTitle}>Pesanan Saya</Text>
        <Text style={styles.headerSub}>Riwayat & status perbaikan kamu</Text>
      </View>

      {/* Filter tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={{ paddingHorizontal: spacing(4), gap: 8 }}
      >
        {FILTERS.map((f) => (
          <Pressable
            key={f.key}
            style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={{ padding: spacing(4), paddingTop: spacing(2), paddingBottom: 24 }}>
        {orders.length === 0 && (
          <View style={styles.empty}>
            <MaterialCommunityIcons name="clipboard-text-outline" size={46} color={colors.border} />
            <Text style={styles.emptyText}>Belum ada pesanan di kategori ini.</Text>
          </View>
        )}

        {orders.map((o) => {
          const meta = ORDER_STATUS_META[o.status];
          return (
            <View key={o.id} style={styles.card}>
              <View style={styles.cardHead}>
                <View style={styles.serviceTag}>
                  <Text style={styles.serviceTagText}>{o.serviceName}</Text>
                </View>
                <View style={[styles.statusChip, { backgroundColor: meta.color + '22' }]}>
                  <MaterialCommunityIcons name={meta.icon} size={13} color={meta.color} />
                  <Text style={[styles.statusChipText, { color: meta.color }]}>{meta.label}</Text>
                </View>
              </View>

              <Text style={styles.title}>{o.title}</Text>

              <View style={styles.mitraRow}>
                <Image source={{ uri: o.mitraPhoto }} style={styles.mitraPhoto} />
                <Text style={styles.mitraName}>{o.mitraName}</Text>
                {o.rating ? (
                  <View style={styles.ratingPill}>
                    <Ionicons name="star" size={11} color={colors.star} />
                    <Text style={styles.ratingText}>{o.rating}.0</Text>
                  </View>
                ) : null}
              </View>

              <View style={styles.cardFoot}>
                <View>
                  <Text style={styles.dateText}>{o.date}</Text>
                  <Text style={styles.idText}>#{o.id}</Text>
                </View>
                <Text style={styles.price}>{formatRupiah(o.price)}</Text>
              </View>

              <View style={styles.actionRow}>
                {o.status === 'ongoing' ? (
                  <Pressable style={styles.primaryAction} onPress={() => router.push('/tracking')}>
                    <Text style={styles.primaryActionText}>Lacak Pesanan</Text>
                  </Pressable>
                ) : (
                  <Pressable style={styles.secondaryAction} onPress={() => router.push('/')}>
                    <MaterialCommunityIcons name="refresh" size={15} color={colors.navy} />
                    <Text style={styles.secondaryActionText}>Pesan Lagi</Text>
                  </Pressable>
                )}
                {o.status === 'completed' && (
                  <Pressable style={styles.secondaryAction}>
                    <MaterialCommunityIcons name="receipt" size={15} color={colors.navy} />
                    <Text style={styles.secondaryActionText}>Lihat Invoice</Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

      <BottomNav
        active="orders"
        onEstimator={() => router.push('/estimator')}
        onTab={(k) => {
          if (k === 'home') router.replace('/');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    backgroundColor: colors.navy,
    paddingHorizontal: spacing(4),
    paddingBottom: spacing(4),
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  headerTitle: { color: colors.white, fontSize: 22, fontWeight: '900' },
  headerSub: { color: '#C5D4E3', fontSize: 13, marginTop: 2 },

  filterBar: { maxHeight: 56, paddingVertical: 12 },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  filterText: { fontSize: 13, color: colors.text, fontWeight: '600' },
  filterTextActive: { color: colors.white },

  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing(4),
    marginBottom: spacing(3),
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  serviceTag: { backgroundColor: colors.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.sm },
  serviceTagText: { fontSize: 11, fontWeight: '800', color: colors.navy },
  statusChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  statusChipText: { fontSize: 11, fontWeight: '800' },

  title: { fontSize: 16, fontWeight: '800', color: colors.text, marginTop: spacing(3) },

  mitraRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing(3) },
  mitraPhoto: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.border },
  mitraName: { fontSize: 13, color: colors.text, fontWeight: '600' },
  ratingPill: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: colors.bg, paddingHorizontal: 7, paddingVertical: 2, borderRadius: radius.pill },
  ratingText: { fontSize: 11, fontWeight: '700', color: colors.text },

  cardFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing(3),
    paddingTop: spacing(3),
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dateText: { fontSize: 12, color: colors.textMuted },
  idText: { fontSize: 11, color: colors.textMuted, marginTop: 1 },
  price: { fontSize: 17, fontWeight: '900', color: colors.navy },

  actionRow: { flexDirection: 'row', gap: 8, marginTop: spacing(3) },
  primaryAction: {
    flex: 1,
    backgroundColor: colors.accent,
    paddingVertical: spacing(3),
    borderRadius: radius.md,
    alignItems: 'center',
  },
  primaryActionText: { color: colors.white, fontWeight: '800', fontSize: 13 },
  secondaryAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.bg,
    paddingVertical: spacing(3),
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryActionText: { color: colors.navy, fontWeight: '700', fontSize: 13 },

  empty: { alignItems: 'center', paddingVertical: 60, gap: 10 },
  emptyText: { color: colors.textMuted, fontSize: 13 },
});
