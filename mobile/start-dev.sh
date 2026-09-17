#!/bin/bash

# RxAnalyze Mobile App - Development Start Script
# Usage: ./start-dev.sh [option]

set -e

echo "🚀 RxAnalyze Mobile App - Development Server"
echo "=========================================="
echo ""

# Default to Expo Go (fastest)
MODE=${1:-"expo"}

case $MODE in
  expo)
    echo "📱 Starting with Expo Go (development)"
    echo "→ Install Expo Go app on Android"
    echo "→ Phone & computer must be on same WiFi"
    echo ""
    npx expo start --localhost
    ;;

  tunnel)
    echo "🌐 Starting with Tunnel Mode (works anywhere)"
    echo "→ Works on 4G, different networks, etc"
    echo ""
    npx expo start --tunnel
    ;;

  android)
    echo "🔨 Building local APK for Android device"
    echo "→ Phone must be connected via USB"
    echo ""
    npm run android
    ;;

  eas-preview)
    echo "☁️ Building with EAS (test build)"
    echo "→ Requires Expo account"
    echo ""
    eas build --platform android --profile preview
    ;;

  eas-prod)
    echo "☁️ Building with EAS (production)"
    echo "→ For Play Store submission"
    echo ""
    eas build --platform android --profile production
    ;;

  *)
    echo "Usage: ./start-dev.sh [option]"
    echo ""
    echo "Options:"
    echo "  expo         - Expo Go (default, fastest)"
    echo "  tunnel       - Tunnel mode (works on 4G)"
    echo "  android      - Local APK build"
    echo "  eas-preview  - EAS cloud build (test)"
    echo "  eas-prod     - EAS cloud build (production)"
    echo ""
    echo "Example:"
    echo "  ./start-dev.sh expo"
    echo "  ./start-dev.sh tunnel"
    exit 1
    ;;
esac
