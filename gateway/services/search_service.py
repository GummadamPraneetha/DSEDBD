from pymongo import MongoClient
import numpy as np
from config import get_settings
import logging

logger = logging.getLogger(__name__)
settings = get_settings()

_client = None
_db = None
_model = None

def get_mongo_db():
    global _client, _db
    if _client is None:
        _client = MongoClient(settings.mongodb_uri)
        _db = _client[settings.mongodb_database]
    return _db

def get_model():
    global _model
    if _model is None:
        logger.info("Loading sentence-transformers model...")
        from sentence_transformers import SentenceTransformer
        # all-MiniLM-L6-v2 is small (90MB) and very fast for semantic search
        _model = SentenceTransformer('all-MiniLM-L6-v2')
        logger.info("Model loaded successfully.")
    return _model

def index_component(component_id: int, title: str, description: str, tags: list):
    """Generate and store an embedding for a component."""
    try:
        db = get_mongo_db()
        model = get_model()
        
        # Combine text for embedding
        text_to_embed = f"{title}. {description} {' '.join(tags)}"
        embedding = model.encode(text_to_embed).tolist()
        
        from datetime import datetime
        
        db["component_embeddings"].update_one(
            {"component_id": component_id},
            {"$set": {
                "text_content": text_to_embed,
                "embedding": embedding,
                "updated_at": datetime.utcnow()
            }},
            upsert=True
        )
        logger.info(f"Successfully indexed component {component_id}")
    except Exception as e:
        logger.error(f"Failed to index component {component_id}: {e}")

def cosine_similarity(a, b):
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return np.dot(a, b) / (norm_a * norm_b)

def text_search_components(query: str, limit: int = 20) -> list:
    """True semantic search using cosine similarity on embeddings."""
    try:
        db = get_mongo_db()
        model = get_model()
        
        query_vector = model.encode(query)
        
        # Fetch all embeddings from DB
        embeddings_cursor = db["component_embeddings"].find({"embedding": {"$ne": [], "$exists": True}})
        
        scored_results = []
        for doc in embeddings_cursor:
            doc_vector = np.array(doc["embedding"])
            score = float(cosine_similarity(query_vector, doc_vector))
            
            scored_results.append({
                "component_id": doc["component_id"],
                "score": score
            })
            
        # Sort by score descending
        scored_results.sort(key=lambda x: x["score"], reverse=True)
        top_results = scored_results[:limit]
        
        # Fetch full descriptions for top results
        results = []
        for item in top_results:
            # Threshold for relevance
            if item["score"] < 0.15:
                continue
                
            desc_doc = db["component_descriptions"].find_one({"component_id": item["component_id"]})
            if desc_doc:
                results.append({
                    "component_id": desc_doc.get("component_id"),
                    "title": desc_doc.get("title"),
                    "description": desc_doc.get("description"),
                    "keywords": desc_doc.get("keywords", []),
                    "score": round(item["score"], 3),
                    "match_type": "semantic"
                })
                
        return results
    except Exception as e:
        logger.error(f"Semantic search failed: {e}")
        # Return empty list on failure, frontend will handle it
        return []

def keyword_search_components(keywords: list, limit: int = 20) -> list:
    """Search components by matching keywords."""
    db = get_mongo_db()
    collection = db["component_descriptions"]

    cursor = collection.find(
        {"keywords": {"$in": keywords}}
    ).limit(limit)

    results = []
    for doc in cursor:
        matching = set(doc.get("keywords", [])) & set(keywords)
        results.append({
            "component_id": doc.get("component_id"),
            "title": doc.get("title"),
            "description": doc.get("description"),
            "keywords": doc.get("keywords", []),
            "score": len(matching) / max(len(keywords), 1),
            "match_type": "keyword"
        })

    results.sort(key=lambda x: x["score"], reverse=True)
    return results

def log_search_usage(query: str, results_count: int, user_id: int = None):
    """Log a search query for analytics."""
    db = get_mongo_db()
    from datetime import datetime

    db["usage_logs"].insert_one({
        "component_id": None,
        "user_id": user_id,
        "action": "SEARCH",
        "metadata": {
            "query": query,
            "results_count": results_count,
            "source": "gateway_semantic"
        },
        "timestamp": datetime.utcnow()
    })
