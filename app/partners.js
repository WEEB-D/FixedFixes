import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Image,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, formatRupiah } from '../src/theme';
import { mitraForService, SORT_OPTIONS, SEVERITY_OPTIONS, URGENCY_OPTIONS, SERVICES } from '../src/data';

// Halodoc-style specialist picker. Lists mitra that match the chosen service,
// sortable by rating/price/distance, each leading to a direct DM chat.
export default function Partners() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const serviceId = params.serviceId || 'all-fix';
  const service = SERVICES.find((s) => s.id === serviceId);

  const [sort, setSort] = useState('recommended');

  const severity = SEVERITY_OPTIONS.find((o) => o.key === params.severity);
  const urgency = URGENCY_OPTIONS.find((o) => o.key === params.urgency);

  const mitra = useMemo(() => {
    const list = [...mitraForService(serviceId)];
    switch (sort) {
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'price':
        list.sort((a, b) => a.priceFrom - b.priceFrom);
        break;
      case 'distance':
        list.sort((a, b) => a.distanceKm - b.distanceKm);
        break;
      default:
        // Recommended: blend of rating + availability + proximity.
        list.sort(
          (a, b) =>
            b.rating * 2 - b.distanceKm * 0.1 - (a.rating * 2 - a.distanceKm * 0.1)
        );
    }
    return list;
  }, [serviceId, sort]);

  const openChat = (m) => {
    router.push({
      pathname: '/chat',
      params: {
        mitraId: m.id,
        serviceId,
        title: service?.name || params.title || 'Perbaikan',
        price: params.price || '',
      },
    });
  };

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="arrow-back" size={24} color={colors.white} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Pilih Mitra</Text>
          <Text style={styles.headerSub}>
            {service?.name || params.title} · {mitra.length} mitra tersedia
          </Text>
        </View>
      </View>

      {/* Criteria chips from the wizard */}
      {(severity || urgency) && (
        <View style={styles.criteriaRow}>
          {severity && (
            <View style={styles.criteriaChip}>
              <MaterialCommunityIcons name={severity.icon} size={13} color={colors.navy} />
              <Text style={styles.criteriaText}>{severity.label}</Text>
            </View>
          )}
          {urgency && (
            <View style={styles.criteriaChip}>
              <MaterialCommunityIcons name={urgency.icon} size={13} color={colors.navy} />
              <Text style={styles.criteriaText}>{urgency.label}</Text>
            </View>
          )}
          {params.price ? (
            <View style={[styles.criteriaChip, styles.priceChip]}>
              <MaterialCommunityIcons name="tag-outline" size={13} color={colors.white} />
              <Text style={[styles.criteriaText, { color: colors.white }]}>
                Est. {formatRupiah(Number(params.price))}
              </Text>
            </View>
          ) : null}
        </View>
      )}

      {/* Sort bar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.sortBar}
        contentContainerStyle={{ paddingHorizontal: spacing(4), gap: 8, alignItems: 'center' }}
      >
        <MaterialCommunityIcons name="sort" size={16} color={colors.textMuted} />
        {SORT_OPTIONS.map((o) => (
          <Pressable
            key={o.key}
            style={[styles.sortChip, sort === o.key && styles.sortChipActive]}
            onPress={() => setSort(o.key)}
          >
            <Text style={[styles.sortText, sort === o.key && styles.sortTextActive]}>
              {o.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Mitra list */}
      <ScrollView contentContainerStyle={{ padding: spacing(4), paddingTop: spacing(2), paddingBottom: insets.bottom + 20 }}>
        {mitra.map((m) => (
          <View key={m.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.photoWrap}>
                <Image source={{ uri: m.photo }} style={styles.photo} />
                {m.available && <View style={styles.onlineDot} />}
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.nameRow}>
                  <Text style={styles.name}>{m.name}</Text>
                  {m.verified && (
                    <MaterialCommunityIcons name="check-decagram" size={15} color={colors.sky} />
                  )}
                </View>
                <Text style={styles.spec}>{m.specialty}</Text>
                <View style={styles.statsRow}>
                  <Ionicons name="star" size={12} color={colors.star} />
                  <Text style={styles.statStrong}>{m.rating}</Text>
                  <Text style={styles.stat}>({m.jobs})</Text>
                  <Text style={styles.statDot}>·</Text>
                  <MaterialCommunityIcons name="map-marker" size={12} color={colors.textMuted} />
                  <Text style={styles.stat}>{m.distanceKm} km</Text>
                  <Text style={styles.statDot}>·</Text>
                  <MaterialCommunityIcons name="clock-outline" size={12} color={colors.textMuted} />
                  <Text style={styles.stat}>~{m.etaMin} mnt</Text>
                </View>
              </View>
            </View>

            {/* Badges */}
            <View style={styles.badgeRow}>
              {m.badges.map((b) => (
                <View key={b} style={styles.badge}>
                  <Text style={styles.badgeText}>{b}</Text>
                </View>
              ))}
            </View>

            <View style={styles.cardBottom}>
              <View>
                <Text style={styles.priceLabel}>Mulai dari</Text>
                <Text style={styles.price}>{formatRupiah(m.priceFrom)}</Text>
              </View>
              <Pressable style={styles.chatBtn} onPress={() => openChat(m)}>
                <Ionicons name="chatbubble-ellipses" size={16} color={colors.white} />
                <Text style={styles.chatBtnText}>Chat & Pesan</Text>
              </Pressable>
            </View>
          </View>
        ))}

        <Text style={styles.footNote}>
          Semua mitra telah lolos verifikasi identitas & background check FixedFixes.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    backgroundColor: colors.navy,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(3),
    paddingHorizontal: spacing(4),
    paddingBottom: spacing(3),
  },
  headerTitle: { color: colors.white, fontSize: 17, fontWeight: '800' },
  headerSub: { color: '#B9CBDD', fontSize: 12, marginTop: 1 },

  criteriaRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
    backgroundColor: colors.navy,
    flexWrap: 'wrap',
  },
  criteriaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  priceChip: { backgroundColor: colors.accent },
  criteriaText: { fontSize: 12, fontWeight: '700', color: colors.navy },

  sortBar: {
    maxHeight: 52,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 10,
  },
  sortChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sortChipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  sortText: { fontSize: 12, color: colors.text, fontWeight: '600' },
  sortTextActive: { color: colors.white },

  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing(4),
    marginBottom: spacing(3),
  },
  cardTop: { flexDirection: 'row', gap: 12 },
  photoWrap: { position: 'relative' },
  photo: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.border },
  onlineDot: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.white,
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  spec: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 5, flexWrap: 'wrap' },
  statStrong: { fontSize: 12, fontWeight: '800', color: colors.text },
  stat: { fontSize: 12, color: colors.textMuted },
  statDot: { fontSize: 12, color: colors.border, marginHorizontal: 2 },

  badgeRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: spacing(3) },
  badge: {
    backgroundColor: colors.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  badgeText: { fontSize: 10, color: colors.navy, fontWeight: '700' },

  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing(4),
    paddingTop: spacing(3),
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  priceLabel: { fontSize: 11, color: colors.textMuted },
  price: { fontSize: 17, fontWeight: '900', color: colors.navy },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accent,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  chatBtnText: { color: colors.white, fontWeight: '800', fontSize: 13 },

  footNote: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing(2),
    fontStyle: 'italic',
    paddingHorizontal: 20,
  },
});
