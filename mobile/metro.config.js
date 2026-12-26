// Metro turns all our files into the one file that runs on the phone. It only looks in this folder,
// so tell it about web/src too: words, dates, types and fake data are shared with the web page
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
config.watchFolders.push(path.join(__dirname, "../web/src"));

module.exports = config;
