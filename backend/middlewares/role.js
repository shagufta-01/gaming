const RoleBase = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.user_type)) {
            return next(
                res.send("only admin allow")
            )
        }
        next()
    }
}

module.exports = RoleBase