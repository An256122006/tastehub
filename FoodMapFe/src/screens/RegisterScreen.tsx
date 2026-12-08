import {SafeAreaView} from "react-native-safe-area-context";
import {Pressable, StyleSheet, View} from "react-native";
import {ArrowLeft} from "lucide-react-native";
import React from "react";
type Props ={
    onBack:()=>void
}
export default function RegisterScreen({onBack}:Props){
    return (
        <SafeAreaView style={{flex:1}}>
            <View style={styles.topBar}>
                <Pressable
                    onPress={onBack}
                    style={styles.iconBtn}
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel="Quay lại"
                >
                    <ArrowLeft size={21} color="#25301D" />
                </Pressable>
            </View>

        </SafeAreaView>
    )

}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F6F3EC',
    },

    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 12,
    },

    iconBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
})