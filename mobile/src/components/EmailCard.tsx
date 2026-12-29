import { useEffect, useRef, useState, type Ref } from "react";
import {
  Animated,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
  type TextInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getEmail, isConnected } from "@web/api";
import { clock, monthDay, weekday } from "@web/dates";
import { text, type Lang } from "@web/text";
import type { Category, Choice, Email, Field, Item } from "@web/types";
import { scrollToShow } from "../scrollToShow";
import { useColors } from "../theme";
import { useSwipe } from "../useSwipe";
import { Icon } from "./Icon";
import { KindSheet } from "./KindSheet";
import { Over } from "./Over";
import { Pill } from "./Pill";
import { Tile } from "./Tile";
import { Words } from "./Words";

type Props = {
  id: string;
  item: Item | undefined; // only if it is about a date that is not over yet
  lang: Lang;
  onChoose: (id: string, choice: Choice, on: boolean) => Promise<void>;
  onSort: (id: string, category: Category) => Promise<Email>; // the AI had it wrong. Returns it with the new facts
  onAsk: (email: Email) => void;
  onClose: () => void;
};

const choices = [
  ["in_calendar", "calendar"],
  ["muted", "noBell"],
] as const;

// The email comes up from the bottom, over a dark veil
export function EmailCard(props: Props) {
  const { id, item, lang, onChoose, onSort, onAsk, onClose } = props;
  const [email, setEmail] = useState<Email | null>(null);
  const [failed, setFailed] = useState(false);
  const [tapped, setTapped] = useState<Field | null>(); // the fact that was tapped. undefined: none yet
  const [notSaved, setNotSaved] = useState(false);
  const [sorting, setSorting] = useState(false); // the sheet to pick another kind
  const list = useRef<ScrollViewInstance>(null);
  const mark = useRef<TextInstance>(null);
  const { bottom } = useSafeAreaInsets();
  const { place, swipe } = useSwipe("bottom", onClose);
  const colors = useColors();
  const t = text[lang];

  // The fact whose words are marked in the text. At first the last day to sign up, the one thing not to miss
  const marked =
    tapped === undefined && email?.signup_deadline ? "signup_deadline" : tapped;

  useEffect(() => {
    async function load() {
      try {
        setEmail(await getEmail(id));
      } catch (error) {
        console.error(error);
        setFailed(true);
      }
    }
    load();
  }, [id]);

  useEffect(() => {
    if (tapped) scrollToShow(mark.current, list.current);
  }, [tapped]);

  async function choose(choice: Choice, on: boolean) {
    setNotSaved(false);
    try {
      await onChoose(id, choice, on);
    } catch (error) {
      console.error(error);
      setNotSaved(true);
    }
  }

  // The backend puts nothing in Google Calendar yet. So with your real email, do not say that it is in there
  const shownChoices = choices.filter(
    ([choice]) => choice !== "in_calendar" || !isConnected(),
  );

  // [["key_date", "When"], ["location", "Where"], ...]
  const facts = email
    ? (Object.entries(t.facts[email.category]) as [Field, string][])
    : [];

  return (
    <Over onClose={onClose}>
      <Animated.View
        style={[styles.card, { backgroundColor: colors.card }, place]}
      >
        <View
          {...swipe}
          style={[styles.head, { borderBottomColor: colors.line }]}
        >
          {email && (
            <Pressable
              role="button"
              hitSlop={8}
              style={({ pressed }) => [styles.sort, pressed && styles.pressed]}
              onPress={() => setSorting(true)}
            >
              <Tile category={email.category} size={30} />
              <Words
                style={[
                  styles.kind,
                  { color: colors[`${email.category}Kind`] },
                ]}
              >
                {t.kinds[email.category]}
              </Words>
              <Words style={[styles.wrong, { color: colors.soft }]}>
                {t.wrongKind}
              </Words>
            </Pressable>
          )}
          <Pill
            size={36}
            round
            style={styles.close}
            aria-label={t.close}
            onPress={onClose}
          >
            <Icon name="close" size={18} color={colors.hint} />
          </Pill>
        </View>

        {!email && (
          <View style={styles.body}>
            <Words role="heading" style={styles.title}>
              {failed ? t.emailFailed : t.loading}
            </Words>
            {failed && (
              <Words style={[styles.from, { color: colors.soft }]}>
                {t.emailFailedHint}
              </Words>
            )}
          </View>
        )}

        {email && (
          <>
            <ScrollView
              ref={list}
              style={styles.list}
              contentContainerStyle={styles.body}
            >
              <Words role="heading" style={styles.title}>
                {email.subject}
              </Words>
              <Words style={[styles.from, { color: colors.soft }]}>
                {t.from(
                  senderName(email.from),
                  monthDay(email.date.slice(0, 10), lang),
                )}
              </Words>

              {facts.length > 0 && (
                <View
                  style={[
                    styles.facts,
                    {
                      borderColor: colors.aheadLine,
                      backgroundColor: colors.ahead,
                    },
                  ]}
                >
                  <View style={styles.factsHead}>
                    <Words role="heading" style={styles.factsTitle}>
                      {t.keyFacts}
                    </Words>
                    <Words style={[styles.factsHint, { color: colors.link }]}>
                      {t.keyFactsHint}
                    </Words>
                  </View>
                  {facts.map(([field, label]) => {
                    const quote = email.quotes[field];
                    const isMarked = field === marked;
                    return (
                      <Pressable
                        key={field}
                        role="button"
                        style={({ pressed }) => [
                          styles.fact,
                          isMarked && { backgroundColor: colors.markRow },
                          pressed && styles.pressed,
                        ]}
                        // The AI may not copy the words exactly. Then there is nothing to mark
                        disabled={!quote || !email.body.includes(quote)}
                        aria-selected={isMarked}
                        onPress={() => setTapped(isMarked ? null : field)}
                      >
                        <Words
                          style={[
                            styles.factWords,
                            // When, Sign up and Renewal are not equally long
                            { minWidth: lang === "en" ? 60 : 32 },
                            { color: isMarked ? colors.hint : colors.soft },
                          ]}
                        >
                          {label}
                        </Words>
                        <Words
                          style={[
                            styles.factWords,
                            styles.factValue,
                            field === "signup_deadline" && {
                              color: colors.link,
                            },
                            !email[field] && [
                              styles.missing,
                              { color: colors.soft },
                            ],
                          ]}
                        >
                          {factValue(email, field, lang)}
                        </Words>
                      </Pressable>
                    );
                  })}
                </View>
              )}

              {item && (
                <View style={styles.choices}>
                  {shownChoices.map(([choice, icon]) => {
                    const on = item[choice];
                    const color = on ? colors.link : colors.hint;
                    return (
                      <Pill
                        key={choice}
                        size={42}
                        style={[
                          styles.choice,
                          on && { backgroundColor: colors.bubble },
                        ]}
                        onPress={() => choose(choice, !on)}
                      >
                        <Icon
                          name={on ? "check" : icon}
                          size={17}
                          color={color}
                        />
                        <Words
                          numberOfLines={1}
                          style={[styles.choiceWords, { color }]}
                        >
                          {t.choices[choice][on ? "on" : "off"]}
                        </Words>
                      </Pill>
                    );
                  })}
                </View>
              )}
              {notSaved && (
                <Words style={[styles.from, { color: colors.link }]}>
                  {t.notSaved}
                </Words>
              )}

              <View style={styles.text}>
                <MarkedText
                  ref={mark}
                  body={email.body}
                  quote={marked ? email.quotes[marked] : null}
                />
              </View>
            </ScrollView>

            <View
              style={[
                styles.foot,
                {
                  paddingBottom: Math.max(20, bottom),
                  borderTopColor: colors.line,
                },
              ]}
            >
              <Pill size={42} style={styles.ask} onPress={() => onAsk(email)}>
                <Icon name="chat" size={18} color={colors.link} />
                <Words style={[styles.askWords, { color: colors.link }]}>
                  {t.askThis}
                </Words>
              </Pill>
              <Pressable
                role="link"
                style={({ pressed }) => [
                  styles.gmail,
                  pressed && styles.pressed,
                ]}
                onPress={() =>
                  Linking.openURL(
                    `https://mail.google.com/mail/#all/${email.id}`,
                  )
                }
              >
                <Icon name="out" size={16} color={colors.hint} />
                <Words style={[styles.gmailWords, { color: colors.hint }]}>
                  {t.openInGmail}
                </Words>
              </Pressable>
            </View>
          </>
        )}
      </Animated.View>

      {email && sorting && (
        <KindSheet
          picked={email.category}
          lang={lang}
          onPick={async (category) => {
            setEmail(await onSort(id, category));
            setTapped(undefined);
          }}
          onClose={() => setSorting(false)}
        />
      )}
    </Over>
  );
}

// "Rust Auckland <hello@rust-akl.example>" becomes "Rust Auckland". Without a name, show the address
function senderName(from: string) {
  return from.replace(/<.*>/, "").replaceAll('"', "").trim() || from;
}

function factValue(email: Email, field: Field, lang: Lang) {
  const t = text[lang];
  if (field === "key_date" && email.key_date) {
    const day = t.dayAndWeekday(
      monthDay(email.key_date, lang),
      weekday(email.key_date, lang),
    );
    return email.time ? day + t.comma + clock(email.time, lang) : day;
  }
  if (field === "signup_deadline") {
    return email.signup_deadline
      ? t.by(monthDay(email.signup_deadline, lang))
      : t.noDeadline;
  }
  return email[field] ?? t.notGiven;
}

type MarkedTextProps = {
  body: string;
  quote: string | null; // the words to mark
  ref: Ref<TextInstance>;
};

// The email text in three parts: the lines before the marked words, the line they are in, and the lines after.
// Words inside a line have no place of their own on the screen, so it is that line we can scroll to
function MarkedText({ body, quote, ref }: MarkedTextProps) {
  const colors = useColors();
  const words = {
    selectable: true,
    maxFontSizeMultiplier: 2,
    style: [styles.textWords, { color: colors.hint }],
  };
  if (!quote || !body.includes(quote)) return <Words {...words}>{body}</Words>;

  const start = body.indexOf(quote);
  const end = start + quote.length;
  // Where the lines before it end, and where the lines after it start. -1 if there are none.
  // Empty lines stay in front of the line that follows them: at the end of a text they would not show
  const before = body.slice(0, start).search(/\n+[^\n]*$/);
  const after = body.indexOf("\n", end);

  return (
    <>
      {before > 0 && <Words {...words}>{body.slice(0, before)}</Words>}
      <Words {...words} ref={ref}>
        {body.slice(before + 1, start)}
        <Text style={{ color: colors.ink, backgroundColor: colors.mark }}>
          {quote}
        </Text>
        {body.slice(end, after < 0 ? undefined : after)}
      </Words>
      {after > 0 && <Words {...words}>{body.slice(after + 1)}</Words>}
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: "auto", // at the bottom of the screen
    alignSelf: "center",
    width: "100%",
    maxWidth: 680,
    maxHeight: "91%",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    overflow: "hidden",
  },
  head: {
    paddingTop: 12,
    paddingLeft: 24,
    paddingRight: 18,
    paddingBottom: 11,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sort: { flexDirection: "row", alignItems: "center", gap: 10 },
  kind: { fontSize: 15, fontWeight: "600" },
  wrong: { fontSize: 13 },
  close: { marginLeft: "auto" },

  // As high as the email, but it gives way when the card is full. Then it scrolls
  list: { flexGrow: 0, flexShrink: 1 },
  body: { paddingTop: 16, paddingHorizontal: 24, paddingBottom: 20 },
  title: {
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 28,
    letterSpacing: -0.1,
  },
  from: { marginTop: 4, fontSize: 13, lineHeight: 20 },

  facts: {
    marginTop: 15,
    paddingTop: 12,
    paddingHorizontal: 6,
    paddingBottom: 7,
    borderWidth: 1,
    borderRadius: 18,
  },
  factsHead: {
    paddingHorizontal: 10,
    paddingBottom: 4,
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
  },
  factsTitle: { fontSize: 15, fontWeight: "600", lineHeight: 22 },
  factsHint: { flexShrink: 1, fontSize: 13, textAlign: "right" },
  fact: {
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "baseline",
    gap: 14,
  },
  factWords: { fontSize: 15, lineHeight: 24 },
  factValue: { flex: 1, fontWeight: "600" },
  missing: { fontWeight: "400" },

  choices: { marginTop: 12, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  choice: { flexGrow: 1, paddingHorizontal: 10 },
  choiceWords: { flexShrink: 1, fontSize: 14, fontWeight: "600" },

  text: { marginTop: 17 },
  textWords: { lineHeight: 28 },

  foot: {
    paddingTop: 12,
    paddingHorizontal: 18,
    borderTopWidth: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    rowGap: 2,
    columnGap: 6,
  },
  ask: { paddingLeft: 13, paddingRight: 15, gap: 7 },
  askWords: { fontSize: 15, fontWeight: "600" },
  gmail: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  gmailWords: { fontSize: 15, fontWeight: "500" },
  pressed: { opacity: 0.6 },
});
