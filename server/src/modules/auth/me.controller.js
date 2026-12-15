export const getCurrentUser = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "User profile fetched successfully.",
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        isEmailVerified: req.user.isEmailVerified,
      },
    },
  });
};