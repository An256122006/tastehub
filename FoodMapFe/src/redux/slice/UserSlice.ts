import {createSlice} from "@reduxjs/toolkit";
import {UserInitialState} from "../typeRedux.ts";
import {updateProfile} from "../../api/UserApi.ts";
const initialState: UserInitialState = {
    isLoading: false,
    error: null,
    isSuccess: false,
    profile: null,
};
const UserSlice=  createSlice({
    name:"User",
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder.addCase(updateProfile.pending,(state)=>{
            state.isLoading=true;
            state.error=null;
        })
            .addCase(updateProfile.fulfilled,(state, action)=>{
                state.error=null;
                state.isLoading=false;
                state.profile=action.payload;
                state.isSuccess=true;
            })
            .addCase(updateProfile.rejected,(state,action)=>{
                state.isLoading=false;
                state.isSuccess=false;
                state.error=action.payload?.message ?? action.error.message ?? "Đã xảy ra lỗi không xác định";
            })
    }
})
export default UserSlice.reducer;