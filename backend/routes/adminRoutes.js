const express = require('express');
const multer = require('multer');
const mongoose = require("mongoose");
const { GridFsStorage } = require("multer-gridfs-storage");
const path = require('path');
const { spawn } = require('child_process');
const fs = require("fs");
const os = require("os");

const router = express.Router();
const faceStorage = new GridFsStorage({
  db: mongoose.connection,
  file: (req, file) => ({
    filename: `face-${Date.now()}-${file.originalname}`,
    bucketName: "faces",
  }),
});

const faceUpload = multer({ storage: faceStorage });
/* ===== GRIDFS STORAGE ===== */
const storage = new GridFsStorage({
  db: mongoose.connection,
  file: () => ({
    filename: `face-${Date.now()}`,
    bucketName: "faces",
  }),
});

const upload = multer({ storage });

/* ===== UPLOAD FACE + ENCODE ===== */
router.post("/upload-face", upload.single("face"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const tempPath = path.join(os.tmpdir(), `${req.file.id}.jpg`);

    const bucket = new mongoose.mongo.GridFSBucket(
      mongoose.connection.db,
      { bucketName: "faces" }
    );

    const downloadStream = bucket.openDownloadStream(req.file.id);
    const writeStream = fs.createWriteStream(tempPath);
    downloadStream.pipe(writeStream);

    writeStream.on("finish", () => {
      const python = spawn("python", [
        path.join(__dirname, "../ai_models/face_encode.py"),
        tempPath,
      ]);

      let output = "";

      python.stdout.on("data", (d) => (output += d.toString()));
      python.stderr.on("data", (e) => console.error(e.toString()));

      python.on("close", async () => {
        fs.unlinkSync(tempPath);

        const result = JSON.parse(output);

        if (!result.success) {
          return res.status(400).json({ message: "No face detected" });
        }

        await mongoose.connection
          .collection("faces.files")
          .updateOne(
            { _id: req.file.id },
            { $set: { encoding: result.encoding } }
          );

        res.json({ success: true });
      });
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
/* ================= DISK STORAGE (EVENT ICONS) ================= */
const iconStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const iconUpload = multer({ storage: iconStorage });

/* ================= FACE UPLOAD + FACE ENCODING ================= */
router.post("/upload-face", faceUpload.single("face"), async (req, res) => {
  console.log("BODY:", req.body);
  console.log("FILE:", req.file);
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // TEMP FILE PATH
    const tempPath = path.join(
      os.tmpdir(),
      `${req.file.id}-${req.file.originalname}`
    );

    // READ IMAGE FROM GRIDFS
    const bucket = new mongoose.mongo.GridFSBucket(
      mongoose.connection.db,
      { bucketName: "faces" }
    );

    const downloadStream = bucket.openDownloadStream(req.file.id);
    const writeStream = fs.createWriteStream(tempPath);

    downloadStream.pipe(writeStream);

    writeStream.on("finish", () => {

      // ✅ FIXED PATH (ONLY CHANGE)
      const python = spawn("python", [
        path.join(__dirname, "../ai_models/face_encode.py"),
        tempPath
      ]);

      let output = "";

      python.stdout.on("data", data => {
        output += data.toString();
      });

      python.stderr.on("data", err => {
        console.error("🐍 Python Error:", err.toString());
      });

      python.on("close", async () => {
        fs.unlinkSync(tempPath); // delete temp file

        const result = JSON.parse(output);

        if (!result.success) {
          return res.status(400).json({
            success: false,
            message: "No face detected in image"
          });
        }

        // SAVE FACE ENCODING IN DB
        await mongoose.connection
          .collection("faces.files")
          .updateOne(
            { _id: req.file.id },
            {
              $set: {
                encoding: result.encoding,
                userId: req.body.userId || null
              }
            }
          );

        res.json({
          success: true,
          message: "Face registered successfully",
          fileId: req.file.id
        });
      });
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Face registration failed"
    });
  }
});


const { User, Event, RegisteredEvent, Group, EventFeedback } = require('../models');

// Admin login 
router.post('/login', async (req, res) => { try { const { username, password } = req.body; if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) { res.json({ success: true, message: 'Admin login successful', admin: { username } }); } else { res.status(401).json({ success: false, message: 'Invalid credentials' }); } } catch (error) { res.status(500).json({ success: false, message: error.message }); } });

// Get all registered users
router.get('/users', async (req, res) => { try { const users = await User.find({}, '-password'); res.json({ success: true, users }); } catch (error) { res.status(500).json({ success: false, message: error.message }); } });

// Add new event
router.post('/events', iconUpload.single('iconImage'), async (req, res) => {
 try { const eventData = { ...req.body, iconImage: req.file ? req.file.filename : '' }; const newEvent = new Event(eventData); await newEvent.save(); res.json({ success: true, message: 'Event added successfully', event: newEvent }); } catch (error) { res.status(500).json({ success: false, message: error.message }); } });

// Get all events
router.get('/events', async (req, res) => { try { const events = await Event.find({}).sort({ createdAt: -1 }); res.json({ success: true, events }); } catch (error) { res.status(500).json({ success: false, message: error.message }); } });

// Get registered events
router.get('/registered-events', async (req, res) => { try { const registeredEvents = await RegisteredEvent.find({}) .populate('eventId', 'eventName eventDate') .populate('userId', 'name email rollNumber') .sort({ registrationDate: -1 }); res.json({ success: true, registeredEvents }); } catch (error) { res.status(500).json({ success: false, message: error.message }); } });

// Get groups
router.get('/groups', async (req, res) => { try { const groups = await Group.find({ isActive: true }) .populate('members', 'name email rollNumber') .sort({ formationDate: -1 }); res.json({ success: true, groups }); } catch (error) { res.status(500).json({ success: false, message: error.message }); } }); 
// Get analytics data
 router.get('/analytics', async (req, res) => { try { const feedbacks = await EventFeedback.find({}) .populate('eventId', 'eventName') .populate('userId', 'name'); if (feedbacks.length === 0) { return res.json({ success: true, analytics: { totalFeedbacks: 0, sentimentDistribution: { positive: 0, neutral: 0, negative: 0 }, averageScore: 0, eventWiseFeedback: [] } }); } const feedbackData = feedbacks.map(f => ({ feedback: f.feedback, rating: f.rating, eventName: f.eventId?.eventName || 'Unknown Event' })); const pythonProcess = spawn('python', [ path.join(__dirname, '../ai_models/sentiment_analysis.py'), JSON.stringify(feedbackData) ]); let sentimentResult = ''; pythonProcess.stdout.on('data', (data) => { sentimentResult += data.toString(); }); pythonProcess.on('close', async (code) => { try { const analytics = JSON.parse(sentimentResult); for (let i = 0; i < feedbacks.length; i++) { if (analytics.details && analytics.details[i]) { feedbacks[i].sentiment = analytics.details[i].sentiment; feedbacks[i].sentimentScore = analytics.details[i].score; await feedbacks[i].save(); } } res.json({ success: true, analytics }); } catch (parseError) { res.status(500).json({ success: false, message: 'Error processing sentiment analysis' }); } }); } catch (error) { res.status(500).json({ success: false, message: error.message }); } }); 
 // ================= GENERATE GROUPS USING AI/ML =================

router.post('/generate-groups', async (req, res) => {
  try {
    console.log("🚀 GROUP GENERATION STARTED");

    // 1️⃣ Fetch users with interests
    const usersWithInterests = await User.aggregate([
      {
        $lookup: {
          from: 'userinterests',
          localField: '_id',
          foreignField: 'userId',
          as: 'interests'
        }
      },
      {
        $match: {
          'interests.0': { $exists: true }
        }
      }
    ]);

    console.log("👥 USERS WITH INTERESTS:", usersWithInterests.length);

    if (usersWithInterests.length < 2) {
      return res.json({
        success: false,
        message: 'Not enough users with interests for group formation'
      });
    }

    // 2️⃣ Fetch event participation
    const eventParticipation = await RegisteredEvent.find({})
      .populate('eventId', 'eventStack eventName');

    // 3️⃣ Prepare user data for Python
    const userData = usersWithInterests.map(user => ({
      userId: user._id.toString(),
      interests: user.interests[0]?.interests || [],
      hobbies: user.interests[0]?.hobbies || [],
      skills: user.interests[0]?.skills || [],
      name: user.name || "User"
    }));

    // 4️⃣ Prepare events data
    const eventsData = eventParticipation.map(reg => ({
      userId: reg.userId.toString(),
      eventStack: reg.eventId?.eventStack || '',
      eventName: reg.eventId?.eventName || ''
    }));

    console.log("📤 PYTHON INPUT USERS:", userData.length);
    console.log("📤 PYTHON INPUT EVENTS:", eventsData.length);

    // 5️⃣ Spawn Python (USE SAME VERSION YOU INSTALLED sklearn ON)
    const pythonProcess = spawn(
      'py',                     // ✅ Windows-safe
      ['-3.10',                 // ✅ Python 3.10
        path.join(__dirname, '../ai_models/group_formation.py'),
        JSON.stringify(userData),
        JSON.stringify(eventsData)
      ]
    );

    let groupResult = '';
    let pythonError = '';

    // 6️⃣ Capture stdout
    pythonProcess.stdout.on('data', (data) => {
      groupResult += data.toString();
    });

    // ✅ IMPORTANT: Capture stderr
    pythonProcess.stderr.on('data', (data) => {
      pythonError += data.toString();
      console.error("🐍 PYTHON ERROR:", data.toString());
    });

    // 7️⃣ Handle process close
    pythonProcess.on('close', async (code) => {
      console.log("🐍 PYTHON EXIT CODE:", code);
      console.log("🐍 PYTHON RAW OUTPUT:", groupResult);

      if (!groupResult.trim()) {
        return res.status(500).json({
          success: false,
          message: 'Python returned empty output',
          error: pythonError
        });
      }

      let groups;
      try {
        groups = JSON.parse(groupResult);
      } catch (err) {
        return res.status(500).json({
          success: false,
          message: 'Failed to parse Python output',
          raw: groupResult
        });
      }

      // ❌ Python-side error handling
      if (groups.error) {
        return res.status(500).json({
          success: false,
          message: groups.error
        });
      }

      // 8️⃣ Save groups to DB
      await Group.deleteMany({});

      const savedGroups = [];
      for (const group of groups) {
        const newGroup = new Group({
          groupId: group.groupId,
          members: group.members,
          commonInterests: group.commonInterests,
          description: group.description
        });
        savedGroups.push(await newGroup.save());
      }

      console.log("✅ GROUPS SAVED:", savedGroups.length);

      res.json({
        success: true,
        message: 'Groups generated successfully',
        groups: savedGroups
      });
    });

  } catch (error) {
    console.error("❌ GROUP GENERATION ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});
module.exports = router;
