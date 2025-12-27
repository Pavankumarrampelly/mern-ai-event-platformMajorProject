from sklearn.cluster import KMeans
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import pandas as pd
import sys
import json
import numpy as np

def form_groups(users_data, events_data, num_groups=None):
    try:
        if len(users_data) < 2:
            return {"error": "Need at least 2 users to form groups"}

        # Determine optimal number of groups
        if num_groups is None:
            num_groups = min(5, max(2, len(users_data) // 3))

        # Prepare user profiles
        user_profiles = []
        user_ids = []
        user_names = []

        for user in users_data:
            profile_text = []

            # Add interests, hobbies, skills
            if user.get('interests'):
                profile_text.extend(user['interests'])
            if user.get('hobbies'):
                profile_text.extend(user['hobbies'])
            if user.get('skills'):
                profile_text.extend(user['skills'])

            # Add event participation history
            user_events = []
            for event in events_data:
                if event.get('userId') == user['userId']:
                    user_events.append(event.get('eventStack', ''))

            profile_text.extend(user_events)

            # Join all text
            user_profiles.append(' '.join(profile_text).lower())
            user_ids.append(user['userId'])
            user_names.append(user.get('name', f"User_{user['userId'][:6]}"))

        # Handle case where some users have empty profiles
        for i, profile in enumerate(user_profiles):
            if not profile.strip():
                user_profiles[i] = "general interest"

        try:
            # TF-IDF Vectorization
            vectorizer = TfidfVectorizer(
                stop_words='english',
                max_features=100,
                ngram_range=(1, 2)
            )
            tfidf_matrix = vectorizer.fit_transform(user_profiles)

            # K-Means Clustering
            if len(user_profiles) < num_groups:
                num_groups = len(user_profiles)

            kmeans = KMeans(
                n_clusters=num_groups, 
                random_state=42, 
                n_init=10,
                max_iter=300
            )
            cluster_labels = kmeans.fit_predict(tfidf_matrix)

        except Exception as e:
            # Fallback to simple random grouping
            cluster_labels = [i % num_groups for i in range(len(user_ids))]
            kmeans = None

        # Form groups
        groups = {}
        for i, user_id in enumerate(user_ids):
            group_id = int(cluster_labels[i])
            if group_id not in groups:
                groups[group_id] = {
                    "groupId": group_id,
                    "members": [],
                    "memberNames": [],
                    "commonInterests": [],
                    "description": f"Interest Group {group_id + 1}"
                }
            groups[group_id]["members"].append(user_id)
            groups[group_id]["memberNames"].append(user_names[i])

        # Extract common interests for each group if kmeans was successful
        if kmeans is not None:
            try:
                feature_names = vectorizer.get_feature_names_out()
                for group_id, group_data in groups.items():
                    center = kmeans.cluster_centers_[group_id]
                    top_features_idx = center.argsort()[-5:][::-1]  # Top 5 features
                    common_interests = []
                    for idx in top_features_idx:
                        if center[idx] > 0:
                            interest = feature_names[idx]
                            if len(interest) > 2:  # Filter out very short words
                                common_interests.append(interest.title())

                    groups[group_id]["commonInterests"] = common_interests[:3]  # Top 3 interests

                    # Create a more descriptive group description
                    if common_interests:
                        groups[group_id]["description"] = f"Group interested in {', '.join(common_interests[:2])}"

            except Exception as e:
                # Use default interests if extraction fails
                for group_id in groups:
                    groups[group_id]["commonInterests"] = ["General", "Events", "Learning"]
        else:
            # Default interests for fallback grouping
            for group_id in groups:
                groups[group_id]["commonInterests"] = ["General", "Events", "Learning"]

        return list(groups.values())

    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    try:
        users_data = json.loads(sys.argv[1])
        events_data = json.loads(sys.argv[2])
        result = form_groups(users_data, events_data)
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
