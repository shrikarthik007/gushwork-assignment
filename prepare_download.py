import json
import re

file_path = r"C:\Users\holeb\OneDrive\Desktop\gushwork\parsed_nodes.txt"

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

image_nodes = []
for line in lines:
    parts = line.strip().split(' | ')
    if len(parts) == 3:
        nid, ntype, nname = parts
        if ntype in ['IMAGE-SVG', 'IMAGE', 'RECTANGLE']:
            # filter out common non-image SVG like CheckCircle, Button, Caret, etc unless they are specific graphics
            if nname in ['CheckCircle', 'CaretRight', 'Badge', '“', 'Check', 'Vector 62']:
                continue
            image_nodes.append({"nodeId": nid, "fileName": f"{nname}.svg" if ntype == 'IMAGE-SVG' else f"{nname}.png"})

# Remove duplicates by nodeId
unique_nodes = []
seen = set()
for node in image_nodes:
    if node['nodeId'] not in seen:
        seen.add(node['nodeId'])
        # clean up filename
        fname = node['fileName'].replace(' ', '_').replace('/', '_').lower()
        node['fileName'] = fname
        unique_nodes.append(node)

# We will write these nodes to a json file to be used by the mcp tool
with open(r"C:\Users\holeb\OneDrive\Desktop\gushwork\nodes_to_download.json", 'w', encoding='utf-8') as f:
    json.dump(unique_nodes, f, indent=2)

print(f"Prepared {len(unique_nodes)} image nodes for download.")
