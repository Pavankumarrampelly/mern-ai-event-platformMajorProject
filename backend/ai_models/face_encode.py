import face_recognition
import sys
import numpy as np
import json

image_path = sys.argv[1]

image = face_recognition.load_image_file(image_path)
encodings = face_recognition.face_encodings(image)

if len(encodings) == 0:
    print(json.dumps({"success": False}))
    exit()

print(json.dumps({
    "success": True,
    "encoding": encodings[0].tolist()
}))
