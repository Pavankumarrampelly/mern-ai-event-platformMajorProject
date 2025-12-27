from deepface import DeepFace
import sys
import json
import os
import pandas as pd

def verify_face(uploaded_image_path, faces_db_path):
    try:
        # Check if faces database directory exists
        if not os.path.exists(faces_db_path) or len(os.listdir(faces_db_path)) == 0:
            # No faces in database - allow registration for first user
            return {"match": True, "confidence": 1.0, "message": "First user registration"}

        # Use DeepFace with FaceNet backend to find matches
        result = DeepFace.find(
            img_path=uploaded_image_path, 
            db_path=faces_db_path,
            model_name='Facenet',
            enforce_detection=False,
            silent=True
        )

        # Check if any matches found
        if len(result) > 0 and not result[0].empty:
            # Get the best match (lowest distance)
            best_match_distance = result[0].iloc[0]['distance']
            # Lower distance means better match - threshold of 0.4 for FaceNet
            confidence = 1 - best_match_distance

            if best_match_distance < 0.4:  # Matching threshold
                return {"match": True, "confidence": float(confidence)}
            else:
                return {"match": False, "confidence": float(confidence)}
        else:
            return {"match": False, "confidence": 0, "message": "No face detected or no matches"}

    except Exception as e:
        # If there's an error, allow registration (for development purposes)
        return {"match": True, "confidence": 0.8, "error": str(e), "message": "Error in verification - allowing registration"}

if __name__ == "__main__":
    try:
        uploaded_path = sys.argv[1]
        db_path = sys.argv[2]
        result = verify_face(uploaded_path, db_path)
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({"match": True, "error": str(e), "message": "System error - allowing registration"}))
