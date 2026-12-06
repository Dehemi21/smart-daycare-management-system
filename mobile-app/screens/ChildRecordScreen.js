
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ScrollView,
    ActivityIndicator,
    Modal
} from "react-native";

const API_URL = "http://192.168.1.200:3000";

const emptyForm = {
    childName: "",
    dateOfBirth: "",
    gender: "Male",
    classroom: "",
    motherName: "",
    motherPhone: "",
    motherNic: "",
    fatherName: "",
    fatherPhone: "",
    fatherNic: "",
    address: "",
    parentEmail: ""
};

export default function ChildRecordScreen({ navigation, route }) {
    const token = route.params?.token;

    const [form, setForm] = useState(emptyForm);
    const [children, setChildren] = useState([]);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [selectedChild, setSelectedChild] = useState(null);
    const [editForm, setEditForm] = useState(emptyForm);
    const [isEditing, setIsEditing] = useState(false);
    const [updating, setUpdating] = useState(false);

    // SEARCH AND FILTER
    const [searchText, setSearchText] = useState("");
    const [selectedClassroom, setSelectedClassroom] = useState("All");

    // GET AVAILABLE CLASSROOMS
    const classrooms = [
        ...new Set(
            children
                .map(child => child.classroom)
                .filter(classroom => classroom && classroom.trim())
        )
    ].sort();

    // FILTER CHILDREN
    const filteredChildren = children.filter(child => {
        const search = searchText.trim().toLowerCase();

        const matchesSearch =
            (child.childName || "").toLowerCase().includes(search) ||
            (child.childId || "").toLowerCase().includes(search);

        const matchesClassroom =
            selectedClassroom === "All" ||
            child.classroom === selectedClassroom;

        return matchesSearch && matchesClassroom;
    });

    const updateForm = (field, value) => {
        setForm(previous => ({
            ...previous,
            [field]: value
        }));
    };

    const updateEditForm = (field, value) => {
        setEditForm(previous => ({
            ...previous,
            [field]: value
        }));
    };

    // LOAD CHILDREN
    const loadChildren = async () => {
        if (!token) {
            Alert.alert("Authentication Error", "Please login again as Admin.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/api/children`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                Alert.alert("Error", result.message || "Could not load children.");
                return;
            }

            setChildren(result.children || []);
        } catch (error) {
            console.error("Load children error:", error);
            Alert.alert("Connection Error", "Could not connect to backend.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadChildren();
    }, []);

    // VALIDATE FORM
    const validateForm = (data) => {
        const requiredFields = [
            data.childName,
            data.dateOfBirth,
            data.classroom,
            data.motherName,
            data.motherPhone,
            data.motherNic,
            data.fatherName,
            data.fatherPhone,
            data.fatherNic,
            data.address,
            data.parentEmail
        ];

        if (requiredFields.some(
            value => typeof value !== "string" || !value.trim()
        )) {
            Alert.alert("Missing Details", "Please fill in all details.");
            return false;
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(data.dateOfBirth.trim())) {
            Alert.alert("Invalid Date", "Enter date as YYYY-MM-DD.");
            return false;
        }

        const phonePattern = /^[0-9]{10}$/;

        if (
            !phonePattern.test(data.motherPhone.trim()) ||
            !phonePattern.test(data.fatherPhone.trim())
        ) {
            Alert.alert("Invalid Phone", "Phone numbers must contain 10 digits.");
            return false;
        }

        const nicPattern = /^(?:[0-9]{9}[vVxX]|[0-9]{12})$/;

        if (
            !nicPattern.test(data.motherNic.trim()) ||
            !nicPattern.test(data.fatherNic.trim())
        ) {
            Alert.alert("Invalid NIC", "Please enter valid NIC numbers.");
            return false;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.parentEmail.trim())) {
            Alert.alert("Invalid Email", "Please enter a valid email.");
            return false;
        }

        return true;
    };

    // REGISTER CHILD
    const handleSave = async () => {
        if (!validateForm(form)) return;

        try {
            setSaving(true);

            const response = await fetch(`${API_URL}/api/children`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...form,
                    guardianName: form.motherName.trim(),
                    childName: form.childName.trim(),
                    dateOfBirth: form.dateOfBirth.trim(),
                    classroom: form.classroom.trim(),
                    parentEmail: form.parentEmail.trim().toLowerCase(),
                    motherNic: form.motherNic.trim().toUpperCase(),
                    fatherNic: form.fatherNic.trim().toUpperCase()
                })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                Alert.alert("Registration Failed", result.message || "Registration failed.");
                return;
            }

            Alert.alert(
                "Registration Successful!",
                `Child Name: ${result.child.childName}\n\nChild ID: ${result.child.childId}`
            );

            setForm(emptyForm);
            await loadChildren();

        } catch (error) {
            console.error("Register error:", error);
            Alert.alert("Connection Error", "Could not connect to backend.");
        } finally {
            setSaving(false);
        }
    };

    // OPEN CHILD DETAILS
    const openChildDetails = (child) => {
        setSelectedChild(child);

        setEditForm({
            childName: child.childName || "",
            dateOfBirth: child.dateOfBirth || "",
            gender: child.gender || "Male",
            classroom: child.classroom || "",
            motherName: child.motherName || "",
            motherPhone: child.motherPhone || "",
            motherNic: child.motherNic || "",
            fatherName: child.fatherName || "",
            fatherPhone: child.fatherPhone || "",
            fatherNic: child.fatherNic || "",
            address: child.address || "",
            parentEmail: child.parentEmail || ""
        });

        setIsEditing(false);
    };

    // SAVE UPDATED DETAILS
    const handleUpdate = async () => {
        if (!validateForm(editForm)) return;

        try {
            setUpdating(true);

            const response = await fetch(
                `${API_URL}/api/children/${encodeURIComponent(selectedChild.childId)}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        ...editForm,
                        guardianName: editForm.motherName.trim(),
                        childName: editForm.childName.trim(),
                        dateOfBirth: editForm.dateOfBirth.trim(),
                        classroom: editForm.classroom.trim(),
                        parentEmail: editForm.parentEmail.trim().toLowerCase(),
                        motherNic: editForm.motherNic.trim().toUpperCase(),
                        fatherNic: editForm.fatherNic.trim().toUpperCase()
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                Alert.alert("Update Failed", result.message || "Could not update details.");
                return;
            }

            const updatedChild = {
                ...selectedChild,
                ...editForm,
                motherNic: editForm.motherNic.trim().toUpperCase(),
                fatherNic: editForm.fatherNic.trim().toUpperCase(),
                parentEmail: editForm.parentEmail.trim().toLowerCase(),
                guardianName: editForm.motherName.trim()
            };

            setChildren(previous =>
                previous.map(child =>
                    child.childId === selectedChild.childId
                        ? updatedChild
                        : child
                )
            );

            setSelectedChild(updatedChild);
            setIsEditing(false);

            Alert.alert("Success", "Child details updated successfully!");

        } catch (error) {
            console.error("Update error:", error);
            Alert.alert("Connection Error", "Could not connect to backend.");
        } finally {
            setUpdating(false);
        }
    };

    // DELETE CHILD
    const handleDelete = (child) => {
        Alert.alert(
            "Delete Child Registration",
            `Are you sure you want to remove ${child.childName}'s registration?`,
            [
                {
                    text: "Cancel",
                    style: "cancel"
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setDeletingId(child.childId);

                            const response = await fetch(
                                `${API_URL}/api/children/${encodeURIComponent(child.childId)}`,
                                {
                                    method: "DELETE",
                                    headers: {
                                        Authorization: `Bearer ${token}`
                                    }
                                }
                            );

                            const result = await response.json();

                            if (!response.ok || !result.success) {
                                Alert.alert("Delete Failed", result.message || "Delete failed.");
                                return;
                            }

                            setChildren(previous =>
                                previous.filter(item => item.childId !== child.childId)
                            );

                            if (selectedChild?.childId === child.childId) {
                                setSelectedChild(null);
                            }

                            Alert.alert("Deleted", "Child registration removed successfully.");

                        } catch (error) {
                            console.error("Delete error:", error);
                            Alert.alert("Connection Error", "Could not connect to backend.");
                        } finally {
                            setDeletingId(null);
                        }
                    }
                }
            ]
        );
    };

    // REUSABLE INPUT FIELD
    const renderInput = (label, field, value, onChange, options = {}) => (
        <View>
            <Text style={styles.label}>{label}</Text>
            <TextInput
                style={[
                    styles.input,
                    options.multiline && styles.addressInput
                ]}
                placeholder={options.placeholder || `Enter ${label.toLowerCase()}`}
                value={value}
                onChangeText={onChange}
                keyboardType={options.keyboardType || "default"}
                maxLength={options.maxLength}
                autoCapitalize={options.autoCapitalize || "sentences"}
                autoCorrect={options.autoCorrect}
                multiline={options.multiline || false}
            />
        </View>
    );

    // GENDER SELECTOR
    const renderGender = (value, onChange) => (
        <View>
            <Text style={styles.label}>Gender</Text>
            <View style={styles.genderContainer}>
                {["Male", "Female", "Other"].map(item => (
                    <TouchableOpacity
                        key={item}
                        style={[
                            styles.genderButton,
                            value === item && styles.selectedGender
                        ]}
                        onPress={() => onChange(item)}
                    >
                        <Text style={[
                            styles.genderText,
                            value === item && styles.selectedGenderText
                        ]}>
                            {item}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    // CHILD DETAILS FORM
    const renderChildForm = (data, change) => (
        <>
            <Text style={styles.sectionTitle}>Child Details</Text>

            {renderInput("Child Name", "childName", data.childName,
                value => change("childName", value))}

            {renderInput("Date of Birth", "dateOfBirth", data.dateOfBirth,
                value => change("dateOfBirth", value),
                { placeholder: "YYYY-MM-DD" })}

            {renderGender(data.gender, value => change("gender", value))}

            {renderInput("Classroom", "classroom", data.classroom,
                value => change("classroom", value))}

            <Text style={styles.sectionTitle}>Mother's Details</Text>

            {renderInput("Mother's Name", "motherName", data.motherName,
                value => change("motherName", value))}

            {renderInput("Mother's Phone", "motherPhone", data.motherPhone,
                value => change("motherPhone", value.replace(/[^0-9]/g, "").slice(0, 10)),
                { keyboardType: "number-pad", maxLength: 10 })}

            {renderInput("Mother's NIC", "motherNic", data.motherNic,
                value => change("motherNic", value),
                { autoCapitalize: "characters" })}

            <Text style={styles.sectionTitle}>Father's Details</Text>

            {renderInput("Father's Name", "fatherName", data.fatherName,
                value => change("fatherName", value))}

            {renderInput("Father's Phone", "fatherPhone", data.fatherPhone,
                value => change("fatherPhone", value.replace(/[^0-9]/g, "").slice(0, 10)),
                { keyboardType: "number-pad", maxLength: 10 })}

            {renderInput("Father's NIC", "fatherNic", data.fatherNic,
                value => change("fatherNic", value),
                { autoCapitalize: "characters" })}

            <Text style={styles.sectionTitle}>Other Details</Text>

            {renderInput("Home Address", "address", data.address,
                value => change("address", value),
                { multiline: true })}

            {renderInput("Parent Email", "parentEmail", data.parentEmail,
                value => change("parentEmail", value),
                {
                    keyboardType: "email-address",
                    autoCapitalize: "none",
                    autoCorrect: false
                })}
        </>
    );

    // DISPLAY DETAIL ROW
    const detailRow = (label, value) => (
        <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{label}</Text>
            <Text style={styles.detailValue}>{value || "Not available"}</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Smart Daycare</Text>
                    <Text style={styles.headerSubtitle}>Child & Family Registration</Text>
                </View>

                {/* REGISTRATION FORM */}
                <View style={styles.card}>
                    {renderChildForm(form, updateForm)}

                    <TouchableOpacity
                        style={[styles.saveButton, saving && styles.disabledButton]}
                        onPress={handleSave}
                        disabled={saving}
                    >
                        {saving ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.buttonText}>Register Child</Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* REGISTERED CHILDREN */}
                <View style={styles.listCard}>
                    <Text style={styles.listTitle}>Registered Children</Text>

                    <Text style={styles.hintText}>
                        Search by child name or Child ID and filter by classroom.
                    </Text>

                    {/* SEARCH BAR */}
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search child name or Child ID..."
                        value={searchText}
                        onChangeText={setSearchText}
                        autoCapitalize="none"
                    />

                    {/* CLASSROOM FILTER */}
                    <Text style={styles.filterTitle}>Filter by Classroom</Text>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.filterScroll}
                    >
                        <TouchableOpacity
                            style={[
                                styles.filterButton,
                                selectedClassroom === "All" && styles.activeFilterButton
                            ]}
                            onPress={() => setSelectedClassroom("All")}
                        >
                            <Text style={[
                                styles.filterButtonText,
                                selectedClassroom === "All" && styles.activeFilterText
                            ]}>
                                All Classrooms
                            </Text>
                        </TouchableOpacity>

                        {classrooms.map(classroom => (
                            <TouchableOpacity
                                key={classroom}
                                style={[
                                    styles.filterButton,
                                    selectedClassroom === classroom && styles.activeFilterButton
                                ]}
                                onPress={() => setSelectedClassroom(classroom)}
                            >
                                <Text style={[
                                    styles.filterButtonText,
                                    selectedClassroom === classroom && styles.activeFilterText
                                ]}>
                                    {classroom}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <Text style={styles.resultCount}>
                        Showing {filteredChildren.length} of {children.length} children
                    </Text>

                    {loading ? (
                        <ActivityIndicator size="large" color="#2878B5" />
                    ) : children.length === 0 ? (
                        <Text style={styles.emptyText}>
                            No children registered yet.
                        </Text>
                    ) : filteredChildren.length === 0 ? (
                        <Text style={styles.emptyText}>
                            No children found. Try another search or classroom.
                        </Text>
                    ) : (
                        filteredChildren.map(child => (
                            <View key={child.childId} style={styles.childItem}>
                                <TouchableOpacity
                                    activeOpacity={0.75}
                                    onPress={() => openChildDetails(child)}
                                >
                                    <Text style={styles.childName}>
                                        {child.childName}
                                    </Text>

                                    <Text style={styles.childDetails}>
                                        Child ID: {child.childId}
                                    </Text>

                                    <Text style={styles.childDetails}>
                                        Classroom: {child.classroom}
                                    </Text>

                                    <Text style={styles.viewText}>
                                        Tap to View Full Details →
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[
                                        styles.deleteButton,
                                        deletingId === child.childId && styles.disabledButton
                                    ]}
                                    onPress={() => handleDelete(child)}
                                    disabled={deletingId !== null}
                                >
                                    {deletingId === child.childId ? (
                                        <ActivityIndicator color="#FFFFFF" />
                                    ) : (
                                        <Text style={styles.deleteButtonText}>
                                            Delete Registration
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        ))
                    )}

                    <TouchableOpacity
                        style={styles.refreshButton}
                        onPress={loadChildren}
                    >
                        <Text style={styles.refreshText}>Refresh Child List</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backButtonText}>Back to Dashboard</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* CHILD DETAILS MODAL */}
            <Modal
                visible={selectedChild !== null}
                animationType="slide"
                onRequestClose={() => {
                    setSelectedChild(null);
                    setIsEditing(false);
                }}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>
                            Child Registration Details
                        </Text>

                        <TouchableOpacity
                            onPress={() => {
                                setSelectedChild(null);
                                setIsEditing(false);
                            }}
                        >
                            <Text style={styles.closeText}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView contentContainerStyle={styles.modalContent}>
                        {selectedChild && (
                            <>
                                <View style={styles.idCard}>
                                    <Text style={styles.idTitle}>Child ID</Text>
                                    <Text style={styles.idValue}>
                                        {selectedChild.childId}
                                    </Text>
                                </View>

                                {isEditing ? (
                                    <>
                                        {renderChildForm(editForm, updateEditForm)}

                                        <TouchableOpacity
                                            style={[styles.saveButton, updating && styles.disabledButton]}
                                            onPress={handleUpdate}
                                            disabled={updating}
                                        >
                                            {updating ? (
                                                <ActivityIndicator color="#FFFFFF" />
                                            ) : (
                                                <Text style={styles.buttonText}>
                                                    Save Changes
                                                </Text>
                                            )}
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={styles.cancelButton}
                                            onPress={() => {
                                                setIsEditing(false);
                                                openChildDetails(selectedChild);
                                            }}
                                        >
                                            <Text style={styles.cancelText}>
                                                Cancel Editing
                                            </Text>
                                        </TouchableOpacity>
                                    </>
                                ) : (
                                    <>
                                        <Text style={styles.sectionTitle}>
                                            Child Details
                                        </Text>

                                        {detailRow("Child Name", selectedChild.childName)}
                                        {detailRow("Date of Birth", selectedChild.dateOfBirth)}
                                        {detailRow("Gender", selectedChild.gender)}
                                        {detailRow("Classroom", selectedChild.classroom)}

                                        <Text style={styles.sectionTitle}>
                                            Mother's Details
                                        </Text>

                                        {detailRow("Mother's Name", selectedChild.motherName)}
                                        {detailRow("Mother's Phone", selectedChild.motherPhone)}
                                        {detailRow("Mother's NIC", selectedChild.motherNic)}

                                        <Text style={styles.sectionTitle}>
                                            Father's Details
                                        </Text>

                                        {detailRow("Father's Name", selectedChild.fatherName)}
                                        {detailRow("Father's Phone", selectedChild.fatherPhone)}
                                        {detailRow("Father's NIC", selectedChild.fatherNic)}

                                        <Text style={styles.sectionTitle}>
                                            Other Details
                                        </Text>

                                        {detailRow("Home Address", selectedChild.address)}
                                        {detailRow("Parent Email", selectedChild.parentEmail)}
                                        {detailRow("Registered Date", selectedChild.createdAt)}

                                        <TouchableOpacity
                                            style={styles.editButton}
                                            onPress={() => setIsEditing(true)}
                                        >
                                            <Text style={styles.buttonText}>
                                                Edit Details
                                            </Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={styles.modalDeleteButton}
                                            onPress={() => handleDelete(selectedChild)}
                                        >
                                            <Text style={styles.deleteButtonText}>
                                                Delete Registration
                                            </Text>
                                        </TouchableOpacity>
                                    </>
                                )}
                            </>
                        )}
                    </ScrollView>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F1F6FC"
    },
    content: {
        paddingBottom: 30
    },
    header: {
        backgroundColor: "#2878B5",
        padding: 25,
        paddingTop: 55,
        paddingBottom: 30
    },
    headerTitle: {
        color: "#FFFFFF",
        fontSize: 25,
        fontWeight: "bold"
    },
    headerSubtitle: {
        color: "#E0F2FE",
        marginTop: 8,
        fontSize: 15
    },
    card: {
        backgroundColor: "#FFFFFF",
        margin: 20,
        padding: 22,
        borderRadius: 15,
        elevation: 4
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#173B68",
        marginTop: 18,
        marginBottom: 18,
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0",
        paddingBottom: 10
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#334155",
        marginBottom: 8
    },
    input: {
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 9,
        padding: 14,
        marginBottom: 20,
        fontSize: 15,
        color: "#1E293B"
    },
    addressInput: {
        height: 90,
        textAlignVertical: "top"
    },
    genderContainer: {
        flexDirection: "row",
        gap: 10,
        marginBottom: 20
    },
    genderButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#CBD5E1",
        padding: 12,
        borderRadius: 9,
        alignItems: "center"
    },
    selectedGender: {
        backgroundColor: "#2878B5",
        borderColor: "#2878B5"
    },
    genderText: {
        color: "#334155",
        fontWeight: "600"
    },
    selectedGenderText: {
        color: "#FFFFFF"
    },
    saveButton: {
        backgroundColor: "#2878B5",
        padding: 15,
        borderRadius: 9,
        alignItems: "center",
        marginTop: 15
    },
    disabledButton: {
        opacity: 0.6
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold"
    },
    listCard: {
        backgroundColor: "#FFFFFF",
        marginHorizontal: 20,
        padding: 22,
        borderRadius: 15,
        elevation: 3
    },
    listTitle: {
        fontSize: 21,
        fontWeight: "bold",
        color: "#1E293B",
        marginBottom: 8
    },
    hintText: {
        fontSize: 13,
        color: "#64748B",
        marginBottom: 15
    },
    searchInput: {
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 9,
        padding: 14,
        fontSize: 15,
        color: "#1E293B",
        marginBottom: 15
    },
    filterTitle: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#334155",
        marginBottom: 10
    },
    filterScroll: {
        marginBottom: 12
    },
    filterButton: {
        borderWidth: 1,
        borderColor: "#2878B5",
        paddingVertical: 9,
        paddingHorizontal: 15,
        borderRadius: 20,
        marginRight: 8
    },
    activeFilterButton: {
        backgroundColor: "#2878B5"
    },
    filterButtonText: {
        color: "#2878B5",
        fontSize: 13,
        fontWeight: "600"
    },
    activeFilterText: {
        color: "#FFFFFF"
    },
    resultCount: {
        color: "#64748B",
        fontSize: 13,
        marginBottom: 12
    },
    emptyText: {
        color: "#64748B",
        textAlign: "center",
        padding: 15
    },
    childItem: {
        backgroundColor: "#F1F6FC",
        padding: 15,
        borderRadius: 10,
        marginBottom: 12
    },
    childName: {
        fontSize: 17,
        fontWeight: "bold",
        color: "#173B68",
        marginBottom: 7
    },
    childDetails: {
        fontSize: 13,
        color: "#64748B",
        marginTop: 4
    },
    viewText: {
        color: "#2878B5",
        fontWeight: "bold",
        fontSize: 13,
        marginTop: 12
    },
    deleteButton: {
        backgroundColor: "#DC2626",
        padding: 12,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 15
    },
    deleteButtonText: {
        color: "#FFFFFF",
        fontWeight: "bold",
        fontSize: 14
    },
    refreshButton: {
        borderWidth: 1,
        borderColor: "#2878B5",
        padding: 13,
        borderRadius: 9,
        alignItems: "center",
        marginTop: 10
    },
    refreshText: {
        color: "#2878B5",
        fontWeight: "bold"
    },
    backButton: {
        padding: 15,
        alignItems: "center",
        marginTop: 10
    },
    backButtonText: {
        color: "#2878B5",
        fontWeight: "bold"
    },
    modalContainer: {
        flex: 1,
        backgroundColor: "#F1F6FC"
    },
    modalHeader: {
        backgroundColor: "#2878B5",
        padding: 20,
        paddingTop: 45,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    modalTitle: {
        color: "#FFFFFF",
        fontSize: 19,
        fontWeight: "bold"
    },
    closeText: {
        color: "#FFFFFF",
        fontSize: 25,
        fontWeight: "bold"
    },
    modalContent: {
        padding: 20,
        paddingBottom: 40
    },
    idCard: {
        backgroundColor: "#DBEAFE",
        padding: 18,
        borderRadius: 12,
        alignItems: "center",
        marginBottom: 15
    },
    idTitle: {
        color: "#475569",
        fontSize: 14
    },
    idValue: {
        color: "#173B68",
        fontSize: 20,
        fontWeight: "bold",
        marginTop: 5
    },
    detailRow: {
        backgroundColor: "#FFFFFF",
        padding: 14,
        borderRadius: 9,
        marginBottom: 8
    },
    detailLabel: {
        fontSize: 12,
        color: "#64748B",
        marginBottom: 5
    },
    detailValue: {
        fontSize: 15,
        color: "#173B68",
        fontWeight: "600"
    },
    editButton: {
        backgroundColor: "#2878B5",
        padding: 15,
        borderRadius: 9,
        alignItems: "center",
        marginTop: 20
    },
    modalDeleteButton: {
        backgroundColor: "#DC2626",
        padding: 15,
        borderRadius: 9,
        alignItems: "center",
        marginTop: 12
    },
    cancelButton: {
        borderWidth: 1,
        borderColor: "#64748B",
        padding: 14,
        borderRadius: 9,
        alignItems: "center",
        marginTop: 12
    },
    cancelText: {
        color: "#475569",
        fontWeight: "bold"
    }
});
