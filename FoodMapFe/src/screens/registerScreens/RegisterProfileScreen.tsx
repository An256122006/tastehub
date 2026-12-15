import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
} from "react-native";
import {
    ArrowRight,
    Eye,
    EyeOff,
    Lock,
    Mail,
    Phone,
    User,
} from "lucide-react-native";
import TasteHubLogo from "../../components/TasteHubIcon";
import type {registerRequest} from "../../api/typeApi.ts";

type Props = {
    phone: string;
    onComplete: (registerRequest:registerRequest) => void;
};

export default function RegisterProfileScreen({
                                                  phone,
                                                  onComplete,
                                              }: Props) {
    const [fullName, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [focusedField, setFocusedField] = useState<
        "name" | "email" | "password" | null
    >(null);

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.screen}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.content}>
                        <View style={styles.logoWrap}>
                            <TasteHubLogo iconSize={80} />
                        </View>
                        <View style={styles.headerBlock}>
                            <Text style={styles.eyebrow}>Hoàn tất hồ sơ</Text>
                            <Text style={styles.title}>Tạo tài khoản mới</Text>
                            <Text style={styles.subtitle}>
                                Chỉ còn một bước nữa để bắt đầu hành trình ẩm thực của bạn.
                            </Text>

                            {/* Badge hiển thị số điện thoại đã xác thực */}
                            <View style={styles.phoneBadge}>
                                <Phone size={14} color="#F27649" strokeWidth={2.2} />
                                <Text style={styles.phoneText}>
                                    Số điện thoại: <Text style={styles.phoneNumber}>{phone}</Text>
                                </Text>
                            </View>
                        </View>

                        {/* Form */}
                        <View style={styles.form}>
                            {/* Name */}
                            <View style={styles.fieldGroup}>
                                <Text style={styles.label}>Tên của bạn</Text>
                                <View
                                    style={[
                                        styles.inputBox,
                                        focusedField === "name" && styles.inputBoxFocused,
                                    ]}
                                >
                                    <User
                                        size={18}
                                        color={
                                            focusedField === "name" ? "#F27649" : "#7D8576"
                                        }
                                        strokeWidth={2}
                                    />
                                    <TextInput
                                        style={styles.input}
                                        value={fullName}
                                        onChangeText={setName}
                                        placeholder="Nguyễn Minh Anh"
                                        placeholderTextColor="#9AA093"
                                        autoCapitalize="words"
                                        onFocus={() => setFocusedField("name")}
                                        onBlur={() => setFocusedField(null)}
                                    />
                                </View>
                            </View>

                            {/* Email */}
                            <View style={styles.fieldGroup}>
                                <Text style={styles.label}>Email</Text>
                                <View
                                    style={[
                                        styles.inputBox,
                                        focusedField === "email" && styles.inputBoxFocused,
                                    ]}
                                >
                                    <Mail
                                        size={18}
                                        color={
                                            focusedField === "email" ? "#F27649" : "#7D8576"
                                        }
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
                                        onFocus={() => setFocusedField("email")}
                                        onBlur={() => setFocusedField(null)}
                                    />
                                </View>
                            </View>

                            {/* Password */}
                            <View style={styles.fieldGroup}>
                                <Text style={styles.label}>Tạo mật khẩu</Text>
                                <View
                                    style={[
                                        styles.inputBox,
                                        focusedField === "password" && styles.inputBoxFocused,
                                    ]}
                                >
                                    <Lock
                                        size={18}
                                        color={
                                            focusedField === "password" ? "#F27649" : "#7D8576"
                                        }
                                        strokeWidth={2}
                                    />
                                    <TextInput
                                        style={styles.input}
                                        value={password}
                                        onChangeText={setPassword}
                                        placeholder="Tối thiểu 8 ký tự"
                                        placeholderTextColor="#9AA093"
                                        secureTextEntry={!showPassword}
                                        autoCapitalize="none"
                                        onFocus={() => setFocusedField("password")}
                                        onBlur={() => setFocusedField(null)}
                                    />
                                    <TouchableOpacity
                                        onPress={() => setShowPassword((prev) => !prev)}
                                        accessibilityLabel={
                                            showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                                        }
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

                            {/* Submit Button */}
                            <TouchableOpacity
                                style={styles.primaryButton}
                                onPress={() => onComplete({email,fullName,password,phone})}
                                activeOpacity={0.85}
                            >
                                <Text style={styles.primaryText}>Hoàn tất đăng ký</Text>
                                <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.2} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FAF7F2",
    },
    flex: {
        flex: 1,
    },
    screen: {
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 20,
        paddingVertical: 24,
    },
    content: {
        width: "100%",
        maxWidth: 420,
        alignSelf: "center",
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 6,
        marginBottom: 12,
    },
    backText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#25301D",
    },
    logoWrap: {
        alignItems: "center",
        marginBottom: 24,
    },
    headerBlock: {
        marginBottom: 16,
    },
    eyebrow: {
        fontSize: 12,
        fontWeight: "700",
        color: "#F27649",
        textTransform: "uppercase",
        letterSpacing: 1,
        marginBottom: 6,
    },
    title: {
        fontSize: 26,
        fontWeight: "800",
        color: "#25301D",
        marginBottom: 6,
    },
    subtitle: {
        fontSize: 14,
        color: "#5B6454",
        lineHeight: 20,
        marginBottom: 12,
    },
    phoneBadge: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 8,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E2DAC5",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    phoneText: {
        fontSize: 13,
        color: "#5B6454",
    },
    phoneNumber: {
        fontWeight: "700",
        color: "#25301D",
    },
    form: {
        marginTop: 8,
    },
    fieldGroup: {
        marginBottom: 14,
    },
    label: {
        fontSize: 13,
        fontWeight: "600",
        color: "#25301D",
        marginBottom: 6,
    },
    inputBox: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E2DAC5",
        borderRadius: 14,
        paddingHorizontal: 14,
        height: 50,
    },
    inputBoxFocused: {
        borderColor: "#F27649",
        borderWidth: 1.5,
    },
    input: {
        flex: 1,
        fontSize: 14,
        color: "#25301D",
        paddingVertical: 0,
    },
    primaryButton: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#F27649",
        borderRadius: 16,
        paddingVertical: 15,
        marginTop: 10,
        shadowColor: "#F27649",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 4,
    },
    primaryText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
    },
});
