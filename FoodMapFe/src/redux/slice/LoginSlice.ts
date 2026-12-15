import {loginInitialState} from "../typeRedux.ts";
import {createSlice} from "@reduxjs/toolkit";
import {getCurrentUser, loginAccount, logoutAccount, refreshToken} from "../../api/AuthApi.ts";

const initialState:loginInitialState={
    isLoading:false,
    isSuccess:false,
    isAuthenticated:false,
    user:null,
    error:null,
}
const loginSlice=createSlice({
    name:"Login",
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder.addCase(loginAccount.pending,(state)=>{
            state.isLoading=true;
        })
            .addCase(loginAccount.rejected,(state,action)=>{
                state.isLoading=false;
                state.error=action.payload?.message ?? action.error.message ?? "Đã xảy ra lỗi không xác định";
                state.isSuccess=false;
            })
            .addCase(loginAccount.fulfilled,(state)=>{
                state.isLoading=false;
                state.isSuccess=true;
                state.isAuthenticated=true;
            })
            .addCase(logoutAccount.pending,(state)=>{
                state.isLoading=true;
                state.error=null;

            })
            .addCase(logoutAccount.rejected,(state,action)=>{
                state.isLoading=false;
                state.isSuccess=false;
                state.error=action.payload?.message??action.error.message?? "Đã xảy ra lỗi không xác định";
            })
            .addCase(logoutAccount.fulfilled,(state)=>{
                state.isAuthenticated=false;
                state.isSuccess=true;
                state.isLoading=false;
                state.error=null;
            })
            .addCase(refreshToken.pending,(state)=>{
                state.isLoading=true;
                state.error=null;
            })
            .addCase(refreshToken.rejected,(state,action)=>{
                state.isLoading=false;
                state.isSuccess=false;
                state.isAuthenticated=false;
                state.error=action.payload?.message ?? action.error.message ?? "Đã xảy ra lỗi không xác định";
            })
            .addCase(refreshToken.fulfilled,(state)=>{
                state.isLoading=false;
                state.isSuccess=true;
                state.isAuthenticated=true;
                state.error=null;
            })

    }
})
export default loginSlice.reducer;