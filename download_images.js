const fs = require('fs');
const https = require('https');

// Read the API Key from the running command arguments
const figmaToken = process.env.FIGMA_TOKEN || 'figd_lGGWPKw0kPp25fCxyOc1VVPHsBu7fiD1U_5z_5c'; // Copied from terminal cmd prompt in metadata
const fileKey = 'tZqyBOyGF2x4ZN3WEBrg3C';

const raw = fs.readFileSync('C:\\Users\\holeb\\OneDrive\\Desktop\\gushwork\\final_mcp_nodes.json', 'utf8');
const nodes = JSON.parse(raw);

const targetDir = 'C:\\Users\\holeb\\OneDrive\\Desktop\\gushwork\\assets\\images';
if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
}

async function downloadImages() {
    // 1. Get image URLs from Figma API
    const ids = nodes.map(n => n.nodeId).join(',');
    const apiUrl = `https://api.figma.com/v1/images/${fileKey}?ids=${ids}&format=svg`;

    console.log(`Requesting image URLs for ${nodes.length} nodes...`);

    const req = https.get(apiUrl, {
        headers: { 'X-Figma-Token': figmaToken }
    }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', async () => {
            if (res.statusCode !== 200) {
                console.error(`Figma API returned ${res.statusCode}: ${data}`);
                return;
            }

            const response = JSON.parse(data);
            if (!response.images) {
                console.error("No images returned from Figma");
                return;
            }

            // 2. Download each image
            const images = response.images;
            for (const node of nodes) {
                const url = images[node.nodeId];
                if (url) {
                    await downloadFile(url, `${targetDir}\\${node.fileName}`);
                } else {
                    console.log(`Could not find URL for node ${node.nodeId}`);
                }
            }
            console.log("All downloads completed.");
        });
    });

    req.on('error', e => console.error(e));
}

function downloadFile(url, dest) {
    return new Promise((resolve, reject) => {
        console.log(`Downloading -> ${dest}`);
        const file = fs.createWriteStream(dest);
        https.get(url, (response) => {
            response.pipe(file);
            file.on('finish', () => {
                file.close(resolve);
            });
        }).on('error', (err) => {
            fs.unlink(dest, () => reject(err));
        });
    });
}

downloadImages();
