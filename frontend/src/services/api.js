import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

/* ================= JSON API (NO FILES) ================= */
const api = axios.create({
  baseURL: API_BASE_URL,
  
});

/* ================= FILE UPLOAD API (IMPORTANT) ================= */
/* ❌ DO NOT SET HEADERS HERE */
const uploadApi = axios.create({
  baseURL: API_BASE_URL,
});

/* ================= ADMIN API ================= */
export const adminAPI = {
  login: (credentials) => api.post("/admin/login", credentials),
  getUsers: () => api.get("/admin/users"),
  addEvent: (eventData) => api.post("/admin/events", eventData),
  getEvents: () => api.get("/admin/events"),
  getRegisteredEvents: () => api.get("/admin/registered-events"),

  // ✅ FIXED: FILE UPLOAD MUST USE uploadApi
  uploadFace: (faceData) =>
    uploadApi.post("/admin/upload-face", faceData),

  getGroups: () => api.get("/admin/groups"),
  getAnalytics: () => api.get("/admin/analytics"),
  generateGroups: () => api.post("/admin/generate-groups"),
};

/* ================= USER API ================= */
export const userAPI = {
  // ✅ FIXED: FILE UPLOAD MUST USE uploadApi
  register: (userData) =>
    uploadApi.post("/user/register", userData),

  login: (credentials) => api.post("/user/login", credentials),
  saveInterests: (interestData) => api.post("/user/interests", interestData),
  getInterests: (userId) => api.get(`/user/interests/${userId}`),
  getSuggestedEvents: (userId) =>
    api.get(`/user/suggested-events/${userId}`),
  getAllEvents: () => api.get("/user/all-events"),
  registerEvent: (registrationData) =>
    api.post("/user/register-event", registrationData),
  submitFeedback: (feedbackData) =>
    api.post("/user/feedback", feedbackData),
  getUserGroups: (userId) =>
    api.get(`/user/groups/${userId}`),
  getRegisteredEvents: (userId) =>
    api.get(`/user/registered-events/${userId}`),
};

export default api;
