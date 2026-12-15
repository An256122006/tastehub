import {configureStore} from "@reduxjs/toolkit";
import Register from "../slice/RegisterSlice"
import Login from "../slice/LoginSlice"
import User from "../slice/UserSlice"
import {useDispatch} from "react-redux";
export const  store=configureStore({
    reducer:{Register,Login,User},
    devTools:true,
})
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export const useAppDispatch = () => useDispatch<AppDispatch>()