
import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";

const initialAttendance = [
  { id: "1", name: "Amaya Perera", date: "2026-11-23", status: "Present" },
  { id: "2", name: "Kavindu Silva", date: "2026-11-23", status: "Absent" },
  { id: "3", name: "Nethmi Fernando", date: "2026-11-23", status: "Late" },
  { id: "4", name: "Ravindu Jayasinghe", date: "2026-11-23", status: "Present" },
];

export default function AdminAttendanceScreen() {
  const [attendance, setAttendance] = useState(initialAttendance);

  const updateStatus = (id, status) => {
    setAttendance((previous) =>
      previous.map((child) =>
        child.id === id ? { ...child, status } : child
      )
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.date}>Date: {item.date}</Text>
      <Text style={styles.currentStatus}>
        Current Status: {item.status}
      </Text>

      <View style={styles.actions}>
        {["Present", "Absent", "Late"].map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.statusButton,
              item.status === status && styles.selectedButton,
            ]}
            onPress={() => updateStatus(item.id, status)}
          >
            <Text
              style={[
                styles.buttonText,
                item.status === status && styles.selectedText,
              ]}
            >
              {status}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Attendance Overview</Text>
      <Text style={styles.subtitle}>Admin Dashboard</Text>

      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          Total: {attendance.length}
        </Text>
        <Text style={styles.summaryText}>
          Present: {attendance.filter(a => a.status === "Present").length}
        </Text>
        <Text style={styles.summaryText}>
          Absent: {attendance.filter(a => a.status === "Absent").length}
        </Text>
        <Text style={styles.summaryText}>
          Late: {attendance.filter(a => a.status === "Late").length}
        </Text>
      </View>

      <FlatList
        data={attendance}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />

      <TouchableOpacity
        style={styles.saveButton}
        onPress={() =>
          Alert.alert("Attendance", "Changes saved successfully!")
        }
      >
        <Text style={styles.saveText}>Save Changes</Text>
      </TouchableOpacity>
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
    marginTop: 30,
  },
  subtitle: {
    color: "#777",
    marginTop: 5,
    marginBottom: 18,
  },
  summary: {
    backgroundColor: "#E3EDFA",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },
  summaryText: {
    color: "#173B68",
    fontWeight: "600",
    marginVertical: 3,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
  },
  name: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#26364A",
  },
  date: {
    color: "#777",
    marginTop: 5,
  },
  currentStatus: {
    color: "#245DA8",
    fontWeight: "600",
    marginTop: 8,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  statusButton: {
    backgroundColor: "#E9EDF2",
    padding: 9,
    borderRadius: 7,
  },
  selectedButton: {
    backgroundColor: "#245DA8",
  },
  buttonText: {
    color: "#444",
    fontSize: 12,
    fontWeight: "600",
  },
  selectedText: {
    color: "#FFFFFF",
  },
  saveButton: {
    backgroundColor: "#245DA8",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  saveText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
