from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import sys
import json

def recommend_events(user_interests, events_data):
    try:
        if not user_interests or not events_data:
            return []

        user_profile = " ".join(user_interests).lower()

        event_descriptions = []
        for event in events_data:
            desc = f"{event.get('eventName','')} {event.get('eventStack','')} {event.get('description','')}"
            event_descriptions.append(desc.lower())

        corpus = event_descriptions + [user_profile]

        try:
            vectorizer = TfidfVectorizer(
                stop_words="english",
                max_features=1000,
                ngram_range=(1, 2)
            )
            tfidf_matrix = vectorizer.fit_transform(corpus)
        except Exception:
            return simple_word_matching(user_interests, events_data)

        user_vector = tfidf_matrix[-1]
        event_vectors = tfidf_matrix[:-1]

        similarities = cosine_similarity(user_vector, event_vectors).flatten()
        ranked_indices = similarities.argsort()[::-1]

        recommendations = []

        for idx in ranked_indices:
            if similarities[idx] > 0.05:
                event_copy = events_data[idx].copy()
                event_copy["similarity_score"] = float(similarities[idx])
                recommendations.append(event_copy)

        if not recommendations:
            for event in events_data[:3]:
                event_copy = event.copy()
                event_copy["similarity_score"] = 0.1
                recommendations.append(event_copy)

        return recommendations[:5]

    except Exception:
        return []

def simple_word_matching(user_interests, events_data):
    user_words = set(w.lower() for w in user_interests)
    recommendations = []

    for event in events_data:
        event_words = set(
            (event.get("eventName","") + " " + event.get("eventStack","")).lower().split()
        )
        common = user_words.intersection(event_words)

        if common:
            score = len(common) / max(len(user_words), 1)
            event_copy = event.copy()
            event_copy["similarity_score"] = score
            recommendations.append(event_copy)

    recommendations.sort(key=lambda x: x["similarity_score"], reverse=True)

    if not recommendations:
        for event in events_data[:3]:
            event_copy = event.copy()
            event_copy["similarity_score"] = 0.1
            recommendations.append(event_copy)

    return recommendations[:5]

if __name__ == "__main__":
    try:
        user_interests = json.loads(sys.argv[1])
        events_data = json.loads(sys.argv[2])
        result = recommend_events(user_interests, events_data)
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
