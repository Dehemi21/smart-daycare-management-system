
import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert
} from "react-native";

export default function AdminDashboardScreen({ navigation, route }) {

    const admin = route.params?.admin;
    const token = route.params?.token;

    const menuItems = [
        {
            title: "Attendance Overview",
            description: "View and manage children's attendance",
            screen: "AdminAttendance"
        },
        {
            title: "Child Records",
            description: "Manage daycare children's information",
            screen: "ChildRecord"
        },
        {
            title: "Staff Records",
            description: "Manage daycare staff details",
            screen: "StaffRecord"
        },
        {
            title: "Staff Scheduling",
            description: "Manage staff working schedules",
            screen: "StaffScheduling"
        },
        {
            title: "Payment Management",
            description: "Manage teacher salaries and parent daycare fees",
            screen: "PaymentManagement"
        }
    ];

    const handleLogout = () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                {
                    text: "Cancel",
                    style: "cancel"
                },
                {
                    text: "Logout",
                    onPress: () => navigation.replace("RoleSelection")
                }
            ]
        );
    };

    return (
        <ScrollView style={styles.container}>

            <View style={styles.header}>
                <Text style={styles.logo}>Smart Daycare</Text>

                <Text style={styles.heading}>
                    Admin Dashboard
                </Text>

                <Text style={styles.welcome}>
                    Welcome, {admin?.fullName || "Administrator"}!
                </Text>
            </View>

            <Text style={styles.sectionTitle}>
                Management Services
            </Text>

            {menuItems.map((item, index) => (
                <TouchableOpacity
                    key={index}
                    style={styles.card}
                    onPress={() => navigation.navigate(item.screen, {
                        token: token,
                        admin: admin,
                        role: "admin"
                    })}
                >
                    <Text style={styles.cardTitle}>
                        {item.title}
                    </Text>

                    <Text style={styles.cardDescription}>
                        {item.description}
                    </Text>

                    <Text style={styles.openText}>
                        →
                    </Text>
                </TouchableOpacity>
            ))}

            <TouchableOpacity
                style={styles.logoutButton}
                onPress={handleLogout}
            >
                <Text style={styles.logoutText}>
                    Logout
                </Text>
            </TouchableOpacity>

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F1F6FC",
        padding: 20
    },

    header: {
        backgroundColor: "#2878B5",
        padding: 25,
        borderRadius: 16,
        marginTop: 35,
        marginBottom: 25
    },

    logo: {
        fontSize: 17,
        color: "#DCEEFF",
        fontWeight: "600"
    },

    heading: {
        fontSize: 26,
        fontWeight: "bold",
        color: "#FFFFFF",
        marginTop: 15
    },

    welcome: {
        fontSize: 15,
        color: "#FFFFFF",
        marginTop: 8
    },

    sectionTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#173B68",
        marginBottom: 15
    },

    card: {
        backgroundColor: "#FFFFFF",
        padding: 20,
        borderRadius: 13,
        marginBottom: 15,
        elevation: 3
    },

    cardTitle: {
        fontSize: 17,
        fontWeight: "bold",
        color: "#173B68"
    },

    cardDescription: {
        fontSize: 13,
        color: "#64748B",
        marginTop: 7
    },

    openText: {
        color: "#2878B5",
        fontWeight: "bold",
        marginTop: 12,
        textAlign: "right"
    },

    logoutButton: {
        backgroundColor: "#DC3545",
        padding: 16,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 10,
        marginBottom: 35
    },

    logoutText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold"
    }

});
