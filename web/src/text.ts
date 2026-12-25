// Every fixed word on the page, in Chinese and English.
// Words that come from an email are shown as they are, never translated.

export type When = "thisWeek" | "nextWeek" | "both";

const ZH_NUMBERS = "零一两三四五六七八九十"; // ZH_NUMBERS[3] is 三
const ZH_WEEKS = { thisWeek: "这周", nextWeek: "下周", both: "这两周" };
const EN_WEEKS = {
  thisWeek: "this week",
  nextWeek: "next week",
  both: "coming up",
};

const zh = {
  comma: "，",
  switchLang: "Switch to English",
  toNight: "换成夜间",
  toDay: "换成白天",
  tabs: { brief: "晨报", calendar: "日程" }, // at the bottom of a phone

  // Header
  check: "检查新邮件",
  checking: "正在检查…",
  checkFailed: "没成，再试一次",
  lastCheck: (time: string) => `上次 ${time}`,
  checkedCount: (count: number) => `，看了 ${count} 封`,

  // Morning brief
  greetings: {
    morning: "早上好，",
    afternoon: "下午好，",
    evening: "晚上好，",
  },
  today: (date: string, weekday: string) => `${date}，${weekday}`,
  weeks: ZH_WEEKS,
  things: (when: When, count: number) =>
    `${ZH_WEEKS[when]}有${ZH_NUMBERS[count] ?? ` ${count} `}件事`,
  nothing: "这两周没有要留意的事",
  daysLeft: (count: number) => (count === 0 ? "今天截止" : `还剩 ${count} 天`),
  headsUp: "提前留意：",
  signUpBy: (date: string) => `${date}前要报名`,
  loading: "正在看邮件…",
  homeFailed: "晨报没拿到，可能是后端没开",
  retry: "再试一次",

  // Chat
  newChat: "新对话",
  show: "展开",
  hide: "收起",
  askAnything: "问邮件相关的问题",
  askAbout: "想问这封邮件什么？",
  notOnly: (title: string) => `不只问${title}`,
  send: "发送",
  examples: [
    "Rust 聚会讲什么？",
    "哪些活动要提前报名？",
    "最近有什么会自动扣钱？",
  ],
  askFailed: "没问成，可能是后端没开。",
  sources: (count: number) => `原邮件 ${count} 封`,

  // Calendar
  calendar: "接下来一个月",
  weeksBack: "往前翻五周",
  weeksOn: "往后翻五周",
  toToday: "今天",
  tagsHint: "只看一类",
  tags: { meetup: "活动", deal: "优惠", subscription: "续费", other: "其他" },
  later: "再往后",
  nothingLater: "暂时没有",
  dayAndWeekday: (date: string, weekday: string) => `${date}${weekday}`,
  signUpEnds: (title: string) => `${title}报名截止`,

  // Email card
  kinds: { meetup: "活动", deal: "优惠", subscription: "续费", other: "其他" },
  from: (sender: string, date: string) => `${sender}，${date}发来`,
  keyFacts: "关键信息",
  keyFactsHint: "AI 提取，点一下看原文",
  // Which facts each kind of email shows, in this order
  facts: {
    meetup: { key_date: "时间", location: "地点", signup_deadline: "报名" },
    deal: { key_date: "截止", amount: "优惠" },
    subscription: { key_date: "续费", amount: "金额" },
    other: {},
  },
  by: (date: string) => `${date}前`,
  notGiven: "邮件里没写",
  noDeadline: "没写截止日期",
  askThis: "问问这封邮件",
  openInGmail: "在 Gmail 里打开",
  close: "关上邮件",
  emailFailed: "这封邮件没打开",
  emailFailedHint: "可能是后端没开。关上再点一次试试。",
};

// Same type as zh, so a missing line breaks the build
const en: typeof zh = {
  comma: ", ",
  switchLang: "切换到中文",
  toNight: "Switch to night",
  toDay: "Switch to day",
  tabs: { brief: "Brief", calendar: "Calendar" },

  check: "Check mail",
  checking: "Checking…",
  checkFailed: "Failed, try again",
  lastCheck: (time) => `Checked ${time}`,
  checkedCount: (count) => `, ${count} emails`,

  greetings: {
    morning: "Good morning, ",
    afternoon: "Good afternoon, ",
    evening: "Good evening, ",
  },
  today: (date, weekday) => `${weekday} ${date}`,
  weeks: EN_WEEKS,
  things: (when, count) =>
    `${count} ${count === 1 ? "thing" : "things"} ${EN_WEEKS[when]}`,
  nothing: "nothing coming up",
  daysLeft: (count) =>
    count === 0
      ? "ends today"
      : `${count} ${count === 1 ? "day" : "days"} left`,
  headsUp: "Heads up: ",
  signUpBy: (date) => `sign up by ${date}`,
  loading: "Reading your email…",
  homeFailed: "No brief yet. Is the backend running?",
  retry: "Try again",

  newChat: "New chat",
  show: "Show",
  hide: "Hide",
  askAnything: "Ask about your email",
  askAbout: "Ask about this email",
  notOnly: (title) => `Not only about ${title}`,
  send: "Send",
  examples: [
    "What is the Rust meetup about?",
    "Which events need sign-up?",
    "What will I pay for soon?",
  ],
  askFailed: "No answer. Is the backend running?",
  sources: (count) => `${count} emails`,

  calendar: "The month ahead",
  weeksBack: "Five weeks back",
  weeksOn: "Five weeks on",
  toToday: "Today",
  tagsHint: "Show one kind",
  // Plural, unlike the names in kinds
  tags: {
    meetup: "Events",
    deal: "Deals",
    subscription: "Renewals",
    other: "Other",
  },
  later: "Later",
  nothingLater: "Nothing yet",
  dayAndWeekday: (date, weekday) => `${weekday} ${date}`,
  signUpEnds: (title) => `sign-up ends for ${title}`,

  kinds: {
    meetup: "Event",
    deal: "Deal",
    subscription: "Renewal",
    other: "Other",
  },
  from: (sender, date) => `${sender}, ${date}`,
  keyFacts: "Key facts",
  keyFactsHint: "Found by AI, click to see where",
  facts: {
    meetup: { key_date: "When", location: "Where", signup_deadline: "Sign up" },
    deal: { key_date: "Ends", amount: "Offer" },
    subscription: { key_date: "Renewal", amount: "Price" },
    other: {},
  },
  by: (date) => `By ${date}`,
  notGiven: "Not in the email",
  noDeadline: "No deadline given",
  askThis: "Ask about this email",
  openInGmail: "Open in Gmail",
  close: "Close email",
  emailFailed: "Could not open this email",
  emailFailedHint: "Is the backend running? Close this and try again.",
};

export const text = { zh, en };

export type Lang = keyof typeof text;

// The button's last choice, or else the browser's language
export function firstLang(): Lang {
  const saved = localStorage.getItem("lang");
  if (saved === "zh" || saved === "en") return saved;
  return navigator.language.startsWith("zh") ? "zh" : "en";
}
