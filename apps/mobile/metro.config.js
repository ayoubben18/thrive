// SDK 52+ auto-configures Metro for monorepos via `expo/metro-config` — we don't
// need to touch `watchFolders` / `nodeModulesPaths` ourselves. `withNativeWind`
// adds Tailwind processing on top; `inlineRem: 16` is required by
// react-native-reusables so that `rem`-based utilities (text-base, etc.) resolve
// to fixed pixel sizes at build time.
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: "./global.css", inlineRem: 16 });
