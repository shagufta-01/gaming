import { createSlice } from "@reduxjs/toolkit";
import { fetchAddCaseSabPaisa, fetchTxnSabPaisa,fetchRazorpayDeposit,fetchRazorpayTxnStatus,fetchKvmpayIn,fetchkvmpayTxnStatus,fetchIOPpayIn ,fetchReqMannualDeposit, createOrderBustoApi} from "./addCaseApi";

const initialState = {
    contents: [],
    subPaisaTxnContent:[],
    razorpayDepositContent:[],
    razorpayTxnContent:[],
    kvmPayCreateTxn:[],
    IOPPayCreateTxn:[],
    reqMannualDepositContent:[],
    kvmPayTxnStatusContent:[],
    isLoading: false,
    error: null,
};

export const AddCaseSlice = createSlice({
    name: "addCaseApiContent",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchAddCaseSabPaisa.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(fetchAddCaseSabPaisa.fulfilled, (state, action) => {
            state.isLoading = false;
            state.contents = action.payload;
        });
        builder.addCase(fetchAddCaseSabPaisa.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });
        builder.addCase(fetchTxnSabPaisa.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(fetchTxnSabPaisa.fulfilled, (state, action) => {
            state.isLoading = false;
            state.subPaisaTxnContent = action.payload;
        });
        builder.addCase(fetchTxnSabPaisa.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });

        builder.addCase(fetchRazorpayTxnStatus.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(fetchRazorpayTxnStatus.fulfilled, (state, action) => {
            state.isLoading = false;
            state.razorpayDepositContent = action.payload;
        });
        builder.addCase(fetchRazorpayTxnStatus.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });

        builder.addCase(fetchRazorpayDeposit.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(fetchRazorpayDeposit.fulfilled, (state, action) => {
            state.isLoading = false;
            state.razorpayTxnContent = action.payload;
        });
        builder.addCase(fetchRazorpayDeposit.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });

        builder.addCase(fetchKvmpayIn.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(fetchKvmpayIn.fulfilled, (state, action) => {
            state.isLoading = false;
            state.kvmPayCreateTxn = action.payload;
        });
        builder.addCase(fetchKvmpayIn.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });

        builder.addCase(fetchkvmpayTxnStatus.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(fetchkvmpayTxnStatus.fulfilled, (state, action) => {
            state.isLoading = false;
            state.kvmPayTxnStatusContent = action.payload;
        });
        builder.addCase(fetchkvmpayTxnStatus.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });

        builder.addCase(fetchIOPpayIn.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(fetchIOPpayIn.fulfilled, (state, action) => {
            state.isLoading = false;
            state.IOPPayCreateTxn = action.payload;
        });
        builder.addCase(fetchIOPpayIn.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });
        //================================
        builder.addCase(fetchReqMannualDeposit.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(fetchReqMannualDeposit.fulfilled, (state, action) => {
            state.isLoading = false;
            state.reqMannualDepositContent = action.payload;
        });
        builder.addCase(fetchReqMannualDeposit.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });

        builder.addCase(createOrderBustoApi.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(createOrderBustoApi.fulfilled, (state, action) => {
            state.isLoading = false;
            state.reqMannualDepositContent = action.payload;
        });
        builder.addCase(createOrderBustoApi.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });
    },
});

export default AddCaseSlice.reducer;
