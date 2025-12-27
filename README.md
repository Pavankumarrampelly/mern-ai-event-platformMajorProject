# MERN AI Event Management Platform

A comprehensive event management platform built with MERN stack (MongoDB, Express.js, React.js, Node.js) integrated with advanced AI/ML features including face verification, intelligent event recommendations, sentiment analysis, and dynamic group formation.

## 🚀 Features

### AI/ML Integration
- **Face Verification**: Secure user registration using DeepFace with FaceNet backend
- **Event Recommendations**: Personalized event suggestions using TF-IDF and cosine similarity
- **Sentiment Analysis**: Automated feedback analysis using VADER sentiment analysis
- **Dynamic Group Formation**: AI-powered student grouping using K-Means clustering

### Admin Features
- Admin dashboard with comprehensive analytics
- User management and verification
- Event creation and management
- Face image database management
- View AI-generated groups
- Sentiment analysis dashboard

### User Features
- Face-verified registration and secure login
- Personal interest and skill management
- AI-powered event recommendations
- Event registration and participation
- Group membership based on AI clustering
- Event feedback with sentiment analysis

## 🛠 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **Python** (v3.8 or higher) - [Download](https://python.org/)
- **MongoDB** - [Download](https://mongodb.com/) or use MongoDB Atlas
- **Git** (optional) - [Download](https://git-scm.com/)

## 📦 Installation & Setup

### 1. Extract the Project
```bash
# Extract the zip file and navigate to the project directory
unzip mern-ai-event-platform.zip
cd mern-ai-event-platform
```

### 2. Install Python Dependencies
```bash
# Install required Python packages for AI/ML features
pip install -r requirements.txt
```

**Note**: If you encounter issues with TensorFlow or DeepFace installation, try:
```bash
pip install tensorflow==2.13.0
pip install deepface==0.0.79 --no-deps
pip install opencv-python scikit-learn pandas numpy vaderSentiment
```

### 3. Install Node.js Dependencies
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Return to root directory
cd ..
```

### 4. Set Up MongoDB

#### Option A: Local MongoDB
1. Install and start MongoDB on your system
2. MongoDB will run on `mongodb://localhost:27017` by default

#### Option B: MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://cloud.mongodb.com/)
2. Create a new cluster and get your connection string
3. Update the connection string in `backend/.env`

### 5. Configure Environment Variables
```bash
# Edit backend/.env file
cd backend
# Update MongoDB URI if using Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mern_ai_event_platform
```

### 6. Start the Application
```bash
# From root directory, start both backend and frontend
npm start
```

This will start:
- **Backend server** on `http://localhost:5000`
- **Frontend application** on `http://localhost:3000`

The application will automatically open in your web browser.

## 🎯 Usage Guide

### Getting Started

1. **Access the Application**
   - Open your browser and go to `http://localhost:3000`
   - You'll see the home page with options for Admin and User portals

### Admin Flow

2. **Admin Login**
   - Click "Admin Portal"
   - Use default credentials: `admin` / `admin123`

3. **Admin Dashboard**
   - View system statistics
   - Access user management, event management, and analytics

4. **Key Admin Functions**
   - **Registered Users**: View all verified users
   - **Add Events**: Create new events with details
   - **Add Face Images**: Upload face images for verification database
   - **See Groups**: View AI-generated student groups
   - **Analytics**: View sentiment analysis of event feedback

### User Flow

5. **User Registration**
   - Click "User Portal" → "Register here"
   - Fill out registration form
   - **Important**: Upload a clear face image for AI verification
   - The system uses DeepFace to verify your identity

6. **User Login**
   - After successful registration, login with roll number and password

7. **User Dashboard**
   - Set your interests, hobbies, and skills
   - View AI-recommended events
   - Browse all events and register
   - See your AI-assigned groups

### AI Features in Action

8. **Face Verification**
   - During registration, your face is verified against the database
   - Uses DeepFace with FaceNet backend for security

9. **Event Recommendations**
   - Based on your interests using TF-IDF and cosine similarity
   - Machine learning analyzes your profile and suggests relevant events

10. **Group Formation**
    - Admin can generate groups using AI clustering
    - Students with similar interests are automatically grouped

11. **Sentiment Analysis**
    - Submit event feedback to see AI sentiment analysis in admin dashboard
    - Uses VADER sentiment analysis for automatic categorization

## 🔧 Troubleshooting

### Common Issues

**1. Python Dependencies**
```bash
# If DeepFace installation fails
pip install --upgrade pip
pip install tensorflow==2.13.0
pip install deepface --no-deps
```

**2. MongoDB Connection**
```bash
# Ensure MongoDB is running
# For local MongoDB:
mongod

# Check connection string in backend/.env
```

**3. Port Conflicts**
```bash
# If ports 3000 or 5000 are busy, you can change them:
# Frontend: Update package.json start script
# Backend: Update PORT in .env file
```

**4. Face Verification Issues**
- Ensure good lighting in face images
- Use clear, front-facing photos
- The system may allow registration on first use (no faces in database)

### Performance Notes
- First-time AI model loading may take a few moments
- Face verification is computationally intensive
- Recommendation generation depends on user data availability

## 📁 Project Structure

```
mern-ai-event-platform/
├── backend/
│   ├── server.js                 # Express server
│   ├── models/                   # MongoDB schemas
│   ├── routes/                   # API routes
│   ├── ai_models/               # Python AI/ML scripts
│   │   ├── face_verification.py
│   │   ├── event_recommendation.py
│   │   ├── sentiment_analysis.py
│   │   └── group_formation.py
│   └── uploads/                 # File upload directory
├── frontend/
│   ├── public/                  # Static files
│   └── src/
│       ├── components/          # React components
│       ├── pages/              # React pages
│       │   ├── admin/          # Admin pages
│       │   └── user/           # User pages
│       └── services/           # API services
├── package.json                # Root package.json
├── requirements.txt            # Python dependencies
└── README.md                  # This file
```

## 🤖 AI/ML Technical Details

### Face Verification
- **Library**: DeepFace with FaceNet backend
- **Process**: Compares uploaded face with database images
- **Accuracy**: High precision facial recognition
- **Security**: Prevents unauthorized registrations

### Event Recommendations
- **Algorithm**: TF-IDF + Cosine Similarity
- **Input**: User interests, hobbies, skills
- **Output**: Ranked list of relevant events
- **Learning**: Adapts based on user preferences

### Sentiment Analysis
- **Library**: VADER (Valence Aware Dictionary and sEntiment Reasoner)
- **Capability**: Analyzes feedback sentiment automatically
- **Output**: Positive, Neutral, Negative categorization
- **Analytics**: Aggregate sentiment scores and distributions

### Group Formation
- **Algorithm**: K-Means Clustering
- **Features**: TF-IDF vectors of user profiles
- **Input**: Interests, skills, event participation
- **Output**: Optimized student groups with similar interests

## 🎓 Educational Value

This project demonstrates:
- Full-stack web development with MERN
- AI/ML integration in web applications
- Real-world application of machine learning algorithms
- User authentication and authorization
- File upload and processing
- Database design and management
- API development and integration
- Responsive web design

## 🔐 Security Features

- Face-based user verification
- Password hashing with bcrypt
- Input validation and sanitization
- Secure file upload handling
- Protected API endpoints

## 🌐 API Endpoints

### Admin APIs
- `POST /api/admin/login` - Admin authentication
- `GET /api/admin/users` - Get all registered users
- `POST /api/admin/events` - Add new event
- `POST /api/admin/upload-face` - Upload face images
- `GET /api/admin/analytics` - Get sentiment analysis

### User APIs
- `POST /api/user/register` - User registration with face verification
- `POST /api/user/login` - User authentication
- `POST /api/user/interests` - Save user interests
- `GET /api/user/suggested-events/:userId` - Get AI recommendations
- `POST /api/user/register-event` - Register for event

## 📊 Database Schema

### Collections
- **registered_users**: User account information
- **events**: Event details and metadata
- **registered_events**: Event registration records
- **faces**: Face verification database
- **user_interests**: User preferences and skills
- **events_feedback**: Event feedback and ratings
- **groups**: AI-generated student groups

## 🚀 Deployment

For production deployment:

1. **Environment Variables**: Update production MongoDB URI and secrets
2. **Build Frontend**: `cd frontend && npm run build`
3. **Process Manager**: Use PM2 for Node.js process management
4. **Reverse Proxy**: Configure Nginx for production
5. **SSL**: Enable HTTPS for security
6. **AI Dependencies**: Ensure Python environment in production

## 🤝 Contributing

This is an educational project. To extend it:

1. Add more AI/ML features (collaborative filtering, deep learning recommendations)
2. Implement real-time notifications
3. Add mobile app support
4. Enhance admin analytics dashboard
5. Add more sophisticated group management features

## 📝 License

This project is created for educational purposes. Feel free to use and modify for learning.

## 🆘 Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Ensure all dependencies are correctly installed
3. Verify MongoDB connection
4. Check console logs for detailed error messages

## 🎉 Acknowledgments

- **DeepFace**: For face verification capabilities
- **scikit-learn**: For machine learning algorithms
- **VADER**: For sentiment analysis
- **MERN Stack**: For full-stack development framework

---

**Happy Learning! 🚀**

Built with ❤️ for educational purposes
