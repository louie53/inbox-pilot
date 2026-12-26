import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

// Android and the iPhone each have their own small vibrations, so these two pick the one that fits.
// If the phone cannot do it, or you turned it off there, nothing happens. That is not an error
const { AndroidHaptics, ImpactFeedbackStyle } = Haptics;
const isAndroid = Platform.OS === "android";
const ignore = () => {};

// Android 14 has one for exactly this. Before that, the tick of its clock comes closest
const TICK =
  Number(Platform.Version) >= 34
    ? AndroidHaptics.Segment_Tick
    : AndroidHaptics.Clock_Tick;

// When do you feel something? When you pick, change or save. Not when something only opens or closes,
// because then you already see the whole screen move. Too much of it gets annoying

// The lightest one, when something else is picked: the next row on a wheel, another tab, a day, on or off
export function tick() {
  const felt = isAndroid
    ? Haptics.performAndroidHapticsAsync(TICK)
    : Haptics.selectionAsync();
  felt.catch(ignore);
}

// A bit stronger, when a button does something: check for new mail, save
export function knock() {
  const felt = isAndroid
    ? Haptics.performAndroidHapticsAsync(AndroidHaptics.Virtual_Key)
    : Haptics.impactAsync(ImpactFeedbackStyle.Light);
  felt.catch(ignore);
}
