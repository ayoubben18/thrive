// NativeWind hooks `className` into RN at the babel/runtime layer. In Jest we
// don't render real CSS — we only assert behaviour — so we silence the
// `react-native-css-interop` warnings that would otherwise fire when the
// runtime can't find a CSS document.
process.env.EXPO_OS = "ios";
