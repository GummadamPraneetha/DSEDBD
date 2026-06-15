import sys
import os

# Add gateway to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from pymongo import MongoClient
from config import get_settings
from services.search_service import index_component

settings = get_settings()

def main():
    print("Starting background indexing of existing components...")
    client = MongoClient(settings.mongodb_uri)
    db = client[settings.mongodb_database]
    
    components = db["component_descriptions"].find()
    count = 0
    for comp in components:
        component_id = comp.get("component_id")
        title = comp.get("title", "")
        description = comp.get("description", "")
        tags = comp.get("keywords", [])
        
        print(f"Indexing component ID: {component_id} ({title})")
        index_component(component_id, title, description, tags)
        count += 1
        
    print(f"Successfully indexed {count} components.")

if __name__ == "__main__":
    main()
