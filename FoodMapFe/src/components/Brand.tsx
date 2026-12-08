
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'

export function Brand() {
    return (
        <View style={styles.brand} accessibilityLabel="TasteHub">
            <View style={styles.mark}>
                <Text style={styles.markEmoji}>🍑</Text>
            </View>
            <Text style={styles.wordmark}>
                Taste<Text style={styles.accent}>Hub</Text>
            </Text>
        </View>
    )
}

const styles = StyleSheet.create({
    brand: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    mark: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: '#F27649',
        borderWidth: 2,
        borderColor: '#25301D',
        alignItems: 'center',
        justifyContent: 'center',
    },
    markEmoji: {
        fontSize: 16,
    },
    wordmark: {
        fontSize: 20,
        fontWeight: '800',
        color: '#25301D',
    },
    accent: {
        color: '#F27649',
    },
})