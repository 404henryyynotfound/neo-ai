#!/bin/bash
set -e

# Build directory
mkdir -p build/DEBIAN
mkdir -p build/usr/share/neo-code-cli
mkdir -p build/usr/bin

# Copy control files
cp DEBIAN/control build/DEBIAN/
cp DEBIAN/postinst build/DEBIAN/
chmod 755 build/DEBIAN/postinst

# Copy CLI files
cp -r cli/* build/usr/share/neo-code-cli/
chmod +x build/usr/share/neo-code-cli/neo.js

# Create symlink in /usr/bin
ln -sf ../share/neo-code-cli/neo.js build/usr/bin/neo

# Build package
dpkg-deb --build build neo-code-cli_1.0.0_all.deb
echo "Built: neo-code-cli_1.0.0_all.deb"
echo "Install with: sudo dpkg -i neo-code-cli_1.0.0_all.deb"
