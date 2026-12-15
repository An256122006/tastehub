export type registerPhone={
    phone:string
}
export type registerSms={
    phone:string,
    otp:string,
}
export interface ApiError {
    message: string;
    errors?: Record<string, string>;
}
export interface registerRequest {
    email:string,
    fullName:string,
    password:string,
    phone:string,
}
export interface registerResponse {
    email:string,
    password:string
}

export interface loginRequest{
    email:string,
    password:string
}
export interface loginResponse{
    token:string;
    refreshToken:string
}
export interface refreshRequest{
    refreshToken:string
}
export interface refreshResponse{
    token:string;
    refreshToken:string
}
export interface logoutRequest{
    refreshToken:string
}
export interface Users {
    id: number;
    fullName: string;
    email: string;
    password: string;
    phone: string;
    avatarUrl: string;
    gender: string;
    status: string;
    createAt: string;
    updateAt: string;
}
export type GenderCode = 'MALE' | 'FEMALE' | 'OTHER';

export interface updateProfileRequest{
    fullName: string;
    phone?: string;
    gender?: GenderCode;
    avatar?: {
        uri: string;
        name: string;
        type: string;
    } | null;
}
export interface updateProfileResponse{
    id: number;
    email: string;
    fullName: string;
    phone: string;
    avatarUrl: string;
    gender: string;
    updatedAt: string;
}

