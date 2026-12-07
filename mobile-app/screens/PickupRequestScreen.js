
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";

export default function PickupRequestScreen() {
  const [childName, setChildName] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [phone, setPhone] = useState("");
  const [nic, setNic] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const submitRequest = async () => {
    if (
      !childName.trim() ||
      !guardianName.trim() ||
      !relationship.trim() ||
      !phone.trim() ||
      !nic.trim() ||
      !pickupDate.trim() ||
      !pickupTime.trim()
    ) {
      Alert.alert("Required Fields", "Please fill in all required fields.");
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      Alert.alert(
        "Invalid Contact Number",
        "Please enter exactly 10 digits for the contact number."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/pickup/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          childName,
          guardianName,
          relationship,
          phone,
          nic,
          pickupDate,
          pickupTime,
          notes,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to submit pickup request.");
      }

      Alert.alert("Success", "Pickup request submitted successfully!");

      setChildName("");
      setGuardianName("");
      setRelationship("");
      setPhone("");
      setNic("");
      setPickupDate("");
      setPickupTime("");
      setNotes("");

    } catch (error) {
      Alert.alert("Error", error.message || "Could not connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Pickup Request</Text>
      <Text style={styles.subtitle}>
        Add an authorized person to pick up your child
      </Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Child Information</Text>

        <Text style={styles.label}>Child Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter child name"
          value={childName}
          onChangeText={setChildName}
        />

        <Text style={styles.sectionTitle}>Authorized Guardian Details</Text>

        <Text style={styles.label}>Guardian Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter guardian name"
          value={guardianName}
          onChangeText={setGuardianName}
        />

        <Text style={styles.label}>Relationship to Child *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Father, Mother, Uncle"
          value={relationship}
          onChangeText={setRelationship}
        />

        <Text style={styles.label}>Contact Number *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter 10 digit contact number"
          value={phone}
          onChangeText={(value) =>
            setPhone(value.replace(/[^0-9]/g, "").slice(0, 10))
          }
          keyboardType="number-pad"
          maxLength={10}
        />

        <Text style={styles.label}>NIC / Identification Number *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter identification number"
          value={nic}
          onChangeText={setNic}
        />

        <Text style={styles.sectionTitle}>Pickup Details</Text>

        <Text style={styles.label}>Pickup Date *</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD"
          value={pickupDate}
          onChangeText={setPickupDate}
        />

        <Text style={styles.label}>Pickup Time *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 03:30 PM"
          value={pickupTime}
          onChangeText={setPickupTime}
        />

        <Text style={styles.label}>Additional Notes</Text>
        <TextInput
          style={[styles.input, styles.notesInput]}
          placeholder="Any additional information..."
          value={notes}
          onChangeText={setNotes}
          multiline
        />

        <TouchableOpacity
          style={styles.submitButton}
          onPress={submitRequest}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>Submit Pickup Request</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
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
    fontSize: 14,
    color: "#777",
    marginTop: 7,
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 14,
    marginBottom: 25,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#245DA8",
    marginTop: 15,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 7,
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#D6DFEA",
    borderRadius: 9,
    padding: 12,
    fontSize: 14,
    marginBottom: 15,
  },
  notesInput: {
    height: 90,
    textAlignVertical: "top",
  },
  submitButton: {
    backgroundColor: "#245DA8",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
});
