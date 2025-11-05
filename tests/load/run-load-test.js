#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// Check if artillery is installed
const checkArtillery = () => {
  return new Promise((resolve) => {
    const child = spawn('artillery', ['--version'], { stdio: 'pipe' });
    
    child.on('close', (code) => {
      resolve(code === 0);
    });
    
    // Timeout after 2 seconds
    setTimeout(() => {
      child.kill();
      resolve(false);
    }, 2000);
  });
};

// Install artillery if not present
const installArtillery = async () => {
  console.log('Checking for Artillery installation...');
  
  const isInstalled = await checkArtillery();
  
  if (!isInstalled) {
    console.log('Artillery not found. Installing...');
    
    const child = spawn('npm', ['install', '-g', 'artillery'], {
      stdio: 'inherit',
      shell: true
    });
    
    return new Promise((resolve, reject) => {
      child.on('close', (code) => {
        if (code === 0) {
          console.log('Artillery installed successfully!');
          resolve();
        } else {
          reject(new Error('Failed to install Artillery'));
        }
      });
    });
  } else {
    console.log('Artillery is already installed.');
  }
};

// Run load test
const runLoadTest = () => {
  console.log('Running load test...');
  
  const testConfigPath = path.join(__dirname, 'load-test.yml');
  
  if (!fs.existsSync(testConfigPath)) {
    console.error('Load test configuration not found:', testConfigPath);
    process.exit(1);
  }
  
  const child = spawn('artillery', ['run', testConfigPath], {
    stdio: 'inherit',
    shell: true
  });
  
  child.on('close', (code) => {
    if (code === 0) {
      console.log('Load test completed successfully!');
    } else {
      console.error('Load test failed with exit code:', code);
    }
    process.exit(code);
  });
};

// Main function
const main = async () => {
  try {
    // Show help
    if (process.argv.includes('--help') || process.argv.includes('-h')) {
      console.log(`
Usage: node run-load-test.js [options]

Options:
  --help, -h    Show this help message
  --install     Install Artillery globally
  --run         Run the load test (default)

Examples:
  node run-load-test.js           # Run load test
  node run-load-test.js --install # Install Artillery and run test
      `);
      process.exit(0);
    }
    
    // Install if requested
    if (process.argv.includes('--install')) {
      await installArtillery();
    }
    
    // Run the load test
    runLoadTest();
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

// Run main function
if (require.main === module) {
  main();
}