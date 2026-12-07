
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from "react-native";

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";

export default function AdminChildAttendanceDetailsScreen({ route, navigation }) {
    const { childId, childName } = route.params || {};

    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadChildHistory();
    }, [childId]);

    const loadChildHistory = async () => {
        if (!childId) {
            setLoading(false);
            Alert.alert("Error", "Child ID was not provided.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                `${API_URL}/api/attendance/child/${encodeURIComponent(childId)}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load child attendance.");
            }

            const history =
                data.attendance ||
                data.records ||
                data.history ||
                [];

            setRecords(
                [...history].sort((a, b) => {
                    const dateA = a.marked_at || a.markedAt || "";
                    const dateB = b.marked_at || b.markedAt || "";
                    return dateB.localeCompare(dateA);
                })
            );

        } catch (error) {
            console.error("Child attendance history error:", error);
            Alert.alert("Error", error.message || "Unable to load attendance history.");
        } finally {
            setLoading(false);
        }
    };

    const presentCount = records.filter(item => item.status === "Present").length;
    const absentCount = records.filter(item => item.status === "Absent").length;
    const lateCount = records.filter(item => item.status === "Late").length;

    const getRecordDate = (item) => {
        const value = item.marked_at || item.markedAt || item.date || "";
        return value ? String(value).replace("T", " ").substring(0, 19) : "Date unavailable";
    };

    const renderItem = ({ item }) => (
        <View style={styles.recordCard}>
            <View style={styles.recordHeader}>
                <Text style={styles.recordDate}>{getRecordDate(item)}</Text>

                <View
                    style={[
                        styles.statusBadge,
                        item.status === "Present" && styles.presentBadge,
                        item.status === "Absent" && styles.absentBadge,
                        item.status === "Late" && styles.lateBadge,
                    ]}
                >
                    <Text style={styles.statusText}>{item.status}</Text>
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Text style={styles.backText}>← Back to Attendance History</Text>
            </TouchableOpacity>

            <Text style={styles.title}>Child Attendance Details</Text>

            <View style={styles.childCard}>
                <Text style={styles.childLabel}>Child Name</Text>
                <Text style={styles.childName}>{childName || "Unknown Child"}</Text>

                <Text style={styles.childLabel}>Child ID</Text>
                <Text style={styles.childId}>{childId}</Text>
            </View>

            <Text style={styles.sectionTitle}>Attendance Summary</Text>

            <View style={styles.summary}>
                <Text style={styles.totalText}>Total Records: {records.length}</Text>
                <Text style={styles.presentText}>Present: {presentCount}</Text>
                <Text style={styles.absentText}>Absent: {absentCount}</Text>
                <Text style={styles.lateText}>Late: {lateCount}</Text>
            </View>

            <Text style={styles.sectionTitle}>Full Attendance Records</Text>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#245DA8" />
                    <Text style={styles.loadingText}>Loading child attendance...</Text>
                </View>
            ) : (
                <FlatList
                    data={records}
                    keyExtractor={(item, index) =>
                        String(item.id || item.marked_at || index)
                    }
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>
                            No attendance records found for this child.
                        </Text>
                    }
                    ListFooterComponent={
                        records.length > 0 ? (
                            <TouchableOpacity
                                style={styles.refreshButton}
                                onPress={loadChildHistory}
                            >
                                <Text style={styles.refreshText}>Refresh History</Text>
                            </TouchableOpacity>
                        ) : null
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
    backButton: {
        marginTop: 35,
        marginBottom: 15,
    },
    backText: {
        color: "#245DA8",
        fontSize: 14,
        fontWeight: "bold",
    },
    title: {
        fontSize: 23,
        fontWeight: "bold",
        color: "#173B68",
        marginBottom: 15,
    },
    childCard: {
        backgroundColor: "#FFFFFF",
        padding: 17,
        borderRadius: 12,
        elevation: 2,
        marginBottom: 18,
    },
    childLabel: {
        color: "#777",
        fontSize: 13,
        marginTop: 5,
    },
    childName: {
        color: "#173B68",
        fontSize: 20,
        fontWeight: "bold",
        marginTop: 4,
    },
    childId: {
        color: "#245DA8",
        fontSize: 16,
        fontWeight: "600",
        marginTop: 4,
    },
    sectionTitle: {
        color: "#173B68",
        fontSize: 17,
        fontWeight: "bold",
        marginBottom: 10,
    },
    summary: {
        backgroundColor: "#E3EDFA",
        padding: 15,
        borderRadius: 10,
        marginBottom: 18,
    },
    totalText: {
        color: "#173B68",
        fontWeight: "bold",
        marginBottom: 5,
    },
    presentText: {
        color: "#238B57",
        fontWeight: "600",
        marginVertical: 2,
    },
    absentText: {
        color: "#D64545",
        fontWeight: "600",
        marginVertical: 2,
    },
    lateText: {
        color: "#D18A20",
        fontWeight: "600",
        marginVertical: 2,
    },
    recordCard: {
        backgroundColor: "#FFFFFF",
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        elevation: 2,
    },
    recordHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 10,
    },
    recordDate: {
        color: "#26364A",
        fontSize: 14,
        fontWeight: "600",
        flex: 1,
    },
    statusBadge: {
        paddingVertical: 7,
        paddingHorizontal: 12,
        borderRadius: 7,
        backgroundColor: "#E9EDF2",
    },
    presentBadge: {
        backgroundColor: "#238B57",
    },
    absentBadge: {
        backgroundColor: "#D64545",
    },
    lateBadge: {
        backgroundColor: "#D18A20",
    },
    statusText: {
        color: "#FFFFFF",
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
        marginTop: 25,
        lineHeight: 22,
    },
    listContent: {
        paddingBottom: 20,
    },
    refreshButton: {
        backgroundColor: "#DCE8F8",
        padding: 13,
        borderRadius: 9,
        alignItems: "center",
        marginTop: 10,
    },
    refreshText: {
        color: "#245DA8",
        fontWeight: "bold",
    },
});
