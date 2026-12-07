
import React, { useState, useCallback } from "react";
import {
    View,
    Text,
    TextInput,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from "react-native";

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";

const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const changeDate = (dateString, amount) => {
    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    date.setUTCDate(date.getUTCDate() + amount);

    return [
        date.getUTCFullYear(),
        String(date.getUTCMonth() + 1).padStart(2, "0"),
        String(date.getUTCDate()).padStart(2, "0"),
    ].join("-");
};

export default function AdminAttendanceHistoryScreen({ navigation, route }) {
    const token = route?.params?.token;

    const [selectedDate, setSelectedDate] = useState(getTodayDate());
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const loadHistory = useCallback(async (date = selectedDate) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            Alert.alert("Invalid Date", "Please enter the date as YYYY-MM-DD.");
            return;
        }

        const [year, month, day] = date.split("-").map(Number);
        const checkDate = new Date(Date.UTC(year, month - 1, day));

        if (
            checkDate.getUTCFullYear() !== year ||
            checkDate.getUTCMonth() !== month - 1 ||
            checkDate.getUTCDate() !== day
        ) {
            Alert.alert("Invalid Date", "Please enter a valid calendar date.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                `${API_URL}/api/attendance/date/${date}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load attendance history.");
            }

            setAttendance(data.attendance || []);
            setSelectedDate(date);
            setSearched(true);

        } catch (error) {
            console.error("Attendance history error:", error);
            Alert.alert("Error", error.message || "Unable to load attendance history.");
        } finally {
            setLoading(false);
        }
    }, [selectedDate]);

    const presentCount = attendance.filter(item => item.status === "Present").length;
    const absentCount = attendance.filter(item => item.status === "Absent").length;
    const lateCount = attendance.filter(item => item.status === "Late").length;

    const openChildDetails = (item) => {
        const childName = item.childName || item.child_name || "Unknown Child";
        const childId = item.childId || item.child_id || "";

        if (!childId) {
            Alert.alert("Error", "Child ID was not found.");
            return;
        }

        navigation.navigate("AdminChildAttendanceDetails", {
            childId: String(childId),
            childName,
            token,
        });
    };

    const renderItem = ({ item }) => {
        const name = item.childName || item.child_name || "Unknown Child";
        const childId = item.childId || item.child_id || "N/A";

        return (
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.75}
                onPress={() => openChildDetails(item)}
            >
                <View style={styles.cardHeader}>
                    <View style={styles.childInfo}>
                        <Text style={styles.childName}>{name}</Text>
                        <Text style={styles.childId}>Child ID: {childId}</Text>
                    </View>
                    <Text style={styles.arrow}>›</Text>
                </View>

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

                <Text style={styles.viewDetails}>Tap to view full attendance history</Text>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Text style={styles.backText}>← Back to Attendance</Text>
            </TouchableOpacity>

            <Text style={styles.title}>Attendance History</Text>
            <Text style={styles.subtitle}>View children's attendance by date</Text>

            <View style={styles.dateCard}>
                <Text style={styles.label}>Select Date (YYYY-MM-DD)</Text>

                <TextInput
                    style={styles.dateInput}
                    value={selectedDate}
                    onChangeText={setSelectedDate}
                    placeholder="YYYY-MM-DD"
                    keyboardType="numbers-and-punctuation"
                    maxLength={10}
                />

                <View style={styles.dateButtons}>
                    <TouchableOpacity
                        style={styles.smallButton}
                        onPress={() => setSelectedDate(date => changeDate(date, -1))}
                    >
                        <Text style={styles.smallButtonText}>Previous Day</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.smallButton}
                        onPress={() => setSelectedDate(getTodayDate())}
                    >
                        <Text style={styles.smallButtonText}>Today</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.smallButton}
                        onPress={() => setSelectedDate(date => changeDate(date, 1))}
                    >
                        <Text style={styles.smallButtonText}>Next Day</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={styles.searchButton}
                    onPress={() => loadHistory(selectedDate)}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.searchButtonText}>Search Attendance</Text>
                    )}
                </TouchableOpacity>
            </View>

            {searched && (
                <>
                    <Text style={styles.resultDate}>Attendance Date: {selectedDate}</Text>

                    <View style={styles.summary}>
                        <Text style={styles.summaryText}>Total Records: {attendance.length}</Text>
                        <Text style={styles.presentText}>Present: {presentCount}</Text>
                        <Text style={styles.absentText}>Absent: {absentCount}</Text>
                        <Text style={styles.lateText}>Late: {lateCount}</Text>
                    </View>
                </>
            )}

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#245DA8" />
                    <Text style={styles.loadingText}>Loading attendance history...</Text>
                </View>
            ) : (
                <FlatList
                    data={attendance}
                    keyExtractor={(item, index) =>
                        String(item.id || item.childId || item.child_id || index)
                    }
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>
                            {searched
                                ? "No attendance records found for this date."
                                : "Select a date and search to view attendance."}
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
    backButton: {
        marginTop: 35,
        marginBottom: 15,
    },
    backText: {
        color: "#245DA8",
        fontSize: 15,
        fontWeight: "bold",
    },
    title: {
        fontSize: 25,
        fontWeight: "bold",
        color: "#173B68",
    },
    subtitle: {
        color: "#777",
        marginTop: 5,
        marginBottom: 18,
    },
    dateCard: {
        backgroundColor: "#FFFFFF",
        padding: 15,
        borderRadius: 12,
        elevation: 2,
        marginBottom: 15,
    },
    label: {
        color: "#555",
        fontWeight: "600",
        marginBottom: 8,
    },
    dateInput: {
        borderWidth: 1,
        borderColor: "#CBD6E5",
        borderRadius: 8,
        padding: 12,
        fontSize: 17,
        color: "#173B68",
    },
    dateButtons: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 12,
    },
    smallButton: {
        backgroundColor: "#DCE8F8",
        paddingVertical: 9,
        paddingHorizontal: 10,
        borderRadius: 7,
    },
    smallButtonText: {
        color: "#245DA8",
        fontSize: 12,
        fontWeight: "bold",
    },
    searchButton: {
        backgroundColor: "#245DA8",
        padding: 14,
        borderRadius: 9,
        alignItems: "center",
        marginTop: 14,
    },
    searchButtonText: {
        color: "#FFFFFF",
        fontWeight: "bold",
        fontSize: 15,
    },
    resultDate: {
        color: "#173B68",
        fontWeight: "bold",
        marginBottom: 10,
    },
    summary: {
        backgroundColor: "#E3EDFA",
        padding: 13,
        borderRadius: 10,
        marginBottom: 12,
    },
    summaryText: {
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
    card: {
        backgroundColor: "#FFFFFF",
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    childInfo: {
        flex: 1,
    },
    childName: {
        fontSize: 17,
        fontWeight: "bold",
        color: "#26364A",
    },
    childId: {
        color: "#777",
        marginTop: 5,
    },
    arrow: {
        fontSize: 30,
        color: "#245DA8",
        paddingHorizontal: 8,
    },
    statusBadge: {
        alignSelf: "flex-start",
        paddingVertical: 7,
        paddingHorizontal: 14,
        borderRadius: 7,
        backgroundColor: "#E9EDF2",
        marginTop: 10,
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
    viewDetails: {
        color: "#245DA8",
        fontSize: 12,
        marginTop: 10,
        fontWeight: "600",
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
});
