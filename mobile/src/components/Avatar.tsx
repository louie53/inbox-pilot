import { StyleSheet, View } from "react-native";
import type { Profile } from "@web/types";
import { useColors } from "../theme";
import { Words } from "./Words";

// The first letter of your name, or of your address if there is no name
export function Avatar({ profile, size }: { profile: Profile; size: number }) {
  const colors = useColors();
  const [letter] = profile.name.trim() || profile.email;
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, backgroundColor: colors.bubble },
      ]}
    >
      <Words
        allowFontScaling={false}
        style={{ color: colors.link, fontSize: size * 0.44, fontWeight: "600" }}
      >
        {letter.toUpperCase()}
      </Words>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },
});
