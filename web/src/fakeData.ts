import type {
  Answer,
  Asked,
  Category,
  ChatInfo,
  Choice,
  Email,
  Home,
  Item,
  OwnEvent,
  Plan,
  Profile,
  Source,
} from "./types";

// Made-up data, used until the backend is connected. No real emails in here.

type DatedEmail = Email & { key_date: string };

const rust: DatedEmail = {
  id: "rust",
  from: "Rust Auckland <hello@rust-akl.example>",
  date: "2026-12-18T09:30:00",
  subject: "Rust Auckland: December meetup",
  body: `Hi all,

The last meetup of the year is on Monday 28 December at 6pm. Same place as always: GridAKL, level 1.

This time we build a small command line tool in Rust, from reading arguments to publishing it. Beginners are welcome. There will be pizza afterwards, so stay for a chat.

No sign-up needed, just come along.`,
  category: "meetup",
  title: "Rust meetup",
  key_date: "2026-12-28",
  time: "18:00",
  signup_deadline: null,
  location: "GridAKL, level 1",
  amount: null,
  quotes: {
    key_date: "Monday 28 December at 6pm",
    signup_deadline: null,
    location: "GridAKL, level 1",
    amount: null,
  },
};

const fruit: DatedEmail = {
  id: "fruit",
  from: "鲜果超市 <promo@freshmart.example>",
  date: "2026-12-22T08:00:00",
  subject: "满 199 减 60，还剩几天",
  body: `年末满减快结束了。

到 12 月 30 日周三为止，买满 199 减 60，生鲜、零食和日用品都算。

门店和网上都能用，每人一次。`,
  category: "deal",
  title: "超市满减",
  key_date: "2026-12-30",
  time: null,
  signup_deadline: null,
  location: null,
  amount: "满 199 减 60",
  quotes: {
    key_date: "到 12 月 30 日周三为止",
    signup_deadline: null,
    location: null,
    amount: "满 199 减 60",
  },
};

const cloudbox: DatedEmail = {
  id: "cloudbox",
  from: "CloudBox <billing@cloudbox.example>",
  date: "2026-12-21T06:15:00",
  subject: "Your CloudBox plan renews soon",
  body: `Hello,

Your CloudBox Personal plan renews automatically on 31 December. We will charge $17.99 to your saved card.

If you do not want to renew, please cancel in your account settings before that day. We keep your files for 30 days after you cancel.`,
  category: "subscription",
  title: "CloudBox renewal",
  key_date: "2026-12-31",
  time: null,
  signup_deadline: null,
  location: null,
  amount: "$17.99",
  quotes: {
    key_date: "renews automatically on 31 December",
    signup_deadline: null,
    location: null,
    amount: "$17.99",
  },
};

const domain: DatedEmail = {
  id: "domain",
  from: "Domain Desk <notice@domains.example>",
  date: "2026-12-24T11:20:00",
  subject: "Your domain expires soon",
  body: `Hi,

Your domain expires on 31 December. It will not renew by itself.

To keep it, please renew before that day. One year costs $25.`,
  category: "subscription",
  title: "Domain expires",
  key_date: "2026-12-31",
  time: null,
  signup_deadline: null,
  location: null,
  amount: "$25",
  quotes: {
    key_date: "expires on 31 December",
    signup_deadline: null,
    location: null,
    amount: "$25",
  },
};

const books: DatedEmail = {
  id: "books",
  from: "城西书店 <news@west-books.example>",
  date: "2026-12-24T09:00:00",
  subject: "年末全场五折",
  body: `年末清仓，全场五折，到 1 月 2 日周六为止。

门店和网上都能用。`,
  category: "deal",
  title: "书店清仓",
  key_date: "2027-01-02",
  time: null,
  signup_deadline: null,
  location: null,
  amount: "全场五折",
  quotes: {
    key_date: "到 1 月 2 日周六为止",
    signup_deadline: null,
    location: null,
    amount: "全场五折",
  },
};

const coffee: DatedEmail = {
  id: "coffee",
  from: "Corner Coffee <hello@corner-coffee.example>",
  date: "2026-12-24T15:30:00",
  subject: "Summer coffee deal",
  body: `Buy one, get one free on all coffee beans.

The deal ends on Sunday 3 January. Two bags per person.`,
  category: "deal",
  title: "Coffee beans",
  key_date: "2027-01-03",
  time: null,
  signup_deadline: null,
  location: null,
  amount: "Buy one, get one free",
  quotes: {
    key_date: "ends on Sunday 3 January",
    signup_deadline: null,
    location: null,
    amount: "Buy one, get one free",
  },
};

const agents: DatedEmail = {
  id: "agents",
  from: "AI Agents NZ <events@ai-agents.example>",
  date: "2026-12-22T17:40:00",
  subject: "Reminder: AI Agents Night, Jan 6",
  body: `Hi all,

Our next meetup is online: Wednesday 6 January, 6:30pm.

Two short talks this time, one on giving agents memory and one on testing them. After that we open the floor for questions.

We will send the link on the day.`,
  category: "meetup",
  title: "AI Agents Night",
  key_date: "2027-01-06",
  time: "18:30",
  signup_deadline: null,
  location: "Online",
  amount: null,
  quotes: {
    key_date: "Wednesday 6 January, 6:30pm",
    signup_deadline: null,
    location: "online",
    amount: null,
  },
};

const source: DatedEmail = {
  id: "source",
  from: "Open Source Auckland <team@open-source-akl.example>",
  date: "2026-12-20T12:00:00",
  subject: "开源贡献日：1 月 14 日",
  body: `大家好，

1 月 14 日周四下午 1 点半，我们在市中心图书馆 2 楼办开源贡献日，一起给开源项目提第一个 PR。

现场有几位维护者带着做，从挑任务到提交代码都会讲，没参加过开源也没关系。带上自己的电脑就行。

座位有限，请在 1 月 10 日前报名。`,
  category: "meetup",
  title: "开源贡献日",
  key_date: "2027-01-14",
  time: "13:30",
  signup_deadline: "2027-01-10",
  location: "市中心图书馆 2 楼",
  amount: null,
  quotes: {
    key_date: "1 月 14 日周四下午 1 点半",
    signup_deadline: "座位有限，请在 1 月 10 日前报名",
    location: "市中心图书馆 2 楼",
    amount: null,
  },
};

const cloud: DatedEmail = {
  id: "cloud",
  from: "Auckland Cloud Native <hi@cloud-native-akl.example>",
  date: "2026-12-23T10:05:00",
  subject: "Auckland Cloud Native #32",
  body: `Hi everyone,

Meetup #32 is set for Wednesday 20 January.

We are still looking for a place and will email again soon. If you know a room that fits 40 people, please reply to this email.`,
  category: "meetup",
  title: "Cloud Native #32",
  key_date: "2027-01-20",
  time: null,
  signup_deadline: null,
  location: null,
  amount: null,
  quotes: {
    key_date: "Wednesday 20 January",
    signup_deadline: null,
    location: null,
    amount: null,
  },
};

// A receipt is not about a date that is still to come, so it is not in the brief or the calendar
function receipt(
  email: Pick<Email, "id" | "from" | "date" | "subject" | "body" | "title"> & {
    amount: string;
  },
): Email {
  const none = { key_date: null, signup_deadline: null, location: null };
  return {
    ...email,
    ...none,
    category: "subscription",
    time: null,
    quotes: { ...none, amount: email.amount },
  };
}

const tunes = receipt({
  id: "tunes",
  from: "Tune Garden <receipts@tune-garden.example>",
  date: "2026-12-12T07:30:00",
  subject: "Your Tune Garden receipt",
  body: `Hi,

Thanks for listening with us. We charged $16.99 to your saved card for one more month of Tune Garden.

You can cancel in the app at any time.`,
  title: "Tune Garden",
  amount: "$16.99",
});

const gym = receipt({
  id: "gym",
  from: "城东健身房 <hello@east-gym.example>",
  date: "2026-03-15T10:20:00",
  subject: "年卡办好了",
  body: `欢迎加入城东健身房。

年卡 $240，从今天起用一年。

到期不会自动续，想接着练的话，到时候来前台办就行。`,
  title: "健身房年卡",
  amount: "$240",
});

const notes = receipt({
  id: "notes",
  from: "云笔记 <bill@cloud-notes.example>",
  date: "2026-06-03T08:00:00",
  subject: "云笔记会员续费成功",
  body: `你好，

已经从你的卡上扣了 $36，会员又续了一年。

到期会自动续。不想续的话，可以在设置里关掉。`,
  title: "云笔记会员",
  amount: "$36",
});

export const fakeEmails: Record<string, Email> = {
  rust,
  fruit,
  cloudbox,
  domain,
  books,
  coffee,
  agents,
  source,
  cloud,
  tunes,
  gym,
  notes,
};

// ---------- Brief and calendar ----------

// The home page only needs a few fields of each email
function toItem(email: DatedEmail): Item {
  const {
    id,
    category,
    title,
    key_date,
    time,
    signup_deadline,
    location,
    amount,
  } = email;
  return {
    id,
    category,
    title,
    key_date,
    time,
    signup_deadline,
    location,
    amount,
    repeat: null,
    reminder: null,
    in_calendar: false,
    muted: false,
    closed: false,
  };
}

export const fakeHome: Home = {
  today: "2026-12-24",
  checked_at: "2026-12-24T08:00:00",
  checked_count: 30,
  items: [rust, fruit, cloudbox, agents, source, cloud].map(toItem),
};

// Three more emails came in
export const fakeHomeAfterCheck: Home = {
  today: "2026-12-24",
  checked_at: "2026-12-24T20:00:00",
  checked_count: 30,
  items: [
    rust,
    fruit,
    cloudbox,
    domain,
    books,
    coffee,
    agents,
    source,
    cloud,
  ].map(toItem),
};

// ---------- Chat ----------

function toSource({ id, category, subject }: Email): Source {
  return { id, category, subject };
}

// The questions are the examples in text.ts
const fakeAnswers: Record<string, Answer> = {
  "最近有什么活动？": {
    answer:
      "有四个：\n12 月 28 日周一，Rust 聚会，在 GridAKL\n1 月 6 日周三，AI Agents Night，在线上\n1 月 14 日周四，开源贡献日，在市中心图书馆\n1 月 20 日周三，Cloud Native #32",
    sources: [rust, agents, source, cloud].map(toSource),
  },
  "What events are coming up?": {
    answer:
      "There are four:\nMonday 28 December, the Rust meetup at GridAKL\nWednesday 6 January, AI Agents Night, online\nThursday 14 January, the open source day (开源贡献日)\nWednesday 20 January, Cloud Native #32",
    sources: [rust, agents, source, cloud].map(toSource),
  },
  "哪些活动要提前报名？": {
    answer:
      "开源贡献日要，1 月 10 日前报名。Rust 聚会不用，另外两个邮件里没提。",
    sources: [source, rust, agents, cloud].map(toSource),
  },
  "Which events need sign-up?": {
    answer:
      "Only the open source day (开源贡献日): sign up by 10 January. The Rust meetup does not need it, and the other two emails do not say.",
    sources: [source, rust, agents, cloud].map(toSource),
  },
  "最近有什么会自动扣钱？": {
    answer: "只有 CloudBox，12 月 31 日扣 $17.99。",
    sources: [cloudbox].map(toSource),
  },
  "What will I pay for soon?": {
    answer: "Only CloudBox: $17.99 on 31 December.",
    sources: [cloudbox].map(toSource),
  },
};

// Answers in the language of the question
export function fakeAnswer(question: string): Answer {
  const isChinese = /\p{Script=Han}/u.test(question);
  const noBackend = isChinese
    ? "还没接上后端，现在只会答刚打开时输入框下面那三个例子。"
    : "The backend is not connected yet. For now I only know the three examples you saw under the input.";
  return fakeAnswers[question] ?? { answer: noBackend, sources: [] };
}

// A short wait, so you can see what the page looks like while it waits
export function fakeWait(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

// ---------- Subscriptions ----------

// The next payment comes first
export const fakePlans: Plan[] = [
  {
    id: "cloudbox",
    name: "CloudBox",
    price: 17.99,
    every: "month",
    next_date: "2026-12-31",
    renews: true,
  },
  {
    id: "tunes",
    name: "Tune Garden",
    price: 16.99,
    every: "month",
    next_date: "2027-01-12",
    renews: true,
  },
  {
    id: "gym",
    name: "城东健身房",
    price: 240,
    every: "year",
    next_date: "2027-03-15",
    renews: false,
  },
  {
    id: "notes",
    name: "云笔记",
    price: 36,
    every: "year",
    next_date: "2027-06-03",
    renews: true,
  },
];

// One of the three emails that come in is about a subscription
export const fakePlansAfterCheck: Plan[] = [
  {
    id: "domain",
    name: "Domain Desk",
    price: 25,
    every: "year",
    next_date: "2026-12-31",
    renews: false,
  },
  ...fakePlans,
];

// ---------- What the backend will keep in its database ----------

type Kept = {
  signed_in: boolean;
  profile: Profile;
  chats: (ChatInfo & { asked: Asked[] })[]; // newest first
  choices: Record<string, Partial<Record<Choice, boolean>>>; // for each email id
  categories: Record<string, Category>; // the kind you chose, for each email id the AI had wrong
  events: (OwnEvent & { id: string })[]; // what you put in yourself
};

// For someone new
export const empty: Kept = {
  signed_in: false,
  profile: {
    name: "Alex",
    email: "alex@mail.example",
    about: "",
    remind: ["meetup", "deal", "subscription", "other"],
    brief_at: "08:00",
    notify: null,
    gmail_connected: true,
    is_new: true,
  },
  chats: [],
  choices: {},
  categories: {},
  events: [],
};

const atFirst: Kept = {
  ...empty,
  chats: [
    {
      id: "chat-3",
      title: "哪些活动要提前报名？",
      asked_at: "2026-12-23T20:15:00",
      asked: [
        {
          question: "哪些活动要提前报名？",
          answer: fakeAnswers["哪些活动要提前报名？"],
        },
        {
          question: "AI Agents Night 几点开始？",
          answer: {
            answer: "1 月 6 日周三晚上 6 点半，在线上。链接当天才发。",
            sources: [agents].map(toSource),
          },
        },
      ],
    },
    {
      id: "chat-2",
      title: "CloudBox 不想续了，什么时候之前取消？",
      asked_at: "2026-12-21T09:40:00",
      asked: [
        {
          question: "CloudBox 不想续了，什么时候之前取消？",
          answer: {
            answer:
              "12 月 31 日之前，在账号设置里取消。那天会自动扣 $17.99。取消以后文件还留 30 天。",
            sources: [cloudbox].map(toSource),
          },
        },
      ],
    },
    {
      id: "chat-1",
      title: "Is the Rust meetup OK for beginners?",
      asked_at: "2026-12-19T21:05:00",
      asked: [
        {
          question: "Is the Rust meetup OK for beginners?",
          answer: {
            answer:
              "Yes, beginners are welcome, and you do not have to sign up. Monday 28 December at 6pm, GridAKL, level 1.",
            sources: [rust].map(toSource),
          },
        },
      ],
    },
  ],
};

// For now it is in localStorage, so it is still there when you open the app again
export function kept(): Kept {
  const saved = JSON.parse(localStorage.getItem("fake-backend") ?? "{}");
  // What was saved by an older version has no value yet for a new setting
  const profile = { ...atFirst.profile, ...saved.profile };
  return { ...atFirst, ...saved, profile };
}

export function keep(change: Partial<Kept>) {
  const all = { ...kept(), ...change };
  localStorage.setItem("fake-backend", JSON.stringify(all));
}

// Adds to the chat with this id, or starts it
export function keepAnswer(id: string, asked: Asked) {
  const { chats } = kept();
  const chat = chats.find((chat) => chat.id === id);
  const time = new Date().toTimeString().slice(0, 8); // "20:15:00"
  const changed = {
    id,
    title: chat ? chat.title : asked.question,
    asked_at: `${fakeHome.today}T${time}`,
    asked: chat ? [...chat.asked, asked] : [asked],
  };
  keep({ chats: [changed, ...chats.filter((chat) => chat.id !== id)] });
}

// What you put in yourself, without the facts that only an email has
function toOwnItem(event: Kept["events"][number]): Item {
  return {
    ...event,
    category: "own",
    signup_deadline: null,
    location: null,
    amount: null,
    in_calendar: false,
    muted: false,
    closed: false,
  };
}

// An email, or the item about it, with the kind you chose.
// Later the AI looks for the new facts. Here it only loses the ones that its new kind does not have
export function corrected<Thing extends Email | Item>(thing: Thing): Thing {
  const category = kept().categories[thing.id];
  if (!category) return thing;
  const isEvent = category === "meetup";
  return {
    ...thing,
    category,
    signup_deadline: isEvent ? thing.signup_deadline : null,
    location: isEvent ? thing.location : null,
  };
}

// An answer, with the kinds you chose for the emails under it
export function withKinds(answer: Answer): Answer {
  const { categories } = kept();
  const sources = answer.sources.map((source) => ({
    ...source,
    category: categories[source.id] ?? source.category,
  }));
  return { ...answer, sources };
}

// The items with what you chose for them, and between them your own ones.
// Later the backend also moves something that repeats to its next day, when a day is over
export function withKept(home: Home): Home {
  const { choices, events } = kept();
  const emails = home.items.map((item) => ({
    ...corrected(item),
    ...choices[item.id],
  }));
  const when = (item: Item) => `${item.key_date} ${item.time ?? ""}`; // a whole day comes before a time
  const items = [...emails, ...events.map(toOwnItem)].sort((a, b) =>
    when(a).localeCompare(when(b)),
  );
  return { ...home, items };
}
