const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

try {
  console.log('1. Exporting React Native Web assets...');
  execSync('npx expo export --platform web', { stdio: 'inherit' });

  const tempBuildDir = path.join(__dirname, 'dist-desktop-temp');
  
  // Clean up old temp directory if exists
  if (fs.existsSync(tempBuildDir)) {
    fs.rmSync(tempBuildDir, { recursive: true, force: true });
  }
  fs.mkdirSync(tempBuildDir);

  console.log('2. Preparing desktop compilation files...');
  // Copy static web bundle
  fs.cpSync(path.join(__dirname, 'dist'), path.join(tempBuildDir, 'dist'), { recursive: true });
  // Copy electron entry file
  fs.copyFileSync(path.join(__dirname, 'electron-main.js'), path.join(tempBuildDir, 'electron-main.js'));

  // Create a minimal package.json specifically for the Electron app
  const minimalPackage = {
    name: 'clock-app',
    version: '1.0.0',
    main: 'electron-main.js',
  };
  fs.writeFileSync(
    path.join(tempBuildDir, 'package.json'),
    JSON.stringify(minimalPackage, null, 2)
  );

  console.log('3. Packaging standalone Windows application (Electron)...');
  const packagerCmd = `npx electron-packager "${tempBuildDir}" "Clock App" --platform=win32 --arch=x64 --out=dist-desktop --overwrite --no-prune`;
  execSync(packagerCmd, { stdio: 'inherit' });

  console.log('4. Cleaning up temporary files...');
  fs.rmSync(tempBuildDir, { recursive: true, force: true });

  console.log('\n==================================================');
  console.log('SUCCESS! Standalone Desktop App compiled successfully.');
  console.log('Output folder: E:\\Project\\clock_system\\dist-desktop\\');
  console.log('==================================================');
} catch (error) {
  console.error('Build failed with error:', error);
  process.exit(1);
}
