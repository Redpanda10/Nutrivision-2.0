import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// Custom component to display Macronutrient progress bars
export default function MacroBarChart({ totals, goals, theme }) {
    const macros = [
        { name: 'Protein', key: 'protein', color: theme.secondary },
        { name: 'Carbs', key: 'carbs', color: theme.primary },
        { name: 'Fat', key: 'fat', color: theme.danger },
    ];
    
    const styles = getMacroStyles(theme);

    return (
        <View>
            {macros.map(macro => {
                const total = totals[macro.key] || 0;
                const goal = goals[macro.key] || 1;
                const progress = Math.min(1, total / goal); // Cap progress at 100%

                return (
                    <View key={macro.key} style={styles.macroRow}>
                        <Text style={[styles.macroName, { color: theme.text }]}>{macro.name}</Text>
                        
                        {/* Progress Bar Container */}
                        <View style={styles.progressBarContainer}>
                            <View style={[
                                styles.progressBar, 
                                { 
                                    width: `${progress * 100}%`, 
                                    backgroundColor: macro.color 
                                }
                            ]} />
                        </View>

                        <Text style={[styles.macroValue, { color: theme.subtext }]}>
                            {`${total} / ${goal}g`}
                        </Text>
                    </View>
                );
            })}
        </View>
    );
}

const getMacroStyles = (theme) => StyleSheet.create({
    macroRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 8,
    },
    macroName: {
        fontSize: 16,
        fontWeight: '500',
        width: 60, // Fixed width for alignment
    },
    progressBarContainer: {
        flex: 1,
        height: 10,
        backgroundColor: theme.border,
        borderRadius: 5,
        marginHorizontal: 15,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        borderRadius: 5,
    },
    macroValue: {
        fontSize: 14,
        width: 75, // Fixed width for alignment
        textAlign: 'right',
    },
});