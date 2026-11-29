import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Vibration,
  Alert,
} from 'react-native';
import { Accelerometer } from 'expo-sensors';
import * as Location from 'expo-location';
import { Colors, Spacing } from '../theme/colors';
import { Journey, GestureSensitivity, EmergencyDetail } from '../types';
import { ApiService } from '../services/api';
import { GestureDetectorEngine } from '../services/gestureEngine';

interface Props {
  journey: Journey;
  sensitivity: GestureSensitivity;
  onCompleteJourney: () => void;
  onEmergencyTriggered: (detail: EmergencyDetail) => void;
}

export const ActiveJourneyScreen: React.FC<Props> = ({
  journey,
  sensitivity,
  onCompleteJourney,
  onEmergencyTriggered,
}) => {
  const [coords, setCoords] = useState({
    lat: journey.origin_lat,
    lng: journey.origin_lng,
    accuracy: 10.0,
    isSimulated: false,
  });
  const [gForce, setGForce] = useState<number>(1.0);
  const [graceVisible, setGraceVisible] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [triggerType, setTriggerType] = useState<
    'GESTURE_SHAKE' | 'MANUAL_BUTTON' | 'SILENT_2_TAP' | 'TRIPLE_TAP_POLICE' | 'SILENT_HAND_GESTURE'
  >('GESTURE_SHAKE');

  const coordsRef = useRef(coords);
  coordsRef.current = coords;

  const initiateGracePeriod = (
    type: 'GESTURE_SHAKE' | 'MANUAL_BUTTON' | 'SILENT_2_TAP' | 'TRIPLE_TAP_POLICE' | 'SILENT_HAND_GESTURE'
  ) => {
    setTriggerType(type);
    setCountdown(5);
    setGraceVisible(true);
    Vibration.vibrate([200, 150, 200]);
  };

  // Accelerometer Subscription
  useEffect(() => {
    const engine = new GestureDetectorEngine(() => {
      initiateGracePeriod('GESTURE_SHAKE');
    }, sensitivity);

    let sub: { remove: () => void } | null = null;
    try {
      Accelerometer.setUpdateInterval(150);
      sub = Accelerometer.addListener(({ x, y, z }) => {
        const mag = engine.processSample(x, y, z);
        setGForce(mag);
      });
    } catch {
      // Sensor unavailable on web/desktop emulator
    }

    return () => {
      sub?.remove();
    };
  }, [sensitivity]);

  // Location Subscription (every 10 seconds)
  useEffect(() => {
    let active = true;
    let locSub: Location.LocationSubscription | null = null;

    async function startTracking() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          locSub = await Location.watchPositionAsync(
            { accuracy: Location.Accuracy.Balanced, timeInterval: 10000, distanceInterval: 10 },
            (loc) => {
              if (!active) return;
              const updated = {
                lat: loc.coords.latitude,
                lng: loc.coords.longitude,
                accuracy: loc.coords.accuracy ?? 10.0,
                isSimulated: false,
              };
              setCoords(updated);
              ApiService.sendJourneyLocation(journey.id, updated.lat, updated.lng, updated.accuracy).catch(
                () => {}
              );
            }
          );
          return;
        }
      } catch {
        // Fallback below
      }
      // Emulator / permission denied fallback (clearly labeled as simulated)
      setCoords((prev) => ({ ...prev, isSimulated: true }));
    }

    startTracking();

    return () => {
      active = false;
      locSub?.remove();
    };
  }, [journey.id]);

  // Countdown Timer for Grace Modal
  useEffect(() => {
    if (!graceVisible) return;
    if (countdown <= 0) {
      setGraceVisible(false);
      dispatchEmergency();
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [graceVisible, countdown]);

  const dispatchEmergency = async () => {
    try {
      const detail = await ApiService.triggerEmergency({
        journey_id: journey.id,
        trigger_type: triggerType,
        latitude: coordsRef.current.lat,
        longitude: coordsRef.current.lng,
        accuracy_meters: coordsRef.current.accuracy,
        notes: `Triggered during journey to ${journey.destination_label}`,
      });
      onEmergencyTriggered(detail);
    } catch {
      Alert.alert('Dispatch Error', 'Failed to reach backend. Call local emergency services.');
    }
  };

  const handleFinish = async () => {
    await ApiService.completeJourney(journey.id).catch(() => {});
    onCompleteJourney();
  };

  return (
    <View style={styles.container}>
      <View style={styles.statusBanner}>
        <Text style={styles.statusTitle}>ACTIVE JOURNEY MONITORING</Text>
        <Text style={styles.statusSub}>
          Shake detection active ({sensitivity} sensitivity) • Live G-force: {gForce.toFixed(2)}g
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Destination</Text>
        <Text style={styles.destTitle}>{journey.destination_label}</Text>
        <Text style={styles.meta}>
          Est. {journey.estimated_duration_mins ?? 20} mins • {journey.distance_km ?? 5.0} km
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Location Telemetry</Text>
        <Text style={styles.coordText}>
          {coords.lat.toFixed(5)}°, {coords.lng.toFixed(5)}° (±{coords.accuracy.toFixed(0)}m)
        </Text>
        {coords.isSimulated && (
          <Text style={styles.simNotice}>[Simulated GPS Fallback — Device GPS permission unavailable]</Text>
        )}
      </View>

      <TouchableOpacity
        style={styles.emergencyBtn}
        onPress={() => initiateGracePeriod('MANUAL_BUTTON')}
      >
        <Text style={styles.emergencyBtnText}>TRIGGER EMERGENCY</Text>
        <Text style={styles.emergencyBtnSub}>Alerts trusted contacts & shares location</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.simShakeBtn}
        onPress={() => initiateGracePeriod('SILENT_2_TAP')}
      >
        <Text style={styles.simShakeText}>2-Tap Silent Alert (Parent + AI Speaks)</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.simShakeBtn, { backgroundColor: Colors.emergencySoft, borderColor: '#FECACA' }]}
        onPress={() => initiateGracePeriod('TRIPLE_TAP_POLICE')}
      >
        <Text style={[styles.simShakeText, { color: Colors.emergency }]}>
          3-Tap Escalation (Police + Hospital + WhatsApp)
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.simShakeBtn, { backgroundColor: Colors.primarySoft, borderColor: '#DDD6FE' }]}
        onPress={() => initiateGracePeriod('SILENT_HAND_GESTURE')}
      >
        <Text style={[styles.simShakeText, { color: Colors.primary }]}>
          Silent 1-Finger Camera Signal (Cannot Speak)
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.completeBtn} onPress={handleFinish}>
        <Text style={styles.completeBtnText}>I Have Arrived Safely (End Journey)</Text>
      </TouchableOpacity>

      {/* 5-Second Grace Countdown Modal */}
      <Modal visible={graceVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalWarning}>EMERGENCY DETECTED</Text>
            <Text style={styles.modalCount}>{countdown}</Text>
            <Text style={styles.modalDesc}>
              Sathi will notify your trusted contacts and share your live location in {countdown}{' '}
              seconds.
            </Text>
            <TouchableOpacity
              style={styles.cancelAlarmBtn}
              onPress={() => setGraceVisible(false)}
            >
              <Text style={styles.cancelAlarmText}>CANCEL FALSE ALARM</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.md,
  },
  statusBanner: {
    backgroundColor: Colors.primary,
    padding: Spacing.md,
    borderRadius: 14,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  statusTitle: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  statusSub: {
    color: Colors.primarySoft,
    fontSize: 12,
    marginTop: 4,
  },
  card: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textMuted,
    textTransform: 'uppercase',
  },
  destTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textMain,
    marginTop: 4,
  },
  meta: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: 4,
  },
  coordText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textMain,
    marginTop: 4,
  },
  simNotice: {
    fontSize: 12,
    color: Colors.warning,
    marginTop: 4,
    fontWeight: '500',
  },
  emergencyBtn: {
    backgroundColor: Colors.emergency,
    paddingVertical: 22,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  emergencyBtnText: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  emergencyBtnSub: {
    color: '#FFCDD2',
    fontSize: 12,
    marginTop: 4,
  },
  simShakeBtn: {
    backgroundColor: Colors.warningSoft,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFE0B2',
    marginBottom: Spacing.md,
  },
  simShakeText: {
    color: '#B45309',
    fontWeight: '600',
    fontSize: 14,
  },
  completeBtn: {
    backgroundColor: Colors.primarySoft,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  completeBtnText: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 15,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 28,
    width: '100%',
    alignItems: 'center',
  },
  modalWarning: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.emergency,
    marginBottom: 12,
  },
  modalCount: {
    fontSize: 64,
    fontWeight: '800',
    color: Colors.textMain,
    marginBottom: 12,
  },
  modalDesc: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: 24,
  },
  cancelAlarmBtn: {
    backgroundColor: Colors.textMain,
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  cancelAlarmText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
});
