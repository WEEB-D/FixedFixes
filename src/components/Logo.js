import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme';

// "Fixed" in white + "Fixes" in accent, with a wrench/screwdriver mark (deck logo).
export default function Logo({ size = 22, light = false }) {
  const baseColor = light ? colors.white : colors.navy;
  return (
    <View style={styles.row}>
      <MaterialCommunityIcons
        name="wrench"
        size={size + 2}
        color={light ? colors.white : colors.navy}
        style={{ transform: [{ rotate: '45deg' }] }}
      />
      <Text style={[styles.text, { fontSize: size, color: baseColor }]}>
        Fixed<Text style={{ color: colors.accent }}>Fixes</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  text: { fontWeight: '800', letterSpacing: -0.5 },
});
