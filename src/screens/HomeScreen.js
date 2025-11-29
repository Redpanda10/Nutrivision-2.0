import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, RefreshControl, StatusBar } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { getDailyTotals, getCurrentDateKey } from '../services/storage';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ProgressRing from '../components/ProgressRing'; // We'll create this next
import MacroBarChart from '../components/MacroBarChart'; // We'll create this next

// --- Constants: Default Nutritional Goals ---
const DEFAULT_GOALS = {
    calories: 2200, // Total daily calories
    protein: 100,  // Grams
    carbs: 250,    // Grams
    fat: 70,       // Grams
};

export default function HomeScreen({ navigation }) {
    const { theme, toggleTheme } = useTheme();
    const [dailyTotals, setDailyTotals] = useState({});
    const [isLoading, setIsLoading] = useState(true);

    // Function to fetch the day's data from local storage
    const fetchDailyData = useCallback(async () => {
        setIsLoading(true);
        const totals = await getDailyTotals(getCurrentDateKey());
        setDailyTotals(totals);
        setIsLoading(false);
    }, []);

    // Load data on component mount and when re-focused
    useEffect(() => {
        fetchDailyData();
        // You would typically add event listeners here to reload data
        // when returning from the logging screen.
    }, [fetchDailyData]);

    // Calculate remaining calories
    const remainingCalories = DEFAULT_GOALS.calories - (dailyTotals.calories || 0);
    const calorieProgress = (dailyTotals.calories || 0) / DEFAULT_GOALS.calories;

    const styles = getStyles(theme);

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle={theme.mode === 'dark' ? 'light-content' : 'dark-content'} />
            <ScrollView
                style={styles.container}
                refreshControl={
                    <RefreshControl refreshing={isLoading} onRefresh={fetchDailyData} tintColor={theme.primary} />
                }
            >
                {/* --- Header & Theme Toggle --- */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Today's Log</Text>
                    <TouchableOpacity onPress={toggleTheme} style={styles.themeToggle}>
                        <Ionicons
                            name={theme.mode === 'dark' ? 'sunny' : 'moon'}
                            size={24}
                            color={theme.text}
                        />
                    </TouchableOpacity>
                </View>

                {/* --- Calorie Visualization --- */}
                <View style={styles.visualizationContainer}>
                    <Text style={styles.dateText}>{getCurrentDateKey()}</Text>
                    <ProgressRing 
                        progress={calorieProgress} 
                        size={180} 
                        strokeWidth={15} 
                        color={theme.primary}
                        backgroundColor={theme.border}
                    >
                        <Text style={styles.ringTotalText}>{dailyTotals.calories || 0}</Text>
                        <Text style={styles.ringSubText}>Total Cals</Text>
                        <Text style={styles.ringRemainingText}>
                            {remainingCalories >= 0 ? `${remainingCalories} left` : `${Math.abs(remainingCalories)} over`}
                        </Text>
                    </ProgressRing>
                </View>

                {/* --- Macronutrient Breakdown --- */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Macronutrient Goals</Text>
                    <MacroBarChart 
                        totals={dailyTotals} 
                        goals={DEFAULT_GOALS} 
                        theme={theme}
                    />
                </View>

                {/* --- Log Entries List (Placeholder) --- */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Recent Meals</Text>
                    {/* In a real app, this would be a map of current day's log entries */}
                    {dailyTotals.calories === 0 && !isLoading ? (
                        <Text style={styles.emptyText}>No meals logged yet. Get started below!</Text>
                    ) : (
                        // Placeholder for log entries (e.g., list of food items)
                        <Text style={styles.placeholderLogText}>
                            {`Currently logged: ${dailyTotals.protein}g Protein, ${dailyTotals.carbs}g Carbs, ${dailyTotals.fat}g Fat`}
                        </Text>
                    )}
                </View>

            </ScrollView>

            {/* --- Floating Action Button (FAB) --- */}
            <LinearGradient
                colors={[theme.secondary, theme.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.fabContainer}
            >
                <TouchableOpacity
                    style={styles.fabButton}
                    // This will eventually navigate to the CameraScreen
                    onPress={() => console.log('NAVIGATE TO CAMERA SCREEN')} 
                    activeOpacity={0.8}
                >
                    <Ionicons name="camera-outline" size={32} color={theme.card} />
                </TouchableOpacity>
            </LinearGradient>
        </SafeAreaView>
    );
}

// --- Dynamic Styling based on Theme ---
const getStyles = (theme) => StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: theme.background,
    },
    container: {
        flex: 1,
        backgroundColor: theme.background,
        paddingHorizontal: 15,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
        marginBottom: 10,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: theme.text,
    },
    themeToggle: {
        padding: 5,
    },
    visualizationContainer: {
        alignItems: 'center',
        paddingVertical: 20,
    },
    dateText: {
        fontSize: 14,
        color: theme.subtext,
        marginBottom: 10,
        fontWeight: '500',
    },
    ringTotalText: {
        fontSize: 40,
        fontWeight: 'bold',
        color: theme.text,
    },
    ringSubText: {
        fontSize: 16,
        color: theme.subtext,
    },
    ringRemainingText: {
        fontSize: 16,
        color: theme.secondary,
        fontWeight: '500',
    },
    card: {
        backgroundColor: theme.card,
        borderRadius: 15,
        padding: 20,
        marginBottom: 15,
        shadowColor: theme.mode === 'dark' ? '#000' : '#d1d9e6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 5,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: theme.text,
        marginBottom: 15,
    },
    emptyText: {
        color: theme.subtext,
        textAlign: 'center',
        paddingVertical: 10,
    },
    placeholderLogText: {
        color: theme.subtext,
        fontSize: 16,
    },
    fabContainer: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        borderRadius: 35,
        width: 70,
        height: 70,
        shadowColor: theme.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    fabButton: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
});