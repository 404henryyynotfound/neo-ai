#!/bin/bash
set -e
cd "$(dirname "$0")/.."   # repo root

# Build directory
rm -rf build && mkdir -p build/DEBIAN build/usr/share/neo-code-cli build/usr/bin

# Copy control files
cp debian/DEBIAN/control build/DEBIAN/
cp debian/DEBIAN/postinst build/DEBIAN/
chmod 755 build/DEBIAN/postinst

# Copy CLI files (exclude node_modules)
cp cli/neo.js cli/package.json build/usr/share/neo-code-cli/
chmod +x build/usr/share/neo-code-cli/neo.js

# Symlink in /usr/bin
ln -sf ../share/neo-code-cli/neo.js build/usr/bin/neo

# Build package
dpkg-deb --build build neo-code-cli_1.0.0_all.deb
echo "Built: neo-code-cli_1.0.0_all.deb"
echo "Install with: sudo dpkg -i neo-code-cli_1.0.0_all.deb"
