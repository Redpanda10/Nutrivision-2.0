import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import CameraScreen from '../screens/CameraScreen';
import NutrientResultScreen from '../screens/NutrientResultScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
    return (
        <Stack.Navigator 
            initialRouteName="Home"
            screenOptions={{
                headerShown: false, // We use custom headers in each screen
            }}
        >
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Camera" component={CameraScreen} />
            <Stack.Screen name="NutrientResult" component={NutrientResultScreen} />
        </Stack.Navigator>
    );
}