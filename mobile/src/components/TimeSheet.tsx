import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { text, type Lang } from "@web/text";
import { useColors } from "../theme";
import { Pill } from "./Pill";
import { Sheet } from "./Sheet";
import { TimeWheels } from "./TimeWheels";
import { Words } from "./Words";

type Props = {
  title: string;
  time: string; // "08:00"
  lang: Lang;
  onPick: (time: string) => void;
  onWholeDay?: () => void; // when it does not have to be a time
  onClose: () => void;
};

// To pick a time of the day. Nothing changes until you tap a button, so you can also close it again
export function TimeSheet(props: Props) {
  const { title, lang, onPick, onWholeDay, onClose } = props;
  const [time, setTime] = useState(props.time);
  const colors = useColors();
  const t = text[lang];

  return (
    <Sheet title={title} lang={lang} onClose={onClose}>
      <TimeWheels time={time} lang={lang} around={2} onTurn={setTime} />

      <View style={styles.buttons}>
        {onWholeDay && (
          <Pill
            size={50}
            style={styles.button}
            onPress={() => {
              onWholeDay();
              onClose();
            }}
          >
            <Words style={styles.buttonWords}>{t.wholeDay}</Words>
          </Pill>
        )}
        <Pill
          size={50}
          strong
          style={styles.button}
          onPress={() => {
            onPick(time);
            onClose();
          }}
        >
          <Words style={[styles.buttonWords, { color: colors.onAccent }]}>
            {t.done}
          </Words>
        </Pill>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  buttons: { marginTop: 18, flexDirection: "row", gap: 10 },
  button: { flex: 1, borderRadius: 25 },
  buttonWords: { fontSize: 17, fontWeight: "600" },
});
