import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { analyzeImage } from '../../src/services/api';
import type { AnalyzeResult } from '../../src/types';

export default function HomeScreen() {
  const router = useRouter();
  const [textInput, setTextInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResult | null>(null);

  const pickImage = async (useCamera: boolean) => {
    try {
      const permission = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('Cần quyền truy cập', 'Vui lòng cấp quyền để sử dụng tính năng này.');
        return;
      }

      const pickerResult = useCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            quality: 0.8,
            base64: true,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.8,
            base64: true,
          });

      if (!pickerResult.canceled && pickerResult.assets[0]) {
        setSelectedImage(pickerResult.assets[0]);
        setResult(null);
      }
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể chọn ảnh. Vui lòng thử lại.');
    }
  };

  const handleAnalyze = async () => {
    if (!textInput.trim() && !selectedImage) {
      Alert.alert('Chưa có dữ liệu', 'Vui lòng nhập văn bản hoặc chọn ảnh.');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      let data: AnalyzeResult;

      if (selectedImage) {
        data = await analyzeImage({
          uri: selectedImage.uri,
          base64: selectedImage.base64 || '',
          type: selectedImage.mimeType || 'image/jpeg',
        });
      } else {
        data = await analyzeImage({ text: textInput });
      }

      setResult(data);
    } catch (err: any) {
      Alert.alert('Lỗi AI', err.message || 'Phân tích thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (actionType: string) => {
    if (!result) return;

    const suggestedTitle = result.suggested_action?.title || 'Task mới';

    if (actionType === 'calendar') {
      router.push({
        pathname: '/analyze-result',
        params: {
          result: JSON.stringify(result),
          actionType: 'calendar',
          title: suggestedTitle,
        },
      });
    } else if (actionType === 'flashcard') {
      router.push({
        pathname: '/analyze-result',
        params: {
          result: JSON.stringify(result),
          actionType: 'flashcard',
          title: suggestedTitle,
        },
      });
    } else {
      router.push({
        pathname: '/analyze-result',
        params: {
          result: JSON.stringify(result),
          actionType: 'note',
          title: suggestedTitle,
        },
      });
    }
  };

  const clearAll = () => {
    setTextInput('');
    setSelectedImage(null);
    setResult(null);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>SnapTask AI</Text>
          <Text style={styles.heroSubtitle}>Chụp ảnh hoặc nhập văn bản — AI sẽ phân tích và gợi ý hành động</Text>
        </View>

        {/* Image Preview */}
        {selectedImage && (
          <View style={styles.imagePreview}>
            <Image source={{ uri: selectedImage.uri }} style={styles.previewImage} resizeMode="cover" />
            <TouchableOpacity style={styles.removeImageBtn} onPress={() => setSelectedImage(null)}>
              <Text style={styles.removeImageText}>✕</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Text Input */}
        <View style={styles.inputSection}>
          <TextInput
            style={styles.textInput}
            placeholder="Nhập văn bản cần phân tích... (VD: Cuộc họp 3pm thứ 6, phòng 302)"
            placeholderTextColor="#9CA3AF"
            value={textInput}
            onChangeText={setTextInput}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        {/* Camera/Gallery Buttons */}
        <View style={styles.imageButtons}>
          <TouchableOpacity style={styles.imageBtn} onPress={() => pickImage(true)}>
            <Text style={styles.imageBtnText}>📷 Chụp ảnh</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.imageBtn} onPress={() => pickImage(false)}>
            <Text style={styles.imageBtnText}>🖼️ Chọn ảnh</Text>
          </TouchableOpacity>
        </View>

        {/* Analyze Button */}
        <TouchableOpacity
          style={[styles.analyzeBtn, loading && styles.analyzeBtnDisabled]}
          onPress={handleAnalyze}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.analyzeBtnText}>⚡ Phân tích bằng AI</Text>
          )}
        </TouchableOpacity>

        {/* Results */}
        {result && (
          <View style={styles.resultSection}>
            <View style={styles.resultHeader}>
              <Text style={styles.resultTitle}>Kết quả phân tích</Text>
              <TouchableOpacity onPress={clearAll}>
                <Text style={styles.clearBtn}>Xóa</Text>
              </TouchableOpacity>
            </View>

            {/* Summary */}
            {result.summary && (
              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>Tóm tắt</Text>
                <Text style={styles.resultText}>{result.summary}</Text>
              </View>
            )}

            {/* Extracted Info */}
            {result.extracted_entities && (
              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>Thông tin trích xuất</Text>
                {result.extracted_entities.dates?.length > 0 && (
                  <ChipRow label="📅 Ngày" items={result.extracted_entities.dates} />
                )}
                {result.extracted_entities.locations?.length > 0 && (
                  <ChipRow label="📍 Địa điểm" items={result.extracted_entities.locations} />
                )}
                {result.extracted_entities.tasks?.length > 0 && (
                  <ChipRow label="✅ Công việc" items={result.extracted_entities.tasks} />
                )}
              </View>
            )}

            {/* Suggested Action */}
            {result.suggested_action && (
              <View style={[styles.resultCard, styles.actionCard]}>
                <Text style={styles.resultLabel}>Hành động gợi ý</Text>
                <Text style={styles.actionTitle}>{result.suggested_action.title}</Text>
                <Text style={styles.actionDesc}>{result.suggested_action.description}</Text>
                <View style={styles.actionButtons}>
                  {result.suggested_action.type === 'calendar' && (
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => handleAction('calendar')}
                    >
                      <Text style={styles.actionBtnText}>📅 Tạo lịch hẹn</Text>
                    </TouchableOpacity>
                  )}
                  {result.suggested_action.type === 'flashcard' && (
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => handleAction('flashcard')}
                    >
                      <Text style={styles.actionBtnText}>🃏 Tạo Flashcard</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.actionBtnSecondary]}
                    onPress={() => handleAction('note')}
                  >
                    <Text style={[styles.actionBtnText, styles.actionBtnTextSecondary]}>📝 Lưu ghi chú</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function ChipRow({ label, items }: { label: string; items: string[] }) {
  return (
    <View style={styles.chipRow}>
      <Text style={styles.chipLabel}>{label}:</Text>
      <View style={styles.chips}>
        {items.slice(0, 5).map((item, i) => (
          <View key={i} style={styles.chip}>
            <Text style={styles.chipText}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  hero: { marginBottom: 20 },
  heroTitle: { fontSize: 28, fontWeight: '800', color: '#1A1A2E', marginBottom: 4 },
  heroSubtitle: { fontSize: 14, color: '#6B7280', lineHeight: 20 },
  imagePreview: { position: 'relative', marginBottom: 16, borderRadius: 12, overflow: 'hidden' },
  previewImage: { width: '100%', height: 200, borderRadius: 12 },
  removeImageBtn: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 16,
    width: 28, height: 28, alignItems: 'center', justifyContent: 'center',
  },
  removeImageText: { color: '#fff', fontSize: 14 },
  inputSection: { marginBottom: 12 },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    fontSize: 16,
    color: '#1A1A2E',
    minHeight: 80,
  },
  imageButtons: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  imageBtn: {
    flex: 1, backgroundColor: '#FFFFFF',
    borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB',
    padding: 12, alignItems: 'center',
  },
  imageBtnText: { fontSize: 15, color: '#4F46E5', fontWeight: '600' },
  analyzeBtn: {
    backgroundColor: '#4F46E5',
    borderRadius: 14, padding: 16,
    alignItems: 'center', marginBottom: 24,
  },
  analyzeBtnDisabled: { opacity: 0.7 },
  analyzeBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  resultSection: { gap: 12 },
  resultHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  resultTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A2E' },
  clearBtn: { color: '#EF4444', fontSize: 15, fontWeight: '600' },
  resultCard: {
    backgroundColor: '#FFFFFF', borderRadius: 12,
    padding: 16, borderWidth: 1, borderColor: '#E5E7EB',
  },
  resultLabel: { fontSize: 12, fontWeight: '600', color: '#9CA3AF', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  resultText: { fontSize: 15, color: '#374151', lineHeight: 22 },
  chipRow: { marginBottom: 8 },
  chipLabel: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { backgroundColor: '#EEF2FF', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  chipText: { fontSize: 13, color: '#4F46E5' },
  actionCard: { borderColor: '#C7D2FE', borderWidth: 2 },
  actionTitle: { fontSize: 16, fontWeight: '700', color: '#1A1A2E', marginBottom: 4 },
  actionDesc: { fontSize: 14, color: '#6B7280', marginBottom: 14 },
  actionButtons: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  actionBtn: {
    backgroundColor: '#4F46E5', borderRadius: 10,
    paddingHorizontal: 16, paddingVertical: 10,
  },
  actionBtnSecondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#D1D5DB' },
  actionBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  actionBtnTextSecondary: { color: '#374151' },
});
