import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Path, Circle, G, Line } from 'react-native-svg';

const ACCENT = '#C8442B';
const CREAM = '#FFF8F1';

export function TasteHubIcon({ size = 140, color = ACCENT, bg = CREAM }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 140 140" accessibilityLabel="Biểu tượng TasteHub">
            <Rect width="140" height="140" rx="36" fill={color} />
            <Path
                d="M70 22C50 22 36 37 36 56C36 80 70 118 70 118C70 118 104 80 104 56C104 37 90 22 70 22Z"
                fill={bg}
            />
            <Circle cx="70" cy="56" r="25" fill={color} />
            <G stroke={bg} strokeWidth="4" strokeLinecap="round" fill="none">
                <Path d="M61 42V54C61 58 64 60 70 60C76 60 79 58 79 54V42" />
                <Line x1="70" y1="42" x2="70" y2="54" />
                <Line x1="70" y1="60" x2="70" y2="72" />
            </G>
        </Svg>
    );
}

export default function TasteHubLogo({ iconSize = 140, showTagline = true }) {
    const titleSize = iconSize * 0.54;

    return (
        <View style={styles.row}>
            <TasteHubIcon size={iconSize} />
            <View style={styles.textCol}>
                <Text
                    style={[
                        styles.title,
                        { fontSize: titleSize, letterSpacing: -titleSize * 0.026 },
                    ]}
                >
                    Taste<Text style={{ color: ACCENT }}>Hub</Text>
                </Text>
                {showTagline && (
                    <Text style={[styles.tagline, { fontSize: iconSize * 0.12 }]}>
                        ẨM THỰC · BẢN ĐỒ · KẾT NỐI
                    </Text>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 20 },
    textCol: { gap: 6 },
    title: {
        fontFamily: 'SpaceGrotesk_700Bold',
        color: '#2B1B14',
        lineHeight: undefined,
    },
    tagline: {
        fontFamily: 'SpaceGrotesk_600SemiBold',
        color: '#7A5C4E',
        letterSpacing: 2,
    },
});