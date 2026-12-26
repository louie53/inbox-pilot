import { useState } from "react";
import { signIn } from "@web/api";
import { text, type Lang } from "@web/text";
import type { Profile } from "@web/types";
import { BusyButton } from "./BusyButton";

type Props = {
  words: string;
  lang: Lang;
  size: number;
  busyWith?: string; // something that still goes on after signing in
  onSignedIn: (profile: Profile) => void;
};

// Opens Google's page. The same one for the first time, and for when Google does not let us in any more
export function SignInButton(props: Props) {
  const { words, lang, size, busyWith, onSignedIn } = props;
  const [signingIn, setSigningIn] = useState(false);
  const [failed, setFailed] = useState(false);
  const t = text[lang];
  const busy = signingIn ? t.signingIn : busyWith;

  async function start() {
    if (busy) return;
    setSigningIn(true);
    setFailed(false);
    try {
      onSignedIn(await signIn());
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
    setSigningIn(false);
  }

  return (
    <BusyButton
      words={busy ?? (failed ? t.signInFailed : words)}
      size={size}
      busy={!!busy}
      onPress={start}
    />
  );
}
