const NotificationToken = require("../schema/NotificationToken");
const catchAsync = require("../utils/catchAsync");


// exports.saveToken = async (req, res) => {
//   try {
//     const { token } = req.body;
  
//     const userId = req.User._id;
//   console.log(userId,"userId")

//     if (!token) {
//       return res.status(400).json({ success: false, message: "Token is required" });
//     }

//     // Upsert FCM token
//     await NotificationToken.findOneAndUpdate(
//       { user: userId },
//       { token },
//       { upsert: true, new: true }
//     );

//     res.status(200).json({ success: true, message: "Token saved successfully" });
//   } catch (err) {
//     console.error("Error saving token:", err);
//     res.status(500).json({ success: false, message: "Internal server error" });
//   }
// };

exports.saveToken = catchAsync(async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ Status: "error", message: "FCM token is required" });
  }

  const existing = await NotificationToken.findOne({ token });
  if (!existing) {
    await NotificationToken.create({ token });
  }

  res.status(200).json({ Status: "success", message: "Token saved" });
});
