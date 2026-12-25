import type { Answer, Email, Home, Item, Source } from "./types";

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
  "Rust 聚会讲什么？": {
    answer: "讲怎么用 Rust 写命令行小工具，新手也能听懂。",
    sources: [rust].map(toSource),
  },
  "What is the Rust meetup about?": {
    answer:
      "Building a small command line tool in Rust. Beginners are welcome.",
    sources: [rust].map(toSource),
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
