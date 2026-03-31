import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { T } from '@/lib/theme';

interface ScannerModalProps {
  visible: boolean;
  onScan: (data: string) => void;
  onClose: () => void;
  /** Optional button rendered above the cancel button — used by the nav-bar quick scanner */
  bottomAction?: {
    label: string;
    icon: React.ComponentProps<typeof Ionicons>['name'];
    onPress: () => void;
  };
}

export function ScannerModal({ visible, onScan, onClose, bottomAction }: ScannerModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    if (visible) {
      if (!permission?.granted) requestPermission();
      setScanned(false);
    }
  }, [visible]);

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (!scanned) {
      setScanned(true);
      onScan(data);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={s.container}>
        <StatusBarSpacer />

        {!permission ? (
          <View style={s.permWrap}>
            <Text style={s.permText}>Requesting camera permission...</Text>
          </View>
        ) : !permission.granted ? (
          <View style={s.permWrap}>
            <Ionicons name="camera-outline" size={48} color="rgba(255,255,255,0.4)" />
            <Text style={s.permText}>Camera permission denied</Text>
            <TouchableOpacity style={s.permBtn} onPress={requestPermission}>
              <Text style={s.permBtnText}>Grant Permission</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <CameraView
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'qr', 'code128', 'code39'],
            }}
            style={StyleSheet.absoluteFillObject}
          />
        )}

        {/* Scan frame overlay */}
        <View style={s.overlay} pointerEvents="none">
          {/* Dimmed corners */}
          <View style={s.dimTop} />
          <View style={s.dimRow}>
            <View style={s.dimSide} />
            <View style={s.frame}>
              {/* Corner brackets */}
              <View style={[s.corner, s.cornerTL]} />
              <View style={[s.corner, s.cornerTR]} />
              <View style={[s.corner, s.cornerBL]} />
              <View style={[s.corner, s.cornerBR]} />
            </View>
            <View style={s.dimSide} />
          </View>
          <View style={s.dimBottom} />
        </View>

        {/* Hint text */}
        <View style={s.hintWrap} pointerEvents="none">
          <Text style={s.hintText}>Align barcode within the frame</Text>
        </View>

        {/* Bottom controls */}
        <View style={s.bottomWrap}>
          {bottomAction && (
            <TouchableOpacity style={s.actionBtn} onPress={bottomAction.onPress} activeOpacity={0.85}>
              <Ionicons name={bottomAction.icon} size={20} color={T.primary} />
              <Text style={s.actionBtnText}>{bottomAction.label}</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={s.cancelBtn} onPress={onClose} activeOpacity={0.85}>
            <Text style={s.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// Tiny helper — just adds top padding equal to status bar height
function StatusBarSpacer() {
  return <View style={{ height: 0 }} />;
}

const FRAME = 240;
const CORNER = 22;
const CORNER_W = 3;

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },

  permWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32 },
  permText: { color: 'rgba(255,255,255,0.7)', fontSize: 15, textAlign: 'center' },
  permBtn: {
    backgroundColor: T.primary, borderRadius: 12,
    paddingHorizontal: 24, paddingVertical: 12,
  },
  permBtnText: { color: T.white, fontWeight: '600', fontSize: 15 },

  // Overlay dims everything outside the frame
  overlay: { ...StyleSheet.absoluteFillObject },
  dimTop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  dimRow: { flexDirection: 'row', height: FRAME },
  dimSide: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  dimBottom: { flex: 1.4, backgroundColor: 'rgba(0,0,0,0.55)' },

  // Transparent scan frame with corner brackets
  frame: { width: FRAME, height: FRAME },
  corner: {
    position: 'absolute',
    width: CORNER, height: CORNER,
    borderColor: T.white,
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: CORNER_W, borderLeftWidth: CORNER_W, borderTopLeftRadius: 6 },
  cornerTR: { top: 0, right: 0, borderTopWidth: CORNER_W, borderRightWidth: CORNER_W, borderTopRightRadius: 6 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: CORNER_W, borderLeftWidth: CORNER_W, borderBottomLeftRadius: 6 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: CORNER_W, borderRightWidth: CORNER_W, borderBottomRightRadius: 6 },

  hintWrap: {
    position: 'absolute',
    // sits just below the frame — frame starts at ~(screenH - FRAME)/2 from top
    top: '62%',
    left: 0, right: 0,
    alignItems: 'center',
  },
  hintText: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13, fontWeight: '500',
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20,
  },

  // Bottom action + cancel
  bottomWrap: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 20, paddingBottom: 48, gap: 12,
  },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: T.white, borderRadius: 16, height: 56,
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  actionBtnText: { fontSize: 16, fontWeight: '700', color: T.primary },
  cancelBtn: {
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16, height: 52,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: T.white },
});
