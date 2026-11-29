import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Colors, Spacing } from '../theme/colors';

interface Props {
  onContinue: () => void;
}

export const OnboardingScreen: React.FC<Props> = ({ onContinue }) => {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Welcome to SafeRoute Sathi</Text>
      <Text style={styles.intro}>
        A privacy-conscious journey companion combining contextual route planning, discreet motion triggers, and AI-assisted trusted contact coordination.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>1. Privacy-First Location Tracking</Text>
        <Text style={styles.cardBody}>
          Your location is only recorded during an active journey or emergency. Sharing links expire automatically and can be revoked anytime.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>2. Discreet Shake & Button Trigger</Text>
        <Text style={styles.cardBody}>
          During an active journey, shaking your phone vigorously triggers a 5-second countdown before alerting your trusted contacts.
        </Text>
      </View>

      <View style={styles.warningCard}>
        <Text style={styles.warningTitle}>Important Limitations</Text>
        <Text style={styles.warningBody}>
          SafeRoute Sathi does not guarantee route safety or replace emergency services (such as 112 / 911). For immediate physical danger, always contact local authorities directly.
        </Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={onContinue}>
        <Text style={styles.buttonText}>I Understand & Continue</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: Colors.background,
    padding: Spacing.lg,
    justifyContent: 'center',
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textMain,
    marginBottom: Spacing.sm,
  },
  intro: {
    fontSize: 15,
    color: Colors.textMuted,
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  card: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 4,
  },
  cardBody: {
    fontSize: 14,
    color: Colors.textMuted,
    lineHeight: 20,
  },
  warningCard: {
    backgroundColor: Colors.warningSoft,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFE0B2',
    marginBottom: Spacing.lg,
  },
  warningTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#B45309',
    marginBottom: 4,
  },
  warningBody: {
    fontSize: 13,
    color: '#92400E',
    lineHeight: 19,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
