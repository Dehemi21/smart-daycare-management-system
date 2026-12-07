
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    ScrollView,
    StyleSheet,
    Alert,
    Modal,
    ActivityIndicator,
    Platform
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";

const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const formatTime = (date) => {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
};

export default function StaffSchedulingScreen() {
    const [staffList, setStaffList] = useState([]);
    const [schedules, setSchedules] = useState([]);

    const [selectedStaff, setSelectedStaff] = useState(null);
    const [classroom, setClassroom] = useState("");
    const [scheduleDate, setScheduleDate] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");

    const [datePickerVisible, setDatePickerVisible] = useState(false);
    const [timePickerVisible, setTimePickerVisible] = useState(false);
    const [activeTimeField, setActiveTimeField] = useState("");

    const [pickerDate, setPickerDate] = useState(new Date());
    const [staffModalVisible, setStaffModalVisible] = useState(false);

    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const loadStaff = async () => {
        try {
            const response = await fetch(`${API_URL}/api/schedules/staff`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to load staff.");
            }

            setStaffList(result.data || []);
        } catch (error) {
            Alert.alert("Error", error.message);
        }
    };

    const loadSchedules = async () => {
        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/api/schedules`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to load schedules.");
            }

            setSchedules(result.data || []);
        } catch (error) {
            Alert.alert("Connection Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStaff();
        loadSchedules();
    }, []);

    const clearForm = () => {
        setSelectedStaff(null);
        setClassroom("");
        setScheduleDate("");
        setStartTime("");
        setEndTime("");
        setEditingId(null);
    };

    const openDatePicker = () => {
        const initialDate = scheduleDate
            ? new Date(`${scheduleDate}T12:00:00`)
            : new Date();

        setPickerDate(initialDate);
        setDatePickerVisible(true);
    };

    const handleDateChange = (event, selectedDate) => {
        if (Platform.OS === "android") {
            setDatePickerVisible(false);
        }

        if (event.type === "dismissed") return;

        if (selectedDate) {
            setScheduleDate(formatDate(selectedDate));
            setPickerDate(selectedDate);
        }
    };

    const openTimePicker = (field) => {
        const currentValue = field === "startTime" ? startTime : endTime;
        const [hours, minutes] = currentValue
            ? currentValue.split(":").map(Number)
            : [8, 0];

        const selected = new Date();
        selected.setHours(hours, minutes, 0, 0);

        setPickerDate(selected);
        setActiveTimeField(field);
        setTimePickerVisible(true);
    };

    const handleTimeChange = (event, selectedTime) => {
        if (Platform.OS === "android") {
            setTimePickerVisible(false);
        }

        if (event.type === "dismissed") return;

        if (selectedTime) {
            const formatted = formatTime(selectedTime);

            if (activeTimeField === "startTime") {
                setStartTime(formatted);
            } else {
                setEndTime(formatted);
            }
        }
    };

    const handleSave = async () => {
        if (!selectedStaff) {
            Alert.alert("Missing Details", "Please select a staff member.");
            return;
        }

        if (!classroom.trim() || !scheduleDate || !startTime || !endTime) {
            Alert.alert("Missing Details", "Please fill in all details.");
            return;
        }

        setSaving(true);

        try {
            const url = editingId
                ? `${API_URL}/api/schedules/${editingId}`
                : `${API_URL}/api/schedules`;

            const response = await fetch(url, {
                method: editingId ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    staffId: selectedStaff.id,
                    classroom: classroom.trim(),
                    scheduleDate,
                    startTime,
                    endTime
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to save schedule.");
            }

            Alert.alert(
                "Success",
                editingId
                    ? "Schedule updated successfully!"
                    : "Schedule saved successfully!"
            );

            clearForm();
            await loadSchedules();
        } catch (error) {
            Alert.alert("Error", error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (item) => {
        const staff = staffList.find(
            person => person.id === item.staffId
        );

        if (!staff) {
            Alert.alert(
                "Staff Not Found",
                "Please check Staff Records."
            );
            return;
        }

        setSelectedStaff(staff);
        setClassroom(item.classroom || "");
        setScheduleDate(item.scheduleDate || "");
        setStartTime(item.startTime || "");
        setEndTime(item.endTime || "");
        setEditingId(item.id);

        Alert.alert(
            "Edit Schedule",
            "Schedule details loaded. Update the form."
        );
    };

    const handleDelete = (id) => {
        Alert.alert(
            "Delete Schedule",
            "Are you sure you want to delete this schedule?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const response = await fetch(
                                `${API_URL}/api/schedules/${id}`,
                                { method: "DELETE" }
                            );

                            const result = await response.json();

                            if (!response.ok) {
                                throw new Error(result.message || "Delete failed.");
                            }

                            Alert.alert("Success", "Schedule deleted.");
                            await loadSchedules();

                            if (editingId === id) clearForm();
                        } catch (error) {
                            Alert.alert("Error", error.message);
                        }
                    }
                }
            ]
        );
    };

    const handleView = (item) => {
        Alert.alert(
            "Schedule Details",
            `Staff: ${item.staffName}\n\n` +
            `Classroom: ${item.classroom}\n\n` +
            `Date: ${item.scheduleDate || "Not available"}\n\n` +
            `Start Time: ${item.startTime || "-"}\n\n` +
            `End Time: ${item.endTime || "-"}`
        );
    };

    const renderStaffItem = ({ item }) => (
        <TouchableOpacity
            style={styles.staffOption}
            onPress={() => {
                setSelectedStaff(item);
                setStaffModalVisible(false);
            }}
        >
            <Text style={styles.staffOptionName}>{item.name}</Text>
            <Text style={styles.staffOptionPosition}>
                {item.position || "Staff Member"}
            </Text>
            {item.employeeNumber ? (
                <Text style={styles.staffOptionPosition}>
                    Employee No: {item.employeeNumber}
                </Text>
            ) : null}
        </TouchableOpacity>
    );

    const renderScheduleItem = ({ item }) => (
        <View style={styles.card}>
            <Text style={styles.cardName}>{item.staffName}</Text>

            <Text style={styles.cardText}>
                Classroom: {item.classroom}
            </Text>

            <Text style={styles.cardText}>
                Date: {item.scheduleDate || "Not available"}
            </Text>

            <Text style={styles.cardText}>
                Time: {item.startTime || "-"} - {item.endTime || "-"}
            </Text>

            <View style={styles.buttonRow}>
                <TouchableOpacity
                    style={styles.viewButton}
                    onPress={() => handleView(item)}
                >
                    <Text style={styles.buttonText}>View</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => handleEdit(item)}
                >
                    <Text style={styles.buttonText}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDelete(item.id)}
                >
                    <Text style={styles.buttonText}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
        >
            <Text style={styles.title}>Staff Scheduling</Text>

            <Text style={styles.sectionTitle}>
                {editingId ? "Update Schedule" : "Add New Schedule"}
            </Text>

            <Text style={styles.label}>Select Staff</Text>

            <TouchableOpacity
                style={styles.selectButton}
                onPress={() => setStaffModalVisible(true)}
            >
                <Text style={selectedStaff ? styles.selectedText : styles.placeholder}>
                    {selectedStaff
                        ? selectedStaff.name
                        : "Select Registered Staff"}
                </Text>
            </TouchableOpacity>

            <Text style={styles.label}>Classroom</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter Classroom"
                value={classroom}
                onChangeText={setClassroom}
            />

            <Text style={styles.label}>Schedule Date</Text>

            <TouchableOpacity
                style={styles.dateButton}
                onPress={openDatePicker}
            >
                <Text style={scheduleDate ? styles.selectedText : styles.placeholder}>
                    {scheduleDate || "Select Date from Calendar"}
                </Text>
                <Text style={styles.calendarIcon}>📅</Text>
            </TouchableOpacity>

            {datePickerVisible && (
                <DateTimePicker
                    value={pickerDate}
                    mode="date"
                    display={Platform.OS === "ios" ? "spinner" : "calendar"}
                    onChange={handleDateChange}
                    minimumDate={new Date(2000, 0, 1)}
                />
            )}

            <Text style={styles.label}>Start Time</Text>
            <TouchableOpacity
                style={styles.dateButton}
                onPress={() => openTimePicker("startTime")}
            >
                <Text style={startTime ? styles.selectedText : styles.placeholder}>
                    {startTime || "Select Start Time"}
                </Text>
                <Text>🕒</Text>
            </TouchableOpacity>

            <Text style={styles.label}>End Time</Text>
            <TouchableOpacity
                style={styles.dateButton}
                onPress={() => openTimePicker("endTime")}
            >
                <Text style={endTime ? styles.selectedText : styles.placeholder}>
                    {endTime || "Select End Time"}
                </Text>
                <Text>🕒</Text>
            </TouchableOpacity>

            {timePickerVisible && (
                <DateTimePicker
                    value={pickerDate}
                    mode="time"
                    is24Hour={true}
                    display={Platform.OS === "ios" ? "spinner" : "clock"}
                    onChange={handleTimeChange}
                />
            )}

            <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSave}
                disabled={saving}
            >
                {saving ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.saveButtonText}>
                        {editingId ? "Update Schedule" : "Save Schedule"}
                    </Text>
                )}
            </TouchableOpacity>

            {editingId ? (
                <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={clearForm}
                >
                    <Text style={styles.buttonText}>Cancel Edit</Text>
                </TouchableOpacity>
            ) : null}

            <View style={styles.listHeader}>
                <Text style={styles.sectionTitle}>
                    Saved Schedules ({schedules.length})
                </Text>

                <TouchableOpacity onPress={loadSchedules}>
                    <Text style={styles.refreshText}>Refresh</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator
                    size="large"
                    color="#2563eb"
                    style={styles.loader}
                />
            ) : (
                <FlatList
                    data={schedules}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderScheduleItem}
                    scrollEnabled={false}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>
                            No schedules available.
                        </Text>
                    }
                />
            )}

            <Modal
                visible={staffModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setStaffModalVisible(false)}
            >
                <View style={styles.modalBackground}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>
                            Select Staff Member
                        </Text>

                        <FlatList
                            data={staffList}
                            keyExtractor={(item) => String(item.id)}
                            renderItem={renderStaffItem}
                            ListEmptyComponent={
                                <Text style={styles.emptyText}>
                                    No registered staff found.
                                </Text>
                            }
                        />

                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={() => setStaffModalVisible(false)}
                        >
                            <Text style={styles.buttonText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f8fafc"
    },
    content: {
        padding: 20,
        paddingTop: 40,
        paddingBottom: 40
    },
    title: {
        fontSize: 25,
        fontWeight: "bold",
        textAlign: "center",
        color: "#1e293b",
        marginBottom: 25
    },
    sectionTitle: {
        fontSize: 19,
        fontWeight: "bold",
        color: "#1e293b",
        marginBottom: 15
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#334155",
        marginBottom: 7
    },
    input: {
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#cbd5e1",
        padding: 13,
        borderRadius: 8,
        marginBottom: 16,
        fontSize: 15
    },
    selectButton: {
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#cbd5e1",
        padding: 15,
        borderRadius: 8,
        marginBottom: 16
    },
    dateButton: {
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#cbd5e1",
        padding: 15,
        borderRadius: 8,
        marginBottom: 16,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    calendarIcon: {
        fontSize: 18
    },
    placeholder: {
        color: "#94a3b8",
        fontSize: 15
    },
    selectedText: {
        color: "#0f172a",
        fontSize: 15,
        fontWeight: "600"
    },
    saveButton: {
        backgroundColor: "#2563eb",
        padding: 15,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 5
    },
    saveButtonText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 16
    },
    cancelButton: {
        backgroundColor: "#64748b",
        padding: 13,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 10
    },
    listHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 30
    },
    refreshText: {
        color: "#2563eb",
        fontWeight: "bold"
    },
    card: {
        backgroundColor: "#fff",
        padding: 16,
        borderRadius: 10,
        marginBottom: 13,
        borderWidth: 1,
        borderColor: "#e2e8f0"
    },
    cardName: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#1e293b",
        marginBottom: 8
    },
    cardText: {
        fontSize: 14,
        color: "#475569",
        marginBottom: 6
    },
    buttonRow: {
        flexDirection: "row",
        gap: 8,
        marginTop: 12
    },
    viewButton: {
        flex: 1,
        backgroundColor: "#0d9488",
        padding: 10,
        borderRadius: 6,
        alignItems: "center"
    },
    editButton: {
        flex: 1,
        backgroundColor: "#2563eb",
        padding: 10,
        borderRadius: 6,
        alignItems: "center"
    },
    deleteButton: {
        flex: 1,
        backgroundColor: "#dc2626",
        padding: 10,
        borderRadius: 6,
        alignItems: "center"
    },
    buttonText: {
        color: "#fff",
        fontWeight: "bold"
    },
    emptyText: {
        textAlign: "center",
        color: "#64748b",
        padding: 20
    },
    loader: {
        marginTop: 20
    },
    modalBackground: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        padding: 20
    },
    modalContent: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 20,
        maxHeight: "75%"
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#1e293b",
        marginBottom: 15,
        textAlign: "center"
    },
    staffOption: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#e2e8f0"
    },
    staffOptionName: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#1e293b"
    },
    staffOptionPosition: {
        fontSize: 13,
        color: "#64748b",
        marginTop: 3
    },
    closeButton: {
        backgroundColor: "#64748b",
        padding: 12,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 15
    }
});
