import Toast from "react-native-toast-message";

export const notification = {
    success: (message: string) => {
        Toast.show({
            type: "success",
            text1: "Thành công",
            text2: message,
        });
    },

    error: (message: string) => {
        Toast.show({
            type: "error",
            text1: "Đã xảy ra lỗi",
            text2: message,
        });
    },

    warning: (message: string) => {
        Toast.show({
            type: "info",
            text1: "Cảnh báo",
            text2: message,
        });
    },
};