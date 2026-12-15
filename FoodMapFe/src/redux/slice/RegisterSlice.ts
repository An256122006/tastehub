import { createSlice } from "@reduxjs/toolkit";
import type { RegisterState } from "../typeRedux";
import {registerAccount, verifyPhone, verifySms} from "../../api/AuthApi";

const initialState: RegisterState = {

    isLoading: false,
    error: null,
    isSuccess: false,


    otpLoading: false,
    otpError: null,
    isOtpSent: false,
    isPhoneVerified: false,

    otpCountdown: 60,
};

const RegisterSlice = createSlice({
    name: "register",
    initialState,
    reducers: {
        resetRegisterState: () => initialState,

        resetOtpState: (state) => {
            state.otpLoading = false;
            state.otpError = null;
            state.isOtpSent = false;
            state.isPhoneVerified = false;
            state.otpCountdown = 60;
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(verifyPhone.pending, (state) => {
                state.otpLoading = true;
                state.otpError = null;
            })

            .addCase(verifyPhone.fulfilled, (state) => {
                state.otpLoading = false;
                state.isPhoneVerified = true;
            })
            .addCase(verifyPhone.rejected, (state, action) => {
                state.otpLoading = false;
                state.otpError =
                    action.payload?.message || "Xác thực OTP thất bại";
                state.isPhoneVerified = false;
            })
            .addCase(verifySms.pending, (state) => {
                state.otpLoading = true;
                state.otpError = null;
            })
            .addCase(verifySms.fulfilled, (state) => {
                state.otpLoading = false;
                state.isPhoneVerified = true;
            })
            .addCase(verifySms.rejected, (state) => {
                state.otpLoading = false;
                state.otpError = null;
                state.isPhoneVerified = false;
            })
            .addCase(registerAccount.pending, (state) => {
                state.isLoading=true;
                state.error=null;
                state.isSuccess=false;
            })
            .addCase(registerAccount.rejected, (state, action) => {
                state.error=action.payload?.message ?? action.error.message ?? "Đã xảy ra lỗi không xác định";
                state.isLoading=false;
                state.isSuccess=false;
            })
            .addCase(registerAccount.fulfilled,(state) => {
                state.isLoading=false;
                state.error=null;
                state.isSuccess=true;
            })
    },
});

export default RegisterSlice.reducer;
