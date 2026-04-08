import re

file_path = r"C:\Users\holeb\.gemini\antigravity\brain\f0db3567-f4b8-4e49-b9d2-f1e4dfc138a5\.system_generated\steps\50\output.txt"

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

nodes = []
current_id = None
current_name = None
current_type = None

# very basic parser for the repeated structure
for line in lines:
    id_match = re.search(r"-? ?id: '([^']+)'", line)
    name_match = re.search(r"name: (.*)", line)
    type_match = re.search(r"type: (.*)", line)
    
    if id_match:
        if current_id and current_name:
            nodes.append((current_id, current_name, current_type))
        current_id = id_match.group(1)
        current_name = None
        current_type = None
    elif name_match and not current_name:
        current_name = name_match.group(1).strip().strip("'")
    elif type_match and not current_type:
        current_type = type_match.group(1).strip()

if current_id and current_name:
    nodes.append((current_id, current_name, current_type))

# Filter for images, logos, etc.
interesting_types = ['IMAGE-SVG', 'IMAGE', 'FRAME', 'RECTANGLE', 'VECTOR']
interesting_names = ['logo', 'image', 'hero', 'badge', 'icon', 'thumbnail', 'industry', 'testimonial', 'product', 'client', 'twister', 'Screenshot']

results = []
for nid, name, ntype in nodes:
    name_lower = str(name).lower()
    if any(iw in name_lower for iw in interesting_names) or ntype in ['IMAGE-SVG', 'IMAGE']:
        results.append(f"{nid} | {ntype} | {name}")

with open(r"C:\Users\holeb\OneDrive\Desktop\gushwork\parsed_nodes.txt", 'w', encoding='utf-8') as f:
    for r in results:
        f.write(r + "\n")

print(f"Found {len(results)} interesting nodes. Saved to parsed_nodes.txt")
