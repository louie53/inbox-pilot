import { useEffect, useRef, useState } from "react";
import {
  Animated,
  BackHandler,
  Easing,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { askQuestion, isConnected } from "@web/api";
import { text, type Lang } from "@web/text";
import type { Category } from "@web/types";
import { useSide } from "../side";
import { useColors } from "../theme";
import { useGlide } from "../useGlide";
import { useKeyboard } from "../useKeyboard";
import { Icon } from "./Icon";
import { Pill } from "./Pill";
import { useTabsHeight } from "./Tabs";
import { Talk, type Turn } from "./Talk";
import { Tile } from "./Tile";
import { Words } from "./Words";

export type About = { id: string; title: string };

// The id is also the thread_id, so the backend can tell the chats apart
export type OpenChat = { id: string; turns: Turn[] };

type Props = {
  chat: OpenChat;
  open: boolean; // its page is over everything else
  onBrief: boolean; // the brief is behind it: there the input also shows while the page is closed
  lang: Lang;
  about: About | null; // the email the next question is about, null for all emails
  openId: string | null; // the email in the card
  sorted: Record<string, Category>; // the emails you just put under another kind
  onOpen: () => void;
  onTurns: (id: string, turns: Turn[]) => void;
  onNewChat: () => void;
  onClose: () => void;
  onClosed: () => void; // now you cannot see it any more
  onEmail: (id: string) => void;
  onClearAbout: () => void;
};

const SPACE = 14; // under the input

// The input at the bottom of the brief, and the page it opens.
// It stays the same input all the time: it goes up with the keyboard, while the page fades in behind it
export function Chat(props: Props) {
  const { chat, open, onBrief, lang, about, openId } = props;
  const { onOpen, onTurns, onNewChat, onClose, onClearAbout } = props;
  const { turns } = chat;
  const [draft, setDraft] = useState(""); // what is in the input
  const [height, setHeight] = useState(0); // of the page
  const [boxHeight, setBoxHeight] = useState(48); // the input, higher with the name of an email in it
  const input = useRef<TextInputInstance>(null);
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { top, bottom } = useSafeAreaInsets();
  const tabsHeight = useTabsHeight();
  const { keyboardTop, expectKeyboard, forgetKeyboard } = useKeyboard(height);
  const side = useSide();
  const colors = useColors();
  const t = text[lang];
  const waiting = turns.at(-1)?.reply === "waiting";

  // How high the input is: just above the keyboard, or down where the tabs were when there is something to read.
  // Otherwise where it is in the brief
  const low = Math.max(0, bottom - 10);
  let lift = tabsHeight;
  if (keyboardTop !== null) lift = Math.max(low, height - keyboardTop);
  else if (open && turns.length > 0) lift = low;

  // A keyboard comes fast and leaves slowly, so the input does that too
  const up = useGlide(
    -lift,
    keyboardTop === null
      ? { duration: 250, easing: Easing.inOut(Easing.quad) }
      : { duration: 200, easing: Easing.out(Easing.cubic) },
  );
  const shown = useGlide(open ? 1 : 0, {
    duration: 300,
    onThere: open ? undefined : props.onClosed,
  });
  // First the page covers the brief, then its words come. Or else you would see both through each other
  const cover = shown.interpolate({
    inputRange: [0, 0.5],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });
  const words = shown.interpolate({
    inputRange: [0.5, 1],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  // The input also shows in the brief, while the page is closed. Do not write a plain 1 or 0 for that:
  // once a style is animated, a phone keeps its last animated value and ignores a normal one
  const inputShown = useGlide(open || onBrief ? 1 : 0, { duration: 120 });

  // The back button on Android
  useEffect(() => {
    if (!open) return;
    const button = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true; // or it would also leave the app
    });
    return () => button.remove();
  }, [open]);

  // Get ready to type after "New chat" and "Ask about this email".
  // Not right away: while the menu or the card is still closing, an iPhone would put the keyboard away again
  useEffect(() => {
    if (open && (turns.length === 0 || about)) {
      typing.current = setTimeout(() => input.current?.focus(), 400);
    }
    return () => clearTimeout(typing.current); // or it would open the page again
  }, [open, chat.id, about]);

  // The back button of Android closes the keyboard, but the input keeps the focus.
  // Then focus() alone does nothing
  function type() {
    if (!Keyboard.isVisible()) input.current?.blur();
    input.current?.focus();
  }

  async function ask(question: string) {
    if (waiting) return; // one question at a time
    clearTimeout(typing.current);
    Keyboard.dismiss(); // so there is room for the answer
    onTurns(chat.id, [...turns, { question, reply: "waiting" }]);

    const emailId = about?.id ?? null;
    let reply: Turn["reply"];
    try {
      reply = await askQuestion(question, chat.id, emailId);
    } catch (error) {
      console.error(error);
      reply = "failed";
    }
    // Here `turns` is still the list from before this question
    onTurns(chat.id, [...turns, { question, reply }]);
  }

  function send() {
    if (waiting || !draft.trim()) return;
    ask(draft.trim());
    setDraft("");
  }

  return (
    <View
      style={styles.all}
      onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
    >
      <Animated.View
        aria-hidden={!open}
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: colors.base,
            backgroundImage: colors.glow,
            opacity: cover,
            pointerEvents: open ? "auto" : "none",
          },
        ]}
      >
        <Animated.View style={[styles.page, { opacity: words }]}>
          <View
            style={[
              styles.top,
              { paddingTop: Math.max(14, top), paddingHorizontal: side },
            ]}
          >
            <Pill size={36} round aria-label={t.closeChat} onPress={onClose}>
              <Icon name="back" size={19} color={colors.hint} />
            </Pill>
            <Words
              role="heading"
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={styles.title}
            >
              {turns[0]?.question ?? t.newChat}
            </Words>
            {turns.length > 0 && (
              <Pill
                size={36}
                round
                aria-label={t.newChat}
                onPress={() => {
                  onNewChat();
                  type();
                }}
              >
                <Icon name="plus" size={19} color={colors.hint} />
              </Pill>
            )}
          </View>

          {turns.length > 0 ? (
            <Talk
              key={chat.id}
              turns={turns}
              lang={lang}
              openId={openId}
              sorted={props.sorted}
              up={up}
              low={low}
              onAsk={ask}
              onOpen={props.onEmail}
            />
          ) : (
            <ScrollView
              contentContainerStyle={{ paddingHorizontal: side }}
              keyboardShouldPersistTaps="handled"
            >
              {/* Comes up a little, together with the input */}
              <Animated.View
                style={[
                  styles.start,
                  {
                    paddingTop: height * 0.05,
                    transform: [
                      {
                        translateY: shown.interpolate({
                          inputRange: [0, 1],
                          outputRange: [40, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Tile category="ask" size={48} />
                <Words role="heading" style={styles.hello}>
                  {t.askHello}
                </Words>
                <Words style={[styles.hint, { color: colors.soft }]}>
                  {isConnected() ? t.askNotYet : t.askHint}
                </Words>
                {/* They are about the made-up emails */}
                {(isConnected() ? [] : t.examples).map((example) => (
                  <Pill
                    key={example}
                    size={38}
                    style={[
                      styles.example,
                      {
                        backgroundColor: colors.field,
                        borderColor: colors.line,
                      },
                    ]}
                    onPress={() => ask(example)}
                  >
                    <Words
                      style={[styles.exampleWords, { color: colors.hint }]}
                    >
                      {example}
                    </Words>
                  </Pill>
                ))}
              </Animated.View>
            </ScrollView>
          )}

          {/* The input is here. It is not a part of the page, because it does not fade.
              A talk keeps its height, because the input pushes it up: see Talk */}
          <View
            style={{
              height: (turns.length > 0 ? low : lift) + SPACE + boxHeight,
            }}
          />
        </Animated.View>
      </Animated.View>

      <Animated.View
        aria-hidden={!open && !onBrief}
        style={[
          styles.box,
          {
            left: side,
            right: side,
            backgroundColor: colors.field,
            boxShadow: colors.shadow,
            opacity: inputShown,
            pointerEvents: open || onBrief ? "auto" : "none",
            transform: [{ translateY: up }],
          },
        ]}
        onLayout={(event) => setBoxHeight(event.nativeEvent.layout.height)}
      >
        {about && (
          <Pill
            size={36}
            style={styles.about}
            aria-label={t.notOnly(about.title)}
            onPress={() => {
              onClearAbout();
              type();
            }}
          >
            <Words
              numberOfLines={1}
              style={[styles.aboutWords, { color: colors.link }]}
            >
              {about.title}
            </Words>
            <Icon name="close" size={15} color={colors.link} />
          </Pill>
        )}
        {/* A tap next to the words also counts */}
        <Pressable accessible={false} style={styles.inputRow} onPress={type}>
          <Icon name="chat" size={19} color={colors.soft} />
          <TextInput
            ref={input}
            style={[styles.input, { color: colors.ink }]}
            maxFontSizeMultiplier={1.4}
            autoComplete="off"
            returnKeyType="send"
            keyboardAppearance={colors.keyboard} // an iPhone also has a dark keyboard
            selectionColor={colors.accent}
            placeholder={about ? t.askAbout : t.askAnything}
            placeholderTextColor={colors.soft}
            value={draft}
            onPress={expectKeyboard}
            onFocus={() => {
              expectKeyboard();
              onOpen();
            }}
            onBlur={forgetKeyboard}
            onChangeText={setDraft}
            onSubmitEditing={send}
          />
          <Animated.View
            aria-hidden={!open}
            style={{ opacity: words, pointerEvents: open ? "auto" : "none" }}
          >
            <Pill
              size={36}
              round
              strong
              style={waiting && styles.off}
              aria-label={t.send}
              aria-disabled={waiting}
              onPress={send}
            >
              <Icon name="send" size={19} color={colors.onAccent} />
            </Pill>
          </Animated.View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  all: { ...StyleSheet.absoluteFill, pointerEvents: "box-none" },
  page: { flex: 1 },

  top: {
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  title: { flex: 1, fontSize: 17, fontWeight: "600" },

  // A new chat
  start: { paddingBottom: 14, alignItems: "center" },
  hello: {
    marginTop: 14,
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 30,
    textAlign: "center",
  },
  hint: {
    marginTop: 4,
    marginBottom: 14,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  example: { marginTop: 8, paddingHorizontal: 16, borderWidth: 1 },
  exampleWords: { fontSize: 14 },

  box: {
    position: "absolute",
    bottom: SPACE,
    padding: 6,
    borderRadius: 24,
    gap: 4,
  },
  inputRow: {
    paddingLeft: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  input: { flex: 1, minHeight: 36, paddingVertical: 0, fontSize: 16 },
  off: { opacity: 0.45 },

  // The tag in the input when the question is about one email
  about: {
    alignSelf: "flex-start",
    maxWidth: "100%",
    paddingLeft: 15,
    paddingRight: 12,
  },
  aboutWords: { flexShrink: 1, fontSize: 15, fontWeight: "500" },
});
