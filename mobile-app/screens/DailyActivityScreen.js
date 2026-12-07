
import React, { useEffect, useState } from "react";

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    Image,
    ActivityIndicator
} from "react-native";

import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";

const API_URL = "https://smart-daycare-management-system-production.up.railway.app";

export default function DailyActivityScreen({ navigation, route }) {

    const token = route?.params?.token;

    const [meal, setMeal] = useState("");
    const [nap, setNap] = useState("");
    const [learning, setLearning] = useState("");

    const [mealPhoto, setMealPhoto] = useState(null);
    const [napPhoto, setNapPhoto] = useState(null);
    const [learningPhoto, setLearningPhoto] = useState(null);

    const [children, setChildren] = useState([]);
    const [selectedChild, setSelectedChild] = useState(null);

    const [dropdownVisible, setDropdownVisible] = useState(false);
    const [loadingChildren, setLoadingChildren] = useState(true);
    const [uploading, setUploading] = useState(false);

    // Load children from backend
    useEffect(() => {
        fetchChildren();
    }, []);

    const fetchChildren = async () => {
        try {
            setLoadingChildren(true);

            if (!token) {
                throw new Error("Teacher login token was not found. Please login again.");
            }

            const response = await fetch(
                `${API_URL}/api/children`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load children."
                );
            }

            const childList = data.children || [];

            setChildren(childList);

            console.log("CHILDREN LOADED:", childList);

        } catch (error) {
            console.log("LOAD CHILDREN ERROR:", error);

            Alert.alert(
                "Children Loading Error",
                error.message
            );
        } finally {
            setLoadingChildren(false);
        }
    };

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
                    quality: 0.7,
                });

            if (!result.canceled && result.assets.length > 0) {
                setPhoto(result.assets[0]);
            }

        } catch (error) {
            Alert.alert("Photo Error", error.message);
        }
    };

    // Upload Activity and Photo
    const uploadActivity = async (
        activityType,
        description,
        photo
    ) => {

        const url = `${API_URL}/api/daily-activities/upload`;

        const childId = selectedChild.childId;

        if (photo) {

            console.log("ACTIVITY UPLOAD START:", activityType);
            console.log("SELECTED CHILD ID:", childId);
            console.log("PHOTO SELECTED:", photo.uri);

            const result = await FileSystem.uploadAsync(
                url,
                photo.uri,
                {
                    httpMethod: "POST",

                    uploadType:
                        FileSystem.FileSystemUploadType.MULTIPART,

                    fieldName: "photo",

                    mimeType: photo.mimeType || "image/jpeg",

                    parameters: {
                        childId: String(childId),
                        activityType: activityType,
                        description: description
                    },

                    headers: {
                        "bypass-tunnel-reminder": "true"
                    }
                }
            );

            console.log(
                "ACTIVITY UPLOAD STATUS:",
                activityType,
                result.status
            );

            console.log(
                "ACTIVITY UPLOAD RESPONSE:",
                result.body
            );

            let data = {};

            try {
                data = result.body
                    ? JSON.parse(result.body)
                    : {};
            } catch (error) {
                throw new Error(
                    `Invalid server response (${result.status}).`
                );
            }

            if (result.status < 200 || result.status >= 300) {
                throw new Error(
                    data.message || `Upload failed: ${result.status}`
                );
            }

            return data;

        } else {

            const formData = new FormData();

            formData.append("childId", String(childId));
            formData.append("activityType", activityType);
            formData.append("description", description);

            const response = await fetch(url, {
                method: "POST",

                headers: {
                    "bypass-tunnel-reminder": "true"
                },

                body: formData
            });

            const responseText = await response.text();

            console.log(
                "ACTIVITY UPLOAD STATUS:",
                activityType,
                response.status
            );

            console.log(
                "ACTIVITY UPLOAD RESPONSE:",
                responseText
            );

            let data = {};

            try {
                data = responseText
                    ? JSON.parse(responseText)
                    : {};
            } catch (error) {
                throw new Error(
                    `Invalid server response (${response.status}).`
                );
            }

            if (!response.ok) {
                throw new Error(
                    data.message || "Upload failed."
                );
            }

            return data;
        }
    };

    // Save All Activities
    const handleSave = async () => {

        if (!selectedChild) {
            Alert.alert(
                "Select Child",
                "Please select a child before saving activities."
            );
            return;
        }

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
                `Daily activities uploaded successfully for ${selectedChild.childName}!`
            );

            setMeal("");
            setNap("");
            setLearning("");

            setMealPhoto(null);
            setNapPhoto(null);
            setLearningPhoto(null);

        } catch (error) {

            console.log("DAILY ACTIVITY ERROR:", error);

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
                    source={{ uri: photo.uri }}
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

        <ScrollView
            style={styles.container}
            keyboardShouldPersistTaps="handled"
        >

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

                    {/* Select Child */}

                    <Text style={styles.label}>
                        Select Child
                    </Text>

                    {loadingChildren ? (

                        <View style={styles.loadingContainer}>
                            <ActivityIndicator
                                size="small"
                                color="#2563EB"
                            />

                            <Text style={styles.loadingText}>
                                Loading children...
                            </Text>
                        </View>

                    ) : (

                        <>
                            <TouchableOpacity
                                style={styles.dropdownButton}
                                onPress={() =>
                                    setDropdownVisible(!dropdownVisible)
                                }
                                disabled={uploading}
                            >
                                <Text
                                    style={[
                                        styles.dropdownText,
                                        !selectedChild && styles.placeholderText
                                    ]}
                                >
                                    {selectedChild
                                        ? selectedChild.childName
                                        : "Choose a child"}
                                </Text>

                                <Text style={styles.dropdownArrow}>
                                    {dropdownVisible ? "▲" : "▼"}
                                </Text>
                            </TouchableOpacity>

                            {dropdownVisible && (

                                <View style={styles.dropdownList}>

                                    {children.length === 0 ? (

                                        <Text style={styles.emptyText}>
                                            No children available.
                                        </Text>

                                    ) : (

                                        children.map((child, index) => (

                                            <TouchableOpacity
                                                key={
                                                    child.childId ||
                                                    child._id ||
                                                    index
                                                }
                                                style={styles.dropdownItem}
                                                onPress={() => {
                                                    setSelectedChild(child);
                                                    setDropdownVisible(false);
                                                }}
                                            >
                                                <Text style={styles.childName}>
                                                    {child.childName}
                                                </Text>

                                                {child.classroom && (
                                                    <Text style={styles.classroomText}>
                                                        {child.classroom}
                                                    </Text>
                                                )}

                                            </TouchableOpacity>

                                        ))

                                    )}

                                </View>

                            )}
                        </>
                    )}

                    <View style={styles.separator} />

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
                        disabled={uploading || loadingChildren}
                    >
                        <Text style={styles.buttonText}>
                            {uploading
                                ? "Uploading..."
                                : "Save Activity"}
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

    loadingContainer: {
        flexDirection: "row",
        alignItems: "center",
        padding: 15,
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 9
    },

    loadingText: {
        marginLeft: 10,
        color: "#64748B",
        fontSize: 14
    },

    dropdownButton: {
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 9,
        padding: 14,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#FFFFFF"
    },

    dropdownText: {
        fontSize: 15,
        color: "#334155"
    },

    placeholderText: {
        color: "#94A3B8"
    },

    dropdownArrow: {
        color: "#2563EB",
        fontSize: 14
    },

    dropdownList: {
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 9,
        marginTop: 5,
        overflow: "hidden"
    },

    dropdownItem: {
        padding: 13,
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0",
        backgroundColor: "#FFFFFF"
    },

    childName: {
        fontSize: 15,
        color: "#1E293B",
        fontWeight: "bold"
    },

    classroomText: {
        fontSize: 12,
        color: "#64748B",
        marginTop: 3
    },

    emptyText: {
        padding: 15,
        color: "#64748B",
        textAlign: "center"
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
