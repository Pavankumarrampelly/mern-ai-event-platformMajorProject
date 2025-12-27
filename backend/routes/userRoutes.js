const express = require("express");
const multer = require("multer");
const mongoose = require("mongoose");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const {
  User,
  Event,
  RegisteredEvent,
  UserInterests,
  EventFeedback,
  Group,
} = require("../models");

const router = express.Router();

// temp folder for face image
const upload = multer({ dest: "temp/" });

/* ================= USER REGISTRATION WITH FACE VERIFICATION ================= */

router.post("/register", upload.single("face"), async (req, res) => {
  try {
    const { name, email, rollNumber, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { rollNumber }],
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Face image is required",
      });
    }

    const facePath = req.file.path;

    const faces = await mongoose.connection
      .collection("faces.files")
      .find({ encoding: { $exists: true } })
      .toArray();

    if (!faces.length) {
      fs.unlinkSync(facePath);
      return res.status(500).json({
        success: false,
        message: "No registered faces found. Contact admin.",
      });
    }

    const encodings = faces.map((f) => f.encoding);

    const python = spawn("py", [
      "-3.10",
      path.join(__dirname, "../ai_models/face_match.py"),
      facePath,
      JSON.stringify(encodings),
    ]);

    let output = "";

    python.stdout.on("data", (data) => {
      output += data.toString();
    });

    python.stderr.on("data", (err) => {
      console.error("🐍 Python error:", err.toString());
    });

    python.on("close", async () => {
      fs.unlinkSync(facePath);

      let result;
      try {
        result = JSON.parse(output);
      } catch {
        return res.status(500).json({
          success: false,
          message: "Face recognition failed",
        });
      }

      if (!result.match) {
        return res.status(401).json({
          success: false,
          message: "Face not recognized. Registration failed.",
        });
      }

      await new User({
        name,
        email,
        rollNumber,
        password,
        isVerified: true,
      }).save();

      res.json({
        success: true,
        message: "Registration successful",
      });
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/* ================= USER LOGIN ================= */

router.post("/login", async (req, res) => {
  try {
    const { rollNumber, password } = req.body;

    const user = await User.findOne({ rollNumber });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid roll number or password",
      });
    }

    res.json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        rollNumber: user.rollNumber,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/* ================= USER INTERESTS ================= */

router.post("/interests", async (req, res) => {
  try {
    console.log("🔥 SAVE INTERESTS BODY:", req.body);

    const { userId, interests, hobbies, skills, department, year } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID missing",
      });
    }
    const exists = await UserInterests.findOne({ userId });
if (!exists) {
  console.log("🆕 Creating interests for user:", userId);
} else {
  console.log("♻ Updating interests for user:", userId);
}


    const userInterests = await UserInterests.findOneAndUpdate(
      { userId },
      { interests, hobbies, skills, department, year },
      { upsert: true, new: true }
    );

    console.log("✅ SAVED:", userInterests);

    res.json({
      success: true,
      message: "Interests saved successfully",
      userInterests,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/interests/:userId", async (req, res) => {
  const userInterests = await UserInterests.findOne({
    userId: req.params.userId,
  });
  res.json({ success: true, userInterests });
});

/* ================= EVENT SUGGESTION (AI) ================= */

/* ================= EVENT SUGGESTION (AI) ================= */

router.get("/suggested-events/:userId", async (req, res) => {
  try {
    console.log("🔥 SUGGEST EVENTS FOR USER:", req.params.userId);

    const userInterests = await UserInterests.findOne({
      userId: new mongoose.Types.ObjectId(req.params.userId)
    });

    if (!userInterests) {
      return res.json({
        success: false,
        message: "No interests found",
      });
    }

    const events = await Event.find({}).lean(); // ✅ IMPORTANT
    console.log("📅 EVENTS FOUND:", events.length);

    if (!events.length) {
      return res.json({
        success: true,
        suggestedEvents: [],
      });
    }

    const userProfile = [
      ...(userInterests.interests || []),
      ...(userInterests.hobbies || []),
      ...(userInterests.skills || []),
    ];

    console.log("🧠 USER PROFILE:", userProfile);

    // ✅ Convert events to minimal plain objects (VERY IMPORTANT)
    const eventsData = events.map(e => ({
      _id: e._id,
      eventName: e.eventName,
      eventStack: e.eventStack,
      eventDate: e.eventDate,
      eventPlace: e.eventPlace,
      coordinator: e.coordinator,
      description: e.description || "",
    }));

    const python = spawn("py", [
      "-3.10",
      path.join(__dirname, "../ai_models/event_recommendation.py"),
      JSON.stringify(userProfile),
      JSON.stringify(eventsData),
    ]);

    let output = "";
    let errorOutput = "";

    python.stdout.on("data", (data) => {
      output += data.toString();
    });

    python.stderr.on("data", (err) => {
      errorOutput += err.toString();
      console.error("🐍 PYTHON STDERR:", err.toString());
    });

    python.on("close", (code) => {
      if (code !== 0) {
        return res.status(500).json({
          success: false,
          message: "AI process failed",
          error: errorOutput,
        });
      }

      if (!output.trim()) {
        return res.status(500).json({
          success: false,
          message: "AI service returned empty response",
        });
      }

      let result;
      try {
        result = JSON.parse(output);
      } catch (err) {
        console.error("❌ JSON PARSE ERROR:", output);
        return res.status(500).json({
          success: false,
          message: "AI response parse error",
        });
      }
      console.log("🎯 AI RESULT:", result);


      return res.json({
        success: true,
        suggestedEvents: result,
      });
    });

  } catch (error) {
    console.error("❌ SUGGEST EVENTS ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
  
});


/* ================= OTHER ROUTES ================= */

router.get("/all-events", async (req, res) => {
  const events = await Event.find({}).sort({ eventDate: 1 });
  res.json({ success: true, events });
});

router.post("/register-event", async (req, res) => {
  await new RegisteredEvent(req.body).save();
  res.json({ success: true });
});

router.post("/feedback", async (req, res) => {
  await new EventFeedback(req.body).save();
  res.json({ success: true });
});

router.get("/groups/:userId", async (req, res) => {
  const groups = await Group.find({
    members: req.params.userId,
    isActive: true,
  }).populate("members", "name email rollNumber");

  res.json({ success: true, groups });
});

router.get("/registered-events/:userId", async (req, res) => {
  const registeredEvents = await RegisteredEvent.find({
    userId: req.params.userId,
  })
    .populate("eventId", "eventName eventDate eventPlace")
    .sort({ registrationDate: -1 });

  res.json({ success: true, registeredEvents });
});

module.exports = router;
