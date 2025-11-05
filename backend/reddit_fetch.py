import os
import praw
from datetime import datetime, timezone
from dotenv import load_dotenv
from .db import social_col
from .ml_model import classify_hazard


load_dotenv()

reddit = praw.Reddit(
    client_id=os.getenv("REDDIT_CLIENT_ID"),
    client_secret=os.getenv("REDDIT_SECRET"),
    user_agent=os.getenv("REDDIT_USER_AGENT", "sih-hazard")
)

def fetch_reddit_posts(query="flood", limit=5):
    posts = []
    for post in reddit.subreddit("india+worldnews+news").search(query, sort="new", limit=limit):
        doc = {
            "platform": "reddit",
            "username": str(post.author) if post.author else "deleted",
            "text": post.title + " " + post.selftext,
            "timestamp": datetime.fromtimestamp(post.created_utc, tz=timezone.utc).isoformat(),
            "lat": None,
            "lng": None,
            "url": post.url
        }
        doc.update(classify_hazard(doc["text"]))
        social_col.update_one({"url": doc["url"]}, {"$set": doc}, upsert=True)
        posts.append(doc)
    return posts

if __name__ == "__main__":
    new_posts = fetch_reddit_posts("flood", limit=3)
    print("Inserted posts:", new_posts)
