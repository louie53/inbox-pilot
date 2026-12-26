import { useState } from "react";
import { clock } from "@web/dates";
import { text, type Lang } from "@web/text";
import type { Profile } from "@web/types";
import { Card } from "./Card";
import { Line, Picked } from "./Line";
import { TimeSheet } from "./TimeSheet";
import { Toggle } from "./Toggle";

type Props = {
  lang: Lang;
  profile: Profile;
  notifies: boolean; // profile.notify, and the phone allows it too
  onChange: (change: Partial<Profile>) => void;
  onNotify: (on: boolean) => void;
};

// The time of the brief, and if the phone may tell you
export function WhenToTell(props: Props) {
  const { lang, profile, notifies, onChange, onNotify } = props;
  const [picksTime, setPicksTime] = useState(false);
  const t = text[lang];
  return (
    <>
      <Card>
        <Line words={t.briefAt}>
          <Picked
            label={t.briefAt}
            words={clock(profile.brief_at, lang)}
            onPress={() => setPicksTime(true)}
          />
        </Line>
        <Toggle
          words={t.notify}
          on={notifies}
          onToggle={() => onNotify(!notifies)}
        />
      </Card>
      {picksTime && (
        <TimeSheet
          title={t.briefAt}
          time={profile.brief_at}
          lang={lang}
          onPick={(brief_at) => onChange({ brief_at })}
          onClose={() => setPicksTime(false)}
        />
      )}
    </>
  );
}
