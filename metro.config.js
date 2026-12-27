const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// @react-three/fiber requires the CommonJS build of three while our imports get the
// ES module build. Two copies break instanceof checks, so always use the ES module.
const threeModule = path.join(__dirname, 'node_modules/three/build/three.module.js');
const { resolveRequest } = config.resolver;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'three') {
    return { type: 'sourceFile', filePath: threeModule };
  }
  return (resolveRequest ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
