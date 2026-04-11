const fs = require("fs");
const path = require("path");

const TENANT_KEY = process.env.EXPO_PUBLIC_TENANT_KEY || "tiffany-co";
const APP_ENV = process.env.EXPO_PUBLIC_APP_ENV || "development";

// Tenant-specific overrides via env vars (set per EAS build profile or .env)
const APP_NAME = process.env.EXPO_PUBLIC_APP_NAME || "Appnetic";
const APP_SLUG = process.env.EXPO_PUBLIC_APP_SLUG || `appnetic-${TENANT_KEY}`;
const APP_SCHEME = process.env.EXPO_PUBLIC_APP_SCHEME || `appnetic-${TENANT_KEY}`;
const BUNDLE_ID =
  process.env.EXPO_PUBLIC_BUNDLE_ID || `com.appnetic.${TENANT_KEY.replace(/-/g, "")}`;
const ANDROID_PACKAGE =
  process.env.EXPO_PUBLIC_ANDROID_PACKAGE || `com.appnetic.${TENANT_KEY.replace(/-/g, "")}`;

// Tenant-specific assets directory: assets/tenants/<tenant-key>/
// Falls back to default assets if tenant-specific ones don't exist
const TENANT_ASSETS_DIR = path.join(__dirname, "assets", "tenants", TENANT_KEY);
const DEFAULT_ASSETS_DIR = path.join(__dirname, "assets", "images");

function tenantAsset(filename) {
  const tenantPath = path.join(TENANT_ASSETS_DIR, filename);
  if (fs.existsSync(tenantPath)) {
    return `./assets/tenants/${TENANT_KEY}/${filename}`;
  }
  return `./assets/images/${filename}`;
}

// Version & build number (can be set in CI)
const VERSION = process.env.APP_VERSION || "1.0.0";
const BUILD_NUMBER = process.env.APP_BUILD_NUMBER || "1";

const IS_PRODUCTION = APP_ENV === "production";

module.exports = {
  expo: {
    name: APP_NAME,
    slug: APP_SLUG,
    version: VERSION,
    orientation: "portrait",
    icon: tenantAsset("icon.png"),
    scheme: APP_SCHEME,
    userInterfaceStyle: "automatic",
    newArchEnabled: true,

    ios: {
      supportsTablet: true,
      bundleIdentifier: BUNDLE_ID,
      buildNumber: BUILD_NUMBER,
    },

    android: {
      package: ANDROID_PACKAGE,
      versionCode: parseInt(BUILD_NUMBER, 10),
      adaptiveIcon: {
        backgroundColor: process.env.EXPO_PUBLIC_ICON_BG_COLOR || "#E6F4FE",
        foregroundImage: tenantAsset("android-icon-foreground.png"),
        backgroundImage: tenantAsset("android-icon-background.png"),
        monochromeImage: tenantAsset("android-icon-monochrome.png"),
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
    },

    web: {
      output: "static",
      favicon: tenantAsset("favicon.png"),
    },

    plugins: [
      "expo-router",
      [
        "expo-splash-screen",
        {
          image: tenantAsset("splash-icon.png"),
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: process.env.EXPO_PUBLIC_SPLASH_BG_COLOR || "#ffffff",
          dark: {
            backgroundColor: process.env.EXPO_PUBLIC_SPLASH_BG_COLOR_DARK || "#000000",
          },
        },
      ],
      "expo-secure-store",
    ],

    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },

    extra: {
      tenantKey: TENANT_KEY,
      appEnv: APP_ENV,
      eas: {
        projectId: process.env.EAS_PROJECT_ID,
      },
    },
  },
};
