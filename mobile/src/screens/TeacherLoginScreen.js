import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator
} from "react-native";

export default function TeacherLoginScreen({ navigation }) {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {

        if (!email.trim() || !password.trim()) {
            Alert.alert(
                "Missing Details",
                "Please enter your email and password."
            );
            return;
        }

        try {
            setLoading(true);

            // Backend authentication will be connected here.
            Alert.alert(
                "Login",
                "Login API connection is not configured yet."
            );

        } catch (error) {
            Alert.alert(
                "Login Failed",
                "Unable to login. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>

            <View style={styles.header}>
                <Text style={styles.logo}>Smart Daycare</Text>

                <Text style={styles.subtitle}>
                    Teacher & Caregiver Portal
                </Text>
            </View>

            <View style={styles.card}>

                <Text style={styles.title}>
                    Welcome Back!
                </Text>

                <Text style={styles.description}>
                    Sign in to manage your daycare activities.
                </Text>

                <Text style={styles.label}>
                    Email Address
                </Text>

                <TextInput
                    style={styles.input}
                    placeholder="Enter your email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                <Text style={styles.label}>
                    Password
                </Text>

                <TextInput
                    style={styles.input}
                    placeholder="Enter your password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                <TouchableOpacity
                    style={styles.loginButton}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.loginButtonText}>
                            Login
                        </Text>
                    )}
                </TouchableOpacity>

                <Text style={styles.footer}>
                    Smart Daycare Management System
                </Text>

            </View>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F1F6FC",
        justifyContent: "center",
        padding: 22
    },

    header: {
        alignItems: "center",
        marginBottom: 30
    },

    logo: {
        fontSize: 30,
        fontWeight: "bold",
        color: "#2878B5"
    },

    subtitle: {
        fontSize: 15,
        color: "#64748B",
        marginTop: 8
    },

    card: {
        backgroundColor: "#FFFFFF",
        padding: 25,
        borderRadius: 16,
        elevation: 5
    },

    title: {
        fontSize: 25,
        fontWeight: "bold",
        color: "#1E293B",
        marginBottom: 8
    },

    description: {
        color: "#64748B",
        marginBottom: 25,
        lineHeight: 21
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
        fontSize: 15,
        marginBottom: 20,
        backgroundColor: "#FFFFFF"
    },

    loginButton: {
        backgroundColor: "#2878B5",
        padding: 15,
        borderRadius: 9,
        alignItems: "center",
        marginTop: 5
    },

    loginButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold"
    },

    footer: {
        textAlign: "center",
        color: "#94A3B8",
        fontSize: 12,
        marginTop: 25
    }

});