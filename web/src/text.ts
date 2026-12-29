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
  goHome: "Inbox Pilot，回首页",
  switchLang: "Switch to English",
  toNight: "换成夜间",
  toDay: "换成白天",
  tabs: { brief: "晨报", calendar: "日程", plans: "订阅" }, // at the bottom of a phone

  // Header
  check: "检查新邮件",
  checking: "正在检查…",
  checkFailed: "没成，再试一次",
  lastCheck: (time: string) => `上次 ${time}`,
  checkedCount: (count: number) => `，看了 ${count} 封`,
  neverChecked: "还没检查过邮件",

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
  headsUpTitle: "提前留意",
  closeHeadsUp: "关掉这个提醒",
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
  monthBack: "上个月",
  monthOn: "下个月",
  pickADay: "点一天，看看那天有什么",
  toToday: "今天",
  tagsHint: "只看一类",
  tags: {
    meetup: "活动",
    deal: "优惠",
    subscription: "续费",
    other: "其他",
    own: "我的",
  },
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
  choices: {
    in_calendar: { off: "加到日历", on: "已加到日历" },
    muted: { off: "不再提醒", on: "已不再提醒" },
  },

  // Everything below is only in the app so far

  // When the AI put an email under the wrong kind
  wrongKind: "分错了？",
  whichKind: "这封邮件是哪一类？",
  whichKindHint: "选好以后，关键信息也会重新找一遍。",

  // The page with the chat
  askHello: "想问什么？",
  askHint: "答案来自你的邮件，点开能看原文。",
  askNotYet: "聊天还没接上后端，现在问了也没有回答。",
  closeChat: "回到主页",

  // What you put in the calendar yourself
  tapADay: "点一天，加自己的安排",
  onDay: (count: number) => (count === 0 ? "没有安排" : `${count} 件事`),
  over: "已经过去了", // a day before today
  add: "加安排",
  newEvent: "新安排",
  changeEvent: "改安排",
  eventTitle: "什么事",
  eventExample: "比如：看牙医",
  day: "日期",
  time: "时间",
  wholeDay: "全天",
  repeat: "重复",
  repeats: { never: "不重复", week: "每周", month: "每月", year: "每年" },
  skips: (date: number) => `没有 ${date} 号的月份会跳过。`,
  reminder: "提醒",
  reminders: {
    never: "不提醒",
    start: "准时",
    hour: "1 小时前",
    day: "1 天前",
  },
  eventHints: {
    wholeDay: "晨报会提前告诉你。选了几点，还能发手机通知。",
    never: "晨报会提前告诉你。",
    notified: "到时候发手机通知，晨报也会提前告诉你。",
    off: "手机通知关着，到时候只有晨报会告诉你。",
  },
  save: "存好",
  deleteEvent: "删掉这个安排",
  deleteEventHint: "删掉以后找不回来。",
  deleteRepeatHint: "以后每一次都会删掉，找不回来。",

  // Notifications
  notify: "手机通知",
  notifyHint: "晨报好了会告诉你，自己加的安排到点也会响。",
  askNotify: "晨报好了，告诉你一声？",
  everyDayAt: "每天", // and then the time
  yesNotify: "打开通知",
  noNotify: "不用了",
  turnOn: "打开通知",
  turnedOn: "已打开",
  blocked: "手机里关掉了通知",
  blockedHint: "要去手机的设置里打开，回来就有了。",
  toSettings: "去设置",
  ownEvents: "自己的安排", // in the settings of an Android phone
  briefReady: "晨报好了",
  briefReadyHint: "点开看看有什么要留意的。",
  todayAt: (time: string) => `今天 ${time}`,
  tomorrowAt: (time: string) => `明天 ${time}`,

  // Menu
  menu: "菜单",
  closeMenu: "关上菜单",
  oldChats: "之前的对话",
  noOldChats: "问过的问题会留在这里。",
  oldChatsFailed: "没拿到，可能是后端没开。",
  deleteChat: "删掉这个对话？",
  deleteChatHint: (title: string) => `“${title}”删掉以后找不回来。`,
  delete: "删掉",
  cancel: "取消",
  done: "好了",

  // Settings
  settings: "设置",
  closeSettings: "关上设置",
  name: "名字",
  aboutMe: "关于我",
  aboutMeExample: "比如：住在奥克兰，喜欢 Rust 和开源，不看美妆优惠",
  aboutMeHint: "助手回答之前会先看这段。",
  remind: "晨报里提醒",
  schedule: "什么时候告诉我",
  briefAt: "晨报时间",
  hour: "小时",
  minute: "分钟",
  halfDay: "上午还是下午",
  display: "显示",
  language: "语言",
  look: "外观",
  looks: { phone: "跟随手机", light: "白天", dark: "夜间" },
  mailbox: "邮箱",
  connected: "已连接",
  readOnly: "只读邮件，不会改，也不会发。",
  gmailLost: "Gmail 断开了",
  gmailLostHint: "新邮件看不到了，重新登录一次就好。",
  reconnect: "重新连接",
  account: "账号",
  signOut: "退出登录",
  signOutHint: "这台手机不再收到晨报。设置和对话都留着，下次登录还在。",
  forgetKeyHint: "这台手机会忘掉密钥。想再连上，就再扫一次电脑上的码。",
  deleteAll: "断开 Gmail，删掉所有数据",
  deleteAllHint: "不再读你的邮件。晨报、对话和设置都会删掉，找不回来。",
  notSaved: "没存上，可能是后端没开。",

  // About the app
  aboutApp: "关于 Inbox Pilot",
  feedback: "哪里不好用，说一声",
  version: "版本",
  privacy: "隐私",
  privacyNow:
    "现在还在开发，里面的邮件都是编的：没有读你的 Gmail，也没有发给谁。",
  privacyReal:
    "现在还在开发，下面写的是做完以后的样子。现在：读到的邮件存在你自己的电脑上，内容会发给千问来分类，还不能在手机上删。",
  privacyParts: [
    [
      "看什么",
      "只读你的 Gmail，不会改，也不会发。登录在 Google 自己的页面上，密码只有 Google 知道。",
    ],
    [
      "发给谁",
      "邮件的内容会发给 AI 模型，让它分类、找日期、回答你的问题。现在用的是阿里云的千问。别的谁都不给，也没有广告。",
    ],
    ["存什么", "挑出来的事、你问过的问题、设置，还有你自己加的安排。"],
    ["怎么删", "在设置的“账号”里，点一下就全删掉，找不回来。"],
  ],

  // Subscriptions
  plansTitle: (price: string) => `每个月大约 ${price}`,
  plansNote: (count: number, price: string) =>
    `${count} 个订阅，一年大约 ${price}`,
  every: {
    month: (price: string) => `每月 ${price}`,
    year: (price: string) => `每年 ${price}`,
  },
  renews: "自动扣",
  ends: "到期",
  noPlans: "邮件里还没找到订阅",
  plansNotYet: "这一页还没接上后端，续费先看晨报和日程。",
  plansFailed: "订阅没拿到，可能是后端没开",

  // Welcome
  welcome: "每天早上看一遍邮件，只告诉你要紧的事。",
  signIn: "用 Google 登录",
  signingIn: "正在连接…",
  signInFailed: "没连上，再试一次",

  // After you sign in for the first time
  firstRead: "正在看你的邮件",
  firstReadHint: "最近 30 天的，大约一分钟。",
  readSoFar: (read: number, total: number) =>
    `看了 ${read} 封，共 ${total} 封。`,
  firstReadDone: "看完了",
  firstReadFailed: "没看成",
  firstReadFailedHint: "可能是后端没开。",
};

// Same type as zh, so a missing line breaks the build
const en: typeof zh = {
  comma: ", ",
  goHome: "Inbox Pilot home",
  switchLang: "切换到中文",
  toNight: "Switch to night",
  toDay: "Switch to day",
  tabs: { brief: "Brief", calendar: "Calendar", plans: "Subscriptions" },

  check: "Check mail",
  checking: "Checking…",
  checkFailed: "Failed, try again",
  lastCheck: (time) => `Checked ${time}`,
  checkedCount: (count) => `, ${count} emails`,
  neverChecked: "Not checked yet",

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
  headsUpTitle: "Heads up",
  closeHeadsUp: "Dismiss",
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

  monthBack: "Previous month",
  monthOn: "Next month",
  pickADay: "Pick a day to see what is on",
  toToday: "Today",
  tagsHint: "Show one kind",
  // Plural, unlike the names in kinds
  tags: {
    meetup: "Events",
    deal: "Deals",
    subscription: "Renewals",
    other: "Other",
    own: "Mine",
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
  choices: {
    in_calendar: { off: "Add to calendar", on: "In your calendar" },
    muted: { off: "Stop reminding", on: "No reminders" },
  },
  wrongKind: "Wrong kind?",
  whichKind: "What kind of email is it?",
  whichKindHint: "After that, it looks for the key facts again.",

  askHello: "What do you want to know?",
  askHint: "Answers come from your email, and you can open the originals.",
  askNotYet: "The chat is not connected yet, so you will not get an answer.",
  closeChat: "Back",

  tapADay: "Tap a day to add something",
  onDay: (count) =>
    count === 0 ? "Nothing yet" : count === 1 ? "1 thing" : `${count} things`,
  over: "Already over",
  add: "Add",
  newEvent: "New event",
  changeEvent: "Change event",
  eventTitle: "What",
  eventExample: "For example: dentist",
  day: "Day",
  time: "Time",
  wholeDay: "All day",
  repeat: "Repeat",
  repeats: { never: "No", week: "Weekly", month: "Monthly", year: "Yearly" },
  skips: (date) => `It skips the months without a day ${date}.`,
  reminder: "Remind me",
  reminders: { never: "No", start: "On time", hour: "1 hour", day: "1 day" },
  eventHints: {
    wholeDay:
      "The brief tells you some days before. Pick a time, and you can also get a notification.",
    never: "The brief tells you some days before.",
    notified:
      "You get a notification before it starts, and the brief tells you some days before.",
    off: "Phone notifications are off, so only the brief tells you.",
  },
  save: "Save",
  deleteEvent: "Delete this event",
  deleteEventHint: "You cannot get it back.",
  deleteRepeatHint:
    "Every next time is deleted too, and you cannot get it back.",

  notify: "Notifications",
  notifyHint: "When your brief is ready, and for what you put in yourself.",
  askNotify: "Tell you when your brief is ready?",
  everyDayAt: "Every day at",
  yesNotify: "Turn on notifications",
  noNotify: "No, thanks",
  turnOn: "Turn on",
  turnedOn: "Turned on",
  blocked: "Your phone blocks notifications",
  blockedHint: "You can allow them in the settings of the phone.",
  toSettings: "Open settings",
  ownEvents: "Your own events",
  briefReady: "Your brief is ready",
  briefReadyHint: "See what is coming up.",
  todayAt: (time) => `Today at ${time}`,
  tomorrowAt: (time) => `Tomorrow at ${time}`,

  menu: "Menu",
  closeMenu: "Close menu",
  oldChats: "Earlier chats",
  noOldChats: "What you ask stays here.",
  oldChatsFailed: "Could not get them. Is the backend running?",
  deleteChat: "Delete this chat?",
  deleteChatHint: (title) => `You cannot get “${title}” back.`,
  delete: "Delete",
  cancel: "Cancel",
  done: "Done",

  settings: "Settings",
  closeSettings: "Close settings",
  name: "Name",
  aboutMe: "About me",
  aboutMeExample:
    "For example: I live in Auckland, I like Rust and open source, no make-up deals",
  aboutMeHint: "The assistant reads this before it answers.",
  remind: "In the morning brief",
  schedule: "When to tell me",
  briefAt: "Brief at",
  hour: "Hour",
  minute: "Minutes",
  halfDay: "Morning or afternoon",
  display: "Display",
  language: "Language",
  look: "Look",
  looks: { phone: "Auto", light: "Day", dark: "Night" },
  mailbox: "Mailbox",
  connected: "Connected",
  readOnly: "It can only read your email, not change or send any.",
  gmailLost: "Gmail is disconnected",
  gmailLostHint: "It cannot see new email. Sign in once more to fix that.",
  reconnect: "Reconnect",
  account: "Account",
  signOut: "Sign out",
  signOutHint:
    "This phone gets no more briefs. Your settings and chats are still there when you sign in again.",
  forgetKeyHint:
    "This phone forgets the key. To come back, scan the code on your computer again.",
  deleteAll: "Disconnect Gmail and delete everything",
  deleteAllHint:
    "It can no longer read your email. The brief, your chats and your settings are deleted, and you cannot get them back.",
  notSaved: "Not saved. Is the backend running?",

  aboutApp: "About Inbox Pilot",
  feedback: "Tell us what does not work",
  version: "Version",
  privacy: "Privacy",
  privacyNow:
    "This is still being built, and the emails in it are made up. It does not read your Gmail yet, and sends nothing to anyone.",
  privacyReal:
    "This is still being built, and below is how it will be. For now, the emails it reads are kept on your own computer, their words go to Qwen to be sorted, and you cannot delete them from the phone.",
  privacyParts: [
    [
      "What it reads",
      "Your Gmail, and only to read. It cannot change or send anything. You sign in on Google's own page, so only Google knows your password.",
    ],
    [
      "Who gets it",
      "The words of your emails go to an AI model. It sorts them, finds the dates and answers your questions. At the moment that is Qwen, from Alibaba Cloud. Nobody else gets them, and there are no ads.",
    ],
    [
      "What it keeps",
      "The things it found, your questions, your settings, and what you put in the calendar yourself.",
    ],
    [
      "How to delete it",
      "Under “Account” in the settings you can delete all of it at once. You cannot get it back.",
    ],
  ],

  plansTitle: (price) => `About ${price} a month`,
  plansNote: (count, price) =>
    `${count} ${count === 1 ? "subscription" : "subscriptions"}, about ${price} a year`,
  every: {
    month: (price) => `${price} a month`,
    year: (price) => `${price} a year`,
  },
  renews: "Renews",
  ends: "Ends",
  noPlans: "No subscriptions in your email yet",
  plansNotYet:
    "Not connected yet. Your renewals are in the brief and the calendar.",
  plansFailed: "No subscriptions yet. Is the backend running?",

  welcome: "Reads your email every morning, and tells you only what matters.",
  signIn: "Sign in with Google",
  signingIn: "Connecting…",
  signInFailed: "Failed, try again",

  firstRead: "Reading your email",
  firstReadHint: "The last 30 days, about a minute.",
  readSoFar: (read, total) => `${read} of ${total} emails so far.`,
  firstReadDone: "All done",
  firstReadFailed: "That did not work",
  firstReadFailedHint: "Maybe the backend is not running.",
};

export const text = { zh, en };

export type Lang = keyof typeof text;

// The button's last choice, or else the browser's language
export function firstLang(): Lang {
  const saved = localStorage.getItem("lang");
  if (saved === "zh" || saved === "en") return saved;
  return navigator.language.startsWith("zh") ? "zh" : "en";
}
