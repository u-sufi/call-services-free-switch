const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');
const { join } = require('path');
const path = require('path');

module.exports = {
  resolve: {
    alias: {
      '@ahk-enterprise/integrations': path.join(__dirname, '..', '..', 'libs', 'integrations', 'src'),
      '@ahk-enterprise/shared': path.join(__dirname, '..', '..', 'libs', 'shared', 'src'),
      '@ahk-enterprise/email': path.join(__dirname, '..', '..', 'libs', 'email', 'src'),
      '@ahk-enterprise/errors': path.join(__dirname, '..', '..', 'libs', 'common', 'errors', 'src'),
    },
  },
  output: {
    path: join(__dirname, '../../dist/apps/call-service'),
    ...(process.env.NODE_ENV !== 'production' && {
      devtoolModuleFilenameTemplate: '[absolute-resource-path]',
    }),
  },
  plugins: [
    new NxAppWebpackPlugin({
      target: 'node',
      compiler: 'tsc',
      main: './src/main.ts',
      tsConfig: './tsconfig.app.json',
      assets: ['./src/assets'],
      optimization: false,
      outputHashing: 'none',
      generatePackageJson: false,
      sourceMaps: true,
    }),
  ],
};
