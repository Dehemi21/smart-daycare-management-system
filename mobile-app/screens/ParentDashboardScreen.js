
import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView
} from "react-native";

export default function ParentDashboardScreen({ navigation, route }) {

    // Get login token from ParentLoginScreen
    const token = route?.params?.token;

    const dashboardItems = [
        {
            title: "Attendance History",
            description: "View your child's attendance records",
            screen: "ParentAttendance"
        },
        {
            title: "Daily Activities",
            description: "View your child's daily activities and photos",
            screen: "ParentDailyActivities"
        },
        {
            title: "Pickup Request",
            description: "Submit a request to pick up your child",
            screen: "PickupRequest"
        },
        {
            title: "Authorized Guardians",
            description: "Manage people allowed to pick up your child",
            screen: "AuthorizedGuardian"
        }
    ];

    return (
        <ScrollView style={styles.container}>

            <View style={styles.header}>
                <Text style={styles.logo}>
                    Smart Daycare
                </Text>

                <Text style={styles.welcome}>
                    Welcome, Parent!
                </Text>

                <Text style={styles.subtitle}>
                    Manage your child's daycare information
                </Text>
            </View>

            <Text style={styles.sectionTitle}>
                Parent Dashboard
            </Text>

            {dashboardItems.map((item, index) => (
                <TouchableOpacity
                    key={index}
                    style={styles.card}
                    onPress={() =>
                        navigation.navigate(item.screen, { token })
                    }
                >
                    <Text style={styles.cardTitle}>
                        {item.title}
                    </Text>

                    <Text style={styles.cardDescription}>
                        {item.description}
                    </Text>

                    <Text style={styles.viewMore}>
                        Open
                    </Text>
                </TouchableOpacity>
            ))}

            <TouchableOpacity
                style={styles.logoutButton}
                onPress={() => navigation.navigate("RoleSelection")}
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
