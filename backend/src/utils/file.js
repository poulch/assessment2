const fs = require('fs').promises;
const path = require('path');
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

async function readData() {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`Failed to read data: ${error.message}`);
  }
}

async function writeData(data) {
  try {
    await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    throw new Error(`Failed to write data: ${error.message}`);
  }
}

async function getFileModificationTime() {
  try {
    const stats = await fs.stat(DATA_PATH);
    return stats.mtime.getTime();
  } catch (error) {
    throw new Error(`Failed to get file stats: ${error.message}`);
  }
}

module.exports = {
  readData,
  writeData,
  getFileModificationTime
};