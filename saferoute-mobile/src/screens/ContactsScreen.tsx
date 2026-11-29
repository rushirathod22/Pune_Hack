import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Colors, Spacing } from '../theme/colors';
import { TrustedContact } from '../types';
import { ApiService } from '../services/api';

interface Props {
  onBack: () => void;
}

export const ContactsScreen: React.FC<Props> = ({ onBack }) => {
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('Family');

  const loadContacts = () => {
    ApiService.listContacts()
      .then(setContacts)
      .catch(() => Alert.alert('Error', 'Could not load contacts from backend.'));
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const handleAdd = async () => {
    if (!name.trim() || phone.trim().length < 5) {
      Alert.alert('Validation', 'Please enter both name and valid phone number.');
      return;
    }
    try {
      await ApiService.addContact({
        name: name.trim(),
        phone: phone.trim(),
        relationship: relationship.trim() || 'Family',
        priority: contacts.length + 1,
        enabled: true,
      });
      setName('');
      setPhone('');
      loadContacts();
    } catch {
      Alert.alert('Error', 'Failed to add contact.');
    }
  };

  const handleDelete = async (id: string) => {
    await ApiService.deleteContact(id).catch(() => {});
    loadContacts();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={onBack} style={styles.backBtn}>
        <Text style={styles.backText}>← Back to Home</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Trusted Contacts</Text>
      <Text style={styles.subtitle}>
        Contacts receive your secure live location link during an emergency.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Add New Contact</Text>
        <TextInput
          style={styles.input}
          placeholder="Full Name (e.g., Mother)"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Phone Number (+91 ...)"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        <TextInput
          style={styles.input}
          placeholder="Relationship (Family, Friend)"
          value={relationship}
          onChangeText={setRelationship}
        />
        <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
          <Text style={styles.addBtnText}>Add Trusted Contact</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Configured Contacts ({contacts.length})</Text>
      {contacts.map((c) => (
        <View key={c.id} style={styles.contactCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.contactName}>
              {c.name} <Text style={styles.prioText}>(Priority {c.priority})</Text>
            </Text>
            <Text style={styles.contactMeta}>
              {c.phone} • {c.relationship}
            </Text>
          </View>
          <TouchableOpacity onPress={() => handleDelete(c.id)} style={styles.delBtn}>
            <Text style={styles.delText}>Remove</Text>
          </TouchableOpacity>
        </View>
      ))}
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
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },
  card: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    marginBottom: 10,
  },
  addBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  addBtnText: {
    color: Colors.white,
    fontWeight: '600',
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textMain,
    marginBottom: 10,
  },
  contactCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  contactName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textMain,
  },
  prioText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '500',
  },
  contactMeta: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
  },
  delBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: Colors.emergencySoft,
    borderRadius: 6,
  },
  delText: {
    color: Colors.emergency,
    fontSize: 12,
    fontWeight: '600',
  },
});
