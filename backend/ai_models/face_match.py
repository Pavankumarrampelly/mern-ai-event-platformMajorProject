import face_recognition
import numpy as np
import sys
import json

user_image = sys.argv[1]
stored_encodings = json.loads(sys.argv[2])

img = face_recognition.load_image_file(user_image)
user_enc = face_recognition.face_encodings(img)

if len(user_enc) == 0:
    print(json.dumps({"match": False}))
    exit()

user_enc = user_enc[0]

for enc in stored_encodings:
    dist = face_recognition.face_distance([np.array(enc)], user_enc)[0]
    if dist < 0.5:   # threshold
        print(json.dumps({"match": True}))
        exit()

print(json.dumps({"match": False}))
