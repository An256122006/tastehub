import axios from 'axios';
import { createAsyncThunk } from '@reduxjs/toolkit';
import type {registerPhone, registerSms, ApiError, registerResponse, registerRequest, loginRequest, loginResponse, refreshRequest, refreshResponse, logoutRequest} from './typeApi';
import * as SecureStore from "expo-secure-store";
const AuthApi = axios.create({
    baseURL: 'http://10.0.2.2:8080',
    withCredentials: true,
});
const AUTH_KEY = "tastehub.auth";
const REFRESH_KEY = "tastehub.refresh";
export const verifyPhone = createAsyncThunk<
    void,
    registerPhone,
    { rejectValue: ApiError }
>('register/send-otp', async (payload, { rejectWithValue }) => {
    try {
        const localPhone = payload.phone.replace(/^\+84/, '0');
        await AuthApi.post('/api/v1/auth/register/send-otp', {
            ...payload,
            phone: localPhone,
        });
    } catch (error) {
        if (axios.isAxiosError<ApiError>(error)) {
            if (error.response?.data) {
                return rejectWithValue(error.response.data);
            }
            return rejectWithValue({
                message: error.message || 'Lỗi kết nối máy chủ',
            } as ApiError);
        }

        return rejectWithValue({
            message: 'Đã có lỗi không xác định xảy ra',
        } as ApiError);
    }
});
export const verifySms = createAsyncThunk<
    void,
    registerSms,
    { rejectValue: ApiError }
>('register/verify-otp', async (payload, { rejectWithValue }) => {
    try {
        const localPhone = payload.phone.replace(/^\+84/, '0');
        await AuthApi.post('/api/v1/auth/register/verify-otp', {
            ...payload,
            phone: localPhone,
        });
    } catch (error) {
        if (axios.isAxiosError<ApiError>(error)) {
            if (error.response?.data) {
                return rejectWithValue(error.response.data);
            }
            return rejectWithValue({
                message: error.message || 'Lỗi kết nối máy chủ',
            } as ApiError);
        }

        return rejectWithValue({
            message: 'Đã có lỗi không xác định xảy ra',
        } as ApiError);
    }
});
export const registerAccount =createAsyncThunk<registerResponse,registerRequest,{rejectValue:ApiError}>("register",async (payload,{rejectWithValue})=>{
    try {
        const localPhone = payload.phone.replace(/^\+84/, '0');
        const res = await AuthApi.post("api/v1/auth/register",{...payload,phone:localPhone});
        return res.data;
    }catch (error) {
        if (axios.isAxiosError<ApiError>(error)) {
            if (error.response?.data) {
                return rejectWithValue(error.response.data);
            }
            return rejectWithValue({
                message: error.message || 'Lỗi kết nối máy chủ',
            } as ApiError);
        }
        return rejectWithValue({
            message: 'Đã có lỗi không xác định xảy ra',
        } as ApiError);
    }
})
export const loginAccount=createAsyncThunk<loginResponse,loginRequest,{rejectValue:ApiError}>("login",async (payload,{rejectWithValue})=>{
    try {
        const res=await AuthApi.post("api/v1/auth/login",payload);
        await saveTokens(res.data.token, res.data.refreshToken);
        return res.data;
    }catch (error) {
        if (axios.isAxiosError<ApiError>(error)) {
            if (error.response?.data) {
                return rejectWithValue(error.response.data);
            }
            return rejectWithValue({
                message: error.message || 'Lỗi kết nối máy chủ',
            } as ApiError);
        }
        return rejectWithValue({
            message: 'Đã có lỗi không xác định xảy ra',
        } as ApiError);
    }
})
export const refreshToken=createAsyncThunk<refreshResponse,refreshRequest,{rejectValue:ApiError}>("refresh",async (payload,{rejectWithValue})=>{
    try {
        const res=await AuthApi.post("api/v1/auth/refresh",payload);
        await saveTokens(res.data.token, res.data.refreshToken)
        return res.data;
    }catch (error) {
        if (axios.isAxiosError<ApiError>(error)) {
            if (error.response?.data) {
                return rejectWithValue(error.response.data);
            }
            return rejectWithValue({
                message: error.message || 'Lỗi kết nối máy chủ',
            } as ApiError);
        }
        return rejectWithValue({
            message: 'Đã có lỗi không xác định xảy ra',
        } as ApiError);
    }
})
export const logoutAccount=createAsyncThunk<void,logoutRequest|undefined,{rejectValue:ApiError}>("logout",async (payload,{rejectWithValue})=>{
    try {
        const refreshToken = payload?.refreshToken ?? (await getRefreshToken());
        await AuthApi.post("api/v1/auth/logout",{ refreshToken });
        await clearTokens()
    }catch (error) {
        if (axios.isAxiosError<ApiError>(error)) {
            if (error.response?.data) {
                return rejectWithValue(error.response.data);
            }
            return rejectWithValue({
                message: error.message || 'Lỗi kết nối máy chủ',
            } as ApiError);
        }
        return rejectWithValue({
            message: 'Đã có lỗi không xác định xảy ra',
        } as ApiError);
    }
})
export const getCurrentUser = async (accessToken: string) => {
    const response = await AuthApi.get(
        "/api/v1/users/profiles",
        {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        }

    );
    if (response.status==401){
        const refresh=await getRefreshToken();
        if (refresh) {
            await refreshToken({ refreshToken: refresh })
        }
    }

    return response.data;
};
export const saveAccessToken = async (accessToken: string) => {
    await SecureStore.setItemAsync(AUTH_KEY, accessToken);
};

export const saveRefreshToken = async (refreshToken: string) => {
    await SecureStore.setItemAsync(REFRESH_KEY, refreshToken);
};

export const saveTokens = async (accessToken: string, refreshToken: string) => {
    await SecureStore.setItemAsync(AUTH_KEY, accessToken);
    await SecureStore.setItemAsync(REFRESH_KEY, refreshToken);
};

export const getAccessToken = async () => {
    const accessToken = await SecureStore.getItemAsync(AUTH_KEY);

    if (!accessToken) {
        return null;
    }

    return accessToken;
};

export const getRefreshToken = async () => {
    const refreshToken = await SecureStore.getItemAsync(REFRESH_KEY);

    if (!refreshToken) {
        return null;
    }

    return refreshToken;
};

export const clearAccessToken = async () => {
    await SecureStore.deleteItemAsync(AUTH_KEY);
};

export const clearRefreshToken = async () => {
    await SecureStore.deleteItemAsync(REFRESH_KEY);
};

export const clearTokens = async () => {
    await SecureStore.deleteItemAsync(AUTH_KEY);
    await SecureStore.deleteItemAsync(REFRESH_KEY);
};
