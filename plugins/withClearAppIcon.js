// Two post-prebuild fixes to Expo's AppIcon.appiconset:
//
//  1. Tinted icon: Expo's withIosIcons forces backgroundColor='#ffffff' and
//     removeTransparency=true for the tinted variant (withIosIcons.js:202-206).
//     That fills the home-screen tile with the user's chosen tint instead of
//     letting the logo read against iOS's dark plate. We restore the original
//     transparent PNG from assets/images/icon-tinted.png.
//
//  2. Clear icon (iOS 26+ Liquid Glass): Expo has no slot for this, so we copy
//     our PNG in and append an appearance entry with luminosity=clear. Older
//     iOS versions ignore unknown appearance values.
const {withDangerousMod} = require("@expo/config-plugins");
const fs = require("fs");
const path = require("path");

const TINTED_FILENAME = "App-Icon-tinted-1024x1024@1x.png";
const TINTED_SOURCE = "assets/images/icon-tinted.png";
const CLEAR_FILENAME = "App-Icon-clear-1024x1024@1x.png";
const CLEAR_SOURCE = "assets/images/icon-clear.png";

function withClearAppIcon(config) {
    return withDangerousMod(config, [
        "ios",
        async (cfg) => {
            const projectRoot = cfg.modRequest.projectRoot;
            const platformRoot = cfg.modRequest.platformProjectRoot;
            const appIconSet = path.join(
                platformRoot,
                cfg.modRequest.projectName,
                "Images.xcassets",
                "AppIcon.appiconset",
            );
            const contentsPath = path.join(appIconSet, "Contents.json");

            if (!fs.existsSync(contentsPath)) {
                throw new Error(`withClearAppIcon: Contents.json missing at ${contentsPath}`);
            }

            const tintedSrc = path.join(projectRoot, TINTED_SOURCE);
            if (!fs.existsSync(tintedSrc)) {
                throw new Error(`withClearAppIcon: tinted source missing at ${TINTED_SOURCE}`);
            }
            fs.copyFileSync(tintedSrc, path.join(appIconSet, TINTED_FILENAME));

            const clearSrc = path.join(projectRoot, CLEAR_SOURCE);
            if (!fs.existsSync(clearSrc)) {
                throw new Error(`withClearAppIcon: clear source missing at ${CLEAR_SOURCE}`);
            }
            fs.copyFileSync(clearSrc, path.join(appIconSet, CLEAR_FILENAME));

            const contents = JSON.parse(fs.readFileSync(contentsPath, "utf8"));
            contents.images = contents.images.filter((img) => img.filename !== CLEAR_FILENAME);
            contents.images.push({
                filename: CLEAR_FILENAME,
                idiom: "universal",
                platform: "ios",
                size: "1024x1024",
                appearances: [{appearance: "luminosity", value: "clear"}],
            });
            fs.writeFileSync(contentsPath, JSON.stringify(contents, null, 2) + "\n");

            return cfg;
        },
    ]);
}

module.exports = withClearAppIcon;
