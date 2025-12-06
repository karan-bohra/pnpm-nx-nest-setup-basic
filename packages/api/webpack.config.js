// packages/api/webpack.config.js
const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');
const { join, resolve } = require('path');
const TsconfigPathsPlugin = require('tsconfig-paths-webpack-plugin');

module.exports = {
  // Tell Webpack how to resolve imports
  resolve: {
    extensions: ['.ts', '.js', '.json'],
    plugins: [
      new TsconfigPathsPlugin({
        /*
         * Must point at the same tsconfig that defines your "paths":
         * e.g. packages/api/tsconfig.app.json
         */
        configFile: resolve(__dirname, 'tsconfig.app.json'),
        extensions: ['.ts', '.js', '.json'],
      }),
    ],
  },

  output: {
    path: join(__dirname, 'dist'),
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
      generatePackageJson: true,
    }),
  ],

  ignoreWarnings: [
    {
      module: /node_modules\/(https-proxy-agent|agent-base)/,
      message: /Failed to parse source map/,
    },
  ],
};
