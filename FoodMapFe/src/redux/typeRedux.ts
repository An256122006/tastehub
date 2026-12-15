import {updateProfileResponse, Users} from "../api/typeApi.ts";

export interface RegisterState {
    isLoading: boolean;
    error: string | null;
    isSuccess: boolean;

    otpLoading: boolean;
    otpError: string | null;
    isOtpSent: boolean;
    isPhoneVerified: boolean;

    otpCountdown: number;
}
export interface loginInitialState{
    isLoading: boolean;
    error: string | null;
    isSuccess: boolean;

    isAuthenticated: boolean;

    user: Users | null;
}
export interface UserInitialState {
    isLoading: boolean;
    error: string | null;
    isSuccess: boolean;
    profile: updateProfileResponse | null;
}