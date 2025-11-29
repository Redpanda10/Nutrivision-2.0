import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { identifyFoodFromImage, getNutrientsPer100g } from '../services/api';
import { calculateTotalNutrients } from '../utils/calculations';
import { addLogEntry } from '../services/storage';
import { Ionicons } from '@expo/vector-icons';

// Placeholder for navigation parameters (in a real app, this would use route.params)
export default function NutrientResultScreen({ navigation, route }) {
    // const { base64 } = route.params; 
    const base64 = 'placeholder_base64_image_data'; // Using placeholder for execution environment

    const { theme } = useTheme();
    const [identifiedFoods, setIdentifiedFoods] = useState([]);
    const [selectedFood, setSelectedFood] = useState(null);
    const [servingWeight, setServingWeight] = useState('100'); // Default to 100 grams
    const [calculatedNutrients, setCalculatedNutrients] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const styles = getStyles(theme);

    // --- 1. CORE LOGIC: API Calls and Data Fetching ---
    const processImageAndFetchData = useCallback(async (base64Data) => {
        setIsLoading(true);
        setSelectedFood(null);
        setCalculatedNutrients(null);
        
        try {
            // A. Identify the food items from the image (Clarifai)
            const recognizedItems = await identifyFoodFromImage(base64Data);

            if (recognizedItems.length === 0) {
                Alert.alert("No Food Found", "Could not clearly identify any food items. Please try again.");
                navigation.goBack();
                return;
            }

            setIdentifiedFoods(recognizedItems);
            // Automatically select the top result for the user
            setSelectedFood(recognizedItems[0]);

        } catch (error) {
            Alert.alert("Processing Error", "Failed to communicate with the recognition API.");
            navigation.goBack();
        } finally {
            setIsLoading(false);
        }
    }, [navigation]);

    // --- 2. Effect to fetch nutrient details when a food is selected ---
    useEffect(() => {
        const fetchNutrients = async () => {
            if (!selectedFood) return;
            setIsLoading(true);

            // B. Fetch detailed nutrient data (USDA)
            const nutrientsPer100g = await getNutrientsPer100g(selectedFood);

            if (nutrientsPer100g) {
                // C. Calculate total nutrients based on default 100g weight
                const initialTotals = calculateTotalNutrients(nutrientsPer100g, parseFloat(servingWeight));
                setCalculatedNutrients({ 
                    ...initialTotals,
                    baseData: nutrientsPer100g // Store the 100g base for easy recalculation
                });
            } else {
                setCalculatedNutrients(null);
                Alert.alert("Data Missing", `Could not find nutrient details for "${selectedFood}".`);
            }
            setIsLoading(false);
        };
        fetchNutrients();
    }, [selectedFood]);


    // --- 3. Recalculate nutrients when serving weight changes ---
    const handleWeightChange = (text) => {
        const newWeight = parseFloat(text);
        setServingWeight(text);

        if (calculatedNutrients && !isNaN(newWeight) && newWeight > 0) {
            const baseData = calculatedNutrients.baseData;
            const newTotals = calculateTotalNutrients(baseData, newWeight);
            setCalculatedNutrients({ ...newTotals, baseData: baseData });
        }
    };

    // --- 4. Final Logging Action ---
    const handleAddToStreak = async () => {
        if (!calculatedNutrients || isSaving) return;

        setIsSaving(true);
        const logEntry = {
            foodName: selectedFood,
            weight: parseFloat(servingWeight),
            nutrients: {
                calories: calculatedNutrients.calories,
                protein: calculatedNutrients.protein,
                carbs: calculatedNutrients.carbs,
                fat: calculatedNutrients.fat,
                // Add other nutrients here
            },
        };

        await addLogEntry(logEntry); // Save to AsyncStorage
        
        Alert.alert("Success!", `${selectedFood} logged successfully.`);
        setIsSaving(false);
        
        // Go back to the Home screen to show updated totals
        navigation.popToTop(); 
    };

    // --- Component Mount ---
    useEffect(() => {
        if (base64) {
            // Start the entire processing workflow
            processImageAndFetchData(base64);
        } else {
            Alert.alert("Error", "No image data provided.");
            navigation.goBack();
        }
    }, [base64, navigation, processImageAndFetchData]);


    // --- Render Loading State ---
    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text style={styles.loadingText}>Identifying and fetching data...</Text>
            </View>
        );
    }

    // --- Render Main Content ---
    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView style={styles.container}>
                <Text style={styles.headerTitle}>Confirm Meal & Serving</Text>

                {/* A. Food Selection Card */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Identified Food:</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.foodChipsContainer}>
                        {identifiedFoods.map((food, index) => (
                            <TouchableOpacity
                                key={index}
                                style={[
                                    styles.foodChip,
                                    selectedFood === food && styles.foodChipSelected,
                                ]}
                                onPress={() => setSelectedFood(food)}
                            >
                                <Text style={[
                                    styles.foodChipText,
                                    selectedFood === food ? { color: theme.card } : { color: theme.text }
                                ]}>
                                    {food}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* B. Serving Size Input */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Serving Size (Grams):</Text>
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            onChangeText={handleWeightChange}
                            value={servingWeight}
                            keyboardType="numeric"
                            placeholder="Enter weight in grams"
                            placeholderTextColor={theme.subtext}
                        />
                        <Text style={styles.unitText}>grams (g)</Text>
                    </View>
                </View>

                {/* C. Calculated Nutrients Display */}
                {calculatedNutrients ? (
                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>Calculated Nutrients:</Text>
                        <View style={styles.macroGrid}>
                            <NutrientBox label="Calories" value={calculatedNutrients.calories} unit="kcal" color={theme.primary} />
                            <NutrientBox label="Protein" value={calculatedNutrients.protein} unit="g" color={theme.secondary} />
                            <NutrientBox label="Carbs" value={calculatedNutrients.carbs} unit="g" color={theme.danger} />
                            <NutrientBox label="Fat" value={calculatedNutrients.fat} unit="g" color={theme.subtext} />
                        </View>
                    </View>
                ) : (
                    <Text style={styles.noDataText}>Select a food to calculate nutrients.</Text>
                )}
            </ScrollView>

            {/* D. Bottom Action Button */}
            <View style={styles.bottomBar}>
                <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={styles.logButton} 
                    onPress={handleAddToStreak}
                    disabled={!calculatedNutrients || isSaving}
                >
                    {isSaving ? (
                        <ActivityIndicator color={theme.card} />
                    ) : (
                        <Text style={styles.logButtonText}>Add to Daily Streak</Text>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}


// --- Helper Component for Nutrient Boxes ---
const NutrientBox = ({ label, value, unit, color }) => {
    const { theme } = useTheme();
    const boxStyles = getStyles(theme);

    return (
        <View style={[boxStyles.nutrientBox, { borderColor: color + '40' }]}>
            <Text style={[boxStyles.nutrientValue, { color: color }]}>{value || '0'}</Text>
            <Text style={boxStyles.nutrientLabel}>{label} ({unit})</Text>
        </View>
    );
};


// --- Dynamic Styling based on Theme ---
const getStyles = (theme) => StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: theme.background },
    container: { flex: 1, padding: 15 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background },
    loadingText: { color: theme.text, marginTop: 15, fontSize: 18 },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: theme.text, marginBottom: 15 },
    card: {
        backgroundColor: theme.card,
        borderRadius: 15,
        padding: 15,
        marginBottom: 15,
        shadowColor: theme.mode === 'dark' ? '#000' : '#d1d9e6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 5,
    },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: theme.text, marginBottom: 10 },
    
    // Food Chips
    foodChipsContainer: { paddingVertical: 5 },
    foodChip: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: theme.border,
        marginRight: 8,
    },
    foodChipSelected: {
        backgroundColor: theme.primary,
        shadowOpacity: 0.2,
        shadowRadius: 3,
    },
    foodChipText: { fontSize: 14, fontWeight: '500' },

    // Input
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
        paddingBottom: 5,
    },
    input: {
        flex: 1,
        fontSize: 32,
        fontWeight: 'bold',
        color: theme.text,
        padding: 0,
    },
    unitText: {
        fontSize: 18,
        color: theme.subtext,
        marginLeft: 10,
    },

    // Nutrient Grid
    macroGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    nutrientBox: {
        width: '48%',
        borderWidth: 1,
        borderRadius: 10,
        padding: 10,
        marginBottom: 10,
    },
    nutrientValue: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    nutrientLabel: {
        fontSize: 14,
        color: theme.subtext,
        marginTop: 5,
    },
    noDataText: {
        textAlign: 'center',
        padding: 20,
        color: theme.subtext,
    },

    // Bottom Bar
    bottomBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 15,
        borderTopWidth: 1,
        borderTopColor: theme.border,
        backgroundColor: theme.card,
    },
    cancelButton: {
        flex: 1,
        padding: 15,
        borderRadius: 10,
        marginRight: 10,
        backgroundColor: theme.border,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: theme.text,
        fontWeight: 'bold',
    },
    logButton: {
        flex: 2,
        padding: 15,
        borderRadius: 10,
        backgroundColor: theme.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logButtonText: {
        color: theme.card,
        fontWeight: 'bold',
    },
});