import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert
} from "react-native";

export default function RoleSelectionScreen({ navigation }) {

    return (
        <View style={styles.container}>

            <Text style={styles.logo}>Smart Daycare</Text>

            <Text style={styles.title}>
                Welcome!
            </Text>

            <Text style={styles.subtitle}>
                Select Your Role
            </Text>

            <TouchableOpacity
                style={styles.button}
                onPress={() => navigation.navigate("TeacherLogin")}
            >
                <Text style={styles.buttonText}>
                    Teacher 
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.button}
                onPress={() => navigation.navigate("ParentLogin")}
            >
                <Text style={styles.buttonText}>
                    Parent
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.button}
                onPress={() => navigation.navigate("AdminLogin")}
            >
                <Text style={styles.buttonText}>
                    Admin
                </Text>
            </TouchableOpacity>

            <Text style={styles.footer}>
                Smart Daycare Management System
            </Text>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F1F6FC",
        justifyContent: "center",
        padding: 25
    },

    logo: {
        fontSize: 30,
        fontWeight: "bold",
        color: "#2878B5",
        textAlign: "center",
        marginBottom: 35
    },

    title: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#1E293B",
        textAlign: "center"
    },

    subtitle: {
        fontSize: 17,
        color: "#64748B",
        textAlign: "center",
        marginTop: 10,
        marginBottom: 35
    },

    button: {
        backgroundColor: "#2878B5",
        padding: 18,
        borderRadius: 12,
        marginBottom: 18,
        alignItems: "center",
        elevation: 3
    },

    buttonText: {
        color: "#FFFFFF",
        fontSize: 17,
        fontWeight: "bold"
    },

    footer: {
        textAlign: "center",
        color: "#94A3B8",
        fontSize: 12,
        marginTop: 30
    }

});