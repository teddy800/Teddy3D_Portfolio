#!/usr/bin/env node

/**
 * 🎨 Advanced 3D Model Optimization Script
 * Compresses GLB models using Draco compression
 * Removes unused data, optimizes meshes, and reduces file sizes
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const CONFIG = {
  modelsDir: path.join(__dirname, '..', 'public', 'models'),
  outputDir: path.join(__dirname, '..', 'public', 'models', 'optimized'),
  compressionLevel: 10, // 0-10 (10 = maximum compression)
  targetSizeReduction: 70, // Target 70% size reduction
  
  // Critical models that need optimization
  criticalModels: [
    'figma.glb',           // 8,133 KB - CRITICAL
    'nextjs.glb',          // 3,685 KB - HIGH
    'ai-brain.glb',        // 3,120 KB - HIGH
    'optimized-room.glb',  // 806 KB - MEDIUM
    'node-transformed.glb', // 712 KB - MEDIUM
  ],
};

// Ensure output directory exists
if (!fs.existsSync(CONFIG.outputDir)) {
  fs.mkdirSync(CONFIG.outputDir, { recursive: true });
}

/**
 * Check if gltf-pipeline is installed
 */
function checkDependencies() {
  try {
    execSync('npx gltf-pipeline --version', { stdio: 'ignore' });
    return true;
  } catch {
    console.log('📦 Installing gltf-pipeline for model optimization...\n');
    try {
      execSync('npm install -g gltf-pipeline', { stdio: 'inherit' });
      return true;
    } catch {
      console.error('❌ Failed to install gltf-pipeline');
      console.error('   Please install manually: npm install -g gltf-pipeline');
      return false;
    }
  }
}

/**
 * Optimize a single GLB model
 */
function optimizeModel(inputPath, filename) {
  const outputPath = path.join(CONFIG.outputDir, filename);
  const originalSize = fs.statSync(inputPath).size;
  
  console.log(`\n🎨 Optimizing: ${filename}`);
  console.log(`   Original: ${(originalSize / 1024).toFixed(2)} KB`);

  try {
    // Run gltf-pipeline with Draco compression
    const command = `npx gltf-pipeline -i "${inputPath}" -o "${outputPath}" -d`;
    
    execSync(command, { 
      stdio: 'pipe',
      maxBuffer: 50 * 1024 * 1024, // 50MB buffer for large models
    });

    const optimizedSize = fs.statSync(outputPath).size;
    const reduction = ((1 - optimizedSize / originalSize) * 100).toFixed(1);
    
    console.log(`   ✅ Optimized: ${(optimizedSize / 1024).toFixed(2)} KB`);
    console.log(`   💰 Saved: ${reduction}% smaller`);

    return {
      filename,
      originalSize,
      optimizedSize,
      reduction: parseFloat(reduction),
    };
  } catch (error) {
    console.error(`   ❌ Error: ${error.message}`);
    return null;
  }
}

/**
 * Alternative manual optimization without gltf-pipeline
 */
function manualOptimization(inputPath, filename) {
  console.log(`\n📋 Manual optimization tips for ${filename}:`);
  console.log('   1. Use Blender to reduce polygon count (Decimate modifier)');
  console.log('   2. Remove unnecessary UV maps and vertex colors');
  console.log('   3. Compress textures to lower resolution');
  console.log('   4. Use glTF-Transform CLI: https://gltf-transform.dev/');
  console.log('   5. Online tool: https://glb.ee/');
}

/**
 * Generate optimization report
 */
function generateReport(results) {
  const successful = results.filter(r => r !== null);
  const totalOriginal = successful.reduce((sum, r) => sum + r.originalSize, 0);
  const totalOptimized = successful.reduce((sum, r) => sum + r.optimizedSize, 0);
  const avgReduction = successful.reduce((sum, r) => sum + r.reduction, 0) / successful.length;

  console.log('\n' + '='.repeat(70));
  console.log('📊 OPTIMIZATION REPORT');
  console.log('='.repeat(70));
  console.log(`✅ Optimized: ${successful.length} models`);
  console.log(`📦 Original:  ${(totalOriginal / 1024 / 1024).toFixed(2)} MB`);
  console.log(`✨ Optimized: ${(totalOptimized / 1024 / 1024).toFixed(2)} MB`);
  console.log(`💰 Saved:     ${((totalOriginal - totalOptimized) / 1024 / 1024).toFixed(2)} MB (${avgReduction.toFixed(1)}%)`);
  console.log('='.repeat(70));

  console.log('\n📋 Model-by-Model Results:');
  console.log('-'.repeat(70));
  successful.forEach(r => {
    const status = r.reduction >= 70 ? '🟢' : r.reduction >= 50 ? '🟡' : '🔴';
    console.log(`${status} ${r.filename.padEnd(35)} ${r.reduction.toFixed(1)}% smaller`);
  });
  console.log('-'.repeat(70));
}

/**
 * Main execution
 */
async function main() {
  console.log('🚀 Starting 3D Model Optimization...\n');
  console.log(`📁 Models Directory: ${CONFIG.modelsDir}`);
  console.log(`📁 Output Directory: ${CONFIG.outputDir}\n`);

  // Check dependencies
  const hasTools = checkDependencies();
  
  if (!hasTools) {
    console.log('\n⚠️  Optimization tools not available');
    console.log('   You can still manually optimize models:\n');
    
    CONFIG.criticalModels.forEach(model => {
      const modelPath = path.join(CONFIG.modelsDir, model);
      if (fs.existsSync(modelPath)) {
        manualOptimization(modelPath, model);
      }
    });
    
    return;
  }

  // Optimize critical models
  const results = [];
  const startTime = Date.now();

  for (const modelFile of CONFIG.criticalModels) {
    const modelPath = path.join(CONFIG.modelsDir, modelFile);
    
    if (!fs.existsSync(modelPath)) {
      console.log(`\n⏭️  Skipping: ${modelFile} (not found)`);
      continue;
    }

    const result = optimizeModel(modelPath, modelFile);
    if (result) results.push(result);
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);

  // Generate report
  if (results.length > 0) {
    generateReport(results);
  }

  console.log(`\n⏱️  Total Time: ${duration}s`);
  console.log('\n✨ Optimization complete!');
  console.log('\n📝 Next steps:');
  console.log('   1. Test models in your app: npm run dev');
  console.log('   2. Update imports to use optimized models');
  console.log('   3. Compare visual quality vs file size');
  console.log('   4. Deploy with optimized models');
}

// Run
main().catch(console.error);
