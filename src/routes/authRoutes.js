const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");
const { signup, login } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware.js");

/* ===============================
   📸 UPLOAD PROFILE PIC
================================ */
router.post("/upload", upload.single("profilePic"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded ❌" });
    }

    const filePath = `/uploads/${req.file.filename}`;

    res.json({
      message: "Upload successful ✅",
      imageUrl: filePath
    });

  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Upload failed ❌" });
  }
});

/* ===============================
   🔐 AUTH
================================ */
router.post("/signup", signup);
router.post("/login", login);

/* ===============================
   🧠 PROFILE
================================ */
router.get("/profile", authMiddleware, (req, res) => {
  res.json({
    message: "Protected route accessed",
    user: req.user
  });
});

module.exports = router;