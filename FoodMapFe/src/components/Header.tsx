
import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Brand } from './Brand'

interface HeaderProps {
    onBack?: () => void
    eyebrow: string
    title: string
    subtitle: string
}

export function Header({ onBack, eyebrow, title, subtitle }: HeaderProps) {
    return (
        <View>
            <View style={styles.topbar}>
                {onBack ? (
                    <TouchableOpacity style={styles.iconButton} onPress={onBack} accessibilityLabel="Quay lại">
                        <Text style={styles.backText}>←</Text>
                    </TouchableOpacity>
                ) : (
                    <View style={styles.spacer} />
                )}
                <Brand />
                <View style={styles.spacer} />
            </View>

            <View style={styles.heading}>
                <Text style={styles.eyebrow}>{eyebrow}</Text>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    topbar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    iconButton: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E5DEC9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    backText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#25301D',
    },
    spacer: {
        width: 38,
    },
    heading: {
        gap: 6,
        marginBottom: 20,
    },
    eyebrow: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        color: '#F27649',
    },
    title: {
        fontSize: 26,
        fontWeight: '800',
        color: '#25301D',
    },
    subtitle: {
        fontSize: 14,
        lineHeight: 20,
        color: '#5B6454',
    },
})