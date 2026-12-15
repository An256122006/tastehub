import React from "react";
import {View, Text, StyleSheet} from "react-native";
import {ToastConfig} from "react-native-toast-message";
import {CheckCircle, AlertCircle, AlertTriangle, Info} from "lucide-react-native";

const COLORS = {
    brand: "#C8442B",     // cam đất (màu chủ đạo)
    cream: "#FFF8F1",     // nền app
    ink: "#2B1B14",       // nâu đậm (tiêu đề)
    muted: "#7A5C4E",     // nâu nhạt (nội dung)
    border: "#F0E2D6",    // viền kem đậm
    success: "#3F7D4E",   // xanh lá ấm
    successBg: "#E8F2EA",
    error: "#B42318",     // đỏ đậm, khác với cam thương hiệu
    errorBg: "#FDECEA",
    warning: "#C77D0A",   // hổ phách
    warningBg: "#FCF1DC",
    infoBg: "#FBE8E2",    // cam nhạt
};

type ToastProps = {
    text1?: string;
    text2?: string;
};

type Variant = {
    accent: string;
    iconBg: string;
    Icon: React.ComponentType<{ color?: string; size?: number }>;
};

const variants: Record<"success" | "error" | "info" | "warning", Variant> = {
    success: {accent: COLORS.success, iconBg: COLORS.successBg, Icon: CheckCircle},
    error: {accent: COLORS.error, iconBg: COLORS.errorBg, Icon: AlertCircle},
    info: {accent: COLORS.brand, iconBg: COLORS.infoBg, Icon: Info},
    warning: {accent: COLORS.warning, iconBg: COLORS.warningBg, Icon: AlertTriangle},
};

const renderToast =
    (variant: keyof typeof variants) =>
        ({text1, text2}: ToastProps) => {
            const {accent, iconBg, Icon} = variants[variant];
            return (
                <View style={[styles.container, {borderLeftColor: accent}]}>
                    <View style={[styles.iconWrap, {backgroundColor: iconBg}]}>
                        <Icon color={accent} size={22}/>
                    </View>
                    <View style={styles.content}>
                        {!!text1 && <Text style={styles.title}>{text1}</Text>}
                        {!!text2 && <Text style={styles.message}>{text2}</Text>}
                    </View>
                </View>
            );
        };

const toastConfig: ToastConfig = {
    success: renderToast("success"),
    error: renderToast("error"),
    info: renderToast("info"),
    warning: renderToast("warning"),
};

const styles = StyleSheet.create({
    container: {
        width: "90%",
        minHeight: 70,
        flexDirection: "row",
        alignItems: "center",
        padding: 14,
        borderRadius: 16,
        gap: 12,
        backgroundColor: COLORS.cream,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderLeftWidth: 5,
        elevation: 4,
        shadowColor: "#2B1B14",
        shadowOpacity: 0.12,
        shadowRadius: 10,
        shadowOffset: {width: 0, height: 4},
    },
    iconWrap: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: 15,
        fontWeight: "700",
        color: COLORS.ink,
    },
    message: {
        fontSize: 13,
        color: COLORS.muted,
        marginTop: 3,
        lineHeight: 18,
    },
});

export default toastConfig;