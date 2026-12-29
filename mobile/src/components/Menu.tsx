import { useEffect, useState, type ReactNode } from "react";
import {
  Alert,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { deleteChat, getChats } from "@web/api";
import { clock, monthDay } from "@web/dates";
import { text, type Lang } from "@web/text";
import type { ChatInfo, Profile } from "@web/types";
import { useColors } from "../theme";
import { useSwipe } from "../useSwipe";
import { Avatar } from "./Avatar";
import { Icon } from "./Icon";
import { Over } from "./Over";
import { Pill } from "./Pill";
import { Heading, Words } from "./Words";

type Props = {
  lang: Lang;
  today: string | undefined; // undefined while the brief is still loading
  profile: Profile;
  onNewChat: () => void;
  onOpenChat: (chat: ChatInfo) => Promise<void>;
  onSettings: () => void;
  onClose: () => void;
  children: ReactNode; // the settings, when they are open
};

// Comes in from the left: a new chat, the earlier ones, and you
export function Menu(props: Props) {
  const { lang, today, profile, onClose, children } = props;
  const [chats, setChats] = useState<ChatInfo[] | null>(null);
  const [failed, setFailed] = useState(false);
  const { top, bottom, left } = useSafeAreaInsets();
  const { place, swipe } = useSwipe("left", onClose);
  const colors = useColors();
  const t = text[lang];

  // Does one thing with the backend, and shows a message if that fails
  async function attempt(work: () => Promise<void>) {
    setFailed(false);
    try {
      await work();
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
  }

  useEffect(() => {
    attempt(async () => setChats(await getChats()));
  }, []);

  function remove({ id, title }: ChatInfo) {
    Alert.alert(t.deleteChat, t.deleteChatHint(title), [
      { text: t.cancel, style: "cancel" },
      {
        text: t.delete,
        style: "destructive",
        onPress: () =>
          attempt(async () => {
            await deleteChat(id);
            setChats(await getChats());
          }),
      },
    ]);
  }

  // 20:15, or 12 月 23 日 if it was not today
  function askedAt({ asked_at }: ChatInfo) {
    const [day, time] = asked_at.split("T");
    return day === today ? clock(time, lang) : monthDay(day, lang);
  }

  return (
    <Over onClose={onClose}>
      <Animated.View
        {...swipe}
        style={[
          styles.menu,
          {
            paddingTop: Math.max(14, top),
            paddingLeft: left,
            backgroundColor: colors.base,
          },
          place,
        ]}
      >
        <View style={styles.head}>
          <View style={[styles.logo, { backgroundColor: colors.accent }]}>
            <Icon name="plane" size={21} color={colors.onAccent} />
          </View>
          <Words style={styles.name}>Inbox Pilot</Words>
          <Pill size={36} round aria-label={t.closeMenu} onPress={onClose}>
            <Icon name="close" size={18} color={colors.hint} />
          </Pill>
        </View>

        <Pill size={46} style={styles.newChat} onPress={props.onNewChat}>
          <Icon name="plus" size={18} color={colors.link} />
          <Words style={[styles.newChatWords, { color: colors.link }]}>
            {t.newChat}
          </Words>
        </Pill>

        <Heading style={styles.heading}>{t.oldChats}</Heading>
        <ScrollView contentContainerStyle={styles.chats}>
          {(failed || chats?.length === 0) && (
            <Words style={[styles.none, { color: colors.soft }]}>
              {failed ? t.oldChatsFailed : t.noOldChats}
            </Words>
          )}
          {chats?.map((chat) => (
            <View key={chat.id} style={styles.chat}>
              <Pressable
                role="button"
                style={({ pressed }) => [
                  styles.chatWords,
                  pressed && styles.pressed,
                ]}
                onPress={() => attempt(() => props.onOpenChat(chat))}
              >
                <Words numberOfLines={1} style={styles.chatTitle}>
                  {chat.title}
                </Words>
                <Words style={[styles.chatTime, { color: colors.soft }]}>
                  {askedAt(chat)}
                </Words>
              </Pressable>
              <Pressable
                role="button"
                aria-label={`${t.delete} ${chat.title}`}
                style={({ pressed }) => [
                  styles.trash,
                  pressed && styles.pressed,
                ]}
                onPress={() => remove(chat)}
              >
                <Icon name="trash" size={17} color={colors.faint} />
              </Pressable>
            </View>
          ))}
        </ScrollView>

        <Pressable
          role="button"
          aria-label={t.settings}
          style={({ pressed }) => [
            styles.me,
            {
              borderTopColor: colors.line,
              paddingBottom: Math.max(14, bottom),
            },
            pressed && styles.pressed,
          ]}
          onPress={props.onSettings}
        >
          <Avatar profile={profile} size={38} />
          <Words numberOfLines={1} style={styles.myName}>
            {profile.name || profile.email || t.settings}
          </Words>
          <Icon name="gear" size={21} color={colors.hint} />
        </Pressable>
      </Animated.View>
      {children}
    </Over>
  );
}

const styles = StyleSheet.create({
  menu: {
    flex: 1,
    width: "84%",
    maxWidth: 330,
    borderTopRightRadius: 26,
    borderBottomRightRadius: 26,
    overflow: "hidden",
  },
  head: {
    paddingLeft: 20,
    paddingRight: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { flex: 1, fontSize: 18, fontWeight: "600" },
  newChat: { marginTop: 18, marginHorizontal: 16, borderRadius: 16 },
  newChatWords: { fontSize: 15, fontWeight: "600" },

  heading: { marginTop: 22, marginBottom: 4, marginHorizontal: 20 },
  chats: { paddingHorizontal: 8, paddingBottom: 14 },
  none: { marginHorizontal: 12, fontSize: 14, lineHeight: 21 },
  chat: { flexDirection: "row", alignItems: "center" },
  chatWords: { flex: 1, paddingVertical: 9, paddingLeft: 12 },
  chatTitle: { fontSize: 15, fontWeight: "500", lineHeight: 22 },
  chatTime: { fontSize: 13, lineHeight: 19 },
  trash: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },

  me: {
    paddingTop: 14,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  myName: { flex: 1, fontWeight: "600" },
  pressed: { opacity: 0.6 },
});
