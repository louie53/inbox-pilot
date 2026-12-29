import { useEffect, useState, type ReactElement } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { getPlans, isConnected } from "@web/api";
import { monthDay } from "@web/dates";
import { text, type Lang } from "@web/text";
import type { Home, Plan } from "@web/types";
import { useSide } from "../side";
import { useColors } from "../theme";
import { Card, Row } from "./Card";
import { Message } from "./Message";
import { Tile } from "./Tile";
import { Words } from "./Words";

type Props = {
  lang: Lang;
  home: Home | null; // it changes when there is new mail, or an email of another kind. Then they load again
  pull: ReactElement; // what shows when you pull the page down
  onOpen: (id: string) => void;
};

// What you pay for again and again, the next payment first
export function Plans({ lang, home, pull, onOpen }: Props) {
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [failed, setFailed] = useState(false);
  const side = useSide();
  const colors = useColors();
  const t = text[lang];

  async function load() {
    setFailed(false);
    try {
      setPlans(await getPlans());
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
  }

  useEffect(() => {
    load();
  }, [home]);

  // Once they are here, they stay, also when loading them again fails
  if (!plans && failed) {
    return <Message words={t.plansFailed} lang={lang} onRetry={load} />;
  }
  if (!plans) return <Message words={t.loading} lang={lang} />;
  if (plans.length === 0) {
    const words = isConnected() ? t.plansNotYet : t.noPlans;
    return <Message words={words} lang={lang} />;
  }

  const perMonth = sum(plans.filter((plan) => plan.every === "month"));
  const perYear = sum(plans.filter((plan) => plan.every === "year"));

  return (
    <ScrollView
      refreshControl={pull}
      contentContainerStyle={{
        paddingTop: 12,
        paddingHorizontal: side,
        paddingBottom: 20,
      }}
    >
      <Words role="heading" style={styles.title}>
        {t.plansTitle(dollars(Math.round(perMonth + perYear / 12)))}
      </Words>
      <Words style={[styles.note, { color: colors.soft }]}>
        {t.plansNote(
          plans.length,
          dollars(Math.round(perMonth * 12 + perYear)),
        )}
      </Words>
      <View>
        <Card>
          {plans.map((plan) => (
            <Row
              key={plan.id}
              tile={
                <Tile
                  category="subscription"
                  size={40}
                  letter={[...plan.name][0]}
                />
              }
              title={plan.name}
              note={t.every[plan.every](dollars(plan.price))}
              when={[
                monthDay(plan.next_date, lang),
                plan.renews ? t.renews : t.ends,
              ]}
              onPress={() => onOpen(plan.id)}
            />
          ))}
        </Card>
      </View>
    </ScrollView>
  );
}

function sum(plans: Plan[]) {
  return plans.reduce((total, plan) => total + plan.price, 0);
}

// $36, $17.99
function dollars(amount: number) {
  return `$${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
}

const styles = StyleSheet.create({
  title: {
    fontSize: 25,
    fontWeight: "700",
    lineHeight: 34,
    letterSpacing: -0.25,
  },
  note: { marginTop: 2, marginBottom: 14, fontSize: 14, lineHeight: 20 },
});
