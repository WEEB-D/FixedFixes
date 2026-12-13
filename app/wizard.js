import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '../src/theme';
import { SERVICES, ServiceIcon, SEVERITY_OPTIONS, URGENCY_OPTIONS } from '../src/data';

// Sequential "disclose your problem" flow (Halodoc / Sejasa style):
//   Step 1: severity  →  Step 2: urgency  →  Step 3: short description
// then hands the collected criteria to the partner picker.
export default function Wizard() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { serviceId } = useLocalSearchParams();
  const service = SERVICES.find((s) => s.id === serviceId) || SERVICES[0];

  const [step, setStep] = useState(0);
  const [severity, setSeverity] = useState(null);
  const [urgency, setUrgency] = useState(null);
  const [note, setNote] = useState('');

  const totalSteps = 3;

  const canNext =
    (step === 0 && severity) || (step === 1 && urgency) || step === 2;

  const goNext = () => {
    if (step < totalSteps - 1) {
      setStep(step + 1);
      return;
    }
    // Finished — go to partner picker with the chosen criteria.
    router.push({
      pathname: '/partners',
      params: {
        serviceId: service.id,
        title: service.name,
        severity: severity || 'sedang',
        urgency: urgency || 'flexible',
        note,
      },
    });
  };

  const goBack = () => {
    if (step === 0) router.back();
    else setStep(step - 1);
  };

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={goBack} hitSlop={10}>
          <Ionicons name="arrow-back" size={24} color={colors.white} />
        </Pressable>
        <View style={styles.headerCenter}>
          <View style={styles.headerIcon}>
            <ServiceIcon service={service} size={20} color={colors.navy} />
          </View>
          <Text style={styles.headerTitle}>{service.name}</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      {/* Progress */}
      <View style={styles.progress}>
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={[styles.progressBar, i <= step && styles.progressBarActive]}
          />
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing(4), paddingBottom: 120 }}>
        <Text style={styles.stepCount}>Langkah {step + 1} dari {totalSteps}</Text>

        {step === 0 && (
          <>
            <Text style={styles.question}>Seberapa parah kerusakannya?</Text>
            <Text style={styles.subQuestion}>
              Bantu kami pilih mitra dan estimasi yang tepat.
            </Text>
            {SEVERITY_OPTIONS.map((opt) => (
              <OptionCard
                key={opt.key}
                opt={opt}
                selected={severity === opt.key}
                onPress={() => setSeverity(opt.key)}
              />
            ))}
          </>
        )}

        {step === 1 && (
          <>
            <Text style={styles.question}>Kapan kamu butuh mitra datang?</Text>
            <Text style={styles.subQuestion}>
              Semakin cepat, mungkin ada biaya prioritas tambahan.
            </Text>
            {URGENCY_OPTIONS.map((opt) => (
              <OptionCard
                key={opt.key}
                opt={opt}
                selected={urgency === opt.key}
                onPress={() => setUrgency(opt.key)}
                trailing={opt.fee > 0 ? `+Rp${opt.fee.toLocaleString('id-ID')}` : 'Gratis'}
              />
            ))}
          </>
        )}

        {step === 2 && (
          <>
            <Text style={styles.question}>Ceritakan detail masalahnya</Text>
            <Text style={styles.subQuestion}>
              Opsional, tapi membantu mitra bersiap. (Butuh estimasi harga AI?
              Gunakan tombol Estimasi AI.)
            </Text>
            <TextInput
              style={styles.noteInput}
              placeholder="Contoh: pipa di bawah wastafel dapur menetes sejak kemarin…"
              placeholderTextColor={colors.textMuted}
              value={note}
              onChangeText={setNote}
              multiline
              textAlignVertical="top"
              underlineColorAndroid="transparent"
            />

            {/* Summary */}
            <View style={styles.summary}>
              <Text style={styles.summaryTitle}>Ringkasan</Text>
              <SummaryRow label="Layanan" value={service.name} />
              <SummaryRow
                label="Tingkat kerusakan"
                value={SEVERITY_OPTIONS.find((o) => o.key === severity)?.label || '-'}
              />
              <SummaryRow
                label="Urgensi"
                value={URGENCY_OPTIONS.find((o) => o.key === urgency)?.label || '-'}
              />
            </View>
          </>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Pressable
          style={[styles.nextBtn, !canNext && styles.nextBtnOff]}
          onPress={goNext}
          disabled={!canNext}
        >
          <Text style={styles.nextBtnText}>
            {step < totalSteps - 1 ? 'Lanjut' : 'Lihat Mitra Tersedia'}
          </Text>
          <Ionicons name="arrow-forward" size={18} color={colors.white} />
        </Pressable>
      </View>
    </View>
  );
}

function OptionCard({ opt, selected, onPress, trailing }) {
  return (
    <Pressable
      style={[styles.option, selected && styles.optionSelected]}
      onPress={onPress}
    >
      <View style={[styles.optionIcon, selected && styles.optionIconSelected]}>
        <MaterialCommunityIcons
          name={opt.icon}
          size={22}
          color={selected ? colors.white : colors.navy}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.optionLabel}>{opt.label}</Text>
        <Text style={styles.optionDesc}>{opt.desc}</Text>
      </View>
      {trailing ? <Text style={styles.optionTrailing}>{trailing}</Text> : null}
      {selected && <Ionicons name="checkmark-circle" size={22} color={colors.accent} />}
    </Pressable>
  );
}

function SummaryRow({ label, value }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    backgroundColor: colors.navy,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing(4),
    paddingBottom: spacing(3),
    gap: spacing(3),
  },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { color: colors.white, fontSize: 16, fontWeight: '800' },

  progress: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
    backgroundColor: colors.navy,
  },
  progressBar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.25)' },
  progressBarActive: { backgroundColor: colors.accent },

  stepCount: { color: colors.textMuted, fontSize: 12, fontWeight: '700', marginBottom: 6 },
  question: { fontSize: 20, fontWeight: '900', color: colors.text },
  subQuestion: { fontSize: 13, color: colors.textMuted, marginTop: 4, marginBottom: spacing(4), lineHeight: 18 },

  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing(3),
    marginBottom: spacing(3),
  },
  optionSelected: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  optionIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconSelected: { backgroundColor: colors.navy },
  optionLabel: { fontSize: 15, fontWeight: '800', color: colors.text },
  optionDesc: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  optionTrailing: { fontSize: 12, fontWeight: '700', color: colors.navy },

  noteInput: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing(3),
    minHeight: 110,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : null),
  },

  summary: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing(4),
    marginTop: spacing(4),
    gap: 8,
  },
  summaryTitle: { fontSize: 14, fontWeight: '800', color: colors.navy, marginBottom: 4 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { fontSize: 13, color: colors.textMuted },
  summaryValue: { fontSize: 13, color: colors.text, fontWeight: '700' },

  footer: {
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing(4),
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.accent,
    paddingVertical: spacing(4),
    borderRadius: radius.md,
  },
  nextBtnOff: { backgroundColor: '#A9C3BE' },
  nextBtnText: { color: colors.white, fontWeight: '800', fontSize: 15 },
});
