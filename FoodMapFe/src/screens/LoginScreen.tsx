import React, { useState } from 'react'
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail } from 'lucide-react-native'
import Svg, { Path } from 'react-native-svg'
import TasteHubLogo from '../components/TasteHubIcon'
import type {loginRequest} from "../api/typeApi.ts";

type LoginScreenProps = {
    onRegister?: () => void
    onSubmit:(request:loginRequest)=>void
}

function GoogleLogo({ size = 18 }: { size?: number }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
            <Path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <Path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <Path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <Path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
        </Svg>
    )
}

function FacebookLogo({ size = 18 }: { size?: number }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
            <Path
                fill="#FFFFFF"
                d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"
            />
        </Svg>
    )
}

export default function LoginScreen({ onRegister,onSubmit }: LoginScreenProps) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [rememberMe, setRememberMe] = useState(false)
    const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null)

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.screen}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
        >
            <View style={styles.content}>
                <View style={styles.logoWrap}>
                    <TasteHubLogo iconSize={80} />
                </View>

                <View style={styles.headerBlock}>
                    <Text style={styles.eyebrow}>Chào mừng trở lại</Text>
                    <Text style={styles.title}>Bữa ngon đang chờ bạn</Text>
                    <Text style={styles.subtitle}>
                        Đăng nhập để tiếp tục khám phá những hương vị dành riêng cho bạn.
                    </Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Email</Text>
                        <View
                            style={[
                                styles.inputBox,
                                focusedField === 'email' && styles.inputBoxFocused,
                            ]}
                        >
                            <Mail
                                size={18}
                                color={focusedField === 'email' ? '#F27649' : '#7D8576'}
                                strokeWidth={2}
                            />
                            <TextInput
                                style={styles.input}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="tenban@email.com"
                                placeholderTextColor="#9AA093"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                onFocus={() => setFocusedField('email')}
                                onBlur={() => setFocusedField(null)}
                            />
                        </View>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Mật khẩu</Text>
                        <View
                            style={[
                                styles.inputBox,
                                focusedField === 'password' && styles.inputBoxFocused,
                            ]}
                        >
                            <Lock
                                size={18}
                                color={focusedField === 'password' ? '#F27649' : '#7D8576'}
                                strokeWidth={2}
                            />
                            <TextInput
                                style={styles.input}
                                value={password}
                                onChangeText={setPassword}
                                placeholder="Nhập mật khẩu"
                                placeholderTextColor="#9AA093"
                                secureTextEntry={!showPassword}
                                autoCapitalize="none"
                                onFocus={() => setFocusedField('password')}
                                onBlur={() => setFocusedField(null)}
                            />
                            <TouchableOpacity
                                onPress={() => setShowPassword((prev) => !prev)}
                                accessibilityLabel={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                                hitSlop={8}
                            >
                                {showPassword ? (
                                    <EyeOff size={18} color="#5B6454" strokeWidth={2} />
                                ) : (
                                    <Eye size={18} color="#5B6454" strokeWidth={2} />
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.metaRow}>
                        <TouchableOpacity
                            style={styles.rememberBtn}
                            onPress={() => setRememberMe((prev) => !prev)}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                                {rememberMe && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                            </View>
                            <Text style={styles.rememberText}>Ghi nhớ tôi</Text>
                        </TouchableOpacity>

                        <TouchableOpacity hitSlop={8}>
                            <Text style={styles.linkText}>Quên mật khẩu?</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={()=>onSubmit({email,password})}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.primaryText}>Đăng nhập</Text>
                        <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.2} />
                    </TouchableOpacity>
                </View>

                <View style={styles.divider}>
                    <View style={styles.line} />
                    <Text style={styles.dividerText}>hoặc tiếp tục với</Text>
                    <View style={styles.line} />
                </View>

                <View style={styles.socialRow}>
                    <TouchableOpacity style={styles.socialButton} activeOpacity={0.8}>
                        <GoogleLogo size={18} />
                        <Text style={styles.socialText}>Google</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.socialButton, styles.fbButton]} activeOpacity={0.8}>
                        <FacebookLogo size={18} />
                        <Text style={[styles.socialText, styles.fbText]}>Facebook</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.switchRow}>
                    <Text style={styles.switchCopy}>Bạn chưa có tài khoản? </Text>
                    <TouchableOpacity onPress={onRegister} hitSlop={8}>
                        <Text style={styles.linkText}>Đăng ký ngay</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF7F2',
    },
    headerBlock: {
        marginBottom: 16,
    },
    eyebrow: {
        fontSize: 12,
        fontWeight: '700',
        color: '#F27649',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 6,
    },
    title: {
        fontSize: 26,
        fontWeight: '800',
        color: '#25301D',
        marginBottom: 6,
    },
    subtitle: {
        fontSize: 14,
        color: '#5B6454',
        lineHeight: 20,
    },
    screen: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 20,
        paddingVertical: 32,
    },
    content: {
        width: '100%',
        maxWidth: 420,
        alignSelf: 'center',
    },
    logoWrap: {
        alignItems: 'center',
        marginBottom: 24,
    },
    form: {
        marginTop: 8,
    },
    fieldGroup: {
        marginBottom: 14,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: '#25301D',
        marginBottom: 6,
    },
    inputBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2DAC5',
        borderRadius: 14,
        paddingHorizontal: 14,
        height: 50,
    },
    inputBoxFocused: {
        borderColor: '#F27649',
        borderWidth: 1.5,
    },
    input: {
        flex: 1,
        fontSize: 14,
        color: '#25301D',
        paddingVertical: 0,
    },
    metaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
        marginBottom: 22,
    },
    rememberBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    checkbox: {
        width: 18,
        height: 18,
        borderRadius: 5,
        borderWidth: 1.5,
        borderColor: '#C9BFA8',
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkboxChecked: {
        backgroundColor: '#F27649',
        borderColor: '#F27649',
    },
    rememberText: {
        fontSize: 13,
        color: '#5B6454',
        fontWeight: '500',
    },
    linkText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#F27649',
    },
    primaryButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#F27649',
        borderRadius: 16,
        paddingVertical: 15,
        shadowColor: '#F27649',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 4,
    },
    primaryText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '700',
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginVertical: 24,
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: '#E2DAC5',
    },
    dividerText: {
        fontSize: 12,
        color: '#7D8576',
    },
    socialRow: {
        flexDirection: 'row',
        gap: 12,
    },
    socialButton: {
        flex: 1,
        flexDirection: 'row',
        gap: 8,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2DAC5',
        borderRadius: 14,
        paddingVertical: 13,
        alignItems: 'center',
        justifyContent: 'center',
    },
    socialText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#25301D',
    },
    fbButton: {
        backgroundColor: '#1877F2',
        borderColor: '#1877F2',
    },
    fbText: {
        color: '#FFFFFF',
    },
    switchRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 24,
    },
    switchCopy: {
        fontSize: 13,
        color: '#5B6454',
    },
})