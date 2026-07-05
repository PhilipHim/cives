import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useRef, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, Image as ImageIcon } from 'lucide-react-native';
import ErrorCard from '@/src/components/ErrorCard';
import LoadingOverlay from '@/src/components/LoadingOverlay';
import UpgradeModal from '@/src/components/UpgradeModal';
import { useToast } from '@/src/components/Toast';
import { useApp } from '@/src/context/AppContext';
import { analyzeLetter } from '@/src/services/geminiService';
import {
  incrementAnalyses,
  saveAnalysis,
} from '@/src/services/storage';
import type { StoredAnalysis } from '@/src/types';
import { ACCENT, COLORS } from '@/src/themes/rn-tokens';

export default function ScanScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const { t, language, canScan, refreshUsage, refreshAnalyses } = useApp();
  const [permission, requestPermission] = useCameraPermissions();
  const [showCamera, setShowCamera] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [upgradeVisible, setUpgradeVisible] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  const runAnalysis = useCallback(
    async (base64: string, mimeType = 'image/jpeg') => {
      if (!canScan) {
        setUpgradeVisible(true);
        return;
      }

      setLoading(true);
      setError(false);

      try {
        const result = await analyzeLetter(base64, language, mimeType);
        const id = `analysis_${Date.now()}`;
        const stored: StoredAnalysis = {
          id,
          title: result.department,
          date: new Date().toISOString(),
          urgency: result.urgency,
          result,
          checkedActions: result.required_actions.map(() => false),
        };

        await saveAnalysis(stored);
        await incrementAnalyses();
        await refreshUsage();
        await refreshAnalyses();
        router.push(`/analysis/${id}`);
      } catch (err) {
        const code = err instanceof Error ? err.message : 'network_error';
        if (code === 'api_key_missing') {
          showToast(t('apiKeyMissing'), 'error');
        } else {
          setError(true);
        }
      } finally {
        setLoading(false);
        setShowCamera(false);
      }
    },
    [canScan, language, refreshAnalyses, refreshUsage, router, showToast, t],
  );

  const handleTakePhoto = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert(t('cameraPermission'));
        return;
      }
    }
    setShowCamera(true);
  };

  const capturePhoto = async () => {
    const photo = await cameraRef.current?.takePictureAsync({
      base64: true,
      quality: 0.8,
    });
    if (photo?.base64) {
      await runAnalysis(photo.base64, 'image/jpeg');
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0]?.base64) {
      const asset = result.assets[0];
      await runAnalysis(asset.base64!, asset.mimeType ?? 'image/jpeg');
    }
  };

  const handleUpgrade = () => {
    setUpgradeVisible(false);
    showToast(t('comingSoon'));
  };

  if (showCamera) {
    return (
      <View style={s.cameraRoot}>
        <CameraView ref={cameraRef} style={s.camera} facing="back" />
        <SafeAreaView style={s.cameraControls} edges={['bottom']}>
          <TouchableOpacity style={s.captureBtn} onPress={capturePhoto} activeOpacity={0.85}>
            <Camera size={28} color={COLORS.white} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowCamera(false)}>
            <Text style={s.cancelText}>{t('maybeLater')}</Text>
          </TouchableOpacity>
        </SafeAreaView>
        {loading && <LoadingOverlay message={t('analyzing')} />}
      </View>
    );
  }

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.content}>
        <Text style={s.title}>{t('scanTitle')}</Text>
        <Text style={s.subtitle}>{t('scanSubtitle')}</Text>

        {error && <ErrorCard onRetry={() => setError(false)} />}

        {!error && (
          <View style={s.actions}>
            <TouchableOpacity style={s.primaryBtn} onPress={handleTakePhoto} activeOpacity={0.85}>
              <Camera size={22} color={COLORS.white} />
              <Text style={s.primaryBtnText}>{t('takePhoto')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.secondaryBtn} onPress={pickImage} activeOpacity={0.85}>
              <ImageIcon size={22} color={ACCENT.primary} />
              <Text style={s.secondaryBtnText}>{t('uploadPhoto')}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {loading && <LoadingOverlay message={t('analyzing')} />}
      <UpgradeModal
        visible={upgradeVisible}
        onClose={() => setUpgradeVisible(false)}
        onUpgrade={handleUpgrade}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    gap: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.textDark,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.mutedDark,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 12,
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: ACCENT.primary,
    borderRadius: 16,
    paddingVertical: 18,
  },
  primaryBtnText: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '700',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: ACCENT.soft,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: ACCENT.border,
    paddingVertical: 18,
  },
  secondaryBtnText: {
    color: ACCENT.primary,
    fontSize: 17,
    fontWeight: '700',
  },
  cameraRoot: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  camera: {
    flex: 1,
  },
  cameraControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingBottom: 24,
    gap: 16,
  },
  captureBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: ACCENT.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: COLORS.textDark,
    fontSize: 15,
  },
});
