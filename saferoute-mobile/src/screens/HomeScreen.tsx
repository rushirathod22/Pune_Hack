import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Colors, Spacing } from '../theme/colors';
import { GeocodeItem, RoutePreferences } from '../types';
import { ApiService } from '../services/api';

interface Props {
  userName: string;
  preferences: RoutePreferences;
  onUpdatePreferences: (p: RoutePreferences) => void;
  onSelectDestination: (dest: GeocodeItem) => void;
  onOpenContacts: () => void;
  onOpenSettings: () => void;
  onDirectSOS: () => void;
}

export const HomeScreen: React.FC<Props> = ({
  userName,
  preferences,
  onUpdatePreferences,
  onSelectDestination,
  onOpenContacts,
  onOpenSettings,
  onDirectSOS,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodeItem[]>([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async () => {
    if (query.trim().length < 2) {
      Alert.alert('Search', 'Enter at least 2 characters for destination.');
      return;
    }
    setSearching(true);
    try {
      const items = await ApiService.geocodeDestination(query);
      setResults(items);
    } catch {
      Alert.alert('Network Notice', 'Using offline landmark suggestions.');
      setResults([
        { display_name: `${query} - Koramangala 4th Block`, lat: 12.9352, lng: 77.6245 },
        { display_name: `${query} - Indiranagar Metro`, lat: 12.9784, lng: 77.6408 },
      ]);
    } finally {
      setSearching(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {userName}</Text>
          <Text style={styles.subtext}>Where are you travelling today?</Text>
        </View>
        <TouchableOpacity style={styles.sosMiniBtn} onPress={onDirectSOS}>
          <Text style={styles.sosMiniText}>SOS</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchCard}>
        <Text style={styles.label}>Destination Search</Text>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.input}
            placeholder="e.g., Koramangala, Indiranagar..."
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
            <Text style={styles.searchBtnText}>Find</Text>
          </TouchableOpacity>
        </View>

        {searching && <ActivityIndicator color={Colors.primary} style={{ marginTop: 12 }} />}

        {results.map((item, idx) => (
          <TouchableOpacity
            key={idx}
            style={styles.resultItem}
            onPress={() => onSelectDestination(item)}
          >
            <Text style={styles.resultTitle}>{item.display_name}</Text>
            <Text style={styles.resultAction}>Plan Route →</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Contextual Route Preferences</Text>

        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Prioritize Well-Lit Roads</Text>
          <Switch
            value={preferences.prioritize_lighting}
            onValueChange={(v) => onUpdatePreferences({ ...preferences, prioritize_lighting: v })}
            trackColor={{ true: Colors.primary }}
          />
        </View>

        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Prioritize Public Activity</Text>
          <Switch
            value={preferences.prioritize_public_activity}
            onValueChange={(v) =>
              onUpdatePreferences({ ...preferences, prioritize_public_activity: v })
            }
            trackColor={{ true: Colors.primary }}
          />
        </View>

        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Prefer Transit Proximity</Text>
          <Switch
            value={preferences.prefer_transit_proximity}
            onValueChange={(v) =>
              onUpdatePreferences({ ...preferences, prefer_transit_proximity: v })
            }
            trackColor={{ true: Colors.primary }}
          />
        </View>
      </View>

      <View style={styles.navRow}>
        <TouchableOpacity style={styles.navCard} onPress={onOpenContacts}>
          <Text style={styles.navCardTitle}>Trusted Contacts</Text>
          <Text style={styles.navCardSub}>Manage alert recipients</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navCard} onPress={onOpenSettings}>
          <Text style={styles.navCardTitle}>Settings & Privacy</Text>
          <Text style={styles.navCardSub}>Gesture sensitivity</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: Colors.background,
    padding: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    marginTop: Spacing.sm,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textMain,
  },
  subtext: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  sosMiniBtn: {
    backgroundColor: Colors.emergency,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  sosMiniText: {
    color: Colors.white,
    fontWeight: '800',
    fontSize: 14,
  },
  searchCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textMuted,
    marginBottom: 8,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
  },
  searchBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 18,
    justifyContent: 'center',
    borderRadius: 10,
  },
  searchBtnText: {
    color: Colors.white,
    fontWeight: '600',
  },
  resultItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultTitle: {
    flex: 1,
    fontSize: 14,
    color: Colors.textMain,
    marginRight: 8,
  },
  resultAction: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 13,
  },
  card: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textMain,
    marginBottom: 12,
  },
  prefRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  prefLabel: {
    fontSize: 14,
    color: Colors.textMain,
  },
  navRow: {
    flexDirection: 'row',
    gap: 12,
  },
  navCard: {
    flex: 1,
    backgroundColor: Colors.primarySoft,
    padding: Spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  navCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 4,
  },
  navCardSub: {
    fontSize: 12,
    color: Colors.textMuted,
  },
});
