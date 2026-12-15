import React, {useEffect, useRef, useState} from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import {useAppDispatch, useAppSelector} from '../../hook/hook.ts';
import {verifyPhone} from "../../api/AuthApi.ts";

type Props = {
    onBack: () => void;
    phone:string;
    onSubmit: (otp: string) => void;
};

const OTP_SLOTS = [0, 1, 2, 3, 4, 5];

export default function RegisterVerifySms({ onBack, phone, onSubmit }: Props) {
    const [digits, setDigits] = useState<string[]>(Array(OTP_SLOTS.length).fill(''));
    const inputsRef = useRef<(React.ComponentRef<typeof TextInput> | null)[]>([]);
    const otpError = useAppSelector((state) => state.Register.otpError);
    const otpLoading = useAppSelector((state) => state.Register.otpLoading);
    const dispath=useAppDispatch();
    const [countdown,setCountdown]=useState(60);
    useEffect(()=>{
        if (countdown===0) return;
        const timer=setInterval(()=>{
            setCountdown(p=>p-1);
        },1000);
        return ()=>clearInterval(timer);
    },[countdown])
    const handleChange = (index: number, value: string) => {
        const digit = value.replace(/\D/g, '').slice(-1);
        setDigits((prev) => {
            const next = [...prev];
            next[index] = digit;
            return next;
        });
        if (digit && index < OTP_SLOTS.length - 1) {
            inputsRef.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (index: number, key: string) => {
        if (key === 'Backspace' && !digits[index] && index > 0) {
            inputsRef.current[index - 1]?.focus();
        }
    };

    const otp = digits.join('');
    const canSubmit = otp.length === OTP_SLOTS.length && !otpLoading;

    const handleSubmit = () => {
        if (canSubmit) {
            onSubmit(otp);
        }
    };
    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={styles.topBar}>
                    <Pressable
                        onPress={onBack}
                        style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
                        hitSlop={12}
                        accessibilityRole="button"
                        accessibilityLabel="Quay lại"
                    >
                        <ArrowLeft size={21} color="#25301D" />
                    </Pressable>
                </View>

                <ScrollView
                    style={styles.flex}
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.header}>
                        <Text style={styles.title}>Xác thực mã OTP</Text>
                        <Text style={styles.subtitle}>
                            Nhập mã gồm 6 chữ số đã được gửi tới {phone}.
                        </Text>
                    </View>

                    <View style={styles.otpSection}>
                        <Text style={styles.label}>Mã xác thực (6 số)</Text>

                        <View style={styles.otpRow}>
                            {OTP_SLOTS.map((slot) => (
                                <TextInput
                                    key={slot}
                                    ref={(ref) => { inputsRef.current[slot] = ref; }}
                                    style={styles.otpBox}
                                    maxLength={1}
                                    keyboardType="number-pad"
                                    textContentType="oneTimeCode"
                                    value={digits[slot]}
                                    onChangeText={(value) => handleChange(slot, value)}
                                    onKeyPress={({ nativeEvent }) => handleKeyPress(slot, nativeEvent.key)}
                                    placeholder="•"
                                    placeholderTextColor="#B8BDB0"
                                    textAlign="center"
                                    selectionColor="#25301D"
                                />
                            ))}
                        </View>

                        {otpError ? <Text style={styles.errorText}>{otpError}</Text> : null}

                        <View style={styles.resendRow}>
                            <Text style={styles.resendHint}>Không nhận được mã? </Text>
                            <Pressable style={({ pressed }) => pressed && styles.pressed} >
                                {countdown >0 ?<Text style={styles.resendLink}>Gửi lại mã sau {countdown}s</Text>:
                                    <Text style={styles.resendLink} onPress={()=> {dispath(verifyPhone({phone}));setCountdown(60)}}>Gửi lại mã</Text>}
                            </Pressable>
                        </View>
                    </View>
                </ScrollView>

                <View style={styles.footer}>
                    <Pressable
                        onPress={handleSubmit}
                        disabled={!canSubmit}
                        style={({ pressed }) => [
                            styles.submitBtn,
                            !canSubmit && styles.submitBtnDisabled,
                            pressed && canSubmit && styles.pressed,
                        ]}
                        accessibilityRole="button"
                    >
                        <Text style={styles.submitText}>
                            {otpLoading ? 'Đang xác thực...' : 'Xác nhận'}
                        </Text>
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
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
    pressed: {
        opacity: 0.75,
    },
    content: {
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 24,
    },
    header: {
        marginBottom: 28,
    },
    title: {
        fontSize: 26,
        fontWeight: '700',
        color: '#25301D',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 15,
        lineHeight: 22,
        color: '#5C6554',
    },
    otpSection: {
        gap: 12,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#25301D',
    },
    otpRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 8,
    },
    otpBox: {
        flex: 1,
        height: 58,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: '#E5E0D5',
        fontSize: 22,
        fontWeight: '700',
        color: '#25301D',
        paddingVertical: 0,
    },
    resendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    resendHint: {
        fontSize: 14,
        color: '#5C6554',
    },
    resendLink: {
        fontSize: 14,
        fontWeight: '600',
        color: '#25301D',
        textDecorationLine: 'underline',
    },
    errorText: {
        fontSize: 13,
        color: '#B3261E',
        marginTop: 4,
    },
    footer: {
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 16,
    },
    submitBtn: {
        height: 54,
        borderRadius: 16,
        backgroundColor: '#25301D',
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitBtnDisabled: {
        opacity: 0.5,
    },
    submitText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
});