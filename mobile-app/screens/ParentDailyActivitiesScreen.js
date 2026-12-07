
import React, { useState, useCallback } from "react";
import {
    View,
    Text,
    Image,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
    Alert
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";//"https://smart-daycare-management-system-production.up.railway.app";

export default function ParentDailyActivitiesScreen({ navigation, route }) {

    // Get Parent login token
    const token = route?.params?.token;

    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadActivities = useCallback(async () => {

        if (!token) {
            setActivities([]);
            setLoading(false);

            Alert.alert(
                "Login Required",
                "Parent login token is missing. Please login again."
            );

            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                `${API_URL}/api/daily-activities/parent`,
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to load activities"
                );
            }

            setActivities(result.activities || []);

        } catch (error) {
            console.log("Activity loading error:", error);

            Alert.alert(
                "Error",
                error.message || "Could not load daily activities. Please try again."
            );

        } finally {
            setLoading(false);
        }

    }, [token]);

    useFocusEffect(
        useCallback(() => {
            loadActivities();
        }, [loadActivities])
    );

    return (
        <ScrollView style={styles.container}>

            <View style={styles.header}>
                <Text style={styles.headerTitle}>
                    Smart Daycare
                </Text>

                <Text style={styles.headerSubtitle}>
                    Daily Activities
                </Text>
            </View>

            <View style={styles.content}>

                <Text style={styles.title}>
                    My Child's Activities
                </Text>

                <Text style={styles.subtitle}>
                    View your child's daily activities and photos
                </Text>

                <TouchableOpacity
                    style={styles.refreshButton}
                    onPress={loadActivities}
                    disabled={loading}
                >
                    <Text style={styles.refreshText}>
                        Refresh Activities
                    </Text>
                </TouchableOpacity>

                {loading ? (
                    <ActivityIndicator
                        size="large"
                        color="#2563EB"
                    />
                ) : activities.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyText}>
                            No daily activities available yet.
                        </Text>
                    </View>
                ) : (
                    activities.map((item, index) => (
                        <View
                            key={item.id || index}
                            style={styles.card}
                        >

                            <Text style={styles.activityType}>
                                {item.activityType}
                            </Text>

                            <Text style={styles.description}>
                                {item.description}
                            </Text>

                            {item.photo && (
                                <Image
                                    source={{
                                        uri: item.photo.startsWith("http")
                                            ? item.photo
                                            : `${API_URL}${item.photo}`
                                    }}
                                    style={styles.photo}
                                />
                            )}

                            <Text style={styles.date}>
                                {item.createdAt
                                    ? new Date(item.createdAt).toLocaleString()
                                    : ""}
                            </Text>

                        </View>
                    ))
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
        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F3F6FB"
    },

    header: {
        backgroundColor: "#2563EB",
        padding: 22,
        paddingTop: 45
    },

    headerTitle: {
        color: "#FFFFFF",
        fontSize: 23,
        fontWeight: "bold"
    },

    headerSubtitle: {
        color: "#DBEAFE",
        fontSize: 14,
        marginTop: 5
    },

    content: {
        padding: 20
    },

    title: {
        fontSize: 25,
        fontWeight: "bold",
        color: "#1E293B",
        marginTop: 15
    },

    subtitle: {
        color: "#64748B",
        marginTop: 6,
        marginBottom: 15
    },

    refreshButton: {
        backgroundColor: "#DBEAFE",
        padding: 12,
        borderRadius: 9,
        alignItems: "center",
        marginBottom: 18
    },

    refreshText: {
        color: "#1D4ED8",
        fontWeight: "bold"
    },

    card: {
        backgroundColor: "#FFFFFF",
        padding: 18,
        borderRadius: 12,
        marginBottom: 15,
        elevation: 3
    },

    activityType: {
        fontSize: 19,
        fontWeight: "bold",
        color: "#2563EB",
        marginBottom: 10
    },

    description: {
        fontSize: 15,
        color: "#334155",
        marginBottom: 12
    },

    photo: {
        width: "100%",
        height: 190,
        borderRadius: 10,
        resizeMode: "cover"
    },

    date: {
        color: "#64748B",
        fontSize: 12,
        marginTop: 12
    },

    emptyCard: {
        backgroundColor: "#FFFFFF",
        padding: 20,
        borderRadius: 12,
        alignItems: "center",
        marginBottom: 15
    },

    emptyText: {
        color: "#64748B",
        fontSize: 14
    },

    backButton: {
        backgroundColor: "#2878B5",
        padding: 14,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 15,
        marginBottom: 25
    },

    backButtonText: {
        color: "#FFFFFF",
        fontWeight: "bold",
        fontSize: 15
    }

});
