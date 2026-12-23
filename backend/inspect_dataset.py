
import json
from pathlib import Path

DATASET_DIR = Path(__file__).resolve().parent.parent / "dataset"

for filename in ["restaurants.json", "dishes.json", "intents.json"]:

    with open(DATASET_DIR / filename, encoding="utf-8") as file:
        data = json.load(file)

    print("\n" + "=" * 50)
    print("File:", filename)
    print("Data type:", type(data).__name__)
    print("Total records:", len(data))

    if isinstance(data, list) and data:
        print("Sample record:")
        print(json.dumps(data[0], indent=4, ensure_ascii=False))

    elif isinstance(data, dict):
        print("Available keys:", list(data.keys()))
