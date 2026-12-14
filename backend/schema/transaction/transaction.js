const mongoose = require("mongoose")

const transactionSchema = new mongoose.Schema({
    cf_order_id: {
        type: String,
        trim: true
    },
    order_id: {
        type: String,
        lowercase:true
    },
    upi_app: {
        type: String,
    },
    method:{
        type:String,
        default:null
    },
    User_id: {
        type: mongoose.Schema.Types.ObjectId,
        // required: true,
        default:null,
        ref: "User"
    },
    amount: {
        type: Number,
        required: true
    },
    emergencyCharges: {
        type: Number,
        default:0
    },
    depositCharges: {
        type: Number,
        default:0
    },
    withdrawCharges: {
        type: Number,
        default:0
    },
    exchangeCharges: {
        type: Number,
        default:0
    },
    typeOfCharges:{
        type:String,
        default:null
    },
    upi_no: {
        type: Number,
        default:null,
    },
    upi_id: {
        type: String,
        default:null,
    },
    closing_balance: {
        type: Number,
        default:null,
    },
    Withdraw_type:{
        type: String,
        default:null
    },
    Req_type: {
        type: String,
        default:null
    },
    client_ip: {
        type: String,
        default:null
    },
    client_forwarded_ip: {
        type: String,
        default:null
    },
    client_remote_ip: {
        type: String,
        default:null
    },
    action_by: {
        type: mongoose.Schema.Types.ObjectId,
        required: false,
        ref: "User",//Added By team
        default:null
    },
    payment_gatway: {
        type: String,
        default:null
    },
    varified_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },
    referred_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },
    status: {
        type: String,
        default: "none"
    },
    Status_reason: {
        type: String,
    },
    order_token:{
        type: String,
    },
    referenceId:{
        type:String,
        default:null
    },
    txn_msg:{
          type:String,
        default:null
    },
     emergencyWithdraw:{
        type:Boolean,
    },
    paymentImage:{
          type:String,
        default:null
    },
    invoiceId:{
        type:String,
        default:null
    },
    user_t_data_id:{
        type: mongoose.Schema.Types.ObjectId,
        required: false,
        ref: "user_t_data",//Added By manoj
        default:null
    },
    global_t_data_id:{
        type: mongoose.Schema.Types.ObjectId,
        required: false,
        ref: "global_t_data",//Added By manoj
        default:null
    },
    lock: {
        type: Boolean,
        default: false
    },
    isChecked:{
        type:Boolean,
        default:false
    },
 passToGateway:{
        type:Boolean,
        default:false
    },
    bonus_gatway:{
        type: String,
        default:null
    },
    wallet_to:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        default:null
    },
    gstAmount:{
        type: Number,
        default:0
    },
    busstoToken: {
        type: String,
        default: null,
      },
    transaction_id: {
        type: String,
        default: null,
      },
      taken:{
        type:String,
        default:null
    },
    method:{
        type:String,
        default:null
    },
}, {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
  })

  transactionSchema.virtual("temps", {
    ref: "Temp",
    localField: "User_id",
    foreignField: "user",
  });

const Transaction = mongoose.model("transaction", transactionSchema)
module.exports = Transaction