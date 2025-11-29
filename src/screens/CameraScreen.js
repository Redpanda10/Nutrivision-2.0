import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import { Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

// Define the component. Navigation is passed by the React Navigation system.
export default function CameraScreen({ navigation }) {
    const { theme } = useTheme();
    const [hasCameraPermission, setHasCameraPermission] = useState(null);
    const [hasGalleryPermission, setHasGalleryPermission] = useState(null);
    const [imageUri, setImageUri] = useState(null); // URI of the captured/selected photo
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const cameraRef = useRef(null);

    // --- Permissions Check ---
    useEffect(() => {
        (async () => {
            // Request Camera Permission
            const cameraStatus = await Camera.requestCameraPermissionsAsync();
            setHasCameraPermission(cameraStatus.status === 'granted');

            // Request Media Library Permission (for gallery access)
            const galleryStatus = await ImagePicker.requestMediaLibraryPermissionsAsync();
            setHasGalleryPermission(galleryStatus.status === 'granted');
        })();
    }, []);

    // --- Core Camera Functions ---

    const takePicture = async () => {
        if (cameraRef.current) {
            const options = { quality: 0.5, base64: true, skipProcessing: true };
            const data = await cameraRef.current.takePictureAsync(options);
            setImageUri(data.uri);
            // Immediately pass the image data for analysis
            handleImageReady(data.base64); 
        }
    };

    const pickImage = async () => {
        if (!hasGalleryPermission) {
            Alert.alert("Permission Denied", "We need access to your photo gallery to pick an image.");
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true, // Allow user to crop/adjust
            aspect: [4, 3],
            quality: 0.5,
            base64: true, // Crucial: get the Base64 string for Clarifai API
        });

        if (!result.canceled) {
            setImageUri(result.assets[0].uri);
            handleImageReady(result.assets[0].base64);
        }
    };

    // --- Image Processing and Navigation ---
    
    const handleImageReady = async (base64Data) => {
        // This is the core logic that connects the camera to the API service
        setIsAnalyzing(true);
        console.log("Image captured/selected. Base64 length:", base64Data.length);
        
        // Navigation placeholder:
        // In the next step, we will replace this console log with:
        // 1. Calling identifyFoodFromImage(base64Data) from api.js
        // 2. Navigating to the NutrientResultScreen with the Base64 data and identified foods.
        
        // For now, simulate a network delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        setIsAnalyzing(false);

        // Once the image is processed, you would typically navigate:
        // navigation.navigate('NutrientResult', { base64: base64Data }); 
        
        Alert.alert(
            "Image Ready", 
            "Image is ready to be sent to API. (Navigating to results screen placeholder)"
        );
        
        // After showing the alert, go back to the home screen for simplicity 
        // until the next component is built.
        navigation.goBack(); 
    };

    // --- Render Logic for Permissions/State ---

    if (hasCameraPermission === null || hasGalleryPermission === null) {
        return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={theme.primary} /></View>;
    }
    if (hasCameraPermission === false) {
        return <Text style={styles.errorText}>Access to camera denied. Please enable it in settings.</Text>;
    }

    const styles = getStyles(theme);

    return (
        <View style={styles.container}>
            {/* If an image is being analyzed, show a loading overlay */}
            {isAnalyzing && (
                <View style={styles.overlay}>
                    <ActivityIndicator size="large" color={theme.card} />
                    <Text style={styles.overlayText}>Analyzing Food...</Text>
                </View>
            )}

            {/* If no image is captured, show the live camera feed */}
            {!imageUri ? (
                <Camera style={styles.camera} ref={cameraRef}>
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity style={styles.galleryButton} onPress={pickImage}>
                            <Ionicons name="images-outline" size={30} color={theme.card} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
                            <View style={styles.innerCaptureButton} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
                            <Ionicons name="close-circle-outline" size={30} color={theme.card} />
                        </TouchableOpacity>
                    </View>
                </Camera>
            ) : (
                // If an image is captured/selected, show the preview
                <View style={styles.imagePreviewContainer}>
                    <Image source={{ uri: imageUri }} style={styles.imagePreview} />
                    <View style={styles.buttonContainerBottom}>
                        <TouchableOpacity style={styles.retakeButton} onPress={() => setImageUri(null)}>
                            <Ionicons name="refresh-outline" size={24} color={theme.text} />
                            <Text style={styles.retakeText}>Retake</Text>
                        </TouchableOpacity>
                        {/* The logic to confirm and send for analysis will be built into handleImageReady */}
                    </View>
                </View>
            )}
        </View>
    );
}

// --- Dynamic Styling based on Theme ---
const getStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    camera: {
        flex: 1,
    },
    buttonContainer: {
        position: 'absolute',
        bottom: 20,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    galleryButton: {
        backgroundColor: 'rgba(0,0,0,0.4)',
        padding: 10,
        borderRadius: 25,
    },
    captureButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: theme.card,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 5,
        borderColor: 'rgba(255,255,255,0.7)',
    },
    innerCaptureButton: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: theme.primary,
    },
    cancelButton: {
        backgroundColor: 'rgba(0,0,0,0.4)',
        padding: 10,
        borderRadius: 25,
    },
    imagePreviewContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    imagePreview: {
        width: '100%',
        height: '100%',
    },
    buttonContainerBottom: {
        position: 'absolute',
        bottom: 40,
        flexDirection: 'row',
        justifyContent: 'center',
        width: '100%',
    },
    retakeButton: {
        backgroundColor: theme.card,
        padding: 15,
        borderRadius: 10,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: theme.text,
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 5,
    },
    retakeText: {
        color: theme.text,
        marginLeft: 5,
        fontWeight: 'bold',
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    overlayText: {
        color: theme.card,
        marginTop: 15,
        fontSize: 18,
    }
});