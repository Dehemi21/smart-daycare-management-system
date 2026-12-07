
import React, { useState, useEffect, useCallback } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    FlatList,
    StyleSheet,
    Alert,
    ActivityIndicator,
    RefreshControl
} from "react-native";

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";

export default function PickupVerificationScreen({ navigation, route }) {
    const token = route.params?.token;

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [notes, setNotes] = useState({});

    // LOAD PICKUP REQUESTS
    const loadRequests = useCallback(async (isRefresh = false) => {
        if (!token) {
            Alert.alert(
                "Login Required",
                "Teacher login token was not found. Please login again."
            );
            setLoading(false);
            setRefreshing(false);
            return;
        }

        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await fetch(
                `${API_URL}/api/pickup/requests`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            const responseText = await response.text();

            console.log("PICKUP API STATUS:", response.status);
            console.log("PICKUP API RESPONSE:", responseText);

            let result;

            try {
                result = JSON.parse(responseText);
            } catch (parseError) {
                throw new Error(
                    "Backend returned an invalid response. Check the API URL and server."
                );
            }

            if (!response.ok) {
                throw new Error(
                    result.message || "Failed to load pickup requests."
                );
            }

            setRequests(result.data || []);

        } catch (error) {
            console.log("PICKUP LOAD ERROR:", error);
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token]);

    useEffect(() => {
        loadRequests();
    }, [loadRequests]);

    // VERIFY OR REJECT PICKUP REQUEST
    const verifyRequest = (item, status) => {
        if (!token) {
            Alert.alert("Error", "Please login again.");
            return;
        }

        const verificationNotes = notes[item.id] || "";

        Alert.alert(
            `${status} Pickup Request`,
            `Are you sure you want to ${status.toLowerCase()} this pickup request?`,
            [
                {
                    text: "Cancel",
                    style: "cancel"
                },
                {
                    text: "Confirm",
                    onPress: async () => {
                        try {
                            const response = await fetch(
                                `${API_URL}/api/pickup/verify/${item.id}`,
                                {
                                    method: "PUT",
                                    headers: {
                                        Authorization: `Bearer ${token}`,
                                        "Content-Type": "application/json"
                                    },
                                    body: JSON.stringify({
                                        status,
                                        verificationNotes
                                    })
                                }
                            );

                            const responseText = await response.text();

                            console.log(
                                "PICKUP VERIFY STATUS:",
                                response.status
                            );
                            console.log(
                                "PICKUP VERIFY RESPONSE:",
                                responseText
                            );

                            let result;

                            try {
                                result = JSON.parse(responseText);
                            } catch (parseError) {
                                throw new Error(
                                    "Backend returned an invalid response."
                                );
                            }

                            if (!response.ok) {
                                throw new Error(
                                    result.message || "Pickup verification failed."
                                );
                            }

                            Alert.alert("Success", result.message);

                            setNotes((previous) => {
                                const updated = { ...previous };
                                delete updated[item.id];
                                return updated;
                            });

                            loadRequests();

                        } catch (error) {
                            console.log("PICKUP VERIFY ERROR:", error);
                            Alert.alert("Error", error.message);
                        }
                    }
                }
            ]
        );
    };

    // PICKUP REQUEST CARD
    const renderRequest = ({ item }) => {
        const isPending = item.status === "Pending";

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.childName}>
                        {item.childName}
                    </Text>

                    <Text
                        style={[
                            styles.status,
                            item.status === "Verified" && styles.verified,
                            item.status === "Rejected" && styles.rejected
                        ]}
                    >
                        {item.status}
                    </Text>
                </View>

                <View style={styles.details}>
                    <Text style={styles.detail}>
                        Guardian: {item.guardianName}
                    </Text>

                    <Text style={styles.detail}>
                        Relationship: {item.relationship}
                    </Text>

                    <Text style={styles.detail}>
                        Phone: {item.phone}
                    </Text>

                    <Text style={styles.detail}>
                        NIC: {item.nic}
                    </Text>

                    <Text style={styles.detail}>
                        Pickup Date: {item.pickupDate}
                    </Text>

                    <Text style={styles.detail}>
                        Pickup Time: {item.pickupTime}
                    </Text>

                    {!!item.notes && (
                        <Text style={styles.detail}>
                            Parent Notes: {item.notes}
                        </Text>
                    )}
                </View>

                {isPending ? (
                    <>
                        <Text style={styles.inputLabel}>
                            Teacher Verification Notes
                        </Text>

                        <TextInput
                            style={styles.notesInput}
                            placeholder="Enter verification notes (optional)"
                            value={notes[item.id] || ""}
                            onChangeText={(value) =>
                                setNotes((previous) => ({
                                    ...previous,
                                    [item.id]: value
                                }))
                            }
                            multiline
                        />

                        <View style={styles.buttonRow}>
                            <TouchableOpacity
                                style={styles.verifyButton}
                                onPress={() =>
                                    verifyRequest(item, "Verified")
                                }
                            >
                                <Text style={styles.buttonText}>
                                    Verify
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.rejectButton}
                                onPress={() =>
                                    verifyRequest(item, "Rejected")
                                }
                            >
                                <Text style={styles.buttonText}>
                                    Reject
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </>
                ) : (
                    <View style={styles.verificationInfo}>
                        <Text style={styles.detail}>
                            Verified by: {item.verifiedTeacherName || "Administrator"}
                        </Text>

                        {item.verificationNotes ? (
                            <Text style={styles.detail}>
                                Verification Notes: {item.verificationNotes}
                            </Text>
                        ) : null}

                        {item.verifiedAt ? (
                            <Text style={styles.detail}>
                                Verified At: {new Date(
                                    item.verifiedAt
                                ).toLocaleString()}
                            </Text>
                        ) : null}
                    </View>
                )}
            </View>
        );
    };

    // MAIN SCREEN
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backText}>
                        {"< Back"}
                    </Text>
                </TouchableOpacity>

                <Text style={styles.title}>
                    Pickup Verification
                </Text>

                <Text style={styles.subtitle}>
                    Review and verify child pickup requests
                </Text>
            </View>

            {loading ? (
                <ActivityIndicator
                    size="large"
                    color="#2563EB"
                    style={styles.loader}
                />
            ) : (
                <FlatList
                    data={requests}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderRequest}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => loadRequests(true)}
                        />
                    }
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>
                            No pickup requests found.
                        </Text>
                    }
                />
            )}
        </View>
    );
}

// STYLES
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F3F4F6"
    },

    header: {
        backgroundColor: "#1E3A8A",
        padding: 20,
        paddingTop: 45
    },

    backButton: {
        marginBottom: 15
    },

    backText: {
        color: "#FFFFFF",
        fontSize: 16
    },

    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#FFFFFF"
    },

    subtitle: {
        color: "#DBEAFE",
        marginTop: 5,
        fontSize: 14
    },

    loader: {
        marginTop: 50
    },

    listContent: {
        padding: 15,
        paddingBottom: 30
    },

    card: {
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 12,
        marginBottom: 15,
        elevation: 3
    },

    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12
    },

    childName: {
        fontSize: 19,
        fontWeight: "bold",
        color: "#1F2937",
        flex: 1
    },

    status: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 15,
        overflow: "hidden",
        backgroundColor: "#FEF3C7",
        color: "#92400E",
        fontWeight: "bold"
    },

    verified: {
        backgroundColor: "#DCFCE7",
        color: "#166534"
    },

    rejected: {
        backgroundColor: "#FEE2E2",
        color: "#991B1B"
    },

    details: {
        borderTopWidth: 1,
        borderTopColor: "#E5E7EB",
        paddingTop: 10
    },

    detail: {
        fontSize: 14,
        color: "#374151",
        marginBottom: 7
    },

    inputLabel: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#374151",
        marginTop: 12,
        marginBottom: 7
    },

    notesInput: {
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 8,
        padding: 10,
        minHeight: 65,
        textAlignVertical: "top",
        backgroundColor: "#FFFFFF"
    },

    buttonRow: {
        flexDirection: "row",
        marginTop: 12,
        gap: 10
    },

    verifyButton: {
        flex: 1,
        backgroundColor: "#16A34A",
        padding: 12,
        borderRadius: 8,
        alignItems: "center"
    },

    rejectButton: {
        flex: 1,
        backgroundColor: "#DC2626",
        padding: 12,
        borderRadius: 8,
        alignItems: "center"
    },

    buttonText: {
        color: "#FFFFFF",
        fontWeight: "bold",
        fontSize: 15
    },

    verificationInfo: {
        backgroundColor: "#F9FAFB",
        padding: 10,
        borderRadius: 8,
        marginTop: 10
    },

    emptyText: {
        textAlign: "center",
        color: "#6B7280",
        marginTop: 40,
        fontSize: 16
    }
});
