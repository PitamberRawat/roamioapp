const path = require('path');

module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: [path.resolve(__dirname, 'src')],
        extensions: ['.ios.js', '.android.js', '.js', '.ios.jsx', '.android.jsx', '.jsx', '.json'],
        alias: {
          '@': path.resolve(__dirname, 'src'),
          '@components': path.resolve(__dirname, 'src/components'),
          '@screens': path.resolve(__dirname, 'src/screens'),
          '@store': path.resolve(__dirname, 'src/store'),
          '@theme': path.resolve(__dirname, 'src/theme'),
          '@api': path.resolve(__dirname, 'src/api'),
          '@utils': path.resolve(__dirname, 'src/utils'),
          '@app-types': path.resolve(__dirname, 'src/types'),
          '@navigation': path.resolve(__dirname, 'src/navigation'),
          '@hooks': path.resolve(__dirname, 'src/hooks'),
        },
      },
    ],
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        safe: true,
        allowUndefined: true,
      },
    ],
    'react-native-reanimated/plugin',
  ],
};
