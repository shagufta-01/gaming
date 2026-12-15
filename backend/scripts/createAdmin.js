const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

dotenv.config({ path: path.join(__dirname, "..", ".env") });
dotenv.config({ path: path.join(__dirname, "..", "config.env") });

const User = require("../schema/user");
const { code_gen } = require("../utils/commonService");

const PERMISSION_NAMES = [
  "dashboard",
  "earning",
  "allAdmins",
  "newAdmin",
  "allUsers",
  "newUser",
  "pendingKyc",
  "completedKyc",
  "rejectKyc",
  "allChallenge",
  "completedChallenge",
  "conflictChallenge",
  "cancelledChallenge",
  "runningChallenge",
  "newChallenge",
  "addPenalty",
  "addBonus",
  "depositHistory",
  "withdrawlHistory",
  "allWithdrawlReq",
  "allDepositReq",
  "DepositeManual",
  "pages",
  "bonusHistory",
  "bonusReport",
  "withdrawalReport",
  "depositReport",
  "penaltyReport",
  "supportChat",
  "pushNotification",
  "updateLegalData",
  "perDayReferralEarning",
  "perDayReferralReedemEarning",
  "completeKycReport",
  "blockedUser",
  "unblockedUser",
  "adminEarningReport",
  "reports",
  "gamesList",
  "addNewGame",
  "dddNewGame",
  "websiteSetting",
  "settings",
  "gamesDetails",
  "transactions",
  "users",
  "addNewAgent",
  "allAgents",
  "agents",
  "home",
  "userOverview",
  "totalAgents",
  "totalUser",
  "totalActiveUser",
  "totalInActiveUser",
  "totalBlockedUser",
  "commissionOverview",
  "totalCommission",
  "totalDepositAmount",
  "totalPenalty",
  "totalBonus",
  "totalWithdrawalAmount",
  "totalReferralReedem",
  "totalReferralWalletBalance",
  "gamesOverview",
  "totalGames",
  "totalSuccessGame",
  "totalCancelledGame",
  "totalPendingGames",
  "depositOverview",
  "totalGatewayDeposit",
  "totalGatewayReverse",
  "depositRequestOverview",
  "totalConflictGames",
  "payoutSummary",
  "revenue",
  "bankDetails",
  "withdrawlRequestOverview",
  "totalWithdrawRequest",
  "withdrawSuccessRequest",
  "withdrawPendingRequest",
  "withdrawCancelRequest",
  "withdrawholdBalance",
  "userMobile",
  "dashGraph",
  "otpLockedUserReport",
  "otpUnlockedUserReport",
  "inactiveUserReport",
  "lockedUser",
  "pageSetting",
  "editCommission",
];

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (key.startsWith("--") && i + 1 < argv.length) {
      args[key.slice(2)] = argv[i + 1];
      i += 1;
    }
  }
  return args;
}

async function createAdmin() {
  const args = parseArgs(process.argv.slice(2));
  const Name = args.name || "Admin";
  const Phone = Number(args.phone || 1100110011);
  const plainPassword = args.password || "Admin@123";

  if (!Number.isInteger(Phone) || String(Phone).length !== 10) {
    throw new Error("Phone must be a 10-digit number.");
  }

  const uri =
    process.env.DATABASE_URL ||
    process.env.MONGO_URI ||
    "mongodb://127.0.0.1:27017/ncrfun";

  await mongoose.connect(uri);

  const existing = await User.findOne({ Phone, user_type: "Admin" });
  if (existing) {
    console.log(
      `Admin account already exists for Phone ${Phone} (id: ${existing._id}).`
    );
    return;
  }

  const referral_code = await code_gen();
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(plainPassword, salt);
  const permissions = PERMISSION_NAMES.map((permission) => ({
    Permission: permission,
    Status: true,
  }));

  const adminUser = new User({
    Name,
    Phone,
    Password: hashedPassword,
    user_type: "Admin",
    referral_code,
    otpMobile: Phone,
    Permissions: permissions,
    active: true,
  });

  await adminUser.genAuthToken();

  console.log(
    `Created Admin account: id=${adminUser._id}, Name=${adminUser.Name}, Phone=${adminUser.Phone}, active=${adminUser.active}, permissions=${adminUser.Permissions.length}`
  );
}

createAdmin()
  .catch((err) => {
    console.error("Failed to create admin account:", err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
