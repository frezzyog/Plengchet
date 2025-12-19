#!/usr/bin/env node

// Quick setup verification script for PlengChet Music App

const fs = require('fs');
const path = require('path');

console.log('\n🎵 PlengChet Setup Verification\n');
console.log('================================\n');

let hasErrors = false;

// Check 1: .env file exists
console.log('📋 Checking environment configuration...');
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    if (envContent.includes('your_api_key_here')) {
        console.log('⚠️  WARNING: .env file found but API key not set');
        console.log('   Please add your Google Gemini API key to .env');
        console.log('   Get it at: https://aistudio.google.com/apikey\n');
        hasErrors = true;
    } else if (envContent.includes('GEMINI_API_KEY=')) {
        console.log('✅ .env file configured\n');
    } else {
        console.log('⚠️  WARNING: .env file exists but GEMINI_API_KEY not found\n');
        hasErrors = true;
    }
} else {
    console.log('❌ ERROR: .env file not found');
    console.log('   Create a .env file with your Gemini API key\n');
    hasErrors = true;
}

// Check 2: node_modules exists
console.log('📦 Checking dependencies...');
const nodeModulesPath = path.join(__dirname, 'node_modules');
if (fs.existsSync(nodeModulesPath)) {
    console.log('✅ Dependencies installed\n');
} else {
    console.log('❌ ERROR: Dependencies not installed');
    console.log('   Run: npm install\n');
    hasErrors = true;
}

// Check 3: Key files exist
console.log('📁 Checking project files...');
const requiredFiles = [
    'App.tsx',
    'index.tsx',
    'index.css',
    'geminiService.ts',
    'package.json',
    'vite.config.ts'
];

let allFilesExist = true;
requiredFiles.forEach(file => {
    if (!fs.existsSync(path.join(__dirname, file))) {
        console.log(`❌ Missing: ${file}`);
        allFilesExist = false;
        hasErrors = true;
    }
});

if (allFilesExist) {
    console.log('✅ All required files present\n');
}

// Summary
console.log('================================\n');
if (hasErrors) {
    console.log('⚠️  Setup incomplete - please fix the issues above\n');
    console.log('📖 See SETUP_GUIDE.md for detailed instructions\n');
    process.exit(1);
} else {
    console.log('✅ Setup complete! Ready to run.\n');
    console.log('🚀 Start the app with: npm run dev\n');
    console.log('📖 See SETUP_GUIDE.md for more information\n');
    process.exit(0);
}
