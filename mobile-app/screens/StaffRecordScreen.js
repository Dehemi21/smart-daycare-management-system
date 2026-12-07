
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
    ActivityIndicator
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";

export default function StaffRecordScreen() {
    const [staffList, setStaffList] = useState([]);

    const [name, setName] = useState("");
    const [employeeId, setEmployeeId] = useState("");
    const [nic, setNic] = useState("");
    const [position, setPosition] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [workStartDate, setWorkStartDate] = useState("");
    const [employmentStatus, setEmploymentStatus] = useState("Active");

    // Teacher Login Details
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // LOAD STAFF
    const loadStaff = async () => {
        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/api/staff`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to load staff records.");
            }

            setStaffList(result.data || []);
        } catch (error) {
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStaff();
    }, []);

    // CLEAR FORM
    const clearForm = () => {
        setName("");
        setEmployeeId("");
        setNic("");
        setPosition("");
        setPhone("");
        setAddress("");
        setWorkStartDate("");
        setEmploymentStatus("Active");

        setEmail("");
        setPassword("");
        setConfirmPassword("");

        setEditingId(null);
        setShowDatePicker(false);
    };

    // DATE PICKER
    const handleDateChange = (event, selectedDate) => {
        setShowDatePicker(false);

        if (event.type === "set" && selectedDate) {
            const year = selectedDate.getFullYear();
            const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
            const day = String(selectedDate.getDate()).padStart(2, "0");

            setWorkStartDate(`${year}-${month}-${day}`);
        }
    };

    // SAVE / UPDATE STAFF
    const handleSave = async () => {

        if (
            !name.trim() ||
            !employeeId.trim() ||
            !nic.trim() ||
            !position.trim() ||
            !phone.trim() ||
            !address.trim() ||
            !workStartDate
        ) {
            Alert.alert("Missing Details", "Please fill in all staff details.");
            return;
        }

        if (!/^EMP[0-9]{3,}$/i.test(employeeId.trim())) {
            Alert.alert("Invalid Employee ID", "Use format EMP001, EMP002, etc.");
            return;
        }

        if (!/^[0-9]{10}$/.test(phone.trim())) {
            Alert.alert("Invalid Phone", "Phone number must contain exactly 10 digits.");
            return;
        }

        // Email validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email.trim() || !emailPattern.test(email.trim())) {
            Alert.alert("Invalid Email", "Please enter a valid teacher login email.");
            return;
        }

        // New staff must have a password
        if (!editingId && !password) {
            Alert.alert("Missing Password", "Please enter a teacher login password.");
            return;
        }

        // Password validation when creating or changing password
        if (password) {
            const validPassword =
                password.length >= 8 &&
                /[A-Z]/.test(password) &&
                /[a-z]/.test(password) &&
                /[0-9]/.test(password) &&
                /[^A-Za-z0-9]/.test(password);

            if (!validPassword) {
                Alert.alert(
                    "Weak Password",
                    "Password must contain at least 8 characters, uppercase, lowercase, a number and a special character."
                );
                return;
            }

            if (password !== confirmPassword) {
                Alert.alert(
                    "Password Mismatch",
                    "Password and Confirm Password do not match."
                );
                return;
            }
        }

        setSaving(true);

        try {
            const url = editingId
                ? `${API_URL}/api/staff/${editingId}`
                : `${API_URL}/api/staff`;

            const response = await fetch(url, {
                method: editingId ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name.trim(),
                    employeeId: employeeId.trim().toUpperCase(),
                    nic: nic.trim().toUpperCase(),
                    position: position.trim(),
                    phone: phone.trim(),
                    address: address.trim(),
                    workStartDate,
                    employmentStatus,
                    email: email.trim().toLowerCase(),
                    password: password
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to save staff record.");
            }

            Alert.alert(
                "Success",
                editingId
                    ? "Staff record updated successfully!"
                    : "Staff record and teacher login account created successfully!"
            );

            clearForm();
            await loadStaff();

        } catch (error) {
            Alert.alert("Error", error.message);
        } finally {
            setSaving(false);
        }
    };

    // EDIT STAFF
    const handleEdit = (item) => {
        setName(item.name || "");
        setEmployeeId(item.employeeId || "");
        setNic(item.nic || "");
        setPosition(item.position || "");
        setPhone(item.phone || "");
        setAddress(item.address || "");
        setWorkStartDate(item.workStartDate || "");
        setEmploymentStatus(item.employmentStatus || "Active");

        setEmail(item.email || "");
        setPassword("");
        setConfirmPassword("");

        setEditingId(item.id);

        Alert.alert(
            "Edit Staff",
            "Staff details loaded. Enter a new password only if you want to change the current password."
        );
    };

    // VIEW STAFF
    const handleView = (item) => {
        Alert.alert(
            "Staff Details",
            `Teacher Name: ${item.name}\n\n` +
            `Employee ID: ${item.employeeId}\n\n` +
            `NIC: ${item.nic}\n\n` +
            `Position: ${item.position}\n\n` +
            `Phone: ${item.phone}\n\n` +
            `Address: ${item.address}\n\n` +
            `Work Start Date: ${item.workStartDate}\n\n` +
            `Employment Status: ${item.employmentStatus}\n\n` +
            `Login Email: ${item.email || "Not configured"}`
        );
    };

    // DELETE STAFF
    const handleDelete = (id) => {
        Alert.alert(
            "Delete Staff Record",
            "Are you sure you want to delete this staff record?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const response = await fetch(
                                `${API_URL}/api/staff/${id}`,
                                { method: "DELETE" }
                            );

                            const result = await response.json();

                            if (!response.ok) {
                                throw new Error(result.message || "Delete failed.");
                            }

                            Alert.alert("Success", "Staff record deleted.");

                            if (editingId === id) {
                                clearForm();
                            }

                            await loadStaff();

                        } catch (error) {
                            Alert.alert("Error", error.message);
                        }
                    }
                }
            ]
        );
    };

    // STAFF CARD
    const renderStaffItem = ({ item }) => (
        <View style={styles.card}>
            <Text style={styles.cardName}>{item.name}</Text>

            <Text style={styles.cardText}>
                Employee ID: {item.employeeId}
            </Text>

            <Text style={styles.cardText}>
                Position: {item.position}
            </Text>

            <Text style={styles.cardText}>
                Phone: {item.phone}
            </Text>

            <Text style={styles.cardText}>
                Login Email: {item.email || "Not configured"}
            </Text>

            <Text style={styles.cardText}>
                Status: {item.employmentStatus}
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
            <Text style={styles.title}>Staff Records</Text>

            <Text style={styles.sectionTitle}>
                {editingId ? "Update Staff Details" : "Register New Staff"}
            </Text>

            <Text style={styles.label}>Teacher Name</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter Teacher Name"
                value={name}
                onChangeText={setName}
            />

            <Text style={styles.label}>Employee ID</Text>
            <TextInput
                style={styles.input}
                placeholder="Example: EMP001"
                value={employeeId}
                onChangeText={setEmployeeId}
                autoCapitalize="characters"
            />

            <Text style={styles.label}>NIC Number</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter NIC Number"
                value={nic}
                onChangeText={setNic}
                autoCapitalize="characters"
            />

            <Text style={styles.label}>Position</Text>
            <TextInput
                style={styles.input}
                placeholder="Teacher / Assistant Teacher"
                value={position}
                onChangeText={setPosition}
            />

            <Text style={styles.label}>Phone Number</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter 10 Digit Phone Number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                maxLength={10}
            />

            <Text style={styles.label}>Address</Text>
            <TextInput
                style={[styles.input, styles.addressInput]}
                placeholder="Enter Address"
                value={address}
                onChangeText={setAddress}
                multiline
            />

            <Text style={styles.label}>Work Start Date</Text>

            <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
            >
                <Text style={styles.dateText}>
                    {workStartDate || "Select Work Start Date"}
                </Text>
            </TouchableOpacity>

            {showDatePicker && (
                <DateTimePicker
                    value={workStartDate ? new Date(`${workStartDate}T12:00:00`) : new Date()}
                    mode="date"
                    display="default"
                    maximumDate={new Date()}
                    onChange={handleDateChange}
                />
            )}

            <Text style={styles.label}>Employment Status</Text>

            <View style={styles.statusRow}>
                <TouchableOpacity
                    style={[
                        styles.statusButton,
                        employmentStatus === "Active" && styles.activeSelected
                    ]}
                    onPress={() => setEmploymentStatus("Active")}
                >
                    <Text style={[
                        styles.statusText,
                        employmentStatus === "Active" && styles.selectedText
                    ]}>
                        Active
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.statusButton,
                        employmentStatus === "Inactive" && styles.inactiveSelected
                    ]}
                    onPress={() => setEmploymentStatus("Inactive")}
                >
                    <Text style={[
                        styles.statusText,
                        employmentStatus === "Inactive" && styles.selectedText
                    ]}>
                        Inactive
                    </Text>
                </TouchableOpacity>
            </View>

            {/* TEACHER LOGIN DETAILS */}

            <View style={styles.loginSection}>
                <Text style={styles.loginSectionTitle}>
                    Teacher Login Details
                </Text>

                <Text style={styles.loginDescription}>
                    Create login credentials for the teacher to access the mobile application.
                </Text>

                <Text style={styles.label}>Teacher Login Email</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter teacher email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                <Text style={styles.label}>
                    {editingId ? "New Password (Optional)" : "Login Password"}
                </Text>
                <TextInput
                    style={styles.input}
                    placeholder={
                        editingId
                            ? "Enter only if changing password"
                            : "Create login password"
                    }
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    autoCapitalize="none"
                />

                <Text style={styles.label}>Confirm Password</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Confirm login password"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    autoCapitalize="none"
                />

                <Text style={styles.passwordHint}>
                    Password must contain at least 8 characters, uppercase, lowercase, a number and a special character.
                </Text>
            </View>

            <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSave}
                disabled={saving}
            >
                {saving ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.saveButtonText}>
                        {editingId ? "Update Staff" : "Save Staff"}
                    </Text>
                )}
            </TouchableOpacity>

            {editingId && (
                <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={clearForm}
                >
                    <Text style={styles.buttonText}>Cancel Edit</Text>
                </TouchableOpacity>
            )}

            <View style={styles.listHeader}>
                <Text style={styles.sectionTitle}>
                    Registered Staff ({staffList.length})
                </Text>

                <TouchableOpacity onPress={loadStaff}>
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
                    data={staffList}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderStaffItem}
                    scrollEnabled={false}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>
                            No staff records available.
                        </Text>
                    }
                />
            )}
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

    addressInput: {
        minHeight: 80,
        textAlignVertical: "top"
    },

    dateButton: {
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#cbd5e1",
        padding: 15,
        borderRadius: 8,
        marginBottom: 16
    },

    dateText: {
        fontSize: 15,
        color: "#334155"
    },

    statusRow: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 20
    },

    statusButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#cbd5e1",
        padding: 13,
        borderRadius: 8,
        alignItems: "center"
    },

    activeSelected: {
        backgroundColor: "#15803d",
        borderColor: "#15803d"
    },

    inactiveSelected: {
        backgroundColor: "#dc2626",
        borderColor: "#dc2626"
    },

    statusText: {
        color: "#334155",
        fontWeight: "bold"
    },

    selectedText: {
        color: "#fff"
    },

    loginSection: {
        backgroundColor: "#eff6ff",
        padding: 16,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#bfdbfe",
        marginTop: 10,
        marginBottom: 18
    },

    loginSectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#1d4ed8",
        marginBottom: 8
    },

    loginDescription: {
        color: "#64748b",
        fontSize: 13,
        lineHeight: 19,
        marginBottom: 18
    },

    passwordHint: {
        fontSize: 12,
        color: "#64748b",
        lineHeight: 18,
        marginBottom: 5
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
    }
});
