import React, { useState } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, Alert } from 'react-native';
import {
  ScreenName,
  GeocodeItem,
  RoutePreferences,
  Journey,
  EmergencyDetail,
  GestureSensitivity,
} from './src/types';
import { Colors } from './src/theme/colors';
import { ApiService } from './src/services/api';
import { SplashScreen } from './src/screens/SplashScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { RouteSelectionScreen } from './src/screens/RouteSelectionScreen';
import { ActiveJourneyScreen } from './src/screens/ActiveJourneyScreen';
import { EmergencyStatusScreen } from './src/screens/EmergencyStatusScreen';
import { ContactsScreen } from './src/screens/ContactsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

export default function App() {
  const [screen, setScreen] = useState<ScreenName>('Splash');
  const [userName] = useState('Priya');
  const [sensitivity, setSensitivity] = useState<GestureSensitivity>('MEDIUM');
  const [preferences, setPreferences] = useState<RoutePreferences>({
    prioritize_lighting: true,
    prioritize_public_activity: true,
    avoid_isolated_stretches: true,
    prefer_transit_proximity: false,
  });

  const [selectedDest, setSelectedDest] = useState<GeocodeItem | null>(null);
  const [activeJourney, setActiveJourney] = useState<Journey | null>(null);
  const [activeEmergency, setActiveEmergency] = useState<EmergencyDetail | null>(null);

  const defaultOrigin = {
    lat: 12.9716,
    lng: 77.5946,
    label: 'MG Road, Bengaluru',
  };

  const handleDirectSOS = async () => {
    try {
      const detail = await ApiService.triggerEmergency({
        trigger_type: 'MANUAL_BUTTON',
        latitude: defaultOrigin.lat,
        longitude: defaultOrigin.lng,
        accuracy_meters: 10,
        notes: 'Direct SOS triggered from Home screen',
      });
      setActiveEmergency(detail);
      setScreen('EmergencyStatus');
    } catch {
      Alert.alert('Connection Error', 'Could not reach backend. Ensure server is running.');
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {screen === 'Splash' && <SplashScreen onFinish={() => setScreen('Onboarding')} />}

      {screen === 'Onboarding' && <OnboardingScreen onContinue={() => setScreen('Auth')} />}

      {screen === 'Auth' && <AuthScreen onAuthenticated={() => setScreen('Home')} />}

      {screen === 'Home' && (
        <HomeScreen
          userName={userName}
          preferences={preferences}
          onUpdatePreferences={setPreferences}
          onSelectDestination={(dest) => {
            setSelectedDest(dest);
            setScreen('RouteSelection');
          }}
          onOpenContacts={() => setScreen('Contacts')}
          onOpenSettings={() => setScreen('Settings')}
          onDirectSOS={handleDirectSOS}
        />
      )}

      {screen === 'RouteSelection' && selectedDest && (
        <RouteSelectionScreen
          origin={defaultOrigin}
          destination={selectedDest}
          preferences={preferences}
          onBack={() => setScreen('Home')}
          onStartJourney={(journey) => {
            setActiveJourney(journey);
            setScreen('ActiveJourney');
          }}
        />
      )}

      {screen === 'ActiveJourney' && activeJourney && (
        <ActiveJourneyScreen
          journey={activeJourney}
          sensitivity={sensitivity}
          onCompleteJourney={() => {
            setActiveJourney(null);
            setScreen('Home');
          }}
          onEmergencyTriggered={(detail) => {
            setActiveEmergency(detail);
            setScreen('EmergencyStatus');
          }}
        />
      )}

      {screen === 'EmergencyStatus' && activeEmergency && (
        <EmergencyStatusScreen
          detail={activeEmergency}
          onResolvedOrCancelled={() => {
            setActiveEmergency(null);
            setActiveJourney(null);
            setScreen('Home');
          }}
        />
      )}

      {screen === 'Contacts' && <ContactsScreen onBack={() => setScreen('Home')} />}

      {screen === 'Settings' && (
        <SettingsScreen
          sensitivity={sensitivity}
          onChangeSensitivity={setSensitivity}
          onBack={() => setScreen('Home')}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
