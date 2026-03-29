import json
import yaml
import os

input_folder = "datasets"
output_file = "data/kaggle_intents.yml"

rasa_data = {"version": "3.1", "nlu": []}

examples = []

for filename in os.listdir(input_folder):
    if filename.endswith(".json"):
        with open(os.path.join(input_folder, filename), "r", encoding="utf-8") as f:
            data = json.load(f)

            for item in data:
                q = item.get("question")
                if q:
                    examples.append(f"- {q}")

# Add a single intent with all questions as examples
rasa_data["nlu"].append({
    "intent": "ask_question",
    "examples": "\n".join(examples)
})

with open(output_file, "w", encoding="utf-8") as f:
    yaml.dump(rasa_data, f, sort_keys=False, allow_unicode=True)

print(f"✅ Converted data saved in {output_file}")
