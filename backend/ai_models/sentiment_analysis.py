from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
import sys
import json

def analyze_feedback_sentiment(feedback_list):
    try:
        analyzer = SentimentIntensityAnalyzer()

        results = {
            "positive": 0,
            "neutral": 0,
            "negative": 0,
            "total": len(feedback_list),
            "average_score": 0,
            "details": []
        }

        if len(feedback_list) == 0:
            return results

        total_score = 0

        for feedback in feedback_list:
            feedback_text = feedback.get('feedback', '')
            if not feedback_text:
                continue

            scores = analyzer.polarity_scores(feedback_text)
            compound_score = scores['compound']
            total_score += compound_score

            # Classify sentiment based on compound score
            if compound_score >= 0.05:
                sentiment = "positive"
                results["positive"] += 1
            elif compound_score <= -0.05:
                sentiment = "negative"  
                results["negative"] += 1
            else:
                sentiment = "neutral"
                results["neutral"] += 1

            results["details"].append({
                "feedback": feedback_text,
                "sentiment": sentiment,
                "score": compound_score,
                "rating": feedback.get('rating', 0),
                "eventName": feedback.get('eventName', 'Unknown Event')
            })

        results["average_score"] = total_score / len(feedback_list) if len(feedback_list) > 0 else 0

        # Calculate percentages
        if results["total"] > 0:
            results["positive_percentage"] = (results["positive"] / results["total"]) * 100
            results["neutral_percentage"] = (results["neutral"] / results["total"]) * 100
            results["negative_percentage"] = (results["negative"] / results["total"]) * 100
        else:
            results["positive_percentage"] = 0
            results["neutral_percentage"] = 0
            results["negative_percentage"] = 0

        return results

    except Exception as e:
        return {
            "error": str(e),
            "positive": 0,
            "neutral": 0,
            "negative": 0,
            "total": 0,
            "average_score": 0,
            "details": []
        }

if __name__ == "__main__":
    try:
        feedback_data = json.loads(sys.argv[1])
        result = analyze_feedback_sentiment(feedback_data)
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
