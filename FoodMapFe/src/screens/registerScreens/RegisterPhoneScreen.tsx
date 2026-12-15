import React, { useState } from 'react';
import {
    Keyboard,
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
import { ArrowLeft, Phone, X } from 'lucide-react-native';

type Props = {
    onBack: () => void;
    onSubmit?: (phoneE164: string) => void;
    initialPhone?: string;
    isLoading?: boolean;
};
function normalizeVNPhone(raw: string): string | null {
    const digits = raw.replace(/\D/g, '');
    let local = digits;

    if (digits.startsWith('84') && digits.length >= 11) {
        local = digits.slice(2);
    } else if (digits.startsWith('0')) {
        local = digits.slice(1);
    }

    return /^[35789]\d{8}$/.test(local) ? `+84${local}` : null;
}

export default function RegisterPhoneScreen({
                                                onBack,
                                                onSubmit,
                                                initialPhone = '',
                                                isLoading = false,
                                            }: Props) {
    const [phone, setPhone] = useState(initialPhone.replace(/\D/g, ''));
    const [isFocused, setIsFocused] = useState(false);
    const [touched, setTouched] = useState(false);

    const normalizedPhone = normalizeVNPhone(phone);
    const isValid = normalizedPhone !== null;
    const showError = touched && phone.length > 0 && !isValid;

    const handleChangePhone = (text: string) => {
        const digitsOnly = text.replace(/\D/g, '');
        setPhone(digitsOnly);
    };

    const handleSubmit = () => {
        setTouched(true);
        if (!normalizedPhone || isLoading) return;

        Keyboard.dismiss();
        onSubmit?.(normalizedPhone);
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
                        <Text style={styles.title}>Nhập số điện thoại</Text>
                        <Text style={styles.subtitle}>
                            Chúng tôi sẽ gửi mã xác thực OTP đến số điện thoại của bạn để tiếp tục đăng ký.
                        </Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Số điện thoại</Text>

                        <View
                            style={[
                                styles.inputWrapper,
                                isFocused && styles.inputWrapperFocused,
                                showError && styles.inputWrapperError,
                            ]}
                        >
                            <View style={styles.prefixBadge}>
                                <Phone size={16} color="#25301D" />
                                <Text style={styles.prefixText}>+84</Text>
                            </View>

                            <View style={styles.divider} />

                            <TextInput
                                value={phone}
                                onChangeText={handleChangePhone}
                                onFocus={() => setIsFocused(true)}
                                onBlur={() => {
                                    setIsFocused(false);
                                    if (phone.length > 0) setTouched(true);
                                }}
                                placeholder="0912 345 678"
                                placeholderTextColor="#9AA092"
                                keyboardType="phone-pad"
                                textContentType="telephoneNumber"
                                autoComplete="tel"
                                returnKeyType="done"
                                maxLength={11}
                                editable={!isLoading}
                                onSubmitEditing={handleSubmit}
                                style={styles.input}
                                accessibilityLabel="Số điện thoại"
                            />

                            {phone.length > 0 && !isLoading && (
                                <Pressable
                                    onPress={() => {
                                        setPhone('');
                                        setTouched(false);
                                    }}
                                    hitSlop={8}
                                    style={styles.clearBtn}
                                    accessibilityRole="button"
                                    accessibilityLabel="Xóa số điện thoại"
                                >
                                    <X size={16} color="#6E7566" />
                                </Pressable>
                            )}
                        </View>

                        {showError && (
                            <Text style={styles.errorText}>
                                Số điện thoại chưa đúng định dạng (VD: 0912345678).
                            </Text>
                        )}
                    </View>
                </ScrollView>

                <View style={styles.footer}>
                    <Pressable
                        onPress={handleSubmit}
                        disabled={!isValid || isLoading}
                        style={({ pressed }) => [
                            styles.submitBtn,
                            (!isValid || isLoading) && styles.submitBtnDisabled,
                            pressed && isValid && !isLoading && styles.pressed,
                        ]}
                        accessibilityRole="button"
                        accessibilityState={{ disabled: !isValid || isLoading }}
                    >
                        <Text style={styles.submitText}>
                            {isLoading ? 'Đang gửi mã...' : 'Tiếp tục'}
                        </Text>
                    </Pressable>

                    <Text style={styles.helperText}>
                        Bằng việc tiếp tục, bạn đồng ý nhận tin nhắn SMS xác thực tài khoản.
                    </Text>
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
    fieldGroup: {
        gap: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#25301D',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 56,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: '#E5E0D5',
        paddingHorizontal: 14,
    },
    inputWrapperFocused: {
        borderColor: '#25301D',
    },
    inputWrapperError: {
        borderColor: '#C23B2B',
    },
    prefixBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    prefixText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#25301D',
    },
    divider: {
        width: 1,
        height: 22,
        backgroundColor: '#E5E0D5',
        marginHorizontal: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        fontWeight: '500',
        color: '#25301D',
        paddingVertical: 0,
    },
    clearBtn: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#F3F0E8',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 8,
    },
    errorText: {
        fontSize: 13,
        color: '#C23B2B',
        marginTop: 2,
    },
    footer: {
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 16,
        gap: 12,
    },
    submitBtn: {
        height: 54,
        borderRadius: 16,
        backgroundColor: '#25301D',
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitBtnDisabled: {
        backgroundColor: '#B8BDB0',
    },
    submitText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    helperText: {
        fontSize: 12,
        lineHeight: 18,
        textAlign: 'center',
        color: '#6E7566',
    },
});