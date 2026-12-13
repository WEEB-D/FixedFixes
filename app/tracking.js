import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  Animated,
  Easing,
  ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, shadow, formatRupiah } from '../src/theme';
import { PARTNERS, MITRA, SERVICES, ORDER_STAGES } from '../src/data';

export default function Tracking() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  // Reflect the mitra/service/price chosen in the flow (fallback to a default).
  const PARTNER =
    MITRA.find((m) => m.id === params.mitraId) || PARTNERS[0] || MITRA[0];
  const svc = SERVICES.find((s) => s.id === params.serviceId);
  const jobTitle = params.title || svc?.name || 'Pipe-Fix · Pipa wastafel bocor';
  const jobPrice = params.price ? Number(params.price) : 243000;

  const [stageIndex, setStageIndex] = useState(0);
  const [eta, setEta] = useState(12);

  // Marker animation: partner moves from top-left toward the home pin (bottom-right).
  const progress = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  // Advance through the order stages on a timer (demo).
  useEffect(() => {
    const timers = [];
    const delays = [1500, 4000, 9000, 12000, 16000]; // ms to reach stages 1..5
    delays.forEach((d, i) => {
      timers.push(setTimeout(() => setStageIndex(i + 1), d));
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  // Drive the moving marker + ETA countdown while en route.
  useEffect(() => {
    if (stageIndex === 2) {
      Animated.timing(progress, {
        toValue: 1,
        duration: 7000,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }).start();
      const c = setInterval(() => setEta((e) => Math.max(1, e - 1)), 700);
      return () => clearInterval(c);
    }
    if (stageIndex >= 3) {
      progress.setValue(1);
      setEta(0);
    }
  }, [stageIndex]);

  // Pulsing home marker.
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const moveX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 190] });
  const moveY = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 150] });
  const pulseScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 2.2] });
  const pulseOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0] });

  const stage = ORDER_STAGES[stageIndex];
  const isSearching = stageIndex === 0;
  const isDone = stageIndex >= ORDER_STAGES.length - 1;

  return (
    <View style={styles.screen}>
      {/* Map area */}
      <View style={styles.map}>
        {/* Decorative "roads" */}
        <View style={[styles.road, { top: 110, transform: [{ rotate: '-8deg' }] }]} />
        <View style={[styles.road, { top: 240, transform: [{ rotate: '6deg' }] }]} />
        <View style={[styles.roadV, { left: 90 }]} />
        <View style={[styles.roadV, { left: 240 }]} />

        {/* Route line */}
        <View style={styles.routeLine} />

        {/* Home marker (destination) */}
        <View style={[styles.homeMarker]}>
          <Animated.View
            style={[
              styles.pulse,
              { transform: [{ scale: pulseScale }], opacity: pulseOpacity },
            ]}
          />
          <View style={styles.homePin}>
            <Ionicons name="home" size={16} color={colors.white} />
          </View>
          <Text style={styles.markerLabel}>Rumah kamu</Text>
        </View>

        {/* Partner marker (moving) */}
        <Animated.View
          style={[
            styles.partnerMarker,
            { transform: [{ translateX: moveX }, { translateY: moveY }] },
          ]}
        >
          <View style={styles.partnerPin}>
            <MaterialCommunityIcons name="moped" size={18} color={colors.white} />
          </View>
        </Animated.View>

        {/* Back button */}
        <Pressable
          style={[styles.backBtn, { top: insets.top + 8 }]}
          onPress={() => router.replace('/')}
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={22} color={colors.navy} />
        </Pressable>

        {/* ETA pill */}
        {!isDone && (
          <View style={[styles.etaPill, { top: insets.top + 8 }]}>
            <MaterialCommunityIcons name="clock-fast" size={16} color={colors.accent} />
            <Text style={styles.etaText}>
              {isSearching ? 'Mencari…' : eta > 0 ? `Tiba ~${eta} mnt` : 'Hampir tiba'}
            </Text>
          </View>
        )}
      </View>

      {/* Bottom sheet */}
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.grabber} />

        {isSearching ? (
          <SearchingState />
        ) : (
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Status banner */}
            <View style={styles.statusBanner}>
              <MaterialCommunityIcons name={stage.icon} size={20} color={colors.accent} />
              <Text style={styles.statusText}>{stage.label}</Text>
            </View>

            {/* Partner card */}
            <View style={styles.partnerCard}>
              <Image source={{ uri: PARTNER.photo }} style={styles.partnerPhoto} />
              <View style={{ flex: 1 }}>
                <View style={styles.nameRow}>
                  <Text style={styles.partnerName}>{PARTNER.name}</Text>
                  {PARTNER.verified && (
                    <MaterialCommunityIcons name="check-decagram" size={16} color={colors.sky} />
                  )}
                </View>
                <Text style={styles.partnerSpec}>{PARTNER.specialty}</Text>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={13} color={colors.star} />
                  <Text style={styles.ratingText}>
                    {PARTNER.rating} · {PARTNER.jobs} pekerjaan
                  </Text>
                </View>
              </View>
              <View style={styles.plate}>
                <Text style={styles.plateText}>{PARTNER.vehicle || 'B 3482 KXT'}</Text>
              </View>
            </View>

            {/* Contact actions */}
            <View style={styles.contactRow}>
              <Pressable
                style={styles.contactBtn}
                onPress={() =>
                  router.push({
                    pathname: '/chat',
                    params: {
                      mitraId: PARTNER.id,
                      serviceId: params.serviceId,
                      title: jobTitle,
                      price: String(jobPrice),
                    },
                  })
                }
              >
                <Ionicons name="chatbubble-ellipses" size={18} color={colors.navy} />
                <Text style={styles.contactText}>Chat</Text>
              </Pressable>
              <Pressable style={styles.contactBtn}>
                <Ionicons name="call" size={18} color={colors.navy} />
                <Text style={styles.contactText}>Telepon</Text>
              </Pressable>
              <Pressable style={[styles.contactBtn, styles.shareBtn]}>
                <MaterialCommunityIcons name="shield-account" size={18} color={colors.white} />
                <Text style={[styles.contactText, { color: colors.white }]}>Bagikan Perjalanan</Text>
              </Pressable>
            </View>

            {/* Order details */}
            <View style={styles.orderBox}>
              <View style={styles.orderRow}>
                <Text style={styles.orderLabel}>Layanan</Text>
                <Text style={styles.orderValue}>{jobTitle}</Text>
              </View>
              <View style={styles.orderRow}>
                <Text style={styles.orderLabel}>Harga Pasti</Text>
                <Text style={[styles.orderValue, styles.orderPrice]}>{formatRupiah(jobPrice)}</Text>
              </View>
              <View style={styles.orderRow}>
                <Text style={styles.orderLabel}>ID Pesanan</Text>
                <Text style={styles.orderValue}>#FF-820194</Text>
              </View>
            </View>

            {/* Timeline */}
            <Text style={styles.timelineHead}>Status Pesanan</Text>
            <View style={styles.timeline}>
              {ORDER_STAGES.map((s, i) => {
                const reached = i <= stageIndex;
                const current = i === stageIndex;
                return (
                  <View key={s.key} style={styles.tlRow}>
                    <View style={styles.tlLeft}>
                      <View
                        style={[
                          styles.tlDot,
                          reached && styles.tlDotActive,
                          current && styles.tlDotCurrent,
                        ]}
                      >
                        <MaterialCommunityIcons
                          name={s.icon}
                          size={13}
                          color={reached ? colors.white : colors.textMuted}
                        />
                      </View>
                      {i < ORDER_STAGES.length - 1 && (
                        <View style={[styles.tlLine, reached && styles.tlLineActive]} />
                      )}
                    </View>
                    <Text style={[styles.tlLabel, current && styles.tlLabelCurrent]}>
                      {s.label}
                    </Text>
                  </View>
                );
              })}
            </View>

            {isDone && (
              <Pressable style={styles.doneBtn} onPress={() => router.replace('/')}>
                <Text style={styles.doneBtnText}>Beri Rating & Selesai</Text>
              </Pressable>
            )}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

function SearchingState() {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 1200, easing: Easing.linear, useNativeDriver: true })
    ).start();
  }, []);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <View style={styles.searching}>
      <Animated.View style={{ transform: [{ rotate }] }}>
        <MaterialCommunityIcons name="radar" size={40} color={colors.accent} />
      </Animated.View>
      <Text style={styles.searchingTitle}>Mencari mitra terdekat…</Text>
      <Text style={styles.searchingSub}>
        Kami mencocokkan kamu dengan spesialis terverifikasi di sekitar lokasimu.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  map: {
    flex: 1,
    backgroundColor: '#DCE6D8',
    overflow: 'hidden',
  },
  road: {
    position: 'absolute',
    width: '160%',
    height: 22,
    backgroundColor: '#EAF0E7',
    left: -40,
  },
  roadV: { position: 'absolute', top: -40, width: 18, height: '160%', backgroundColor: '#EAF0E7' },
  routeLine: {
    position: 'absolute',
    left: 70,
    top: 150,
    width: 210,
    height: 170,
    borderLeftWidth: 4,
    borderBottomWidth: 4,
    borderColor: colors.accent,
    borderBottomLeftRadius: 40,
    borderStyle: 'dashed',
    opacity: 0.6,
  },
  homeMarker: { position: 'absolute', left: 250, top: 300, alignItems: 'center' },
  pulse: {
    position: 'absolute',
    top: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.navy,
  },
  homePin: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  partnerMarker: { position: 'absolute', left: 60, top: 140 },
  partnerPin: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
    ...shadow,
  },
  markerLabel: {
    fontSize: 10,
    color: colors.navy,
    fontWeight: '700',
    marginTop: 3,
    backgroundColor: 'rgba(255,255,255,0.8)',
    paddingHorizontal: 5,
    borderRadius: 4,
  },
  backBtn: {
    position: 'absolute',
    left: spacing(4),
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  etaPill: {
    position: 'absolute',
    right: spacing(4),
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    ...shadow,
  },
  etaText: { fontWeight: '800', color: colors.navy, fontSize: 13 },

  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing(4),
    paddingTop: spacing(2),
    maxHeight: '62%',
    ...shadow,
  },
  grabber: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: spacing(3),
  },

  searching: { alignItems: 'center', paddingVertical: spacing(6), gap: 10 },
  searchingTitle: { fontSize: 16, fontWeight: '800', color: colors.navy },
  searchingSub: { fontSize: 13, color: colors.textMuted, textAlign: 'center', paddingHorizontal: 20 },

  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.accentSoft,
    padding: spacing(3),
    borderRadius: radius.md,
    marginBottom: spacing(3),
  },
  statusText: { fontWeight: '800', color: colors.navy, fontSize: 14 },

  partnerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: spacing(2),
  },
  partnerPhoto: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.border },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  partnerName: { fontSize: 16, fontWeight: '800', color: colors.text },
  partnerSpec: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  ratingText: { fontSize: 12, color: colors.text, fontWeight: '600' },
  plate: {
    backgroundColor: colors.bg,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  plateText: { fontWeight: '800', color: colors.navy, fontSize: 12 },

  contactRow: { flexDirection: 'row', gap: 8, marginVertical: spacing(3) },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: colors.bg,
    paddingVertical: spacing(3),
    borderRadius: radius.md,
    flex: 1,
  },
  shareBtn: { backgroundColor: colors.navy, flex: 1.6 },
  contactText: { fontWeight: '700', color: colors.navy, fontSize: 12 },

  orderBox: {
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    padding: spacing(3),
    gap: 8,
    marginBottom: spacing(4),
  },
  orderRow: { flexDirection: 'row', justifyContent: 'space-between' },
  orderLabel: { fontSize: 12, color: colors.textMuted },
  orderValue: { fontSize: 12, color: colors.text, fontWeight: '600', maxWidth: '65%', textAlign: 'right' },
  orderPrice: { color: colors.accent, fontWeight: '900', fontSize: 14 },

  timelineHead: { fontSize: 14, fontWeight: '800', color: colors.text, marginBottom: spacing(3) },
  timeline: { marginBottom: spacing(4) },
  tlRow: { flexDirection: 'row', gap: 12 },
  tlLeft: { alignItems: 'center', width: 26 },
  tlDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tlDotActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  tlDotCurrent: { backgroundColor: colors.navy, borderColor: colors.navy },
  tlLine: { width: 2, flex: 1, minHeight: 18, backgroundColor: colors.border },
  tlLineActive: { backgroundColor: colors.accent },
  tlLabel: { fontSize: 13, color: colors.textMuted, paddingTop: 4, paddingBottom: 10, flex: 1 },
  tlLabelCurrent: { color: colors.navy, fontWeight: '800' },

  doneBtn: {
    backgroundColor: colors.accent,
    paddingVertical: spacing(4),
    borderRadius: radius.md,
    alignItems: 'center',
    marginBottom: spacing(2),
  },
  doneBtnText: { color: colors.white, fontWeight: '800', fontSize: 15 },
});
