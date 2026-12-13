import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { colors, radius, spacing } from '../src/theme';
import { SERVICES } from '../src/data';
import { estimateIntro } from '../src/estimator';
import { estimateWithGemini } from '../src/gemini';
import EstimateCard from '../src/components/EstimateCard';

let idSeq = 1;
const nextId = () => `m${idSeq++}`;

export default function Estimator() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { serviceId } = useLocalSearchParams();
  const scrollRef = useRef(null);

  const preService = SERVICES.find((s) => s.id === serviceId);

  const [messages, setMessages] = useState([
    {
      id: nextId(),
      role: 'bot',
      type: 'text',
      text:
        'Halo! Saya asisten AI FixedFixes. 👋\n\nCeritakan kerusakan di rumahmu — boleh ketik, atau lampirkan foto. ' +
        'Saya akan beri perkiraan harga pasti (sudah termasuk jasa, material, dan garansi).',
    },
  ]);
  const [input, setInput] = useState('');
  const [pendingImage, setPendingImage] = useState(null);
  const [typing, setTyping] = useState(false);
  const [lastEstimate, setLastEstimate] = useState(null);

  // If the user arrived from a service tile, greet with that context.
  useEffect(() => {
    if (preService) {
      setMessages((m) => [
        ...m,
        {
          id: nextId(),
          role: 'bot',
          type: 'text',
          text: `Kamu memilih layanan ${preService.name} (${preService.desc}). Ceritakan detail masalahnya ya.`,
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(t);
  }, [messages, typing]);

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setMessages((m) => [
        ...m,
        { id: nextId(), role: 'bot', type: 'text', text: 'Izin galeri belum diberikan. Kamu tetap bisa mengetik deskripsi kok.' },
      ]);
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.5,
      base64: true,
    });
    if (!res.canceled && res.assets?.[0]) {
      const a = res.assets[0];
      setPendingImage({ uri: a.uri, dataUrl: a.base64 ? `data:image/jpeg;base64,${a.base64}` : a.uri });
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setMessages((m) => [
        ...m,
        { id: nextId(), role: 'bot', type: 'text', text: 'Izin kamera belum diberikan. Kamu bisa pakai galeri atau ketik deskripsi.' },
      ]);
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ quality: 0.5, base64: true });
    if (!res.canceled && res.assets?.[0]) {
      const a = res.assets[0];
      setPendingImage({ uri: a.uri, dataUrl: a.base64 ? `data:image/jpeg;base64,${a.base64}` : a.uri });
    }
  };

  const send = async () => {
    const text = input.trim();
    const image = pendingImage; // { uri, dataUrl } | null
    if (!text && !image) return;

    // User message (text and/or image)
    setMessages((m) => [
      ...m,
      { id: nextId(), role: 'user', type: 'bundle', text, image: image?.uri },
    ]);
    setInput('');
    setPendingImage(null);
    setTyping(true);

    // Call the real Gemini API (falls back to local mock inside estimateWithGemini).
    try {
      const estimate = await estimateWithGemini({
        text,
        serviceId: preService?.id,
        imageDataUrl: image?.dataUrl,
      });
      setLastEstimate(estimate);
      setTyping(false);
      setMessages((m) => [
        ...m,
        { id: nextId(), role: 'bot', type: 'text', text: estimateIntro(estimate) },
        { id: nextId(), role: 'bot', type: 'estimate', estimate },
        { id: nextId(), role: 'bot', type: 'actions', estimate },
      ]);
    } catch (e) {
      setTyping(false);
      setMessages((m) => [
        ...m,
        {
          id: nextId(),
          role: 'bot',
          type: 'text',
          text: 'Maaf, terjadi kendala saat menghitung estimasi. Coba kirim ulang ya.',
        },
      ]);
    }
  };

  const suggestions = ['Pipa wastafel bocor', 'Lampu ruang tamu mati', 'Genteng bocor saat hujan', 'Keramik lantai pecah'];

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="arrow-back" size={24} color={colors.white} />
        </Pressable>
        <View style={styles.headerCenter}>
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="robot-happy" size={20} color={colors.navy} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Asisten Estimasi AI</Text>
            <View style={styles.statusRow}>
              <View style={styles.dot} />
              <Text style={styles.headerStatus}>Online • Balas instan</Text>
            </View>
          </View>
        </View>
        <View style={{ width: 24 }} />
      </View>

      {/* Chat */}
      <ScrollView
        ref={scrollRef}
        style={styles.chat}
        contentContainerStyle={{ padding: spacing(4), paddingBottom: spacing(4) }}
      >
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            msg={msg}
            onBook={(est) =>
              router.push({
                pathname: '/partners',
                params: {
                  serviceId: est?.service?.id || preService?.id || 'all-fix',
                  title: est?.service?.name || 'Perbaikan',
                  price: String(est?.total || ''),
                },
              })
            }
          />
        ))}

        {typing && (
          <View style={[styles.bubble, styles.botBubble, styles.typing]}>
            <ActivityIndicator size="small" color={colors.navy} />
            <Text style={styles.typingText}>AI sedang menghitung estimasi…</Text>
          </View>
        )}
      </ScrollView>

      {/* Suggestion chips (only before first estimate) */}
      {!lastEstimate && !typing && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.suggestWrap}
          contentContainerStyle={{ paddingHorizontal: spacing(4), gap: 8 }}
        >
          {suggestions.map((s) => (
            <Pressable key={s} style={styles.suggestChip} onPress={() => setInput(s)}>
              <Text style={styles.suggestText}>{s}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {/* Image preview before sending */}
      {pendingImage && (
        <View style={styles.previewRow}>
          <Image source={{ uri: pendingImage.uri }} style={styles.previewImg} />
          <Text style={styles.previewText}>Foto siap dikirim</Text>
          <Pressable onPress={() => setPendingImage(null)} hitSlop={8}>
            <Ionicons name="close-circle" size={22} color={colors.textMuted} />
          </Pressable>
        </View>
      )}

      {/* Input bar */}
      <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <Pressable style={styles.iconBtn} onPress={pickImage} hitSlop={8}>
          <Ionicons name="image-outline" size={22} color={colors.navy} />
        </Pressable>
        <Pressable style={styles.iconBtn} onPress={takePhoto} hitSlop={8}>
          <Ionicons name="camera-outline" size={22} color={colors.navy} />
        </Pressable>
        <TextInput
          style={styles.textInput}
          placeholder="Ketik keluhanmu…"
          placeholderTextColor={colors.textMuted}
          value={input}
          onChangeText={setInput}
          multiline
          textAlignVertical="top"
          underlineColorAndroid="transparent"
        />
        {/* Mic is icon-only / decorative per request */}
        <Pressable style={styles.iconBtn} hitSlop={8}>
          <Ionicons name="mic-outline" size={22} color={colors.textMuted} />
        </Pressable>
        <Pressable
          style={[styles.sendBtn, !input.trim() && !pendingImage && styles.sendBtnOff]}
          onPress={send}
        >
          <Ionicons name="send" size={18} color={colors.white} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function MessageBubble({ msg, onBook }) {
  const isUser = msg.role === 'user';

  if (msg.type === 'estimate') {
    return (
      <View style={[styles.bubbleRow, styles.botRow]}>
        <View style={styles.estimateWrap}>
          <EstimateCard estimate={msg.estimate} />
        </View>
      </View>
    );
  }

  if (msg.type === 'actions') {
    return (
      <View style={[styles.bubbleRow, styles.botRow]}>
        <View style={styles.actionsWrap}>
          <Pressable style={styles.primaryBtn} onPress={() => onBook(msg.estimate)}>
            <MaterialCommunityIcons name="account-hard-hat" size={18} color={colors.white} />
            <Text style={styles.primaryBtnText}>Pilih Mitra</Text>
          </Pressable>
          <Text style={styles.actionHint}>
            Harga di atas akan dikunci saat kamu memilih mitra.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.bubbleRow, isUser ? styles.userRow : styles.botRow]}>
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
        {msg.image ? (
          <Image source={{ uri: msg.image }} style={styles.msgImage} />
        ) : null}
        {msg.text ? (
          <Text style={[styles.msgText, isUser && styles.userText]}>{msg.text}</Text>
        ) : null}
      </View>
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
  avatar: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { color: colors.white, fontSize: 15, fontWeight: '800' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 1 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success },
  headerStatus: { color: '#B9CBDD', fontSize: 11 },

  chat: { flex: 1 },
  bubbleRow: { flexDirection: 'row', marginBottom: spacing(3) },
  userRow: { justifyContent: 'flex-end' },
  botRow: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '82%', padding: spacing(3), borderRadius: radius.lg },
  botBubble: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  userBubble: { backgroundColor: colors.navy, borderTopRightRadius: 4 },
  msgText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  userText: { color: colors.white },
  msgImage: { width: 180, height: 135, borderRadius: radius.md, marginBottom: 6 },

  estimateWrap: { width: '92%' },
  actionsWrap: { width: '82%' },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.accent,
    paddingVertical: spacing(3),
    borderRadius: radius.md,
  },
  primaryBtnText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  actionHint: { fontSize: 11, color: colors.textMuted, marginTop: 6, textAlign: 'center' },

  typing: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start' },
  typingText: { color: colors.textMuted, fontSize: 13 },

  suggestWrap: { maxHeight: 44, marginBottom: 6 },
  suggestChip: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  suggestText: { fontSize: 12, color: colors.navy, fontWeight: '600' },

  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(2),
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  previewImg: { width: 44, height: 44, borderRadius: radius.sm },
  previewText: { flex: 1, fontSize: 13, color: colors.text },

  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    paddingHorizontal: spacing(2),
    paddingTop: spacing(2),
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  iconBtn: { padding: 8 },
  textInput: {
    flex: 1,
    minHeight: 42,
    maxHeight: 100,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
    backgroundColor: colors.bg,
    borderRadius: radius.lg,
    paddingHorizontal: spacing(3),
    paddingVertical: 10,
    // Remove the blue focus ring on web so text/caret stay visible.
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : null),
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  sendBtnOff: { backgroundColor: '#A9C3BE' },
});
