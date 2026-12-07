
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

export default function ParentLoginScreen({ navigation, route }) {
    const [email, setEmail] = useState(
        route?.params?.registeredEmail || ""
    );
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email.trim() || !password) {
            Alert.alert("Missing Details", "Please enter email and password.");
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            Alert.alert("Invalid Email", "Please enter a valid email address.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email.trim().toLowerCase(),
                    password
                })
            });

            const result = await response.json();

            if (!response.ok) {
                Alert.alert(
                    "Login Failed",
                    result.message || "Invalid email or password."
                );
                return;
            }

            Alert.alert("Success", "Parent login successful!");

            navigation.replace("ParentDashboard", {
                token: result.token,
                parent: result.parent
            });

        } catch (error) {
            Alert.alert(
                "Connection Error",
                "Cannot connect to the backend. Please check your connection."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Smart Daycare</Text>
            <Text style={styles.subtitle}>Parent Login</Text>

            <TextInput
                style={styles.input}
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
            />

            <TextInput
                style={styles.input}
                placeholder="Password"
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
                    <Text style={styles.buttonText}>Login</Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.registerButton}
                onPress={() => navigation.navigate("ParentRegister")}
            >
                <Text style={styles.registerText}>
                    Create New Parent Account
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        padding: 25,
        backgroundColor: "#F3F6FB"
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#2563EB",
        textAlign: "center"
    },
    subtitle: {
        fontSize: 20,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 30,
        marginTop: 10,
        color: "#334155"
    },
    input: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CBD5E1",
        padding: 14,
        marginBottom: 15,
        borderRadius: 9,
        fontSize: 15
    },
    loginButton: {
        backgroundColor: "#2563EB",
        padding: 15,
        borderRadius: 9,
        alignItems: "center",
        marginTop: 10
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold"
    },
    registerButton: {
        padding: 16,
        alignItems: "center"
    },
    registerText: {
        color: "#2563EB",
        fontWeight: "bold",
        fontSize: 15
    }
});
