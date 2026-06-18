const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    try {
      if (!roles.includes(req.user.role)) {
        return res.status(403).json({
          message: "access denied",
        });
      }

      next();
    } catch (error) {
      console.log(error);

      return res.status(500).json({
        message: "some error happened",
      });
    }
  };
};

export { authorizeRoles };