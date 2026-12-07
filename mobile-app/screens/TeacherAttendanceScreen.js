
import React, { useState, useEffect, useCallback } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    Alert,
    ActivityIndicator
} from "react-native";

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";

const getTodayDate = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const initialChildren = [
    { id: "1", name: "Amaya Perera", status: "Present" },
    { id: "2", name: "Kavindu Silva", status: "Present" },
    { id: "3", name: "Nethmi Fernando", status: "Present" },
    { id: "4", name: "Ravindu Jayasinghe", status: "Present" }
];

export default function TeacherAttendanceScreen({ navigation }) {
    const [children, setChildren] = useState(initialChildren);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);

    const attendanceDate = getTodayDate();

    // LOAD SAVED ATTENDANCE FROM DATABASE
    const loadAttendance = useCallback(async () => {
        try {
            setLoading(true);

            const response = await fetch(
                `${API_URL}/api/attendance/date/${attendanceDate}`,
                {
                    method: "GET",
                    headers: {
                        "bypass-tunnel-reminder": "true"
                    }
                }
            );

            const responseText = await response.text();

            console.log("ATTENDANCE LOAD STATUS:", response.status);
            console.log("ATTENDANCE LOAD RESPONSE:", responseText);

            if (!response.ok) {
                throw new Error("Unable to load saved attendance.");
            }

            const data = responseText ? JSON.parse(responseText) : {};

            const savedRecords = data.attendance || [];

            if (savedRecords.length > 0) {
                setChildren(
                    initialChildren.map(child => {
                        const savedRecord = savedRecords.find(
                            record => String(record.childId) === String(child.id)
                        );

                        return savedRecord
                            ? { ...child, status: savedRecord.status }
                            : child;
                    })
                );
            } else {
                setChildren(initialChildren);
            }

        } catch (error) {
            console.log("Attendance loading error:", error);

            Alert.alert(
                "Loading Error",
                "Could not load saved attendance. Please check your connection."
            );
        } finally {
            setLoading(false);
        }
    }, [attendanceDate]);

    useEffect(() => {
        loadAttendance();
    }, [loadAttendance]);

    const updateStatus = (id, status) => {
        setChildren(previous =>
            previous.map(child =>
                child.id === id ? { ...child, status } : child
            )
        );
    };

    // SAVE ATTENDANCE TO DATABASE
    const saveAttendance = async () => {
        try {
            setSaving(true);

            const requestBody = {
                date: attendanceDate,
                records: children.map(child => ({
                    childId: child.id,
                    childName: child.name,
                    status: child.status
                }))
            };

            console.log("ATTENDANCE REQUEST:", requestBody);

            const response = await fetch(
                `${API_URL}/api/attendance/save`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "bypass-tunnel-reminder": "true"
                    },
                    body: JSON.stringify(requestBody)
                }
            );

            const responseText = await response.text();

            console.log("ATTENDANCE STATUS:", response.status);
            console.log("ATTENDANCE RESPONSE:", responseText);

            const data = responseText ? JSON.parse(responseText) : {};

            if (!response.ok || data.success === false) {
                throw new Error(
                    data.message || "Attendance save failed."
                );
            }

            Alert.alert(
                "Success",
                "Attendance saved successfully!"
            );

        } catch (error) {
            console.log("Attendance error:", error);

            Alert.alert(
                "Attendance Error",
                error.message || "Could not save attendance."
            );
        } finally {
            setSaving(false);
        }
    };

    const renderChild = ({ item }) => (
        <View style={styles.childCard}>
            <Text style={styles.childName}>
                {item.name}
            </Text>

            <View style={styles.statusContainer}>
                {["Present", "Absent", "Late"].map(status => (
                    <TouchableOpacity
                        key={status}
                        style={[
                            styles.statusButton,
                            item.status === status && styles.selectedStatus
                        ]}
                        onPress={() => updateStatus(item.id, status)}
                    >
                        <Text
                            style={[
                                styles.statusText,
                                item.status === status && styles.selectedText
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
            <Text style={styles.header}>
                Smart Daycare
            </Text>

            <Text style={styles.title}>
                Daily Attendance
            </Text>

            <Text style={styles.subtitle}>
                Mark children's attendance
            </Text>

            <Text style={styles.dateText}>
                Attendance Date: {attendanceDate}
            </Text>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#245DA8" />
                    <Text style={styles.loadingText}>
                        Loading saved attendance...
                    </Text>
                </View>
            ) : (
                <>
                    <View style={styles.summary}>
                        <Text style={styles.summaryText}>
                            Total Children: {children.length}
                        </Text>

                        <Text style={styles.summaryText}>
                            Present: {children.filter(c => c.status === "Present").length}
                        </Text>

                        <Text style={styles.summaryText}>
                            Absent: {children.filter(c => c.status === "Absent").length}
                        </Text>

                        <Text style={styles.summaryText}>
                            Late: {children.filter(c => c.status === "Late").length}
                        </Text>
                    </View>

                    <FlatList
                        data={children}
                        keyExtractor={item => item.id}
                        renderItem={renderChild}
                        showsVerticalScrollIndicator={false}
                    />

                    <TouchableOpacity
                        style={styles.saveButton}
                        onPress={saveAttendance}
                        disabled={saving}
                    >
                        {saving ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.saveButtonText}>
                                Save Attendance
                            </Text>
                        )}
                    </TouchableOpacity>
                </>
            )}

            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Text style={styles.backButtonText}>
                    Back to Dashboard
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F1F6FC",
        padding: 20
    },
    header: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#2878B5",
        marginTop: 30
    },
    title: {
        fontSize: 26,
        fontWeight: "bold",
        color: "#173B68",
        marginTop: 20
    },
    subtitle: {
        fontSize: 15,
        color: "#777",
        marginTop: 6,
        marginBottom: 10
    },
    dateText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#2878B5",
        marginBottom: 15
    },
    summary: {
        backgroundColor: "#E3EDFA",
        padding: 15,
        borderRadius: 12,
        marginBottom: 15
    },
    summaryText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#173B68",
        marginVertical: 3
    },
    childCard: {
        backgroundColor: "#FFFFFF",
        padding: 15,
        borderRadius: 12,
        marginBottom: 12,
        elevation: 2
    },
    childName: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#26364A",
        marginBottom: 12
    },
    statusContainer: {
        flexDirection: "row",
        justifyContent: "space-between"
    },
    statusButton: {
        paddingVertical: 9,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: "#E9EDF2"
    },
    selectedStatus: {
        backgroundColor: "#245DA8"
    },
    statusText: {
        fontSize: 12,
        color: "#444",
        fontWeight: "600"
    },
    selectedText: {
        color: "#FFFFFF"
    },
    saveButton: {
        backgroundColor: "#245DA8",
        padding: 16,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 12
    },
    saveButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold"
    },
    backButton: {
        padding: 13,
        alignItems: "center"
    },
    backButtonText: {
        color: "#2878B5",
        fontWeight: "bold"
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },
    loadingText: {
        marginTop: 12,
        color: "#173B68",
        fontSize: 14
    }
});
