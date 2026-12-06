
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from "react-native";

const initialGuardians = [
  {
    id: "1",
    name: "Nimal Perera",
    relationship: "Father",
    phone: "0771234567",
  },
  {
    id: "2",
    name: "Kumari Perera",
    relationship: "Mother",
    phone: "0711234567",
  },
];

export default function AuthorizedGuardianScreen() {
  const [guardians, setGuardians] = useState(initialGuardians);
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [phone, setPhone] = useState("");

  const addGuardian = () => {
    if (!name.trim() || !relationship.trim() || !phone.trim()) {
      Alert.alert("Required Fields", "Please fill in all guardian details.");
      return;
    }

    const newGuardian = {
      id: Date.now().toString(),
      name: name.trim(),
      relationship: relationship.trim(),
      phone: phone.trim(),
    };

    setGuardians((previous) => [...previous, newGuardian]);

    setName("");
    setRelationship("");
    setPhone("");

    Alert.alert("Success", "Guardian added successfully.");
  };

  const removeGuardian = (id) => {
    Alert.alert(
      "Remove Guardian",
      "Are you sure you want to remove this guardian?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () =>
            setGuardians((previous) =>
              previous.filter((guardian) => guardian.id !== id)
            ),
        },
      ]
    );
  };

  const renderGuardian = ({ item }) => (
    <View style={styles.guardianCard}>
      <View style={styles.guardianInfo}>
        <Text style={styles.guardianName}>{item.name}</Text>
        <Text style={styles.detail}>{item.relationship}</Text>
        <Text style={styles.detail}>{item.phone}</Text>
        <Text style={styles.authorized}>Authorized Guardian</Text>
      </View>

      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => removeGuardian(item.id)}
      >
        <Text style={styles.removeText}>Remove</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Authorized Guardians</Text>
      <Text style={styles.subtitle}>
        Manage people allowed to pick up your child
      </Text>

      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>Add New Guardian</Text>

        <TextInput
          style={styles.input}
          placeholder="Guardian full name"
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={styles.input}
          placeholder="Relationship to child"
          value={relationship}
          onChangeText={setRelationship}
        />

        <TextInput
          style={styles.input}
          placeholder="Contact number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />

        <TouchableOpacity
          style={styles.addButton}
          onPress={addGuardian}
        >
          <Text style={styles.addButtonText}>Add Guardian</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>
        Guardian List ({guardians.length})
      </Text>

      <FlatList
        data={guardians}
        keyExtractor={(item) => item.id}
        renderItem={renderGuardian}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No authorized guardians added yet.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FC",
    padding: 20,
  },
  title: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#173B68",
    marginTop: 25,
  },
  subtitle: {
    color: "#777",
    marginTop: 6,
    marginBottom: 20,
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 22,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#245DA8",
    marginBottom: 12,
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#D6DFEA",
    borderRadius: 9,
    padding: 12,
    marginBottom: 12,
  },
  addButton: {
    backgroundColor: "#245DA8",
    padding: 14,
    borderRadius: 9,
    alignItems: "center",
  },
  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  guardianCard: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 2,
  },
  guardianInfo: {
    flex: 1,
  },
  guardianName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#26364A",
  },
  detail: {
    color: "#666",
    marginTop: 4,
  },
  authorized: {
    color: "#16834A",
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 7,
  },
  removeButton: {
    backgroundColor: "#FDE8E8",
    padding: 9,
    borderRadius: 7,
    marginLeft: 8,
  },
  removeText: {
    color: "#C62828",
    fontWeight: "bold",
  },
  emptyText: {
    textAlign: "center",
    color: "#777",
    marginTop: 20,
  },
});
