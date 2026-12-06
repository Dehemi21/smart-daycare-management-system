
import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView
} from "react-native";

export default function TeacherDashboardScreen({ navigation, route }) {

    const token = route.params?.token;
    const teacher = route.params?.teacher;

    const dashboardItems = [
        {
            title: "Child Records",
            description: "View children's information",
            screen: "ChildRecord"
        },
        {
            title: "Attendance",
            description: "Mark and manage child attendance",
            screen: "TeacherAttendance"
        },
        {
            title: "Daily Activities",
            description: "Manage children's daily activities",
            screen: "DailyActivity"
        },
        {
            title: "Child Health Records",
            description: "View children's health information",
            screen: "ChildHealth"
        },
        {
            title: "Pickup Verification",
            description: "Verify child pickup requests",
            screen: "PickupVerification"
        }
    ];

    return (
        <ScrollView style={styles.container}>

            <View style={styles.header}>
                <Text style={styles.logo}>Smart Daycare</Text>

                <Text style={styles.welcome}>
                    Welcome, {teacher?.name || teacher?.fullName || "Teacher"}!
                </Text>

                <Text style={styles.subtitle}>
                    Manage your daycare activities
                </Text>
            </View>

            <Text style={styles.sectionTitle}>
                Teacher Dashboard
            </Text>

            {dashboardItems.map((item, index) => (
                <TouchableOpacity
                    key={index}
                    style={styles.card}
                    onPress={() =>
                        navigation.navigate(item.screen, {
                            token: token,
                            teacher: teacher,
                            role: "teacher"
                        })
                    }
                >
                    <Text style={styles.cardTitle}>
                        {item.title}
                    </Text>

                    <Text style={styles.cardDescription}>
                        {item.description}
                    </Text>

                    <Text style={styles.viewMore}>
                        Open →
                    </Text>
                </TouchableOpacity>
            ))}

            <TouchableOpacity
                style={styles.logoutButton}
                onPress={() => navigation.replace("RoleSelection")}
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
        backgroundColor: "#F1F6FC"
    },

    header: {
        backgroundColor: "#2878B5",
        padding: 25,
        paddingTop: 55,
        paddingBottom: 35,
        borderBottomLeftRadius: 25,
        borderBottomRightRadius: 25
    },

    logo: {
        color: "#FFFFFF",
        fontSize: 25,
        fontWeight: "bold"
    },

    welcome: {
        color: "#FFFFFF",
        fontSize: 23,
        fontWeight: "bold",
        marginTop: 25
    },

    subtitle: {
        color: "#E0F2FE",
        fontSize: 14,
        marginTop: 8
    },

    sectionTitle: {
        fontSize: 21,
        fontWeight: "bold",
        color: "#1E293B",
        margin: 20
    },

    card: {
        backgroundColor: "#FFFFFF",
        marginHorizontal: 20,
        marginBottom: 15,
        padding: 20,
        borderRadius: 13,
        elevation: 3
    },

    cardTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#2878B5"
    },

    cardDescription: {
        color: "#64748B",
        marginTop: 8,
        fontSize: 14
    },

    viewMore: {
        color: "#2878B5",
        fontWeight: "bold",
        textAlign: "right",
        marginTop: 12
    },

    logoutButton: {
        backgroundColor: "#DC2626",
        margin: 20,
        padding: 15,
        borderRadius: 10,
        alignItems: "center"
    },

    logoutText: {
        color: "#FFFFFF",
        fontWeight: "bold",
        fontSize: 16
    }

});
