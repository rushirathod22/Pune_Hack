import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Linking,
} from 'react-native';
import { Colors, Spacing } from '../theme/colors';
import { EmergencyDetail } from '../types';
import { ApiService } from '../services/api';

interface Props {
  detail: EmergencyDetail;
  onResolvedOrCancelled: () => void;
}

export const EmergencyStatusScreen: React.FC<Props> = ({ detail, onResolvedOrCancelled }) => {
  const handleResolve = async () => {
    await ApiService.resolveEmergency(detail.emergency.id).catch(() => {});
    Alert.alert('Resolved', 'Emergency marked as resolved safely.');
    onResolvedOrCancelled();
  };

  const handleCancel = async () => {
    await ApiService.cancelEmergency(detail.emergency.id).catch(() => {});
    Alert.alert('Cancelled', 'Emergency marked as cancelled.');
    onResolvedOrCancelled();
  };

  const handleOpenDashboard = () => {
    if (detail.sharing_url) {
      Linking.openURL(detail.sharing_url).catch(() =>
        Alert.alert('Sharing Link', detail.sharing_url || '')
      );
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.alertHeader}>
        <Text style={styles.alertTitle}>EMERGENCY ACTIVE</Text>
        <Text style={styles.alertSub}>
          Status: {detail.emergency.status} • Trigger: {detail.emergency.trigger_type}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Live Sharing Session</Text>
        <Text style={styles.bodyText}>
          A cryptographically secured link has been generated for your trusted contacts:
        </Text>
        <Text style={styles.urlBox} selectable>
          {detail.sharing_url || 'Token generated'}
        </Text>
        <TouchableOpacity style={styles.linkBtn} onPress={handleOpenDashboard}>
          <Text style={styles.linkBtnText}>Preview Trusted Contact Web Dashboard</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Dispatched Communication Attempts</Text>
        {detail.attempts.map((a) => (
          <View key={a.id} style={styles.attemptItem}>
            <Text style={styles.attemptType}>
              {a.attempt_type} ({a.status})
            </Text>
            <Text style={styles.attemptDetails}>{a.details}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.resolveBtn} onPress={handleResolve}>
        <Text style={styles.resolveText}>I Am Safe — Resolve Emergency</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
        <Text style={styles.cancelText}>Cancel False Alarm</Text>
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
  alertHeader: {
    backgroundColor: Colors.emergency,
    padding: Spacing.lg,
    borderRadius: 16,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  alertTitle: {
    color: Colors.white,
    fontSize: 22,
    fontWeight: '800',
  },
  alertSub: {
    color: '#FFCDD2',
    fontSize: 13,
    marginTop: 4,
    fontWeight: '600',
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
    marginBottom: 8,
  },
  bodyText: {
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 8,
  },
  urlBox: {
    backgroundColor: Colors.background,
    padding: 10,
    borderRadius: 8,
    fontSize: 12,
    color: Colors.primary,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 10,
  },
  linkBtn: {
    backgroundColor: Colors.primarySoft,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  linkBtnText: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 13,
  },
  attemptItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  attemptType: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textMain,
  },
  attemptDetails: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  resolveBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  resolveText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  cancelBtn: {
    backgroundColor: Colors.surface,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelText: {
    color: Colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
});
