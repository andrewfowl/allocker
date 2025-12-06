# PWA Icons

This directory should contain the following icon files for your Progressive Web App:

## Required Icons

- `icon-72x72.png` (72×72 pixels)
- `icon-96x96.png` (96×96 pixels)
- `icon-128x128.png` (128×128 pixels)
- `icon-144x144.png` (144×144 pixels)
- `icon-152x152.png` (152×152 pixels)
- `icon-192x192.png` (192×192 pixels)
- `icon-384x384.png` (384×384 pixels)
- `icon-512x512.png` (512×512 pixels)

## How to Generate Icons

### Option 1: Use the built-in generator (for testing)
1. Open `generate-icons.html` in your browser
2. Click "Generate All Icons"
3. Download each icon using the download buttons
4. Place all downloaded icons in this directory

### Option 2: Use a professional tool (recommended for production)
1. Create a high-resolution logo (at least 512×512 pixels)
2. Use an online tool like:
   - [PWA Asset Generator](https://www.pwabuilder.com/)
   - [RealFaviconGenerator](https://realfavicongenerator.net/)
   - [Icon Kitchen](https://icon.kitchen/)
3. Generate all required sizes
4. Download and place them in this directory

### Option 3: Manual creation
Use image editing software like:
- Adobe Photoshop
- GIMP (free)
- Figma (free)
- Sketch

Create square images for each size listed above with your app's branding.

## Design Guidelines

- Use simple, recognizable imagery
- Ensure icons look good at small sizes
- Test icons on both light and dark backgrounds
- Use PNG format with transparency
- Consider the "maskable" icon specification for Android
- Maintain consistent branding across all sizes

## Testing

After adding icons:
1. Run `npm run build`
2. Open `/pwa-test.html` in your browser
3. Check that all icons load successfully
4. Test on actual mobile devices
