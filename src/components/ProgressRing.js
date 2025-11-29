import React from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

// Custom component to display progress in a circle (Calorie Progress)
export default function ProgressRing({ progress, size, strokeWidth, color, backgroundColor, children }) {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    // Ensure progress is between 0 and 1
    const normalizedProgress = Math.min(1, Math.max(0, progress));
    const strokeDashoffset = circumference - (normalizedProgress * circumference);

    return (
        <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
            <Svg width={size} height={size}>
                {/* Background Ring */}
                <Circle
                    stroke={backgroundColor}
                    fill="none"
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    strokeWidth={strokeWidth}
                />
                {/* Foreground Progress Arc */}
                <Circle
                    stroke={color}
                    fill="none"
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    // Rotate the circle to start from the top
                    transform={`rotate(-90, ${size / 2}, ${size / 2})`}
                />
            </Svg>
            {/* Content displayed in the center of the ring */}
            <View style={{ position: 'absolute', justifyContent: 'center', alignItems: 'center' }}>
                {children}
            </View>
        </View>
    );
}