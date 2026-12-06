
import React, { useState } from "react";

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    Image
} from "react-native";

import * as ImagePicker from "expo-image-picker";
import { File } from "expo-file-system";

const API_URL = "http://192.168.1.200:3000";

export default function DailyActivityScreen({ navigation }) {

    const [meal, setMeal] = useState("");
    const [nap, setNap] = useState("");
    const [learning, setLearning] = useState("");

    const [mealPhoto, setMealPhoto] = useState(null);
    const [napPhoto, setNapPhoto] = useState(null);
    const [learningPhoto, setLearningPhoto] = useState(null);

    const [uploading, setUploading] = useState(false);

    // Select Photo
    const pickImage = async (setPhoto) => {

        try {
            const permission =
                await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permission.granted) {
                Alert.alert(
                    "Permission Required",
                    "Please allow gallery access to select photos."
                );
                return;
            }

            const result =
                await ImagePicker.launchImageLibraryAsync({
                    mediaTypes: ["images"],
                    allowsEditing: true,
                    quality: 0.8,
                });

            if (!result.canceled && result.assets.length > 0) {
                setPhoto(result.assets[0].uri);
            }

        } catch (error) {
            Alert.alert("Photo Error", error.message);
        }
    };

    // Upload Activity and Photo
    const uploadActivity = async (
        activityType,
        description,
        photoUri
    ) => {

        const formData = new FormData();

        formData.append("childId", "1");
        formData.append("activityType", activityType);
        formData.append("description", description);

        if (photoUri) {

            const photoFile = new File(photoUri);

            formData.append("photo", photoFile);
        }

        const response = await fetch(
            `${API_URL}/api/daily-activities/upload`,
            {
                method: "POST",
                body: formData,
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Upload failed"
            );
        }

        return result;
    };

    // Save All Activities
    const handleSave = async () => {

        if (
            !meal.trim() ||
            !nap.trim() ||
            !learning.trim()
        ) {
            Alert.alert(
                "Missing Details",
                "Please enter all activity details."
            );
            return;
        }

        try {

            setUploading(true);

            await uploadActivity(
                "Meal",
                meal,
                mealPhoto
            );

            await uploadActivity(
                "Nap",
                nap,
                napPhoto
            );

            await uploadActivity(
                "Learning",
                learning,
                learningPhoto
            );

            Alert.alert(
                "Success",
                "Daily activities uploaded successfully!"
            );

            setMeal("");
            setNap("");
            setLearning("");

            setMealPhoto(null);
            setNapPhoto(null);
            setLearningPhoto(null);

        } catch (error) {

            Alert.alert(
                "Upload Failed",
                error.message
            );

        } finally {
            setUploading(false);
        }
    };

    // Photo Section
    const renderPhotoSection = (
        title,
        photo,
        setPhoto
    ) => (

        <View style={styles.photoSection}>

            <Text style={styles.label}>
                {title}
            </Text>

            {photo && (
                <Image
                    source={{ uri: photo }}
                    style={styles.preview}
                />
            )}

            <TouchableOpacity
                style={styles.photoButton}
                onPress={() => pickImage(setPhoto)}
                disabled={uploading}
            >
                <Text style={styles.photoButtonText}>
                    {photo ? "Change Photo" : "Add Photo"}
                </Text>
            </TouchableOpacity>

        </View>
    );

    return (

        <ScrollView style={styles.container}>

            <View style={styles.header}>

                <Text style={styles.headerTitle}>
                    Smart Daycare
                </Text>

                <Text style={styles.headerSubtitle}>
                    Teacher Dashboard
                </Text>

            </View>

            <View style={styles.content}>

                <Text style={styles.title}>
                    Daily Activities
                </Text>

                <Text style={styles.subtitle}>
                    Record children's daily activities and photos
                </Text>

                <View style={styles.card}>

                    {/* Meal Details */}

                    <Text style={styles.label}>
                        Meal Details
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Enter meal details"
                        value={meal}
                        onChangeText={setMeal}
                        multiline
                    />

                    {renderPhotoSection(
                        "Meal Photo",
                        mealPhoto,
                        setMealPhoto
                    )}

                    <View style={styles.separator} />

                    {/* Nap Details */}

                    <Text style={styles.label}>
                        Nap Details
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Enter nap details"
                        value={nap}
                        onChangeText={setNap}
                        multiline
                    />

                    {renderPhotoSection(
                        "Nap Time Photo",
                        napPhoto,
                        setNapPhoto
                    )}

                    <View style={styles.separator} />

                    {/* Learning Activity */}

                    <Text style={styles.label}>
                        Learning Activity
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Enter learning activities"
                        value={learning}
                        onChangeText={setLearning}
                        multiline
                    />

                    {renderPhotoSection(
                        "Learning Activity Photo",
                        learningPhoto,
                        setLearningPhoto
                    )}

                    {/* Save Button */}

                    <TouchableOpacity
                        style={[
                            styles.saveButton,
                            uploading && styles.disabledButton
                        ]}
                        onPress={handleSave}
                        disabled={uploading}
                    >
                        <Text style={styles.buttonText}>
                            {uploading ? "Uploading..." : "Save Activity"}
                        </Text>
                    </TouchableOpacity>

                    {/* Back Button */}

                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                        disabled={uploading}
                    >
                        <Text style={styles.backButtonText}>
                            Back to Dashboard
                        </Text>
                    </TouchableOpacity>

                </View>

            </View>

        </ScrollView>
    );
}

// Styles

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
        color: "#1E293B"
    },

    subtitle: {
        fontSize: 14,
        color: "#64748B",
        marginTop: 6,
        marginBottom: 20
    },

    card: {
        backgroundColor: "#FFFFFF",
        padding: 20,
        borderRadius: 15,
        elevation: 3
    },

    label: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#334155",
        marginBottom: 8,
        marginTop: 10
    },

    input: {
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 9,
        padding: 12,
        fontSize: 15,
        minHeight: 50,
        textAlignVertical: "top",
        marginBottom: 10
    },

    photoSection: {
        marginTop: 5,
        marginBottom: 15
    },

    preview: {
        width: "100%",
        height: 180,
        borderRadius: 10,
        marginBottom: 10,
        resizeMode: "cover"
    },

    photoButton: {
        backgroundColor: "#DBEAFE",
        padding: 12,
        borderRadius: 9,
        alignItems: "center"
    },

    photoButtonText: {
        color: "#1D4ED8",
        fontWeight: "bold",
        fontSize: 14
    },

    separator: {
        height: 1,
        backgroundColor: "#E2E8F0",
        marginVertical: 15
    },

    saveButton: {
        backgroundColor: "#2563EB",
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 15
    },

    disabledButton: {
        opacity: 0.6
    },

    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold"
    },

    backButton: {
        backgroundColor: "#E2E8F0",
        padding: 14,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 12
    },

    backButtonText: {
        color: "#334155",
        fontSize: 15,
        fontWeight: "bold"
    }

});
