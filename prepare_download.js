const fs = require('fs');
const readline = require('readline');

async function processFile() {
    const filePath = "C:\\Users\\holeb\\OneDrive\\Desktop\\gushwork\\parsed_nodes.txt";
    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity
    });

    const imageNodes = [];
    const excludeNames = ['CheckCircle', 'CaretRight', 'Badge', '“', 'Check', 'Vector 62', 'Social Icons', 'Pagination/Step link', 'industry-card', 'Buttons'];

    for await (const line of rl) {
        const parts = line.trim().split(' | ');
        if (parts.length === 3) {
            const [nid, ntype, nname] = parts;
            if (['IMAGE-SVG', 'IMAGE', 'RECTANGLE'].includes(ntype)) {
                if (!excludeNames.includes(nname)) {
                    const extension = ntype === 'IMAGE-SVG' ? 'svg' : 'png';
                    let fileName = nname.replace(/[\s\/]/g, '_').replace(/[^a-zA-Z0-9_\-.]/g, '').toLowerCase() || 'image';
                    imageNodes.push({ nodeId: nid, fileName: `${fileName}.${extension}` });
                }
            }
        }
    }

    const uniqueNodes = [];
    const seenIds = new Set();
    const seenNames = new Set();

    for (const node of imageNodes) {
        if (!seenIds.has(node.nodeId)) {
            seenIds.add(node.nodeId);

            // Handle duplicate filenames
            let count = 1;
            let finalName = node.fileName;
            while (seenNames.has(finalName)) {
                const lastDotIndex = finalName.lastIndexOf('.');
                const baseName = finalName.substring(0, lastDotIndex);
                const ext = finalName.substring(lastDotIndex);
                // remove previous count if any
                const cleanedBase = baseName.replace(/_\d+$/, '');
                finalName = `${cleanedBase}_${count}${ext}`;
                count++;
            }

            seenNames.add(finalName);
            node.fileName = finalName;
            uniqueNodes.push(node);
        }
    }

    // To avoid exhausting the API, we'll slice a subset if too large
    // For this assignment we need ~30 specific images
    fs.writeFileSync('C:\\Users\\holeb\\OneDrive\\Desktop\\gushwork\\nodes_to_download.json', JSON.stringify(uniqueNodes, null, 2));
    console.log(`Prepared ${uniqueNodes.length} image nodes for download.`);
}

processFile();
