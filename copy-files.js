const fs = require('fs');
const path = require('path');

const filesToCopy = [
  { src: 'particles.json', dest: 'dist/particles.json' },
  { src: 'index.html', dest: 'dist/index.html' },
  { src: 'src/input.css', dest: 'dist/input.css' }
];

// Create dist directory if it doesn't exist
if (!fs.existsSync('dist')) {
  fs.mkdirSync('dist');
}

// Copy files
filesToCopy.forEach(({ src, dest }) => {
  try {
    fs.copyFileSync(src, dest);
    console.log(`Copied ${src} to ${dest}`);
  } catch (err) {
    console.error(`Error copying ${src} to ${dest}:`, err);
  }
});
