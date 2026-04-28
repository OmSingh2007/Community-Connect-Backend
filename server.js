const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");

// Initialize Firebase Admin with your secret key
const serviceAccount = require("./serviceAccountKey.json");
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const app = express();

// Middleware
app.use(cors()); // Allows your React frontend to talk to this server
app.use(express.json());

// The Push Notification Endpoint
app.post("/api/dispatch-alert", async (req, res) => {
  const { tokens, category, location } = req.body;

  if (!tokens || tokens.length === 0) {
    return res.status(400).json({ error: "No device tokens provided." });
  }

  // Build the FCM payload
  const payload = {
    notification: {
      title: "🚨 Emergency Dispatch",
      body: `You have been deployed! Category: ${category || "Unknown"}. Location: ${location || "Unknown"}.`
    },
    tokens: tokens
  };

  try {
    const response = await admin.messaging().sendEachForMulticast(payload);
    console.log(`Successfully sent ${response.successCount} messages.`);
    res.status(200).json({ success: true, message: "Alerts sent!" });
  } catch (error) {
    console.error("FCM Error:", error);
    res.status(500).json({ error: "Failed to send alerts." });
  }
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Dispatch Command Center running on port ${PORT}`);
});