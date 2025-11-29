import React, { createContext, useState, useMemo, useContext } from 'react';
import { useColorScheme } from 'react-native';

// --- Define Themes ---
const colors = {
    primary: '#1abc9c', // Teal/Green for results and accents
    secondary: '#3498db', // Blue for buttons/actions
    danger: '#e74c3c', // Red for warnings/delete
};

const lightTheme = {
    mode: 'light',
    background: '#f8f9fa',
    card: '#ffffff',
    text: '#2c3e50',
    subtext: '#7f8c8d',
    primary: colors.primary,
    secondary: colors.secondary,
    border: '#ecf0f1',
};

const darkTheme = {
    mode: 'dark',
    background: '#1c2128',
    card: '#2d333b',
    text: '#ecf0f1',
    subtext: '#95a5a6',
    primary: colors.primary,
    secondary: colors.secondary,
    border: '#3c424a',
};

// --- Context Setup ---
export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    // Get the system preference
    const colorScheme = useColorScheme();
    const [themeMode, setThemeMode] = useState(colorScheme); // 'light' or 'dark'

    // Memoize the current theme object
    const theme = useMemo(() => {
        return themeMode === 'dark' ? darkTheme : lightTheme;
    }, [themeMode]);

    // Function to manually switch the theme (used by a toggle button)
    const toggleTheme = () => {
        setThemeMode(prevMode => (prevMode === 'light' ? 'dark' : 'light'));
    };

    return (
        <ThemeContext.Provider value={{ theme, themeMode, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

// Hook for easy consumption
export const useTheme = () => useContext(ThemeContext);