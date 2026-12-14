const jwt = require("jsonwebtoken");
const User = require("./../schema/user");
const appError = require("./../utils/appError");
const catchAsync = require("./../utils/catchAsync");

const Auth = catchAsync(async (req, res, next) => {
  const io = req.app.get("socketio");
  let token = req.header("Authorization").replace("Bearer ", "");
  
  // Check if token exists
  if (!token) {
    throw new appError("Not getting token", 400);
  } 
  
  // Verify and decode the token
  try {
    const decoded = jwt.verify(token, "soyal");
    const user = await User.findOne({
      _id: decoded._id,
      "tokens.token": token,
    });
    
    // Check if user exists
    if (!user) {
      return res.status(401).send({ status: false, msg: "Please login" });
    }

    // Attach token and user to request object
    req.token = token;
    req.user = user;
    
    // Move to the next middleware
    next();
  } catch (error) {
    console.error("JWT verification error:", error.message);
    return res.status(401).send({ status: false, msg: "Invalid token" });
  }
});

module.exports = Auth;
