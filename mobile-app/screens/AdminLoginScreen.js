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

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";

export default function AdminLoginScreen({ navigation }) {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {

        if (!email.trim() || !password) {
            Alert.alert(
                "Missing Details",
                "Please enter your email and password."
            );
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                `${API_URL}/api/auth/admin/login`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email.trim(),
                        password: password
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                Alert.alert(
                    "Login Failed",
                    result.message || "Invalid email or password."
                );
                return;
            }

            Alert.alert(
                "Success",
                "Admin login successful!"
            );

            navigation.replace("AdminDashboard", {
                token: result.token,
                admin: result.admin
            });

        } catch (error) {

            console.error("Admin login error:", error);

            Alert.alert(
                "Connection Error",
                "Could not connect to the backend. Please check your internet connection and backend server."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>

            <Text style={styles.logo}>
                Smart Daycare
            </Text>

            <View style={styles.card}>

                <Text style={styles.title}>
                    Admin Login
                </Text>

                <Text style={styles.description}>
                    Sign in to manage daycare operations.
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
                    style={[
                        styles.loginButton,
                        loading && styles.disabledButton
                    ]}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.buttonText}>
                            Login
                        </Text>
                    )}
                </TouchableOpacity>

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

    logo: {
        fontSize: 30,
        fontWeight: "bold",
        color: "#2878B5",
        textAlign: "center",
        marginBottom: 30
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
        marginBottom: 10
    },

    description: {
        color: "#64748B",
        marginBottom: 25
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
        fontSize: 15
    },

    loginButton: {
        backgroundColor: "#2878B5",
        padding: 15,
        borderRadius: 9,
        alignItems: "center"
    },

    disabledButton: {
        opacity: 0.6
    },

    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold"
    }

});