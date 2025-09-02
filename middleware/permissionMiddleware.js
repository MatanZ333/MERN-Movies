const { readPermissions } = require("../utils/jsonHandler");

const checkPermission = (requiredPermissions) => {
  return (req, res, next) => {
    const userId = req.user.id;
    const userPermissions =
      readPermissions().find((p) => p.id === userId)?.permissions || [];

    const hasPermission = requiredPermissions.some((p) =>
      userPermissions.includes(p)
    );
    if (!hasPermission) {
      return res
        .status(403)
        .json({ message: "Forbidden: Insufficient permissions" });
    }
    next();
  };
};

const isAdminOnly = (req, res, next) => {
  const userId = req.user.id;
  const userPermissions =
    readPermissions().find((p) => p.id === userId)?.permissions || [];

  if (userPermissions.includes("View Movies")) {
    return next();
  }

  return res.status(403).json({ message: "Forbidden: Admin only" });
};

module.exports = { checkPermission, isAdminOnly };
