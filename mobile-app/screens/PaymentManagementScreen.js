
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    ActivityIndicator,
    Modal,
    FlatList
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";

const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const parseDate = (value) => {
    if (!value) return new Date();

    const parts = value.split("-").map(Number);

    if (parts.length === 2) {
        return new Date(parts[0], parts[1] - 1, 1);
    }

    return new Date(parts[0], parts[1] - 1, parts[2]);
};

export default function PaymentManagementScreen({ route }) {
    const token = route?.params?.token || route?.params?.admin?.token;

    const [activeTab, setActiveTab] = useState("teacher");
    const [loading, setLoading] = useState(false);

    const [teacherPayments, setTeacherPayments] = useState([]);
    const [parentPayments, setParentPayments] = useState([]);

    const [staffList, setStaffList] = useState([]);
    const [childrenList, setChildrenList] = useState([]);

    const [editingTeacher, setEditingTeacher] = useState(null);

    // Teacher Form
    const [employeeId, setEmployeeId] = useState("");
    const [salaryAmount, setSalaryAmount] = useState("");
    const [paymentMonth, setPaymentMonth] = useState("");
    const [paymentDate, setPaymentDate] = useState("");
    const [teacherStatus, setTeacherStatus] = useState("Pending");
    const [teacherNotes, setTeacherNotes] = useState("");

    // Parent Form
    const [childId, setChildId] = useState("");
    const [feeAmount, setFeeAmount] = useState("");
    const [feeMonth, setFeeMonth] = useState("");
    const [dueDate, setDueDate] = useState("");

    // Dropdown
    const [dropdownVisible, setDropdownVisible] = useState(false);
    const [dropdownType, setDropdownType] = useState("");

    // Calendar
    const [showCalendar, setShowCalendar] = useState(false);
    const [calendarType, setCalendarType] = useState("");
    const [calendarValue, setCalendarValue] = useState(new Date());

    const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
    };

    useEffect(() => {
        loadPayments();
    }, []);

    const loadPayments = async () => {
        if (!token) {
            Alert.alert(
                "Authentication Error",
                "Admin login token not found. Please login again."
            );
            return;
        }

        setLoading(true);

        try {
            const [
                teacherResponse,
                parentResponse,
                staffResponse,
                childrenResponse
            ] = await Promise.all([
                fetch(`${API_URL}/api/payments/teacher`, { headers }),
                fetch(`${API_URL}/api/payments/parent`, { headers }),
                fetch(`${API_URL}/api/staff`, { headers }),
                fetch(`${API_URL}/api/children`, { headers })
            ]);

            const teacherData = await teacherResponse.json();
            const parentData = await parentResponse.json();
            const staffData = await staffResponse.json();
            const childrenData = await childrenResponse.json();

            if (!teacherResponse.ok) {
                throw new Error(teacherData.message || "Unable to load teacher payments.");
            }

            if (!parentResponse.ok) {
                throw new Error(parentData.message || "Unable to load parent payments.");
            }

            if (!staffResponse.ok) {
                throw new Error(staffData.message || "Unable to load staff records.");
            }

            if (!childrenResponse.ok) {
                throw new Error(childrenData.message || "Unable to load children.");
            }

            setTeacherPayments(teacherData.payments || []);
            setParentPayments(parentData.payments || []);
            setStaffList(staffData.data || []);
            setChildrenList(childrenData.children || []);

        } catch (error) {
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    // ----------------------------------
    // DROPDOWN
    // ----------------------------------

    const openDropdown = (type) => {
        setDropdownType(type);
        setDropdownVisible(true);
    };

    const getDropdownItems = () => {
        if (dropdownType === "teacher") {
            return staffList.map(item => ({
                id: item.employeeId,
                title: item.employeeId,
                subtitle: item.name
            }));
        }

        return childrenList.map(item => ({
            id: item.childId,
            title: item.childId,
            subtitle: item.childName
        }));
    };

    const selectDropdownItem = (item) => {
        if (dropdownType === "teacher") {
            setEmployeeId(item.id);
        } else {
            setChildId(item.id);
        }

        setDropdownVisible(false);
    };

    const selectedTeacher = staffList.find(
        item => item.employeeId === employeeId
    );

    const selectedChild = childrenList.find(
        item => item.childId === childId
    );

    // ----------------------------------
    // CALENDAR
    // ----------------------------------

    const openCalendar = (type, currentValue) => {
        setCalendarType(type);
        setCalendarValue(parseDate(currentValue));
        setShowCalendar(true);
    };

    const handleCalendarChange = (event, selectedDate) => {
        if (event.type === "dismissed") {
            setShowCalendar(false);
            return;
        }

        if (selectedDate) {
            const formattedDate = formatDate(selectedDate);

            if (calendarType === "paymentMonth") {
                setPaymentMonth(formattedDate.slice(0, 7));
            } else if (calendarType === "paymentDate") {
                setPaymentDate(formattedDate);
            } else if (calendarType === "feeMonth") {
                setFeeMonth(formattedDate.slice(0, 7));
            } else if (calendarType === "dueDate") {
                setDueDate(formattedDate);
            }
        }

        setShowCalendar(false);
    };

    // ----------------------------------
    // TEACHER PAYMENT
    // ----------------------------------

    const resetTeacherForm = () => {
        setEmployeeId("");
        setSalaryAmount("");
        setPaymentMonth("");
        setPaymentDate("");
        setTeacherStatus("Pending");
        setTeacherNotes("");
        setEditingTeacher(null);
    };

    const saveTeacherPayment = async () => {
        if (!editingTeacher && !employeeId) {
            Alert.alert("Required", "Please select a teacher.");
            return;
        }

        if (!salaryAmount || Number(salaryAmount) <= 0) {
            Alert.alert("Required", "Please enter a valid salary amount.");
            return;
        }

        if (!editingTeacher && !paymentMonth) {
            Alert.alert("Required", "Please select the payment month.");
            return;
        }

        if (teacherStatus === "Paid" && !paymentDate) {
            Alert.alert("Required", "Please select the payment date.");
            return;
        }

        setLoading(true);

        try {
            let response;

            if (editingTeacher) {
                response = await fetch(
                    `${API_URL}/api/payments/teacher/${editingTeacher.id}`,
                    {
                        method: "PUT",
                        headers,
                        body: JSON.stringify({
                            salaryAmount: Number(salaryAmount),
                            paymentDate: paymentDate || undefined,
                            status: teacherStatus,
                            notes: teacherNotes
                        })
                    }
                );
            } else {
                response = await fetch(
                    `${API_URL}/api/payments/teacher`,
                    {
                        method: "POST",
                        headers,
                        body: JSON.stringify({
                            employeeId,
                            salaryAmount: Number(salaryAmount),
                            paymentMonth,
                            paymentDate: paymentDate || undefined,
                            status: teacherStatus,
                            notes: teacherNotes
                        })
                    }
                );
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save payment.");
            }

            Alert.alert("Success", data.message);
            resetTeacherForm();
            await loadPayments();

        } catch (error) {
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    const editTeacherPayment = (item) => {
        setEditingTeacher(item);
        setEmployeeId(item.employeeId);
        setSalaryAmount(String(item.salaryAmount));
        setPaymentMonth(item.paymentMonth);
        setPaymentDate(item.paymentDate || "");
        setTeacherStatus(item.status);
        setTeacherNotes(item.notes || "");
    };

    const deleteTeacherPayment = (id) => {
        Alert.alert(
            "Delete Payment",
            "Are you sure you want to delete this salary record?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setLoading(true);

                            const response = await fetch(
                                `${API_URL}/api/payments/teacher/${id}`,
                                {
                                    method: "DELETE",
                                    headers
                                }
                            );

                            const data = await response.json();

                            if (!response.ok) {
                                throw new Error(data.message);
                            }

                            Alert.alert("Success", data.message);
                            await loadPayments();

                        } catch (error) {
                            Alert.alert("Error", error.message);
                        } finally {
                            setLoading(false);
                        }
                    }
                }
            ]
        );
    };

    // ----------------------------------
    // PARENT PAYMENT
    // ----------------------------------

    const resetParentForm = () => {
        setChildId("");
        setFeeAmount("");
        setFeeMonth("");
        setDueDate("");
    };

    const saveParentPayment = async () => {
        if (!childId) {
            Alert.alert("Required", "Please select a child.");
            return;
        }

        if (!feeAmount || Number(feeAmount) <= 0) {
            Alert.alert("Required", "Please enter a valid fee amount.");
            return;
        }

        if (!feeMonth) {
            Alert.alert("Required", "Please select the fee month.");
            return;
        }

        if (!dueDate) {
            Alert.alert("Required", "Please select the due date.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/api/payments/parent`,
                {
                    method: "POST",
                    headers,
                    body: JSON.stringify({
                        childId,
                        feeAmount: Number(feeAmount),
                        feeMonth,
                        dueDate
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save daycare fee.");
            }

            Alert.alert("Success", data.message);
            resetParentForm();
            await loadPayments();

        } catch (error) {
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    const updateParentStatus = (item) => {
        const newStatus = item.status === "Paid" ? "Pending" : "Paid";

        Alert.alert(
            "Update Payment",
            `Change payment status to ${newStatus}?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Confirm",
                    onPress: async () => {
                        try {
                            setLoading(true);

                            const response = await fetch(
                                `${API_URL}/api/payments/parent/${item.id}`,
                                {
                                    method: "PUT",
                                    headers,
                                    body: JSON.stringify({
                                        status: newStatus,
                                        paymentMethod: "Cash"
                                    })
                                }
                            );

                            const data = await response.json();

                            if (!response.ok) {
                                throw new Error(data.message);
                            }

                            Alert.alert("Success", data.message);
                            await loadPayments();

                        } catch (error) {
                            Alert.alert("Error", error.message);
                        } finally {
                            setLoading(false);
                        }
                    }
                }
            ]
        );
    };

    // ----------------------------------
    // PAYMENT RECORD CARDS
    // ----------------------------------

    const renderStatus = (status) => (
        <Text
            style={[
                styles.status,
                status === "Paid" ? styles.paid : styles.pending
            ]}
        >
            {status}
        </Text>
    );

    const renderTeacherPayment = (item) => (
        <View key={item.id} style={styles.paymentCard}>
            <Text style={styles.cardTitle}>{item.teacherName}</Text>

            <Text style={styles.detail}>
                Employee ID: {item.employeeId}
            </Text>

            <Text style={styles.detail}>
                Salary: Rs. {Number(item.salaryAmount).toLocaleString()}
            </Text>

            <Text style={styles.detail}>
                Payment Month: {item.paymentMonth}
            </Text>

            <Text style={styles.detail}>
                Payment Date: {item.paymentDate || "Not paid"}
            </Text>

            {renderStatus(item.status)}

            <View style={styles.actionRow}>
                <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => editTeacherPayment(item)}
                >
                    <Text style={styles.buttonText}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => deleteTeacherPayment(item.id)}
                >
                    <Text style={styles.buttonText}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderParentPayment = (item) => (
        <View key={item.id} style={styles.paymentCard}>
            <Text style={styles.cardTitle}>{item.childName}</Text>

            <Text style={styles.detail}>
                Child ID: {item.childId}
            </Text>

            <Text style={styles.detail}>
                Parent Email: {item.parentEmail}
            </Text>

            <Text style={styles.detail}>
                Daycare Fee: Rs. {Number(item.feeAmount).toLocaleString()}
            </Text>

            <Text style={styles.detail}>
                Fee Month: {item.feeMonth}
            </Text>

            <Text style={styles.detail}>
                Due Date: {item.dueDate || "Not specified"}
            </Text>

            {renderStatus(item.status)}

            <TouchableOpacity
                style={[
                    styles.updateButton,
                    item.status === "Paid" && styles.pendingButton
                ]}
                onPress={() => updateParentStatus(item)}
            >
                <Text style={styles.buttonText}>
                    {item.status === "Paid"
                        ? "Mark as Pending"
                        : "Mark as Paid"}
                </Text>
            </TouchableOpacity>
        </View>
    );

    // ----------------------------------
    // MAIN UI
    // ----------------------------------

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.heading}>Payment Management</Text>
                <Text style={styles.subtitle}>
                    Manage Teacher Salaries and Parent Fees
                </Text>
            </View>

            <View style={styles.tabRow}>
                <TouchableOpacity
                    style={[
                        styles.tab,
                        activeTab === "teacher" && styles.activeTab
                    ]}
                    onPress={() => {
                        setActiveTab("teacher");
                        resetTeacherForm();
                    }}
                >
                    <Text style={styles.tabText}>Teacher Payments</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.tab,
                        activeTab === "parent" && styles.activeTab
                    ]}
                    onPress={() => {
                        setActiveTab("parent");
                        resetParentForm();
                    }}
                >
                    <Text style={styles.tabText}>Parent Payments</Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >
                {loading && (
                    <ActivityIndicator
                        size="large"
                        color="#2563EB"
                        style={styles.loader}
                    />
                )}

                {activeTab === "teacher" ? (
                    <>
                        <Text style={styles.sectionTitle}>
                            {editingTeacher ? "Edit Teacher Salary" : "Add Teacher Salary"}
                        </Text>

                        {!editingTeacher ? (
                            <>
                                <Text style={styles.label}>Select Teacher</Text>

                                <TouchableOpacity
                                    style={styles.dropdown}
                                    onPress={() => openDropdown("teacher")}
                                >
                                    <Text style={employeeId ? styles.dropdownValue : styles.placeholder}>
                                        {selectedTeacher
                                            ? `${selectedTeacher.employeeId} - ${selectedTeacher.name}`
                                            : "Select Employee ID"}
                                    </Text>
                                    <Text style={styles.arrow}>▼</Text>
                                </TouchableOpacity>
                            </>
                        ) : (
                            <Text style={styles.selectedInfo}>
                                Teacher: {editingTeacher.teacherName} ({editingTeacher.employeeId})
                            </Text>
                        )}

                        <TextInput
                            style={styles.input}
                            placeholder="Salary Amount (Rs.)"
                            value={salaryAmount}
                            onChangeText={setSalaryAmount}
                            keyboardType="numeric"
                        />

                        {!editingTeacher && (
                            <>
                                <Text style={styles.label}>Payment Month</Text>

                                <TouchableOpacity
                                    style={styles.dateButton}
                                    onPress={() => openCalendar("paymentMonth", paymentMonth)}
                                >
                                    <Text style={paymentMonth ? styles.dropdownValue : styles.placeholder}>
                                        {paymentMonth || "Select Payment Month"}
                                    </Text>
                                    <Text style={styles.calendarIcon}>📅</Text>
                                </TouchableOpacity>
                            </>
                        )}

                        <Text style={styles.label}>Payment Date</Text>

                        <TouchableOpacity
                            style={styles.dateButton}
                            onPress={() => openCalendar("paymentDate", paymentDate)}
                        >
                            <Text style={paymentDate ? styles.dropdownValue : styles.placeholder}>
                                {paymentDate || "Select Payment Date"}
                            </Text>
                            <Text style={styles.calendarIcon}>📅</Text>
                        </TouchableOpacity>

                        <Text style={styles.label}>Payment Status</Text>

                        <View style={styles.statusRow}>
                            {["Pending", "Paid"].map(status => (
                                <TouchableOpacity
                                    key={status}
                                    style={[
                                        styles.statusOption,
                                        teacherStatus === status && styles.selectedStatus
                                    ]}
                                    onPress={() => {
                                        setTeacherStatus(status);
                                        if (status === "Pending") setPaymentDate("");
                                    }}
                                >
                                    <Text style={styles.statusOptionText}>{status}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TextInput
                            style={[styles.input, styles.notesInput]}
                            placeholder="Notes (Optional)"
                            value={teacherNotes}
                            onChangeText={setTeacherNotes}
                            multiline
                        />

                        <TouchableOpacity
                            style={styles.saveButton}
                            onPress={saveTeacherPayment}
                            disabled={loading}
                        >
                            <Text style={styles.buttonText}>
                                {editingTeacher ? "Update Salary" : "Save Salary Payment"}
                            </Text>
                        </TouchableOpacity>

                        {editingTeacher && (
                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={resetTeacherForm}
                            >
                                <Text style={styles.buttonText}>Cancel Edit</Text>
                            </TouchableOpacity>
                        )}

                        <Text style={styles.sectionTitle}>Teacher Payment Records</Text>

                        {teacherPayments.length === 0 ? (
                            <Text style={styles.emptyText}>No teacher payments available.</Text>
                        ) : (
                            teacherPayments.map(renderTeacherPayment)
                        )}
                    </>
                ) : (
                    <>
                        <Text style={styles.sectionTitle}>Add Parent Daycare Fee</Text>

                        <Text style={styles.label}>Select Child</Text>

                        <TouchableOpacity
                            style={styles.dropdown}
                            onPress={() => openDropdown("child")}
                        >
                            <Text style={childId ? styles.dropdownValue : styles.placeholder}>
                                {selectedChild
                                    ? `${selectedChild.childId} - ${selectedChild.childName}`
                                    : "Select Child ID"}
                            </Text>
                            <Text style={styles.arrow}>▼</Text>
                        </TouchableOpacity>

                        <TextInput
                            style={styles.input}
                            placeholder="Daycare Fee Amount (Rs.)"
                            value={feeAmount}
                            onChangeText={setFeeAmount}
                            keyboardType="numeric"
                        />

                        <Text style={styles.label}>Fee Month</Text>

                        <TouchableOpacity
                            style={styles.dateButton}
                            onPress={() => openCalendar("feeMonth", feeMonth)}
                        >
                            <Text style={feeMonth ? styles.dropdownValue : styles.placeholder}>
                                {feeMonth || "Select Fee Month"}
                            </Text>
                            <Text style={styles.calendarIcon}>📅</Text>
                        </TouchableOpacity>

                        <Text style={styles.label}>Due Date</Text>

                        <TouchableOpacity
                            style={styles.dateButton}
                            onPress={() => openCalendar("dueDate", dueDate)}
                        >
                            <Text style={dueDate ? styles.dropdownValue : styles.placeholder}>
                                {dueDate || "Select Due Date"}
                            </Text>
                            <Text style={styles.calendarIcon}>📅</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.saveButton}
                            onPress={saveParentPayment}
                            disabled={loading}
                        >
                            <Text style={styles.buttonText}>Save Daycare Fee</Text>
                        </TouchableOpacity>

                        <Text style={styles.sectionTitle}>Parent Payment Records</Text>

                        {parentPayments.length === 0 ? (
                            <Text style={styles.emptyText}>No parent payments available.</Text>
                        ) : (
                            parentPayments.map(renderParentPayment)
                        )}
                    </>
                )}

                <TouchableOpacity
                    style={styles.refreshButton}
                    onPress={loadPayments}
                    disabled={loading}
                >
                    <Text style={styles.buttonText}>Refresh Payments</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* DROPDOWN MODAL */}
            <Modal
                visible={dropdownVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setDropdownVisible(false)}
            >
                <View style={styles.modalBackground}>
                    <View style={styles.modalBox}>
                        <Text style={styles.modalTitle}>
                            {dropdownType === "teacher" ? "Select Teacher" : "Select Child"}
                        </Text>

                        <FlatList
                            data={getDropdownItems()}
                            keyExtractor={(item) => String(item.id)}
                            ListEmptyComponent={
                                <Text style={styles.emptyText}>
                                    No records available.
                                </Text>
                            }
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.dropdownItem}
                                    onPress={() => selectDropdownItem(item)}
                                >
                                    <Text style={styles.dropdownItemTitle}>{item.title}</Text>
                                    <Text style={styles.dropdownItemSubtitle}>{item.subtitle}</Text>
                                </TouchableOpacity>
                            )}
                        />

                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={() => setDropdownVisible(false)}
                        >
                            <Text style={styles.buttonText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* CALENDAR PICKER */}
            {showCalendar && (
                <DateTimePicker
                    value={calendarValue}
                    mode="date"
                    display="default"
                    onChange={handleCalendarChange}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F1F5F9"
    },
    header: {
        backgroundColor: "#1E3A8A",
        padding: 22,
        paddingTop: 35
    },
    heading: {
        color: "#FFFFFF",
        fontSize: 23,
        fontWeight: "bold"
    },
    subtitle: {
        color: "#DBEAFE",
        marginTop: 6,
        fontSize: 13
    },
    tabRow: {
        flexDirection: "row",
        backgroundColor: "#FFFFFF"
    },
    tab: {
        flex: 1,
        padding: 15,
        alignItems: "center",
        borderBottomWidth: 3,
        borderBottomColor: "transparent"
    },
    activeTab: {
        borderBottomColor: "#2563EB",
        backgroundColor: "#EFF6FF"
    },
    tabText: {
        fontWeight: "bold",
        color: "#1E293B",
        fontSize: 13
    },
    scroll: {
        flex: 1
    },
    content: {
        padding: 16,
        paddingBottom: 35
    },
    sectionTitle: {
        fontSize: 19,
        fontWeight: "bold",
        color: "#1E293B",
        marginTop: 15,
        marginBottom: 14
    },
    label: {
        fontWeight: "bold",
        color: "#334155",
        marginBottom: 8,
        marginTop: 4
    },
    input: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 10,
        padding: 13,
        marginBottom: 12,
        fontSize: 15,
        color: "#0F172A"
    },
    dropdown: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 10,
        padding: 15,
        marginBottom: 13,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    dateButton: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 10,
        padding: 15,
        marginBottom: 13,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    dropdownValue: {
        color: "#0F172A",
        fontSize: 15
    },
    placeholder: {
        color: "#94A3B8",
        fontSize: 15
    },
    arrow: {
        color: "#2563EB"
    },
    calendarIcon: {
        fontSize: 18
    },
    selectedInfo: {
        color: "#1E3A8A",
        fontWeight: "bold",
        marginBottom: 13
    },
    statusRow: {
        flexDirection: "row",
        marginBottom: 12,
        gap: 10
    },
    statusOption: {
        flex: 1,
        padding: 12,
        borderRadius: 9,
        backgroundColor: "#64748B",
        alignItems: "center"
    },
    selectedStatus: {
        backgroundColor: "#2563EB"
    },
    statusOptionText: {
        color: "#FFFFFF",
        fontWeight: "bold"
    },
    notesInput: {
        minHeight: 65,
        textAlignVertical: "top"
    },
    saveButton: {
        backgroundColor: "#2563EB",
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
        marginBottom: 12
    },
    cancelButton: {
        backgroundColor: "#64748B",
        padding: 13,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 10,
        marginBottom: 10
    },
    paymentCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 13,
        borderWidth: 1,
        borderColor: "#E2E8F0"
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: "bold",
        color: "#1E3A8A",
        marginBottom: 9
    },
    detail: {
        color: "#475569",
        fontSize: 14,
        marginBottom: 6
    },
    status: {
        alignSelf: "flex-start",
        paddingHorizontal: 13,
        paddingVertical: 6,
        borderRadius: 20,
        fontWeight: "bold",
        overflow: "hidden",
        marginTop: 7,
        marginBottom: 10
    },
    paid: {
        backgroundColor: "#DCFCE7",
        color: "#166534"
    },
    pending: {
        backgroundColor: "#FEF3C7",
        color: "#92400E"
    },
    actionRow: {
        flexDirection: "row",
        gap: 10,
        marginTop: 8
    },
    editButton: {
        flex: 1,
        backgroundColor: "#0D9488",
        padding: 11,
        borderRadius: 8,
        alignItems: "center"
    },
    deleteButton: {
        flex: 1,
        backgroundColor: "#DC2626",
        padding: 11,
        borderRadius: 8,
        alignItems: "center"
    },
    updateButton: {
        backgroundColor: "#16A34A",
        padding: 12,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 8
    },
    pendingButton: {
        backgroundColor: "#D97706"
    },
    buttonText: {
        color: "#FFFFFF",
        fontWeight: "bold",
        fontSize: 14
    },
    emptyText: {
        color: "#64748B",
        textAlign: "center",
        padding: 20
    },
    refreshButton: {
        backgroundColor: "#475569",
        padding: 13,
        borderRadius: 9,
        alignItems: "center",
        marginTop: 15
    },
    loader: {
        marginVertical: 10
    },
    modalBackground: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        padding: 22
    },
    modalBox: {
        backgroundColor: "#FFFFFF",
        borderRadius: 15,
        padding: 18,
        maxHeight: "75%"
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#1E3A8A",
        marginBottom: 15
    },
    dropdownItem: {
        padding: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0"
    },
    dropdownItemTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#1E3A8A"
    },
    dropdownItemSubtitle: {
        fontSize: 14,
        color: "#64748B",
        marginTop: 4
    }
});
