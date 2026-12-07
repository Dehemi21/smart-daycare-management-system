
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";

export default function AuthorizedGuardianScreen() {
  const [guardians, setGuardians] = useState([]);
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadGuardians = async () => {
    try {
      const response = await fetch(`${API_URL}/api/guardians`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error("Unable to load guardians");
      }

      setGuardians(result.data || []);
    } catch (error) {
      console.log("Guardian loading error:", error);
      Alert.alert("Error", "Could not load guardians. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGuardians();
  }, []);

  const addGuardian = async () => {
    if (!name.trim() || !relationship.trim() || !phone.trim()) {
      Alert.alert("Required Fields", "Please fill in all guardian details.");
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      Alert.alert(
        "Invalid Phone Number",
        "Please enter exactly 10 digits for the contact number."
      );
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/api/guardians`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          relationship: relationship.trim(),
          phone: phone,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to add guardian");
      }

      setGuardians((previous) => [...previous, result.data]);

      setName("");
      setRelationship("");
      setPhone("");

      Alert.alert("Success", "Guardian added successfully.");
    } catch (error) {
      console.log("Guardian add error:", error);
      Alert.alert("Error", "Could not save guardian. Please try again.");
    } finally {
      setSaving(false);
    }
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
          onPress: async () => {
            try {
              const response = await fetch(
                `${API_URL}/api/guardians/${id}`,
                { method: "DELETE" }
              );

              const result = await response.json();

              if (!response.ok) {
                throw new Error(result.message || "Failed to remove guardian");
              }

              setGuardians((previous) =>
                previous.filter((guardian) => guardian.id !== id)
              );

              Alert.alert("Success", "Guardian removed successfully.");
            } catch (error) {
              console.log("Guardian remove error:", error);
              Alert.alert("Error", "Could not remove guardian.");
            }
          },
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
          placeholder="Contact number "
          value={phone}
          onChangeText={(value) =>
            setPhone(value.replace(/[^0-9]/g, "").slice(0, 10))
          }
          keyboardType="number-pad"
          maxLength={10}
        />

        <TouchableOpacity
          style={styles.addButton}
          onPress={addGuardian}
          disabled={saving}
        >
          <Text style={styles.addButtonText}>
            {saving ? "Saving..." : "Add Guardian"}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>
        Guardian List ({guardians.length})
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#245DA8" />
      ) : (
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
      )}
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
