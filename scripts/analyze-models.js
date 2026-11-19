#!/usr/bin/env node

/**
 * 📊 3D Model Analyzer
 * Analyzes GLB models and provides optimization recommendations
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODELS_DIR = path.join(__dirname, '..', 'public', 'models');

// Size thresholds
const THRESHOLDS = {
  critical: 2000, // KB
  high: 1000,
  medium: 500,
  acceptable: 200,
};

/**
 * Parse GLB file header
 */
function analyzeGLB(filePath) {
  try {
    const buffer = fs.readFileSync(filePath);
    const size = buffer.length;
    
    // GLB header: magic (4 bytes) + version (4 bytes) + length (4 bytes)
    const magic = buffer.readUInt32LE(0);
    const version = buffer.readUInt32LE(4);
    const length = buffer.readUInt32LE(8);
    
    // JSON chunk header
    const chunkLength = buffer.readUInt32LE(12);
    const chunkType = buffer.readUInt32LE(16);
    
    // Estimate number of vertices (rough approximation)
    const estimatedVertices = Math.floor(size / 100); // Very rough estimate
    
    return {
      size,
      sizeKB: (size / 1024).toFixed(2),
      sizeMB: (size / 1024 / 1024).toFixed(2),
      version,
      isValid: magic === 0x46546C67, // 'glTF' in hex
      hasTextures: size > chunkLength + 20,
      estimatedVertices,
    };
  } catch (error) {
    return { error: error.message };
  }
}

/**
 * Get optimization priority
 */
function getPriority(sizeKB) {
  if (sizeKB > THRESHOLDS.critical) return { level: 'CRITICAL', emoji: '🔴', priority: 1 };
  if (sizeKB > THRESHOLDS.high) return { level: 'HIGH', emoji: '🟠', priority: 2 };
  if (sizeKB > THRESHOLDS.medium) return { level: 'MEDIUM', emoji: '🟡', priority: 3 };
  if (sizeKB > THRESHOLDS.acceptable) return { level: 'LOW', emoji: '🟢', priority: 4 };
  return { level: 'OPTIMAL', emoji: '✅', priority: 5 };
}

/**
 * Get optimization recommendations
 */
function getRecommendations(analysis, filename) {
  const recommendations = [];
  const sizeKB = parseFloat(analysis.sizeKB);
  
  if (sizeKB > THRESHOLDS.critical) {
    recommendations.push('🚨 URGENT: Use Draco compression (can reduce 70-90%)');
    recommendations.push('🔧 Reduce polygon count in Blender (use Decimate modifier)');
    recommendations.push('🖼️  Compress textures to 1024x1024 or smaller');
    recommendations.push('🗑️  Remove unused materials, animations, and vertex data');
  } else if (sizeKB > THRESHOLDS.high) {
    recommendations.push('⚡ Apply Draco compression for 50-70% reduction');
    recommendations.push('🔧 Consider reducing polygon count');
    recommendations.push('🖼️  Optimize texture sizes');
  } else if (sizeKB > THRESHOLDS.medium) {
    recommendations.push('✨ Apply Draco compression for 30-50% reduction');
    recommendations.push('🔍 Review for unused data');
  } else if (sizeKB > THRESHOLDS.acceptable) {
    recommendations.push('💡 Optional: Light Draco compression');
  } else {
    recommendations.push('✅ Size is optimal');
  }
  
  // Lazy loading recommendation
  if (sizeKB > THRESHOLDS.acceptable) {
    recommendations.push('📦 Implement lazy loading with Suspense');
  }
  
  return recommendations;
}

/**
 * Generate optimization commands
 */
function getOptimizationCommands(filename) {
  return [
    `# Using gltf-pipeline (Draco compression)`,
    `npx gltf-pipeline -i public/models/${filename} -o public/models/optimized/${filename} -d`,
    ``,
    `# Using glTF-Transform (advanced)`,
    `npx gltf-transform optimize public/models/${filename} public/models/optimized/${filename} --compress draco`,
    ``,
    `# Online tools (no install needed)`,
    `https://glb.ee/ - Drag & drop optimization`,
    `https://gltf.report/ - Analyze model structure`,
  ];
}

/**
 * Main analysis
 */
function main() {
  console.log('🎨 3D Model Analysis Report');
  console.log('='.repeat(80));
  console.log();

  const models = fs.readdirSync(MODELS_DIR)
    .filter(f => f.endsWith('.glb'))
    .map(filename => {
      const filePath = path.join(MODELS_DIR, filename);
      const analysis = analyzeGLB(filePath);
      const priority = getPriority(parseFloat(analysis.sizeKB));
      
      return {
        filename,
        analysis,
        priority,
        recommendations: getRecommendations(analysis, filename),
      };
    })
    .sort((a, b) => a.priority.priority - b.priority.priority);

  // Summary stats
  const totalSizeMB = models.reduce((sum, m) => sum + parseFloat(m.analysis.sizeMB), 0);
  const criticalCount = models.filter(m => m.priority.level === 'CRITICAL').length;
  const highCount = models.filter(m => m.priority.level === 'HIGH').length;
  
  console.log('📊 Summary');
  console.log('-'.repeat(80));
  console.log(`Total Models:     ${models.length}`);
  console.log(`Total Size:       ${totalSizeMB.toFixed(2)} MB`);
  console.log(`Critical Issues:  ${criticalCount} models`);
  console.log(`High Priority:    ${highCount} models`);
  console.log();

  // Estimated savings
  const potentialSavings = models
    .filter(m => parseFloat(m.analysis.sizeKB) > THRESHOLDS.acceptable)
    .reduce((sum, m) => sum + parseFloat(m.analysis.sizeMB) * 0.7, 0);
  
  console.log(`💰 Potential Savings (70% reduction): ${potentialSavings.toFixed(2)} MB`);
  console.log(`📉 After Optimization:                ${(totalSizeMB - potentialSavings).toFixed(2)} MB`);
  console.log();
  console.log('='.repeat(80));
  console.log();

  // Detailed analysis
  console.log('📋 Detailed Model Analysis');
  console.log('='.repeat(80));
  console.log();

  models.forEach((model, index) => {
    console.log(`${index + 1}. ${model.priority.emoji} ${model.filename}`);
    console.log(`   Priority:   ${model.priority.level}`);
    console.log(`   Size:       ${model.analysis.sizeKB} KB (${model.analysis.sizeMB} MB)`);
    console.log(`   Valid GLB:  ${model.analysis.isValid ? '✅' : '❌'}`);
    
    if (model.priority.level !== 'OPTIMAL') {
      console.log(`\n   📝 Recommendations:`);
      model.recommendations.forEach(rec => {
        console.log(`      ${rec}`);
      });
    }
    
    console.log();
  });

  // Critical models section
  const criticalModels = models.filter(m => 
    m.priority.level === 'CRITICAL' || m.priority.level === 'HIGH'
  );
  
  if (criticalModels.length > 0) {
    console.log('='.repeat(80));
    console.log('🚨 CRITICAL & HIGH PRIORITY MODELS - ACTION REQUIRED');
    console.log('='.repeat(80));
    console.log();
    
    criticalModels.forEach(model => {
      console.log(`📦 ${model.filename} (${model.analysis.sizeMB} MB)`);
      console.log('   Optimization Commands:');
      console.log();
      getOptimizationCommands(model.filename).forEach(cmd => {
        console.log(`   ${cmd}`);
      });
      console.log();
    });
  }

  // Quick start guide
  console.log('='.repeat(80));
  console.log('🚀 Quick Start - Optimize All Critical Models');
  console.log('='.repeat(80));
  console.log();
  console.log('Option 1: Automated (requires gltf-pipeline)');
  console.log('   npm install -g gltf-pipeline');
  console.log('   node scripts/optimize-models.js');
  console.log();
  console.log('Option 2: Manual with Online Tools');
  console.log('   1. Visit https://glb.ee/');
  console.log('   2. Drag & drop your GLB files');
  console.log('   3. Download optimized versions');
  console.log('   4. Replace original files');
  console.log();
  console.log('Option 3: Blender Manual Optimization');
  console.log('   1. Open GLB in Blender');
  console.log('   2. Add Decimate modifier (ratio: 0.3-0.5)');
  console.log('   3. Export as GLB with Draco compression');
  console.log();
  console.log('='.repeat(80));
}

// Run
main();
