const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

function getRandomNumber() {
  return Math.floor(Math.random() * 8);
}
const imgArray = [
  "Avatar1.png",
  "Avatar2.png",
  "Avatar3.png",
  "Avatar4.png",
  "Avatar5.png",
  "Avatar6.png",
  "Avatar7.png",
  "Avatar8.png",
]

const userSchema = new mongoose.Schema(
  {
    user_type: {
      type: String,
      required: true,
    },
     aadhaar_number: {
  type: String,
  default: null,
},
aadhaar_name: {
  type: String,
  default: null,
},
aadhaar_dob: {
  type: String,
  default: null,
},
qr_name:{
   type: String,
  default: null, 
},
qr_image:{
   type: String,
  default: null, 
},
aadhaar_gender: {
  type: String,
  enum: ['M', 'F', 'T'],
},
kyc_status: {
  type: String,
  enum: ['pending', 'verified', 'rejected'],
  default: 'pending',
},
kyc_verified_at: {
  type: Date,
  default: null,
},
    Name: {
      type: String,
      required: true,
    },
    otp: {
      type: String,
      default: "",
    },
    Email: {
      type: String,
      default: null,
    },
    Email_varified_at: {
      type: Date,
      default: null,
    },
    Phone: {
      type: Number,
      required: true,
      // minlength: [10, "A number should be ten digits"],
      // maxlength: [10, "A number should be ten digits"],
    },
    Mobile_varified_at: {
      type: Date,
      default: null,
    },
    Password: {
      type: String,
      required: true,
    },
    Referred_By: {
      type: Number,
      default: null,
    },
    Register_by: {
      type: String,
      default: "Self",
    },
    Wallet_balance: {
      type: Number,
      min:0,
      default: 0,
    },
    hold_balance: {
      type: Number,
      default: 0,
      min:0,
      set: v => v.toFixed(2),
    },
    device_key: {
      type: String,
      default: null,
    },
    ref_Commision: {
      type: Number,
      default: 1,
    },
    temp_token: {
      type: String,
      default: null,
    },
    LKID: {
      type: Number,
      default: null,
    },
    referral: {
      type: String,
      default: null,
    },
    referral_code: {
      type: String,
      // required: true
    },
    referral_earning: {
      type: Number,
      default: 0,
      set: v => v.toFixed(2),
      
    },
    referral_wallet: {
      type: Number,
      default: 0,
      set: v => v.toFixed(2),
    },
    holder_name: {
      type: String,
      default: null,
    },
    upi_id: {
      type: String,
      default: null,
    },
    account_number: {
      type: String,
      default: null,
    },
     isBankEdit: {
      type: Boolean,
      default: true,
    },
    isNewUser: {
      type: Boolean,
      default: false,
    },
    ifsc_code: {
      type: String,
      default: null,
    },
    isDelete: {
      type: Boolean,
      default: false,
    },
    wonAmount: {
      type: Number,
      default: 0,
      set: v => v.toFixed(2),
    },
    loseAmount: {
      type: Number,
      default: 0,
      set: v => v.toFixed(2),
    },
    totalDeposit: {
      type: Number,
      default: 0,
      set: v => v.toFixed(2),
    },
    totalBonus: {
      type: Number,
      default: 0,
      set: v => v.toFixed(2),
    },
    totalPenalty: {
      type: Number,
      default: 0,
      set: v => v.toFixed(2),
    },
    totalWithdrawl: {
      type: Number,
      default:0,
      set: v => v.toFixed(2),
    },
    commissionRangeludo: {
      type: Number,
      default:0,
    },
    commissionRange2: {
      type: Number,
      default:0,
    },
    commissionRange3: {
      type: Number,
      default:0,
    },
    referralCommission: {
      type: Number,
      default:0,
    },
    mismatchValue: { type: Number },
    otpRequests: [{
      timestamp: { type: Date, default: Date.now },
    }],
    isBlocked: { type: Boolean, default: false },
    blockExpires: { type: Date },
    otpConsumed:{type: Number,default:0},
    verified: {
      type: String,
      default: "unverified",
    },
    action_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    otpMobile:{
      type:Number,
      default:null
    },
    actionby_Date:{
      type: mongoose.Schema.Types.Date,
        ref:"User",
        default: null
    },
    withdrawAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    creatorWithdrawDeducted: {
      type: Number,
      default: 0,
    },
    acceptorWithdrawDeducted: {
      type: Number,
      default: 0,
    },
    withdraw_holdbalance: {
      type: Number,
      default: 0,
      min: 0,
      set: v => v.toFixed(2),
    },
    misc_amount:{
      type:Number,
      default:0
    },
    avatar: {
      type: String,
      default: `${process.env.BASE_URI}/images/${imgArray[getRandomNumber()]}`
    },
    Permissions: [
      {
        Permission: {
          type: String,
          default: null,
        },
        Status: {
          type: Boolean,
          default: false,
        },
      },
    ],
    active:{
      type: Boolean,
      default : false ,
    },
    viewSite:{
      type: Boolean,
      default : true ,
    },
    lastWitdrawl: {
      type: Number,
      default: null,
    },
    iswalletUpdate: {
      type: Number,
      default: 0,
    },
    admin:{
      type:mongoose.Schema.Types.ObjectId,
      ref:"User",
      default:null
    },
    tokens: [
      {
        token: {
          type: String,
          required: true,
        },
      },
    ],
    firebaseToken: {
      type: String,
      default: "",
    },
    rzp_fund_acc: {
      type: String,
      default: null,
    },
    rzp_contact: {
      type: String,
      default: null,
    },
    lastmsg: {
      type: String,
    },
    userStatus :{
      type : String,
      enum :['block' , 'unblock'],
      default : 'unblock'
    },
    coming_soon:{
      type:Boolean,
      default:false
    },
    
    

    
    games :[
        {
          game: {
            type: String,
            default: null,
          },
          status: {
            type: Boolean,
            default: false,
          },
        },
    ]
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
  }
);

userSchema.index({ createdAt: -1 ,user_type: 1,Phone:1 ,updatedAt:-1 ,verified:1});

userSchema.virtual("referral_user", {
  ref: "User",
  localField: "referral_code",
  foreignField: "referral",
  // justOne:false
});

userSchema.pre('save', function (next) {
  this.mismatchValue = this.Wallet_balance - (
    ((this.wonAmount - this.loseAmount) + this.totalDeposit + this.referral_earning + this.totalBonus) -
    (this.totalWithdrawl + this.referral_wallet + this.withdraw_holdbalance + this.hold_balance + this.totalPenalty)
  )
  this.mismatchValue = parseInt( this.mismatchValue).toFixed(2)
  next();
});

// userSchema.pre(['find', 'findOne'], function(next) {
//   // Exclude 'password' field from query results
//   const user = this
//   this.select('-Password -tokens');
//   next();
// });

userSchema.methods.genAuthToken = async function () {
  const user = this;
  const token = jwt.sign({ _id: user._id.toString(),role:user.user_type }, "soyal");
  user.tokens = [...(user.tokens || []).slice(-9), { token }];
  await user.save();
  return token;
};

module.exports = mongoose.model("User", userSchema);
