
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    ActivityIndicator
} from "react-native";

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";

export default function ChildHealthScreen({ route, navigation }) {
    const { token } = route.params || {};

    const [children, setChildren] = useState([]);
    const [selectedChild, setSelectedChild] = useState(null);
    const [records, setRecords] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        blood_group: "",
        allergies: "",
        medical_conditions: "",
        current_medications: "",
        emergency_contact: "",
        special_notes: ""
    });

    const updateForm = (field, value) => {
        setForm(previous => ({
            ...previous,
            [field]: value
        }));
    };

    const apiRequest = async (url, options = {}) => {
        const response = await fetch(url, {
            ...options,
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
                ...options.headers
            }
        });

        const text = await response.text();

        let result;

        try {
            result = JSON.parse(text);
        } catch (error) {
            throw new Error("Invalid response from backend.");
        }

        if (!response.ok) {
            throw new Error(result.message || "Request failed.");
        }

        return result;
    };

    // LOAD CHILDREN
    const loadChildren = async () => {
        try {
            setLoading(true);

            const result = await apiRequest(
                `${API_URL}/api/children`
            );

            if (result.success) {
                setChildren(result.children || []);
            }

        } catch (error) {
            console.log("LOAD CHILDREN ERROR:", error);
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    // LOAD HEALTH RECORDS
    const loadHealthRecords = async (childId) => {
        try {
            const result = await apiRequest(
                `${API_URL}/api/health/child/${encodeURIComponent(childId)}`
            );

            if (result.success) {
                setRecords(result.data || []);
            }

        } catch (error) {
            console.log("LOAD HEALTH RECORDS ERROR:", error);
            Alert.alert("Error", error.message);
        }
    };

    // SELECT CHILD
    const selectChild = async (child) => {
        setSelectedChild(child);

        setForm({
            blood_group: "",
            allergies: "",
            medical_conditions: "",
            current_medications: "",
            emergency_contact: "",
            special_notes: ""
        });

        setRecords([]);

        await loadHealthRecords(child.childId);
    };

    // SAVE HEALTH RECORD
    const saveHealthRecord = async () => {
        if (!selectedChild) {
            Alert.alert("Select Child", "Please select a child first.");
            return;
        }

        if (!form.blood_group.trim() &&
            !form.allergies.trim() &&
            !form.medical_conditions.trim() &&
            !form.current_medications.trim() &&
            !form.emergency_contact.trim() &&
            !form.special_notes.trim()) {

            Alert.alert(
                "Missing Information",
                "Please enter at least one health detail."
            );
            return;
        }

        try {
            setSaving(true);

            const result = await apiRequest(
                `${API_URL}/api/health`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        child_id: selectedChild.childId,
                        ...form
                    })
                }
            );

            Alert.alert(
                "Success",
                result.message || "Health record saved successfully."
            );

            setForm({
                blood_group: "",
                allergies: "",
                medical_conditions: "",
                current_medications: "",
                emergency_contact: "",
                special_notes: ""
            });

            await loadHealthRecords(selectedChild.childId);

        } catch (error) {
            console.log("SAVE HEALTH RECORD ERROR:", error);
            Alert.alert("Error", error.message);
        } finally {
            setSaving(false);
        }
    };

    useEffect(() => {
        if (!token) {
            Alert.alert(
                "Authentication Error",
                "Please login again.",
                [{
                    text: "OK",
                    onPress: () => navigation.goBack()
                }]
            );
            return;
        }

        loadChildren();
    }, []);

    const renderInput = (
        label,
        field,
        placeholder,
        multiline = false
    ) => (
        <View style={styles.inputGroup} key={field}>
            <Text style={styles.label}>{label}</Text>

            <TextInput
                style={[
                    styles.input,
                    multiline && styles.multilineInput
                ]}
                placeholder={placeholder}
                placeholderTextColor="#999"
                value={form[field]}
                onChangeText={(value) => updateForm(field, value)}
                multiline={multiline}
                textAlignVertical={multiline ? "top" : "center"}
            />
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backText}>‹ Back</Text>
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    Child Health Records
                </Text>

                <Text style={styles.headerSubtitle}>
                    Manage children's health information
                </Text>
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        Select Child
                    </Text>

                    {loading ? (
                        <ActivityIndicator
                            size="large"
                            color="#2563EB"
                        />
                    ) : children.length === 0 ? (
                        <Text style={styles.emptyText}>
                            No children found.
                        </Text>
                    ) : (
                        children.map((child) => (
                            <TouchableOpacity
                                key={child.childId}
                                style={[
                                    styles.childCard,
                                    selectedChild?.childId === child.childId &&
                                    styles.selectedChild
                                ]}
                                onPress={() => selectChild(child)}
                            >
                                <View>
                                    <Text style={styles.childName}>
                                        {child.childName}
                                    </Text>

                                    <Text style={styles.childDetails}>
                                        ID: {child.childId}
                                    </Text>

                                    <Text style={styles.childDetails}>
                                        Classroom: {child.classroom || "N/A"}
                                    </Text>
                                </View>

                                <Text style={styles.selectText}>
                                    {selectedChild?.childId === child.childId
                                        ? "Selected"
                                        : "Select"}
                                </Text>
                            </TouchableOpacity>
                        ))
                    )}
                </View>

                {selectedChild && (
                    <>
                        <View style={styles.selectedInfo}>
                            <Text style={styles.selectedInfoTitle}>
                                Selected Child
                            </Text>

                            <Text style={styles.selectedInfoName}>
                                {selectedChild.childName}
                            </Text>

                            <Text style={styles.childDetails}>
                                Child ID: {selectedChild.childId}
                            </Text>
                        </View>

                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>
                                Add Health Information
                            </Text>

                            {renderInput(
                                "Blood Group",
                                "blood_group",
                                "Example: O+, A+, B-"
                            )}

                            {renderInput(
                                "Allergies",
                                "allergies",
                                "Enter known allergies",
                                true
                            )}

                            {renderInput(
                                "Medical Conditions",
                                "medical_conditions",
                                "Enter medical conditions",
                                true
                            )}

                            {renderInput(
                                "Current Medications",
                                "current_medications",
                                "Enter current medications",
                                true
                            )}

                            {renderInput(
                                "Emergency Contact",
                                "emergency_contact",
                                "Enter emergency contact number"
                            )}

                            {renderInput(
                                "Special Notes",
                                "special_notes",
                                "Additional health information",
                                true
                            )}

                            <TouchableOpacity
                                style={[
                                    styles.saveButton,
                                    saving && styles.disabledButton
                                ]}
                                onPress={saveHealthRecord}
                                disabled={saving}
                            >
                                {saving ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.saveButtonText}>
                                        Save Health Record
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </View>

                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>
                                Previous Health Records
                            </Text>

                            {records.length === 0 ? (
                                <Text style={styles.emptyText}>
                                    No health records available for this child.
                                </Text>
                            ) : (
                                records.map((record) => (
                                    <View
                                        key={record._id}
                                        style={styles.recordCard}
                                    >
                                        <Text style={styles.recordDate}>
                                            Recorded: {
                                                record.created_at
                                                    ? new Date(record.created_at).toLocaleDateString()
                                                    : "N/A"
                                            }
                                        </Text>

                                        <Text style={styles.recordText}>
                                            Blood Group: {record.blood_group || "N/A"}
                                        </Text>

                                        <Text style={styles.recordText}>
                                            Allergies: {record.allergies || "N/A"}
                                        </Text>

                                        <Text style={styles.recordText}>
                                            Medical Conditions: {record.medical_conditions || "N/A"}
                                        </Text>

                                        <Text style={styles.recordText}>
                                            Medications: {record.current_medications || "N/A"}
                                        </Text>

                                        <Text style={styles.recordText}>
                                            Emergency Contact: {record.emergency_contact || "N/A"}
                                        </Text>

                                        <Text style={styles.recordText}>
                                            Special Notes: {record.special_notes || "N/A"}
                                        </Text>

                                        <Text style={styles.recordBy}>
                                            Recorded by: {record.recorded_by_name || "N/A"}
                                        </Text>
                                    </View>
                                ))
                            )}
                        </View>
                    </>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F3F6FB"
    },
    header: {
        backgroundColor: "#2563EB",
        paddingTop: 45,
        paddingBottom: 22,
        paddingHorizontal: 20
    },
    backButton: {
        marginBottom: 12
    },
    backText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "600"
    },
    headerTitle: {
        color: "#FFFFFF",
        fontSize: 23,
        fontWeight: "bold"
    },
    headerSubtitle: {
        color: "#DBEAFE",
        fontSize: 13,
        marginTop: 5
    },
    content: {
        padding: 16,
        paddingBottom: 40
    },
    section: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 16,
        marginBottom: 18,
        elevation: 2
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#1E293B",
        marginBottom: 15
    },
    childCard: {
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 10,
        padding: 14,
        marginBottom: 10,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    selectedChild: {
        borderColor: "#2563EB",
        backgroundColor: "#EFF6FF"
    },
    childName: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#1E293B"
    },
    childDetails: {
        color: "#64748B",
        fontSize: 12,
        marginTop: 4
    },
    selectText: {
        color: "#2563EB",
        fontWeight: "bold",
        fontSize: 13
    },
    selectedInfo: {
        backgroundColor: "#DBEAFE",
        padding: 16,
        borderRadius: 12,
        marginBottom: 18
    },
    selectedInfoTitle: {
        color: "#1D4ED8",
        fontSize: 13,
        fontWeight: "600"
    },
    selectedInfoName: {
        color: "#1E3A8A",
        fontSize: 19,
        fontWeight: "bold",
        marginTop: 5
    },
    inputGroup: {
        marginBottom: 14
    },
    label: {
        color: "#334155",
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 7
    },
    input: {
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 9,
        paddingHorizontal: 12,
        paddingVertical: 11,
        color: "#1E293B",
        fontSize: 14,
        backgroundColor: "#FFFFFF"
    },
    multilineInput: {
        minHeight: 85
    },
    saveButton: {
        backgroundColor: "#2563EB",
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 10
    },
    disabledButton: {
        opacity: 0.6
    },
    saveButtonText: {
        color: "#FFFFFF",
        fontWeight: "bold",
        fontSize: 15
    },
    recordCard: {
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 10,
        padding: 14,
        marginBottom: 12,
        backgroundColor: "#F8FAFC"
    },
    recordDate: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#2563EB",
        marginBottom: 10
    },
    recordText: {
        color: "#334155",
        fontSize: 13,
        marginBottom: 7
    },
    recordBy: {
        color: "#64748B",
        fontSize: 12,
        marginTop: 8,
        fontStyle: "italic"
    },
    emptyText: {
        color: "#64748B",
        fontSize: 14,
        textAlign: "center",
        padding: 15
    }
});
