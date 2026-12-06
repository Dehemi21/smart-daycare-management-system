
import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
} from "react-native";

const attendanceData = [
  { id: "1", date: "2026-11-23", day: "Monday", status: "Present" },
  { id: "2", date: "2026-11-22", day: "Sunday", status: "Absent" },
  { id: "3", date: "2026-11-21", day: "Saturday", status: "Present" },
  { id: "4", date: "2026-11-20", day: "Friday", status: "Late" },
  { id: "5", date: "2026-11-19", day: "Thursday", status: "Present" },
];

export default function ParentAttendanceScreen() {
  const [attendance] = useState(attendanceData);

  const getStatusColor = (status) => {
    if (status === "Present") return "#16834A";
    if (status === "Absent") return "#D94343";
    return "#D68A16";
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View>
        <Text style={styles.day}>{item.day}</Text>
        <Text style={styles.date}>{item.date}</Text>
      </View>

      <View
        style={[
          styles.statusBadge,
          { backgroundColor: getStatusColor(item.status) },
        ]}
      >
        <Text style={styles.statusText}>{item.status}</Text>
      </View>
    </View>
  );

  const presentCount = attendance.filter(
    (item) => item.status === "Present"
  ).length;

  const absentCount = attendance.filter(
    (item) => item.status === "Absent"
  ).length;

  const lateCount = attendance.filter(
    (item) => item.status === "Late"
  ).length;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Child's Attendance</Text>
      <Text style={styles.subtitle}>Attendance History</Text>

      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.number}>{presentCount}</Text>
          <Text style={styles.label}>Present</Text>
        </View>

        <View style={styles.summaryItem}>
          <Text style={styles.number}>{absentCount}</Text>
          <Text style={styles.label}>Absent</Text>
        </View>

        <View style={styles.summaryItem}>
          <Text style={styles.number}>{lateCount}</Text>
          <Text style={styles.label}>Late</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Daily Records</Text>

      <FlatList
        data={attendance}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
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
    marginTop: 30,
  },
  subtitle: {
    fontSize: 14,
    color: "#777",
    marginTop: 6,
    marginBottom: 20,
  },
  summary: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#E3EDFA",
    padding: 18,
    borderRadius: 12,
    marginBottom: 25,
  },
  summaryItem: {
    alignItems: "center",
  },
  number: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#173B68",
  },
  label: {
    fontSize: 13,
    color: "#555",
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#26364A",
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 2,
  },
  day: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#26364A",
  },
  date: {
    fontSize: 13,
    color: "#777",
    marginTop: 5,
  },
  statusBadge: {
    paddingVertical: 8,
    paddingHorizontal: 13,
    borderRadius: 20,
  },
  statusText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 12,
  },
});
