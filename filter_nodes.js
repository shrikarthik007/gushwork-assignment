const fs = require('fs');

const raw = fs.readFileSync('C:\\Users\\holeb\\OneDrive\\Desktop\\gushwork\\nodes_to_download.json', 'utf8');
const allNodes = JSON.parse(raw);

// We want to reduce the list to the essential images for the single main page design:
// - company logo
// - main product hero image (Two for one twister)
// - 6 product thumbnail images
// - 6 feature card icons
// - 6 industry card backgrounds
// - Testimonial avatar images
// - Product portfolio card images
// - SVG icons (arrows, phone, download, envelope, map pin, bag, package, etc.)

// Helper to find a node by picking one from duplicates or matching a name
function findNodesByNames(names) {
    const found = [];
    const usedIds = new Set();
    for (const name of names) {
        const node = allNodes.find(n => n.fileName.includes(name) && !usedIds.has(n.nodeId));
        if (node) {
            found.push(node);
            usedIds.add(node.nodeId);
        }
    }
    return found;
}

const essentialKeywords = [
    'hero', 'img_', 'image_', 'logo', 'bag', 'needle', 'package', 'gearfine',
    'phone', 'download', 'mappin', 'envelope', 'headset', 'printer', 'filter', 'globe', 'lightbulb', 'gear'
];

let essentialNodes = [];
let seenFiles = new Set();

for (const node of allNodes) {
    const isEssential = essentialKeywords.some(kw => node.fileName.includes(kw));
    if (isEssential && !seenFiles.has(node.fileName)) {
        essentialNodes.push(node);
        seenFiles.add(node.fileName);
    }
}

// Since there are still many duplicates across responsive frames, further deduplicate
// For our implementation, we just need one copy of each image/icon
const uniqueIcons = [];
const baseNamesSeen = new Set();

for (const node of essentialNodes) {
    // Strip trailing numbers (e.g., _1.svg -> .svg) to find base type
    let baseName = node.fileName.replace(/_\d+\./, '.');

    // For specific images (hero, industry, portfolio) we want multiple, so keep their unique names
    if (baseName.includes('img_') || baseName.includes('image_')) {
        uniqueIcons.push(node);
    } else if (!baseNamesSeen.has(baseName)) {
        uniqueIcons.push(node);
        baseNamesSeen.add(baseName);
    }
}

// Take at most 40 to avoid api limits
const finalNodes = uniqueIcons.slice(0, 40);

fs.writeFileSync('C:\\Users\\holeb\\OneDrive\\Desktop\\gushwork\\final_mcp_nodes.json', JSON.stringify(finalNodes, null, 2));
console.log(`Prepared ${finalNodes.length} final nodes to download.`);
