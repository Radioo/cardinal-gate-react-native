import {registerWidgetConfigurationScreen, registerWidgetTaskHandler} from "react-native-android-widget";
import {handleIidxWidgetTask} from "@/services/iidx-widget.android";
import AndroidWidgetAccountScreen from "@/widgets/android/AndroidWidgetAccountScreen";

registerWidgetTaskHandler(handleIidxWidgetTask);
registerWidgetConfigurationScreen(AndroidWidgetAccountScreen);
