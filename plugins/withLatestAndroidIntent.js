const {withMainActivity} = require("@expo/config-plugins");

const CLASS_START = "class MainActivity : ReactActivity() {\n";
const KEEP_LATEST_INTENT = `  override fun onNewIntent(intent: android.content.Intent) {
    setIntent(intent)
    super.onNewIntent(intent)
  }

`;

function withLatestAndroidIntent(config) {
    return withMainActivity(config, (cfg) => {
        const {contents} = cfg.modResults;
        if (contents.includes(KEEP_LATEST_INTENT)) return cfg;
        if (!contents.includes(CLASS_START) || contents.includes("fun onNewIntent")) {
            throw new Error("withLatestAndroidIntent: MainActivity does not look as expected");
        }
        cfg.modResults.contents = contents.replace(CLASS_START, CLASS_START + KEEP_LATEST_INTENT);
        return cfg;
    });
}

module.exports = withLatestAndroidIntent;
