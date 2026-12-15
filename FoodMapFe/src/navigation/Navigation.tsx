import React, {useCallback, useState} from 'react'
import {NavigationContainer, RouteProp, useFocusEffect, useRoute} from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import ProfileScreen from "../screens/ProfileScreen.tsx";
import HomeScreen from '../screens/HomeScreen'
import LoginScreen from '../screens/LoginScreen'
import type { RootStackParamList } from './types'
import RegisterPhoneScreen from "../screens/registerScreens/RegisterPhoneScreen.tsx";
import RegisterProfileScreen from "../screens/registerScreens/RegisterProfileScreen.tsx";
import RegisterVerifySms from "../screens/registerScreens/RegisterVerifySms.tsx";
import {useAppDispatch} from "../hook/hook.ts";
import {
    getAccessToken,
    getCurrentUser,
    loginAccount,
    logoutAccount,
    registerAccount,
    verifyPhone,
    verifySms
} from "../api/AuthApi.ts";
import type {ApiError, registerRequest, loginRequest, Users, updateProfileRequest} from "../api/typeApi.ts";
import {updateProfile} from "../api/UserApi.ts";
import {notification} from "../utils/notification.ts";
import {PersonalInfoScreen} from "../screens/ProfileSettingScreen/PersonalInfoScreen.tsx";


const Stack = createNativeStackNavigator<RootStackParamList>()

function MainScreen() {
    const [users,setUsers]=useState<Users|null>(null)
    const fetchUser=useCallback(async ()=>{
        try {
            const accessToken = await getAccessToken();

            if (!accessToken) {
                notification.warning("Bạn chưa đăng nhập");
                return;
            }

            const res = await getCurrentUser(accessToken)

            setUsers(res);
        } catch (error) {
            notification.error(`Lỗi lấy thông tin user :${error}`);
        }
    },[]);
    useFocusEffect(
        useCallback(() => {
            fetchUser()
        }, [fetchUser])
    )
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
    return (
        <HomeScreen
            users={users}
            onOpenRestaurant={() => navigation.navigate('Main',{users})}
        />
    )
}

function LoginNavScreen() {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
    const dispatch=useAppDispatch();
    const handlerLogin=async (request:loginRequest)=>{
        try {
            await dispatch(loginAccount(request)).unwrap()
            notification.success("Đăng nhập thành công!")
            navigation.navigate("Main")
        }catch (error:unknown){
            const message =
                error && typeof error === 'object' && 'message' in error &&
                typeof error.message === 'string'
                    ? error.message
                    : ''
            notification.error(message || 'Đăng nhập thất bại')
        }

    }
    return (
        <LoginScreen
            onRegister={() => navigation.navigate('RegisterPhone')}
            onSubmit={handlerLogin}
        />
    )
}
function ProfileNavScreen() {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
    const route=useRoute<RouteProp<RootStackParamList,'Profile'>>()
    const users = route.params?.users;
    const dispatch=useAppDispatch();
    const handlerLogout=async ()=>{
        try {
            await dispatch(logoutAccount()).unwrap()
            notification.success("Đăng xuất thành công")
            navigation.navigate('Login')
        }catch (error:unknown){
            const message =
                error && typeof error === 'object' && 'message' in error &&
                typeof error.message === 'string'
                    ? error.message
                    : '';
            if (message!=null){
                notification.error(message);
            }else {
                notification.error('Máy chủ đang gặp vấn đề');
            }
        }

    }
    return (
        <ProfileScreen
            onLogout={handlerLogout }
            onBack={() => navigation.goBack()}
            onEditProfile={()=>navigation.navigate("PersonalInfo", { users })}
            users={users}
        />
    )
}
function RegisterPhoneNavScreen(){
    const dispatch=useAppDispatch();
    const navigation=useNavigation<NativeStackNavigationProp<RootStackParamList>>()
    const handlerSubmit=async (phone:string)=>{
        try {
            await dispatch(verifyPhone({ phone })).unwrap();

            navigation.navigate("RegisterVerifySms", { phone });
        } catch (error: unknown) {
            const message =
                error && typeof error === 'object' && 'message' in error &&
                typeof error.message === 'string'
                    ? error.message
                    : ''

            if (message == 'Phone already exists') {
                notification.warning('Số điện thoại đã tồn tại');
            } else {
                notification.error('Máy chủ đang gặp vấn đề');
            }
        }

    }
    return(<RegisterPhoneScreen onBack={()=>navigation.goBack()} onSubmit={handlerSubmit }/>)
}
function RegisterVerifySmsNavScreen(){
    const navigation=useNavigation<NativeStackNavigationProp<RootStackParamList>>()
    const route =useRoute<RouteProp<RootStackParamList,'RegisterVerifySms'>>()
    const {phone}=route.params

    const dispatch=useAppDispatch()
    const handlerSubmit=(otp:string)=>{
        dispatch(verifySms({phone,otp}))
            .unwrap()
            .then(()=>navigation.navigate("RegisterProfile",{phone}))
            .catch((error: unknown) => {
                const errorMessage =
                    error && typeof error === 'object' && 'message' in error &&
                    typeof error.message === 'string'
                        ? error.message
                        : ''
                notification.error(
                    errorMessage === 'Invalid or expired OTP'
                        ? 'Mã OTP không đúng hoặc đã hết hạn. Vui lòng kiểm tra lại.'
                        : errorMessage || 'Không thể xác thực mã OTP. Vui lòng thử lại.'
                )
            })
    }
    return(<RegisterVerifySms onBack={()=>navigation.goBack()} phone={phone} onSubmit={handlerSubmit} />)
}
function RegisterProfileNavScreen(){
    const navigation=useNavigation<NativeStackNavigationProp<RootStackParamList>>()
    const route=useRoute<RouteProp<RootStackParamList,'RegisterProfile'>>()
    const {phone}=route.params;
    const dispatch=useAppDispatch();
    const handlerRegister=async (registerRequest:registerRequest)=>{
        try {
            await dispatch(registerAccount(registerRequest)).unwrap()
            notification.success("Đăng ký thành công! Vui lòng đăng nhập.")
            navigation.navigate("Login")
        }catch (error){
            const apiError = error as ApiError;
            notification.error(
                apiError.errors
                    ? Object.values(apiError.errors).join("\n")
                    : apiError.message || "Có lỗi xảy ra!"
            );
        }
    }
    return(<RegisterProfileScreen onComplete={handlerRegister} phone={phone} />)
}
function PersonalNavInfo(){
    const navigation=useNavigation<NativeStackNavigationProp<RootStackParamList>>()
    const route=useRoute<RouteProp<RootStackParamList,'PersonalInfo'>>()
    const users=route.params?.users;
    const dispatch=useAppDispatch();
    const handler=async (data:updateProfileRequest)=>{
        try {
            await dispatch(updateProfile(data)).unwrap()
            notification.success("Cập nhật thông tin thành công!")
            const accessToken = await getAccessToken();
            const freshUser = accessToken ? await getCurrentUser(accessToken) : users;
            navigation.navigate("Profile", { users: freshUser ?? users })
        }catch (error:unknown){
            const apiError = error as ApiError;
            notification.error(
                apiError.errors
                    ? Object.values(apiError.errors).join("\n")
                    : apiError.message || "Cập nhật thông tin thất bại"
            );
        }
    }
    return <PersonalInfoScreen initialUser={users} onBack={()=>navigation.goBack()} onSave={handler}></PersonalInfoScreen>
}

export default function Navigation() {
    return (
        <NavigationContainer>
            <Stack.Navigator initialRouteName="Main" screenOptions={{ headerShown: false }}>
                <Stack.Screen name="Main" component={MainScreen} />
                <Stack.Screen name="Login" component={LoginNavScreen} />
                <Stack.Screen name="Profile" component={ProfileNavScreen}/>
                <Stack.Screen name={"RegisterPhone"} component={RegisterPhoneNavScreen}/>
                <Stack.Screen name={"RegisterProfile"} component={RegisterProfileNavScreen}/>
                <Stack.Screen name={"RegisterVerifySms"} component={RegisterVerifySmsNavScreen}/>
                <Stack.Screen name={"PersonalInfo"} component={PersonalNavInfo}/>
            </Stack.Navigator>
        </NavigationContainer>
    )
}
