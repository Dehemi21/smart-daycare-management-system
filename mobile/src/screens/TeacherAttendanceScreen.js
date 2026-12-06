
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from "react-native";

const initialChildren = [
  { id: "1", name: "Amaya Perera", status: "Present" },
  { id: "2", name: "Kavindu Silva", status: "Present" },
  { id: "3", name: "Nethmi Fernando", status: "Present" },
  { id: "4", name: "Ravindu Jayasinghe", status: "Present" },
];

export default function TeacherAttendanceScreen() {
  const [children, setChildren] = useState(initialChildren);

  const updateStatus = (id, status) => {
    setChildren((previous) =>
      previous.map((child) =>
        child.id === id ? { ...child, status } : child
      )
    );
  };

  const saveAttendance = () => {
    Alert.alert(
      "Attendance",
      "Attendance marked successfully!"
    );
  };

  const renderChild = ({ item }) => (
    <View style={styles.childCard}>
      <Text style={styles.childName}>{item.name}</Text>

      <View style={styles.statusContainer}>
        {["Present", "Absent", "Late"].map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.statusButton,
              item.status === status && styles.selectedStatus,
            ]}
            onPress={() => updateStatus(item.id, status)}
          >
            <Text
              style={[
                styles.statusText,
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
      <Text style={styles.title}>Daily Attendance</Text>
      <Text style={styles.subtitle}>
        Mark children's attendance
      </Text>

      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          Total Children: {children.length}
        </Text>
        <Text style={styles.summaryText}>
          Present: {children.filter(c => c.status === "Present").length}
        </Text>
      </View>

      <FlatList
        data={children}
        keyExtractor={(item) => item.id}
        renderItem={renderChild}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity
        style={styles.saveButton}
        onPress={saveAttendance}
      >
        <Text style={styles.saveButtonText}>
          Save Attendance
        </Text>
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
    fontSize: 26,
    fontWeight: "bold",
    color: "#173B68",
    marginTop: 30,
  },
  subtitle: {
    fontSize: 15,
    color: "#777",
    marginTop: 6,
    marginBottom: 20,
  },
  summary: {
    backgroundColor: "#E3EDFA",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },
  summaryText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#173B68",
    marginVertical: 3,
  },
  childCard: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
  },
  childName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#26364A",
    marginBottom: 12,
  },
  statusContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statusButton: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#E9EDF2",
  },
  selectedStatus: {
    backgroundColor: "#245DA8",
  },
  statusText: {
    fontSize: 12,
    color: "#444",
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
    marginTop: 12,
    marginBottom: 10,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
