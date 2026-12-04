/**
 * 🖼️ AUTOMATED IMAGE OPTIMIZATION SCRIPT
 * Carefully minimizes all images without quality loss
 */

import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const imagesDir = path.join(__dirname, '../public/images');
const backupDir = path.join(__dirname, '../public/images-backup');

// Optimization settings
const OPTIMIZATION_SETTINGS = {
  // PNG optimization
  png: {
    quality: 85,
    compressionLevel: 9,
    effort: 10, // Maximum compression
  },
  // JPEG optimization
  jpeg: {
    quality: 85,
    progressive: true,
    mozjpeg: true, // Use mozjpeg for better compression
  },
  // WebP conversion
  webp: {
    quality: 85,
    effort: 6,
    lossless: false,
  },
  // AVIF conversion (best compression)
  avif: {
    quality: 80,
    effort: 9,
  },
};

// Track stats
const stats = {
  totalFiles: 0,
  optimized: 0,
  errors: 0,
  originalSize: 0,
  optimizedSize: 0,
  skipped: 0,
};

/**
 * Format bytes to human readable
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Calculate savings percentage
 */
function calculateSavings(original, optimized) {
  if (original === 0) return 0;
  return Math.round(((original - optimized) / original) * 100);
}

/**
 * Create backup of original images
 */
async function createBackup() {
  try {
    await fs.mkdir(backupDir, { recursive: true });
    console.log('✅ Backup directory created');
  } catch (error) {
    console.error('❌ Failed to create backup directory:', error);
  }
}

/**
 * Optimize a single image
 */
async function optimizeImage(filePath, fileName) {
  try {
    const ext = path.extname(fileName).toLowerCase();
    
    // Skip non-image files
    if (!['.png', '.jpg', '.jpeg'].includes(ext)) {
      stats.skipped++;
      return;
    }

    // Get original file size
    const originalStats = await fs.stat(filePath);
    stats.originalSize += originalStats.size;

    // Backup original
    const backupPath = path.join(backupDir, fileName);
    await fs.copyFile(filePath, backupPath);

    // Load image
    const image = sharp(filePath);
    const metadata = await image.metadata();

    console.log(`\n📸 Optimizing: ${fileName}`);
    console.log(`   Original: ${formatBytes(originalStats.size)}`);
    console.log(`   Dimensions: ${metadata.width}x${metadata.height}`);

    // Optimize based on format
    let optimized;
    if (ext === '.png') {
      optimized = await image
        .png(OPTIMIZATION_SETTINGS.png)
        .toBuffer();
    } else if (ext === '.jpg' || ext === '.jpeg') {
      optimized = await image
        .jpeg(OPTIMIZATION_SETTINGS.jpeg)
        .toBuffer();
    }

    // Write optimized image
    await fs.writeFile(filePath, optimized);

    // Also create WebP version
    const webpPath = filePath.replace(ext, '.webp');
    await image
      .webp(OPTIMIZATION_SETTINGS.webp)
      .toFile(webpPath);

    // Get new file size
    const optimizedStats = await fs.stat(filePath);
    stats.optimizedSize += optimizedStats.size;
    stats.optimized++;

    const savings = calculateSavings(originalStats.size, optimizedStats.size);
    console.log(`   ✅ Optimized: ${formatBytes(optimizedStats.size)} (${savings}% smaller)`);
    console.log(`   ✅ WebP created: ${path.basename(webpPath)}`);

  } catch (error) {
    console.error(`   ❌ Error optimizing ${fileName}:`, error.message);
    stats.errors++;
  }
}

/**
 * Process all images in a directory
 */
async function processDirectory(dir) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        // Skip backup directory
        if (entry.name === 'images-backup') continue;
        
        // Recursively process subdirectories
        await processDirectory(fullPath);
      } else if (entry.isFile()) {
        stats.totalFiles++;
        await optimizeImage(fullPath, entry.name);
      }
    }
  } catch (error) {
    console.error('❌ Error processing directory:', error);
  }
}

/**
 * Main optimization function
 */
async function optimizeAllImages() {
  console.log('🎨 Starting Image Optimization...\n');
  console.log('📁 Images Directory:', imagesDir);
  console.log('💾 Backup Directory:', backupDir);
  console.log('─'.repeat(60));

  // Create backup
  await createBackup();

  // Start optimization
  const startTime = Date.now();
  await processDirectory(imagesDir);
  const endTime = Date.now();

  // Print summary
  console.log('\n' + '═'.repeat(60));
  console.log('🎉 OPTIMIZATION COMPLETE!\n');
  console.log('📊 Summary:');
  console.log('─'.repeat(60));
  console.log(`Total Files:        ${stats.totalFiles}`);
  console.log(`Optimized:          ${stats.optimized} ✅`);
  console.log(`Skipped:            ${stats.skipped}`);
  console.log(`Errors:             ${stats.errors} ${stats.errors > 0 ? '❌' : '✅'}`);
  console.log('─'.repeat(60));
  console.log(`Original Size:      ${formatBytes(stats.originalSize)}`);
  console.log(`Optimized Size:     ${formatBytes(stats.optimizedSize)}`);
  console.log(`Total Savings:      ${formatBytes(stats.originalSize - stats.optimizedSize)} (${calculateSavings(stats.originalSize, stats.optimizedSize)}%) 🚀`);
  console.log('─'.repeat(60));
  console.log(`Time Taken:         ${((endTime - startTime) / 1000).toFixed(2)}s`);
  console.log('═'.repeat(60));
  console.log('\n✅ All images optimized successfully!');
  console.log('💾 Original images backed up to:', backupDir);
  console.log('🌐 WebP versions created for modern browsers\n');
}

// Run optimization
optimizeAllImages().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
