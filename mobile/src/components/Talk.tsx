import { useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  type FlatListInstance,
} from "react-native";
import { text, type Lang } from "@web/text";
import type { Answer, Category, Source } from "@web/types";
import { useSide } from "../side";
import { useColors } from "../theme";
import { Fade } from "./Fade";
import { Icon } from "./Icon";
import { Pill } from "./Pill";
import { Tile } from "./Tile";
import { Words } from "./Words";

export type Turn = {
  question: string;
  reply: Answer | "waiting" | "failed";
};

type Props = {
  turns: Turn[];
  lang: Lang;
  openId: string | null; // the email in the card
  sorted: Record<string, Category>; // the emails you put under another kind after the answer
  up: Animated.Value; // the translateY of the input. The higher it is, the further below 0
  low: number; // how high it is without a keyboard
  onAsk: (question: string) => void;
  onOpen: (id: string) => void;
};

// The questions and answers of one chat
export function Talk(props: Props) {
  const { turns, lang, openId, sorted, up, low, onAsk, onOpen } = props;
  const [free, setFree] = useState(9999); // the room under a short talk. A lot until it is measured
  const list = useRef<FlatListInstance>(null);
  const side = useSide();
  const colors = useColors();
  const t = text[lang];

  // Show the newest words. The list is upside down, so 0 is the bottom
  useEffect(() => {
    list.current?.scrollToOffset({ offset: 0 });
  }, [turns]);

  // The input pushes the talk up, from the moment it has used the free room
  const pushed = up.interpolate({
    inputRange: [-low - free - 1, -low - free],
    outputRange: [-1, 0],
    extrapolateRight: "clamp",
  });

  return (
    <View style={styles.talk}>
      <Animated.View
        style={[styles.pushed, { transform: [{ translateY: pushed }] }]}
      >
        {/* inverted: it starts at the bottom and stays there when something is added.
          For that the newest one has to come first */}
        <FlatList
          ref={list}
          inverted
          // Upside down, so this is under the talk. It takes the room that is left, and that way a short talk is at the top
          ListHeaderComponent={
            <View
              style={styles.free}
              onLayout={(event) => setFree(event.nativeEvent.layout.height)}
            />
          }
          ListHeaderComponentStyle={styles.free}
          data={[...turns].reverse()}
          // The number of the question, so it stays the same when a new one comes in
          keyExtractor={(_, index) => String(turns.length - index)}
          contentContainerStyle={[styles.turns, { paddingHorizontal: side }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          renderItem={({ item: { question, reply } }) => (
            <View>
              <View
                style={[styles.question, { backgroundColor: colors.bubble }]}
              >
                <Words maxFontSizeMultiplier={2} style={styles.questionWords}>
                  {question}
                </Words>
              </View>
              <View style={styles.reply}>
                {reply === "waiting" && (
                  <Words style={[styles.answer, { color: colors.soft }]}>
                    {t.loading}
                  </Words>
                )}
                {reply === "failed" && (
                  <Words style={styles.answer}>
                    {t.askFailed}{" "}
                    <Text
                      role="button"
                      style={{ color: colors.link, fontWeight: "600" }}
                      onPress={() => onAsk(question)}
                    >
                      {t.retry}
                    </Text>
                  </Words>
                )}
                {typeof reply === "object" && (
                  <>
                    <Words
                      selectable
                      maxFontSizeMultiplier={2}
                      style={styles.answer}
                    >
                      {reply.answer}
                    </Words>
                    <Sources
                      sources={reply.sources}
                      lang={lang}
                      openId={openId}
                      sorted={sorted}
                      onOpen={onOpen}
                    />
                  </>
                )}
              </View>
            </View>
          )}
        />
        <Fade />
      </Animated.View>
    </View>
  );
}

type SourcesProps = {
  sources: Source[];
  lang: Lang;
  openId: string | null;
  sorted: Record<string, Category>;
  onOpen: (id: string) => void;
};

// The emails behind an answer. One is shown right away, more than one are folded into a list
function Sources({ sources, lang, openId, sorted, onOpen }: SourcesProps) {
  const [open, setOpen] = useState(false);
  const colors = useColors();

  if (sources.length === 0) return null;

  if (sources.length === 1) {
    const [source] = sources;
    const isOpen = source.id === openId;
    const color = isOpen ? colors.onAccent : colors.link;
    return (
      <Pill
        size={36}
        strong={isOpen}
        style={styles.chip}
        onPress={() => onOpen(source.id)}
      >
        <Icon name="mail" size={17} color={color} />
        <Words numberOfLines={1} style={[styles.chipWords, { color }]}>
          {source.subject}
        </Words>
      </Pill>
    );
  }

  return (
    <>
      <Pill
        size={36}
        style={styles.chip}
        aria-expanded={open}
        onPress={() => setOpen(!open)}
      >
        <Icon name="mail" size={17} color={colors.link} />
        <Words style={[styles.chipWords, { color: colors.link }]}>
          {text[lang].sources(sources.length)}
        </Words>
        <Icon name={open ? "up" : "down"} size={15} color={colors.link} />
      </Pill>
      {open && (
        <View style={styles.sources}>
          {sources.map((source) => (
            <Pressable
              key={source.id}
              role="button"
              style={({ pressed }) => [
                styles.source,
                source.id === openId && { backgroundColor: colors.lit },
                pressed && styles.pressed,
              ]}
              onPress={() => onOpen(source.id)}
            >
              <Tile category={sorted[source.id] ?? source.category} size={26} />
              <Words numberOfLines={1} style={styles.sourceWords}>
                {source.subject}
              </Words>
            </Pressable>
          ))}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  talk: { flex: 1, overflow: "hidden" }, // or it would go over the title
  pushed: { flex: 1 },
  free: { flexGrow: 1 },
  turns: { flexGrow: 1, paddingTop: 22 }, // upside down too, so this is at the bottom
  question: {
    alignSelf: "flex-end",
    maxWidth: "84%",
    marginTop: 22,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 21,
    borderBottomRightRadius: 6,
  },
  questionWords: { lineHeight: 25 },
  reply: { marginTop: 14, alignItems: "flex-start" },
  answer: { lineHeight: 27 },

  chip: {
    maxWidth: "100%",
    marginTop: 9,
    paddingLeft: 11,
    paddingRight: 14,
  },
  chipWords: { flexShrink: 1, fontSize: 14, fontWeight: "500" },
  sources: { maxWidth: "100%", marginTop: 6 },
  source: {
    minHeight: 44,
    paddingLeft: 6,
    paddingRight: 12,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sourceWords: { flexShrink: 1, fontSize: 15 },
  pressed: { opacity: 0.6 },
});
