require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const bodyParser = require('body-parser');
const { connectGridFS } = require("./config/gridfs");

const app = express();

/* ================= MIDDLEWARE ================= */
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.get("/test", (req, res) => {
  res.send("SERVER IS WORKING");
});


/* ================= DATABASE ================= */
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/mern_ai_event_platform';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.log('MongoDB connection error:', err));

mongoose.connection.once("open", () => {
  connectGridFS(mongoose.connection);
  console.log("✅ GridFS connected");
});

/* ================= ROUTES ================= */
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');

app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);

/* ================= DEFAULT ================= */
app.get('/', (req, res) => {
  res.json({ message: 'MERN AI Event Platform Backend API' });
});

/* ================= ERROR HANDLER ================= */
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Something went wrong!' });
});

/* ================= SERVER ================= */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
