import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing, formatRupiah } from '../theme';

function Row({ label, value, hint, strong }) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, strong && styles.rowLabelStrong]}>{label}</Text>
        {hint ? <Text style={styles.rowHint}>{hint}</Text> : null}
      </View>
      <Text style={[styles.rowValue, strong && styles.rowValueStrong]}>{value}</Text>
    </View>
  );
}

// Visual breakdown of the fixed-price estimate inside a chat bubble.
export default function EstimateCard({ estimate }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="robot-happy" size={18} color={colors.accent} />
        <Text style={styles.headerText}>Estimasi AI — {estimate.service.name}</Text>
        {estimate.source === 'ai' && (
          <View style={styles.liveTag}>
            <MaterialCommunityIcons name="lightning-bolt" size={10} color={colors.white} />
            <Text style={styles.liveTagText}>Gemini</Text>
          </View>
        )}
      </View>

      {estimate.diagnosis ? (
        <Text style={styles.diagnosis}>{estimate.diagnosis}</Text>
      ) : null}

      <View style={styles.priceBlock}>
        <Text style={styles.priceLabel}>Harga Pasti (Fixed)</Text>
        <Text style={styles.price}>{formatRupiah(estimate.total)}</Text>
        <Text style={styles.priceRange}>
          Kisaran {formatRupiah(estimate.rangeLow)} – {formatRupiah(estimate.rangeHigh)}
        </Text>
      </View>

      <View style={styles.divider} />

      <Row label="Jasa tukang" value={formatRupiah(estimate.labor)} />
      <Row label="Estimasi material" value={formatRupiah(estimate.material)} />
      <Row
        label="Margin platform"
        hint={`${Math.round(estimate.marginRate * 100)}% — biaya layanan FixedFixes`}
        value={formatRupiah(estimate.margin)}
      />
      <Row
        label="Buffer pengaman"
        hint={`${Math.round(estimate.bufferRate * 100)}% — antisipasi kendala tak terduga`}
        value={formatRupiah(estimate.buffer)}
      />
      {estimate.baseFee ? (
        <Row
          label="Biaya pemesanan"
          hint="Base fee FixedFixes per pesanan"
          value={formatRupiah(estimate.baseFee)}
        />
      ) : null}

      <View style={styles.divider} />
      <Row label="Total" value={formatRupiah(estimate.total)} strong />

      <View style={styles.metaRow}>
        <View style={styles.metaChip}>
          <MaterialCommunityIcons name="clock-outline" size={14} color={colors.navy} />
          <Text style={styles.metaText}>~{estimate.hours} jam</Text>
        </View>
        <View style={styles.metaChip}>
          <MaterialCommunityIcons name="shield-check" size={14} color={colors.success} />
          <Text style={styles.metaText}>Bergaransi</Text>
        </View>
        <View style={styles.metaChip}>
          <MaterialCommunityIcons name="target" size={14} color={colors.accent} />
          <Text style={styles.metaText}>Yakin {Math.round(estimate.confidence * 100)}%</Text>
        </View>
      </View>

      <Text style={styles.footnote}>
        Harga sudah final — tanpa tawar-menawar di lokasi.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing(4),
    width: '100%',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: spacing(2) },
  headerText: { fontWeight: '700', color: colors.navy, fontSize: 13, flexShrink: 1 },
  liveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.accent,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  liveTagText: { color: colors.white, fontSize: 9, fontWeight: '800' },
  diagnosis: {
    fontSize: 12,
    color: colors.textMuted,
    fontStyle: 'italic',
    marginBottom: spacing(3),
    lineHeight: 17,
  },
  priceBlock: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: spacing(3),
    alignItems: 'center',
  },
  priceLabel: { color: colors.navy, fontSize: 12, fontWeight: '600' },
  price: { color: colors.navy, fontSize: 28, fontWeight: '900', marginTop: 2 },
  priceRange: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing(3) },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing(2) },
  rowLabel: { color: colors.text, fontSize: 13 },
  rowLabelStrong: { fontWeight: '800', fontSize: 15 },
  rowHint: { color: colors.textMuted, fontSize: 10, marginTop: 1 },
  rowValue: { color: colors.text, fontSize: 13, fontWeight: '600' },
  rowValueStrong: { fontWeight: '900', fontSize: 16, color: colors.navy },
  metaRow: { flexDirection: 'row', gap: 8, marginTop: spacing(3), flexWrap: 'wrap' },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.bg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  metaText: { fontSize: 11, color: colors.text, fontWeight: '600' },
  footnote: { fontSize: 11, color: colors.textMuted, marginTop: spacing(3), fontStyle: 'italic' },
});
