import axios from "axios";
import { createAsyncThunk } from "@reduxjs/toolkit";
import { getAccessToken } from "./AuthApi";
import type {
    ApiError,
    updateProfileRequest,
    updateProfileResponse,
} from "./typeApi";

const UserApi = axios.create({
    baseURL: "http://10.0.2.2:8080",
    withCredentials: true,
});

export const updateProfile = createAsyncThunk<
    updateProfileResponse,
    updateProfileRequest,
    { rejectValue: ApiError }
>("users/updateProfile", async (payload, { rejectWithValue }) => {
    try {
        const fullName = payload.fullName.trim();
        if (!fullName) {
            return rejectWithValue({ message: "Họ tên không được để trống" });
        }

        const accessToken = await getAccessToken();
        if (!accessToken) {
            return rejectWithValue({ message: "Bạn chưa đăng nhập" });
        }

        const formData = new FormData();
        formData.append("fullName", fullName);

        if (payload.phone) {
            formData.append("phone", payload.phone.replace(/^\+84/, "0"));
        }
        if (payload.gender) {
            formData.append("gender", payload.gender);
        }
        if (payload.avatar) {
            formData.append("avatar", payload.avatar as any);
        }

        const response = await UserApi.post<updateProfileResponse>(
            "/api/v1/users/profiles",
            formData,
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        if (axios.isAxiosError<ApiError>(error)) {
            if (error.response?.data) {
                return rejectWithValue(error.response.data);
            }
            return rejectWithValue({
                message: error.message || "Lỗi kết nối máy chủ",
            } as ApiError);
        }

        return rejectWithValue({
            message: "Đã có lỗi không xác định xảy ra",
        });
    }
});

export default UserApi;
