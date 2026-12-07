
import React, { useState, useEffect, useCallback } from "react";
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from "react-native";

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";

const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

export default function AdminAttendanceScreen({ route, navigation }) {
    const token = route?.params?.token;

    const [todayDate] = useState(getTodayDate());
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadAttendance = useCallback(async () => {
        if (!token) {
            setLoading(false);
            Alert.alert(
                "Login Required",
                "Admin login information was not found. Please login again."
            );
            return;
        }

        try {
            setLoading(true);

            const childrenResponse = await fetch(
                `${API_URL}/api/children`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            const childrenData = await childrenResponse.json();

            if (!childrenResponse.ok || !childrenData.success) {
                throw new Error(
                    childrenData.message || "Failed to load children."
                );
            }

            const attendanceResponse = await fetch(
                `${API_URL}/api/attendance/date/${todayDate}`
            );

            const attendanceData = await attendanceResponse.json();

            if (!attendanceResponse.ok) {
                throw new Error(
                    attendanceData.message || "Failed to load attendance."
                );
            }

            const savedRecords = attendanceData.attendance || [];

            const savedMap = new Map(
                savedRecords.map(record => [
                    String(record.childId ?? record.child_id),
                    record.status,
                ])
            );

            const updatedAttendance = childrenData.children.map(child => ({
                id: String(child.childId),
                childId: String(child.childId),
                name: child.childName,
                classroom: child.classroom,
                status: savedMap.get(String(child.childId)) || "Not Marked",
            }));

            setAttendance(updatedAttendance);

        } catch (error) {
            console.error("Load attendance error:", error);
            Alert.alert("Error", error.message || "Unable to load attendance.");
        } finally {
            setLoading(false);
        }
    }, [token, todayDate]);

    useEffect(() => {
        loadAttendance();
    }, [loadAttendance]);

    const updateStatus = (childId, status) => {
        setAttendance(previous =>
            previous.map(child =>
                child.childId === childId
                    ? { ...child, status }
                    : child
            )
        );
    };

    const saveAttendance = async () => {
        const markedRecords = attendance.filter(
            child => child.status !== "Not Marked"
        );

        if (markedRecords.length === 0) {
            Alert.alert(
                "No Attendance",
                "Please mark attendance for at least one child."
            );
            return;
        }

        try {
            setSaving(true);

            const records = markedRecords.map(child => ({
                childId: child.childId,
                childName: child.name,
                status: child.status,
            }));

            const response = await fetch(
                `${API_URL}/api/attendance/save`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        attendanceDate: todayDate,
                        records,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to save attendance."
                );
            }

            Alert.alert(
                "Success",
                `${data.records} attendance records saved successfully!`,
                [{ text: "OK", onPress: loadAttendance }]
            );

        } catch (error) {
            console.error("Save attendance error:", error);
            Alert.alert(
                "Save Failed",
                error.message || "Unable to save attendance."
            );
        } finally {
            setSaving(false);
        }
    };

    const presentCount = attendance.filter(
        child => child.status === "Present"
    ).length;

    const absentCount = attendance.filter(
        child => child.status === "Absent"
    ).length;

    const lateCount = attendance.filter(
        child => child.status === "Late"
    ).length;

    const notMarkedCount = attendance.filter(
        child => child.status === "Not Marked"
    ).length;

    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>

            <Text style={styles.classroom}>
                Classroom: {item.classroom || "Not assigned"}
            </Text>

            <Text style={styles.date}>Date: {todayDate}</Text>

            <Text style={styles.currentStatus}>
                Current Status: {item.status}
            </Text>

            <View style={styles.actions}>
                {["Present", "Absent", "Late"].map(status => (
                    <TouchableOpacity
                        key={status}
                        style={[
                            styles.statusButton,
                            item.status === status && styles.selectedButton,
                            item.status === status && status === "Present" && styles.presentButton,
                            item.status === status && status === "Absent" && styles.absentButton,
                            item.status === status && status === "Late" && styles.lateButton,
                        ]}
                        onPress={() => updateStatus(item.childId, status)}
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

            <View style={styles.dateContainer}>
                <Text style={styles.todayLabel}>Today's Attendance</Text>
                <Text style={styles.todayDate}>{todayDate}</Text>
            </View>

            <TouchableOpacity
                style={styles.historyButton}
                onPress={() =>
                    navigation.navigate("AdminAttendanceHistory", { token })
                }
            >
                <Text style={styles.historyButtonText}>
                    View Attendance History
                </Text>
            </TouchableOpacity>

            <View style={styles.summary}>
                <Text style={styles.summaryText}>
                    Total Children: {attendance.length}
                </Text>
                <Text style={styles.summaryText}>Present: {presentCount}</Text>
                <Text style={styles.summaryText}>Absent: {absentCount}</Text>
                <Text style={styles.summaryText}>Late: {lateCount}</Text>
                <Text style={styles.summaryText}>
                    Not Marked: {notMarkedCount}
                </Text>
            </View>

            <TouchableOpacity
                style={styles.refreshButton}
                onPress={loadAttendance}
                disabled={loading || saving}
            >
                <Text style={styles.refreshText}>Refresh Attendance</Text>
            </TouchableOpacity>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#245DA8" />
                    <Text style={styles.loadingText}>
                        Loading children and attendance...
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={attendance}
                    keyExtractor={item => item.childId}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>
                            No registered children found.
                        </Text>
                    }
                />
            )}

            <TouchableOpacity
                style={[
                    styles.saveButton,
                    (saving || loading) && styles.disabledButton,
                ]}
                onPress={saveAttendance}
                disabled={saving || loading || attendance.length === 0}
            >
                {saving ? (
                    <ActivityIndicator color="#FFFFFF" />
                ) : (
                    <Text style={styles.saveText}>Save Changes</Text>
                )}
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
        marginBottom: 15,
    },
    dateContainer: {
        backgroundColor: "#FFFFFF",
        padding: 15,
        borderRadius: 12,
        marginBottom: 10,
        elevation: 2,
    },
    todayLabel: {
        color: "#777",
        fontSize: 14,
        fontWeight: "600",
    },
    todayDate: {
        color: "#245DA8",
        fontSize: 20,
        fontWeight: "bold",
        marginTop: 5,
    },
    historyButton: {
        backgroundColor: "#173B68",
        padding: 13,
        borderRadius: 10,
        alignItems: "center",
        marginBottom: 12,
    },
    historyButtonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "bold",
    },
    summary: {
        backgroundColor: "#E3EDFA",
        padding: 13,
        borderRadius: 12,
        marginBottom: 10,
    },
    summaryText: {
        color: "#173B68",
        fontWeight: "600",
        marginVertical: 2,
    },
    refreshButton: {
        backgroundColor: "#DCE8F8",
        padding: 11,
        borderRadius: 9,
        alignItems: "center",
        marginBottom: 12,
    },
    refreshText: {
        color: "#245DA8",
        fontWeight: "bold",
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
    classroom: {
        color: "#666",
        marginTop: 5,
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
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 7,
    },
    selectedButton: {
        backgroundColor: "#245DA8",
    },
    presentButton: {
        backgroundColor: "#238B57",
    },
    absentButton: {
        backgroundColor: "#D64545",
    },
    lateButton: {
        backgroundColor: "#D18A20",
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
    disabledButton: {
        opacity: 0.6,
    },
    saveText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold",
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    loadingText: {
        color: "#666",
        marginTop: 12,
    },
    emptyText: {
        textAlign: "center",
        color: "#777",
        marginTop: 30,
    },
    listContent: {
        paddingBottom: 10,
    },
});
