import { createSlice } from '@reduxjs/toolkit';

import { agentAccessPermisson, agentList, fetchAdminRegister, fetchAgentById, fetchAllAdmin, patchAgent } from './newAdminAPI';

const initialState = {
    contents: [],
    isLoading: false,
    allAdmincontents: [],
    agentUpdateContent:[],
    agentListContent:[],
    agentByIdContent:[],
    error: null,
}

export const adminRegisterSlice = createSlice({
    name: 'AdminRegisterContent',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchAdminRegister.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchAdminRegister.fulfilled, (state, action) => {
            state.isLoading = false
            state.contents = action.payload
        })
        builder.addCase(fetchAdminRegister.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        builder.addCase(fetchAllAdmin.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchAllAdmin.fulfilled, (state, action) => {
            state.isLoading = false
            state.allAdmincontents = action.payload
        })
        builder.addCase(fetchAllAdmin.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        //  AGENT UPDATE 
        builder.addCase(patchAgent.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(patchAgent.fulfilled, (state, action) => {
            state.isLoading = false
            state.agentUpdateContent = action.payload
        })
        builder.addCase(patchAgent.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })
          //  AGENT LIST 
          builder.addCase(agentList.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(agentList.fulfilled, (state, action) => {
            state.isLoading = false
            state.agentListContent = action.payload
        })
        builder.addCase(agentList.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

           //  PERMISSION ACCESS AGENT  
           builder.addCase(agentAccessPermisson.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(agentAccessPermisson.fulfilled, (state, action) => {
            state.isLoading = false
            state.agentListContent = action.payload
        })
        builder.addCase(agentAccessPermisson.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

            //  AGENT GET BY ID 
            builder.addCase(fetchAgentById.pending, (state) => {
                state.isLoading = true
            })
            builder.addCase(fetchAgentById.fulfilled, (state, action) => {
                state.isLoading = false
                state.agentByIdContent = action.payload
            })
            builder.addCase(fetchAgentById.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.error.message
            })

    },
})

export default adminRegisterSlice.reducer