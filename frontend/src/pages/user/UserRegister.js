import React, { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { userAPI } from "../../services/api";

const UserRegister = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    rollNumber: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [faceCaptured, setFaceCaptured] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ================= CAMERA =================
  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    videoRef.current.srcObject = stream;
  };

  const captureFace = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || video.videoWidth === 0) {
      setError("Camera not ready. Please wait and try again.");
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);

    setFaceCaptured(true);

    // stop camera
    const stream = video.srcObject;
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
  };

  // ================= REGISTER =================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    if (!faceCaptured) {
      setError("Please capture your face before registering");
      setLoading(false);
      return;
    }

    const canvas = canvasRef.current;

    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          setError("Face capture failed. Please try again.");
          setLoading(false);
          return;
        }

        const data = new FormData();
        data.append("face", blob, "face.jpg");
        data.append("name", formData.name);
        data.append("email", formData.email);
        data.append("rollNumber", formData.rollNumber);
        data.append("password", formData.password);
        data.append("confirmPassword", formData.confirmPassword);

        try {
          const response = await userAPI.register(data);

          if (response.data.success) {
            setMessage("Registration successful! You can now login.");
            setTimeout(() => navigate("/user/login"), 2000);
          }
        } catch (err) {
          setError(err.response?.data?.message || "Registration failed");
        } finally {
          setLoading(false);
        }
      },
      "image/jpeg"
    );
  };

  return (
    <div className="App">
      <nav className="navbar">
        <h1>User Registration</h1>
        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/user/login">Login</Link>
        </div>
      </nav>

      <div className="form-container" style={{ maxWidth: "600px" }}>
        <h2>Register</h2>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <input name="name" placeholder="Full Name" onChange={handleChange} required />
          <input name="email" type="email" placeholder="Email" onChange={handleChange} required />
          <input name="rollNumber" placeholder="Roll Number" onChange={handleChange} required />
          <input name="password" type="password" placeholder="Password" onChange={handleChange} required />
          <input
            name="confirmPassword"
            type="password"
            placeholder="Confirm Password"
            onChange={handleChange}
            required
          />

          <button type="button" onClick={startCamera}>
            Open Camera
          </button>

          <button type="button" onClick={captureFace}>
            Capture Face
          </button>

          <video ref={videoRef} autoPlay width="300" />
          <canvas ref={canvasRef} style={{ display: "none" }} />

          <button type="submit" disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p style={{ marginTop: "20px", textAlign: "center" }}>
          Already have an account? <Link to="/user/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default UserRegister;
