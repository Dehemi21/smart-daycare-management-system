
import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ScrollView,
    ActivityIndicator
} from "react-native";

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";

export default function ParentRegisterScreen({ navigation }) {
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
            Alert.alert("Missing Details", "Please fill in all fields.");
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            Alert.alert("Invalid Email", "Please enter a valid email address.");
            return;
        }

        const strongPassword =
            password.length >= 8 &&
            /[A-Z]/.test(password) &&
            /[a-z]/.test(password) &&
            /[0-9]/.test(password) &&
            /[^A-Za-z0-9]/.test(password);

        if (!strongPassword) {
            Alert.alert(
                "Weak Password",
                "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character."
            );
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert("Password Mismatch", "Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/api/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    fullName: fullName.trim(),
                    email: email.trim().toLowerCase(),
                    password
                })
            });

            const result = await response.json();

            if (!response.ok) {
                Alert.alert("Registration Failed", result.message || "Please try again.");
                return;
            }

            Alert.alert(
                "Registration Successful",
                "Your parent account has been created. Please login.",
                [
                    {
                        text: "OK",
                        onPress: () => navigation.replace("ParentLogin", {
                            registeredEmail: email.trim().toLowerCase()
                        })
                    }
                ]
            );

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
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>Smart Daycare</Text>
            <Text style={styles.subtitle}>Parent Registration</Text>

            <TextInput
                style={styles.input}
                placeholder="Full Name"
                value={fullName}
                onChangeText={setFullName}
            />

            <TextInput
                style={styles.input}
                placeholder="Email Address"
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

            <TextInput
                style={styles.input}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
            />

            <Text style={styles.passwordHint}>
                Password: 8+ characters, uppercase, lowercase, number and special character.
            </Text>

            <TouchableOpacity
                style={styles.registerButton}
                onPress={handleRegister}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                ) : (
                    <Text style={styles.buttonText}>Create Account</Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Text style={styles.backText}>Back to Login</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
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
        fontSize: 21,
        fontWeight: "bold",
        textAlign: "center",
        marginTop: 10,
        marginBottom: 30,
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
    passwordHint: {
        color: "#64748B",
        fontSize: 12,
        marginBottom: 15
    },
    registerButton: {
        backgroundColor: "#2563EB",
        padding: 15,
        borderRadius: 9,
        alignItems: "center",
        marginTop: 5
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold"
    },
    backButton: {
        padding: 15,
        alignItems: "center"
    },
    backText: {
        color: "#2563EB",
        fontWeight: "bold"
    }
});
