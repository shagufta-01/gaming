module.exports = (fn) => {
  //if resolve then it return
  return (res, req, next) => {
   return fn(res, req, next).catch((err)=>{
    // console.log(err);
    next(err)
   }); //if reject then it give error by catch
  };
};
