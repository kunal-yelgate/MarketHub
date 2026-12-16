
const VALID_ROLES = ["customer", "seller", "admin"];

export const authorizeRoles = (...allowedRoles) => {
  if (
    allowedRoles.length === 0 ||
    !allowedRoles.every((role) => VALID_ROLES.includes(role))
  ) {
    throw new Error("Invalid or missing roles in authorizeRoles().");
  }

  return (req, res, next) => {
    // Ensure the user has been authenticated first.
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Check user permissions.
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    next();
  };
};
