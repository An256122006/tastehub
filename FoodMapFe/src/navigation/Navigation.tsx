import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import ProfileScreen from "../screens/ProfileScreen.tsx";
import HomeScreen from '../screens/HomeScreen'
import LoginScreen from '../screens/LoginScreen'
import type { RootStackParamList } from './types'
import RegisterScreen from "../screens/RegisterScreen.tsx";

const Stack = createNativeStackNavigator<RootStackParamList>()

function MainScreen() {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
    return (
        <HomeScreen
            onOpenRestaurant={() => navigation.navigate('Main')}
        />
    )
}

function LoginNavScreen() {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
    return (
        <LoginScreen
            onNext={() => navigation.navigate('Main')}
            onRegister={() => navigation.navigate('Register')}
        />
    )
}
function ProfileNavScreen() {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()

    return (
        <ProfileScreen
            onLogout={() => navigation.navigate('Login')}
            onBack={() => navigation.goBack()}

        />
    )
}
function RegisterNavScreen(){
    const navigation=useNavigation<NativeStackNavigationProp<RootStackParamList>>()
    return(<RegisterScreen onBack={()=>navigation.goBack()}/>)
}

export default function Navigation() {
    return (
        <NavigationContainer>
            <Stack.Navigator initialRouteName="Main" screenOptions={{ headerShown: false }}>
                <Stack.Screen name="Main" component={MainScreen} />
                <Stack.Screen name="Login" component={LoginNavScreen} />
                <Stack.Screen name="Profile" component={ProfileNavScreen}/>
                <Stack.Screen name={"Register"} component={RegisterNavScreen}/>
            </Stack.Navigator>
        </NavigationContainer>
    )
}
