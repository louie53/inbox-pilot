import { text, type Lang } from "../text";
import { Icon } from "./Icon";

export type Tab = "brief" | "calendar";

const TABS: Tab[] = ["brief", "calendar"];
const icons = { brief: "chat", calendar: "calendar" } as const;

type Props = {
  tab: Tab;
  lang: Lang;
  onTab: (tab: Tab) => void;
};

// Only on a narrow screen, at the bottom. A wide one shows both parts, so style.css hides this
export function Tabs({ tab, lang, onTab }: Props) {
  return (
    <nav className="tabs">
      {TABS.map((name) => (
        <button
          key={name}
          type="button"
          aria-current={name === tab ? "page" : undefined}
          onClick={() => onTab(name)}
        >
          <Icon name={icons[name]} size={23} />
          {text[lang].tabs[name]}
        </button>
      ))}
    </nav>
  );
}
