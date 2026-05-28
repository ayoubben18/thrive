/**
 * jest-expo handles the React Native + Expo transformers (babel-preset-expo,
 * jest haste config, RN module mocks). @testing-library/react-native v12+
 * ships its matchers bundled — no extend-expect import needed.
 */
module.exports = {
  preset: "jest-expo",
  setupFiles: ["<rootDir>/jest.setup.ts"],
  transformIgnorePatterns: [
    "node_modules/(?!(jest-)?react-native|@react-native|@react-navigation|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-clone-referenced-element|@react-native-community|expo-router|expo-modules-core|@unimodules/.*|sentry-expo|native-base|react-native-svg|nativewind|react-native-css-interop|better-auth|@better-auth/.*|@rn-primitives/.*)",
  ],
};
