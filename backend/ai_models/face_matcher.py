from deepface import DeepFace
import gridfs
import pymongo
import cv2
import tempfile
import os

client = pymongo.MongoClient("mongodb://localhost:27017/")
db = client["mern-ai-event"]
fs = gridfs.GridFS(db, collection="faces")

def verify_face(live_image_path):
    for face_file in fs.find():
        temp = tempfile.NamedTemporaryFile(delete=False, suffix=".jpg")
        temp.write(face_file.read())
        temp.close()

        try:
            result = DeepFace.verify(
                img1_path=live_image_path,
                img2_path=temp.name,
                model_name="Facenet",
                detector_backend="retinaface"
            )

            if result["verified"]:
                os.unlink(temp.name)
                return True
        except:
            pass

        os.unlink(temp.name)

    return False
