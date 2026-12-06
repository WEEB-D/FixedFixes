import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '../theme';

const TABS = [
  { key: 'home', label: 'Beranda', icon: 'home' },
  { key: 'orders', label: 'Pesanan', icon: 'receipt-outline' },
  { key: 'estimator', label: 'Estimasi AI', icon: 'sparkles', center: true },
  { key: 'chat', label: 'Chat', icon: 'chatbubble-ellipses-outline' },
  { key: 'account', label: 'Akun', icon: 'person-outline' },
];

// Static bottom bar. `active` highlights a tab; `onEstimator` jumps to the AI screen.
export default function BottomNav({ active = 'home', onEstimator, onTab }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map((tab) => {
        if (tab.center) {
          return (
            <Pressable key={tab.key} style={styles.centerWrap} onPress={onEstimator}>
              <View style={styles.centerBtn}>
                <Ionicons name={tab.icon} size={24} color={colors.white} />
              </View>
              <Text style={styles.centerLabel}>{tab.label}</Text>
            </Pressable>
          );
        }
        const isActive = active === tab.key;
        return (
          <Pressable
            key={tab.key}
            style={styles.tab}
            onPress={() => onTab && onTab(tab.key)}
          >
            <Ionicons
              name={tab.icon}
              size={22}
              color={isActive ? colors.navy : colors.textMuted}
            />
            <Text style={[styles.label, isActive && styles.labelActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  tab: { alignItems: 'center', flex: 1, gap: 2 },
  label: { fontSize: 10, color: colors.textMuted },
  labelActive: { color: colors.navy, fontWeight: '700' },
  centerWrap: { alignItems: 'center', flex: 1, marginTop: -20 },
  centerBtn: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  centerLabel: { fontSize: 10, color: colors.accent, fontWeight: '700', marginTop: 3 },
});
