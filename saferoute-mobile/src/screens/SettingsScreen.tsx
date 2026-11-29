import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { Colors, Spacing } from '../theme/colors';
import { GestureSensitivity } from '../types';

interface Props {
  sensitivity: GestureSensitivity;
  onChangeSensitivity: (s: GestureSensitivity) => void;
  onBack: () => void;
}

export const SettingsScreen: React.FC<Props> = ({
  sensitivity,
  onChangeSensitivity,
  onBack,
}) => {
  const options: GestureSensitivity[] = ['LOW', 'MEDIUM', 'HIGH'];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={onBack} style={styles.backBtn}>
        <Text style={styles.backText}>← Back to Home</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Settings & Privacy</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Shake Gesture Sensitivity</Text>
        <Text style={styles.cardSub}>
          Controls how vigorously you must shake the phone during an active journey to trigger an emergency.
        </Text>

        <View style={styles.segmentRow}>
          {options.map((opt) => (
            <TouchableOpacity
              key={opt}
              style={[styles.segBtn, sensitivity === opt && styles.segBtnActive]}
              onPress={() => onChangeSensitivity(opt)}
            >
              <Text style={[styles.segText, sensitivity === opt && styles.segTextActive]}>
                {opt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Location & Data Privacy</Text>
        <Text style={styles.cardSub}>
          • Background monitoring on Android requires foreground service notification.{'\n'}
          • Sharing links expire automatically after 2 hours.{'\n'}
          • No audio or video is recorded during WebRTC calls.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() =>
          Alert.alert(
            'Account Deletion',
            'In production, this invokes DELETE /api/v1/profile to purge all journeys, contacts, and sharing tokens.'
          )
        }
      >
        <Text style={styles.deleteText}>Request Account & Data Deletion</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: Colors.background,
    padding: Spacing.md,
  },
  backBtn: {
    marginBottom: Spacing.sm,
    marginTop: Spacing.xs,
  },
  backText: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textMain,
    marginBottom: Spacing.md,
  },
  card: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textMain,
    marginBottom: 6,
  },
  cardSub: {
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 19,
    marginBottom: 12,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  segBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  segText: {
    fontWeight: '600',
    color: Colors.textMain,
    fontSize: 13,
  },
  segTextActive: {
    color: Colors.white,
  },
  deleteBtn: {
    backgroundColor: Colors.emergencySoft,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  deleteText: {
    color: Colors.emergency,
    fontWeight: '700',
    fontSize: 14,
  },
});
