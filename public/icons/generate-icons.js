// This is a placeholder script to generate PWA icons
// In a real implementation, you would use tools like PWA Asset Generator
// or create actual PNG files for each size

const iconSizes = [16, 32, 72, 96, 128, 144, 152, 192, 384, 512];

console.log('Icon sizes needed for PWA:');
iconSizes.forEach(size => {
  console.log(`icon-${size}x${size}.png`);
});

// For now, we'll create a simple SVG that can be used as fallback
const svgIcon = `
<svg width="512" height="512" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" rx="64" fill="#1e40af"/>
  <text x="256" y="280" font-family="Arial, sans-serif" font-size="120" font-weight="bold" fill="white" text-anchor="middle">RKM</text>
  <text x="256" y="350" font-family="Arial, sans-serif" font-size="32" fill="#93c5fd" text-anchor="middle">Metal System</text>
</svg>
`;

console.log('SVG Icon generated for fallback use');