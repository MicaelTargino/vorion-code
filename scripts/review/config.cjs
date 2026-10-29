const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const url = process.env.REVIEW_URL || 'http://127.0.0.1:4173/';
const dir = path.resolve(root, process.env.REVIEW_DIR || '_local/review-results/current');
fs.mkdirSync(dir, { recursive: true });

function browserOptions(edge = false) {
  const executablePath = edge ? process.env.EDGE_PATH : process.env.CHROME_PATH;
  return executablePath
    ? { executablePath, headless: true }
    : { channel: edge ? 'msedge' : 'chrome', headless: true };
}

module.exports = { url, dir, browserOptions };
