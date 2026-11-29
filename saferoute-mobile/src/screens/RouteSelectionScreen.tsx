import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Colors, Spacing } from '../theme/colors';
import { GeocodeItem, RoutePreferences, RouteOption, Journey } from '../types';
import { ApiService } from '../services/api';

interface Props {
  origin: { lat: number; lng: number; label: string };
  destination: GeocodeItem;
  preferences: RoutePreferences;
  onBack: () => void;
  onStartJourney: (journey: Journey) => void;
}

export const RouteSelectionScreen: React.FC<Props> = ({
  origin,
  destination,
  preferences,
  onBack,
  onStartJourney,
}) => {
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [selectedId, setSelectedId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    ApiService.calculateRoutes(
      { lat: origin.lat, lng: origin.lng },
      { lat: destination.lat, lng: destination.lng },
      preferences
    )
      .then((res) => {
        setRoutes(res.routes);
        setDisclaimer(res.disclaimer);
        if (res.routes.length > 0) setSelectedId(res.routes[0].id);
      })
      .catch(() => {
        Alert.alert('Error', 'Unable to calculate routes right now.');
      })
      .finally(() => setLoading(false));
  }, [origin, destination, preferences]);

  const handleStart = async () => {
    const selected = routes.find((r) => r.id === selectedId) || routes[0];
    if (!selected) return;

    setStarting(true);
    try {
      const journey = await ApiService.createAndStartJourney({
        origin_lat: origin.lat,
        origin_lng: origin.lng,
        origin_label: origin.label,
        destination_lat: destination.lat,
        destination_lng: destination.lng,
        destination_label: destination.display_name,
        selected_route_id: selected.id,
        distance_km: selected.distance_km,
        estimated_duration_mins: selected.duration_mins,
      });
      onStartJourney(journey);
    } catch {
      Alert.alert('Error', 'Failed to start journey.');
    } finally {
      setStarting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={onBack} style={styles.backBtn}>
        <Text style={styles.backText}>← Back to Search</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Select Route</Text>
      <Text style={styles.subtitle}>To: {destination.display_name}</Text>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <>
          {routes.map((route) => {
            const isSelected = route.id === selectedId;
            return (
              <TouchableOpacity
                key={route.id}
                style={[styles.routeCard, isSelected && styles.routeCardSelected]}
                onPress={() => setSelectedId(route.id)}
              >
                <View style={styles.routeHeader}>
                  <Text style={styles.routeName}>{route.name}</Text>
                  {route.is_recommended && (
                    <View style={styles.recBadge}>
                      <Text style={styles.recText}>Recommended</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.metrics}>
                  {route.distance_km} km • ~{route.duration_mins} mins • Preference Score:{' '}
                  {(route.ranking_score * 100).toFixed(0)}%
                </Text>

                <View style={styles.tagsRow}>
                  {route.context_tags.map((tag, i) => (
                    <View key={i} style={styles.tag}>
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.explanation}>{route.explanation}</Text>
              </TouchableOpacity>
            );
          })}

          {disclaimer ? <Text style={styles.disclaimer}>{disclaimer}</Text> : null}

          <TouchableOpacity
            style={[styles.startBtn, starting && { opacity: 0.6 }]}
            onPress={handleStart}
            disabled={starting}
          >
            <Text style={styles.startBtnText}>
              {starting ? 'Starting Journey...' : 'Start Active Journey'}
            </Text>
          </TouchableOpacity>
        </>
      )}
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
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },
  routeCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  routeCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#F3FAF6',
  },
  routeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  routeName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textMain,
    flex: 1,
  },
  recBadge: {
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  recText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  metrics: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textMain,
    marginBottom: 8,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  tag: {
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tagText: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  explanation: {
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  disclaimer: {
    fontSize: 12,
    color: Colors.textMuted,
    fontStyle: 'italic',
    marginBottom: Spacing.md,
  },
  startBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  startBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
