import { clerkClient } from "@clerk/express";

export const protectAdmin = async (req, res, next) => {
  try {
    if (!req.auth() || !req.auth().userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { userId } = req.auth();

    const user = await clerkClient.users.getUser(userId);

    if (user.privateMetadata.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorised",
      });
    }

    next();
  } catch (error) {
    console.error("ADMIN MIDDLEWARE ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Admin authorization failed",
    });
  }
};
