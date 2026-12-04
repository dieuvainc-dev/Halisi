import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  ActivityIndicator,
  Animated,
  Easing,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system/legacy';
import { Button } from '../components';
import { useAppTheme } from '../themeProvider';
import { enrollBiometric, verifyBiometric } from '../services/biometric';
import { markCameraPermissionPrompted, wasCameraPermissionPrompted } from '../services/localStore';
import type { Enrollment } from '../types';

type Mode = 'enrollment' | 'verification';

export default function BiometricScreen({
  mode,
  enrollment,
  onContinue,
  storageError,
}: {
  mode: Mode;
  enrollment?: Enrollment | null;
  onContinue: (value?: Enrollment) => void;
  storageError?: string;
}) {
  const { palette: colors, sharedStyles: s, isDark } = useAppTheme();
  const styles = createStyles(colors);
  const [permission, requestPermission, getPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [processingStage, setProcessingStage] = useState<'capture' | 'prepare' | 'service' | null>(null);
  const [error, setError] = useState('');
  const [cameraRefused, setCameraRefused] = useState(false);
  const camera = useRef<CameraView>(null);
  const cameraAutoStart = useRef(false);
  const permissionRequestInProgress = useRef(false);
  const scan = useRef(new Animated.Value(0)).current;
  const isEnrollment = mode === 'enrollment';
  const pageTitle = isEnrollment ? 'Inscription du visage' : 'Vérification du visage';

  const openCamera = useCallback(async () => {
    if (permissionRequestInProgress.current) return;
    permissionRequestInProgress.current = true;
    setError('');
    try {
      const currentPermission = await getPermission();
      if (currentPermission.granted) {
        setCameraRefused(false);
        setCameraReady(false);
        setCameraOpen(true);
        return;
      }

      if (!currentPermission.canAskAgain || await wasCameraPermissionPrompted()) {
        setCameraRefused(true);
        setError('L’accès à la caméra est requis.');
        return;
      }

      await markCameraPermissionPrompted();
      const requestedPermission = await requestPermission();
      if (requestedPermission.granted) {
        setCameraRefused(false);
        setCameraReady(false);
        setCameraOpen(true);
      } else {
        setCameraRefused(true);
        setError('L’accès à la caméra est requis.');
      }
    } catch {
      setCameraRefused(true);
      setError('Impossible de vérifier l’accès à la caméra.');
    } finally {
      permissionRequestInProgress.current = false;
    }
  }, [getPermission, requestPermission]);

  useEffect(() => {
    if (permission && !cameraAutoStart.current) {
      cameraAutoStart.current = true;
      void openCamera();
    }
  }, [openCamera, permission]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      void getPermission().then((currentPermission) => {
        if (currentPermission.granted) {
          setCameraRefused(false);
          setError('');
          setCameraReady(false);
          setCameraOpen(true);
        }
      }).catch(() => {
        setError('Impossible de vérifier l’accès à la caméra.');
      });
    });
    return () => subscription.remove();
  }, [getPermission]);

  useEffect(() => {
    const scanLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(scan, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(scan, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    if (cameraOpen) scanLoop.start();
    return () => {
      scanLoop.stop();
    };
  }, [cameraOpen, scan]);

  const openPhoneSettings = async () => {
    try {
      await Linking.openSettings();
    } catch {
      setError('Ouvrez les réglages de votre téléphone pour autoriser la caméra.');
    }
  };

  const captureAndSubmit = async () => {
    if (!isEnrollment && !enrollment) {
      setError('La référence visage est introuvable. Recommencez votre inscription.');
      return;
    }
    setError('');
    setLoading(true);
    setProcessingStage('capture');
    const temporaryUris: string[] = [];
    let enrollmentToContinue: Enrollment | undefined;
    let shouldContinue = false;
    try {
      const picture = await camera.current?.takePictureAsync({ quality: 0.8 });
      if (!picture?.uri) throw new Error('capture_failed');
      temporaryUris.push(picture.uri);
      setProcessingStage('prepare');
      // Réduit la photo avant l'encodage Base64 pour limiter la taille de l'envoi.
      const prepared = await ImageManipulator.manipulateAsync(
        picture.uri,
        [{ resize: { width: 640 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true },
      );
      temporaryUris.push(prepared.uri);
      if (!prepared.base64) throw new Error('missing_image');

      if (isEnrollment) {
        setProcessingStage('service');
        const response = await enrollBiometric(prepared.base64);
        enrollmentToContinue = { identifier: response.identifier, signature: response.signature };
        shouldContinue = true;
      } else {
        setProcessingStage('service');
        const response = await verifyBiometric(
          prepared.base64,
          enrollment!.identifier,
          enrollment!.signature,
        );
        if (response.match === true) {
          shouldContinue = true;
        } else {
          setError(response.status === 'retry_required'
            ? 'Visage non détecté. Regardez l’objectif, placez-vous face à la lumière et réessayez.'
            : 'Le visage ne correspond pas à l’inscription. Reprenez une photo bien éclairée, sans filtre.');
        }
      }
    } catch (caught) {
      const e = caught as Error & { status?: number };
      const message = e.status === 422
        ? 'Aucun visage détecté. Replacez-vous dans le cadre et réessayez.'
        : e.message === 'La clé API Halisi est absente du fichier .env.'
          ? e.message
          : 'La vérification n’a pas abouti. Vérifiez votre connexion puis réessayez.';
      setError(message);
    } finally {
      // Supprime la capture originale et sa version redimensionnée après chaque tentative.
      const cleanup = await Promise.allSettled(
        [...new Set(temporaryUris)].map((uri) => FileSystem.deleteAsync(uri, { idempotent: true })),
      );
      const cleanupFailed = cleanup.some((item) => item.status === 'rejected');
      if (cleanupFailed) {
        shouldContinue = false;
        setError((current) => `${current ? `${current} ` : ''}Une photo temporaire n’a pas pu être supprimée. Fermez l’application et réessayez.`);
      }
      setLoading(false);
      setProcessingStage(null);
      if (shouldContinue) {
        setCameraOpen(false);
        onContinue(enrollmentToContinue);
      }
    }
  };

  const scanTranslate = scan.interpolate({ inputRange: [0, 1], outputRange: [-121, 121] });

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={s.safe}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.page}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={s.title}>{pageTitle}</Text>
          <View style={styles.cameraCard}>
            {cameraOpen ? (
              <View style={styles.cameraViewport}>
                <CameraView
                  ref={camera}
                  style={StyleSheet.absoluteFill}
                  facing="front"
                  onCameraReady={() => setCameraReady(true)}
                />
                <View pointerEvents="none" style={styles.cameraOverlay}>
                  <View style={styles.faceGuide}>
                    <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanTranslate }] }]} />
                  </View>
                  <Text style={styles.cameraHint}>Centrez votre visage, face à la lumière</Text>
                </View>
              </View>
            ) : (
              <View style={styles.cameraPlaceholder}>
                {cameraRefused ? null : <ActivityIndicator color={colors.primary} />}
              </View>
            )}
          </View>
          {error !== '' && (
            <View style={styles.errorCard}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
          {cameraOpen ? (
            <Button
              label={
                !loading ? 'Prendre la photo'
                  : processingStage === 'capture' ? 'Capture de la photo…'
                    : processingStage === 'prepare' ? 'Préparation de la photo…'
                      : 'Analyse par Halisi…'
              }
              onPress={captureAndSubmit}
              disabled={loading || !cameraReady}
            />
          ) : cameraRefused ? (
            <Button label="Ouvrir les réglages" onPress={openPhoneSettings} />
          ) : (
            <Button label="Ouvrir la caméra" onPress={openCamera} disabled={loading} />
          )}
          {storageError ? <Text style={s.error}>{storageError}</Text> : null}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['palette']) {
  return StyleSheet.create({
    page: { flex: 1 },
    scroll: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 14, paddingBottom: 18 },
    cameraCard: { height: 370, marginBottom: 12, overflow: 'hidden', borderRadius: 16, backgroundColor: colors.surfaceMuted },
    cameraPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceMuted },
    cameraViewport: { flex: 1, overflow: 'hidden', backgroundColor: '#1A2924' },
    cameraOverlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
    faceGuide: { width: 200, height: 245, overflow: 'hidden', borderRadius: 110, borderWidth: 2, borderColor: '#A8E2BF', backgroundColor: 'rgba(12,37,29,0.08)' },
    scanLine: { position: 'absolute', top: '50%', left: 0, width: '100%', height: 2, backgroundColor: '#C4F3D5' },
    cameraHint: { position: 'absolute', bottom: 20, paddingHorizontal: 12, color: '#FFFFFF', fontSize: 14, fontWeight: '700', textAlign: 'center' },
    errorCard: { paddingVertical: 10, marginTop: 8 },
    errorText: { color: colors.error, fontSize: 14, lineHeight: 20 },
  });
}
