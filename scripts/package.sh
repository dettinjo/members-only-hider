#!/bin/bash

# A simple script to package the extension for the Chrome Web Store

echo "📦 Packaging Members-Only Hider for Chrome Web Store..."

# Remove old releases if they exist
rm -f release.zip

# Create a zip of the required files
zip -r release.zip \
  manifest.json \
  popup.html \
  popup.css \
  popup.js \
  content.js \
  interceptor.js \
  icons/

echo "✅ Success! Created release.zip"
echo "You can now upload release.zip to the Chrome Developer Dashboard."
