import { text, type Lang } from "@web/text";
import type { Profile } from "@web/types";
import { SignInButton } from "./SignInButton";
import { StartPage } from "./StartPage";

type Props = {
  lang: Lang;
  onSignedIn: (profile: Profile) => void;
};

// The first page you see, until you sign in
export function Welcome({ lang, onSignedIn }: Props) {
  const t = text[lang];
  return (
    <StartPage
      icon="plane"
      title="Inbox Pilot"
      words={t.welcome}
      hint={t.readOnly}
    >
      <SignInButton
        words={t.signIn}
        lang={lang}
        size={52}
        onSignedIn={onSignedIn}
      />
    </StartPage>
  );
}
