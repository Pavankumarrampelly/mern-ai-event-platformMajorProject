import React, { useState } from "react";
import { Link } from "react-router-dom";
import { adminAPI } from "../../services/api";

const AddFaceImages = () => {
  const [formData, setFormData] = useState({
    userId: "",
  });
  const [faceImage, setFaceImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    setFaceImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    if (!faceImage) {
      setError("Please select a face image to upload");
      setLoading(false);
      return;
    }

    try {
      const faceData = new FormData();
      faceData.append("userId", formData.userId);
      faceData.append("face", faceImage); // ✅ MUST MATCH backend

      const response = await adminAPI.uploadFace(faceData);

      if (response.data.success) {
        setMessage("Face image uploaded successfully!");
        setFormData({ userId: "" });
        setFaceImage(null);
        document.getElementById("faceImage").value = "";
      }
    } catch (err) {
      setError(
        "Error uploading face image: " +
          (err.response?.data?.message || "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <nav className="navbar">
        <h1>Add Face Images</h1>
        <Link to="/admin/dashboard" className="btn btn-secondary">
          Back to Dashboard
        </Link>
      </nav>

      <div className="form-container">
        <h2>Add Face Image to Database</h2>
        <p>
          Upload face images to the verification database for user registration
        </p>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>User ID (Optional)</label>
            <input
              type="text"
              name="userId"
              value={formData.userId}
              onChange={handleChange}
              className="form-control"
              placeholder="Leave empty for general face database"
            />
          </div>

          <div className="form-group">
            <label>Face Image</label>
            <input
              type="file"
              id="faceImage"
              onChange={handleFileChange}
              className="form-control"
              accept="image/*"
              required
            />
            <small style={{ color: "#666", marginTop: "5px" }}>
              Accepted formats: JPG, PNG, GIF. Max size: 5MB
            </small>
          </div>

          <button type="submit" className="btn" disabled={loading}>
            {loading ? "Uploading..." : "Upload Face Image"}
          </button>
        </form>

        <div className="card" style={{ marginTop: "30px" }}>
          <h3>Instructions</h3>
          <ul style={{ textAlign: "left" }}>
            <li>Upload clear, front-facing photos</li>
            <li>Ensure good lighting and no obstructions</li>
            <li>One person per image</li>
            <li>
              Images will be used for AI face verification during registration
            </li>
            <li>User ID is optional</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AddFaceImages;
