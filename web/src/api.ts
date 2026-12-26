import {
  corrected,
  empty,
  fakeAnswer,
  fakeEmails,
  fakeHome,
  fakeHomeAfterCheck,
  fakePlans,
  fakePlansAfterCheck,
  fakeWait,
  keep,
  keepAnswer,
  kept,
  withKept,
  withKinds,
} from "./fakeData";
import type {
  Answer,
  Asked,
  Category,
  ChatInfo,
  Choice,
  Email,
  Home,
  OwnEvent,
  Plan,
  Profile,
} from "./types";

// The page gets all its data from these functions, so connecting the backend only changes this file.
// They return fake data for now. Keep the return types the same and nothing else has to change.
// Throw an error when a request fails: the page catches it and shows a message.

let checked = false; // the fake backend has more after a check

// Later: GET /api/home
export async function getHome(): Promise<Home> {
  return withKept(checked ? fakeHomeAfterCheck : fakeHome);
}

// Later: GET /api/emails/{id}
export async function getEmail(id: string): Promise<Email> {
  return corrected(fakeEmails[id]);
}

// Later: POST /api/ask with { question, thread_id, email_id }
// threadId stays the same during one chat, so the backend can remember it.
// emailId is null unless the question is about one email.
export async function askQuestion(
  question: string,
  threadId: string,
  emailId: string | null,
): Promise<Answer> {
  await fakeWait(700);
  const answer = fakeAnswer(question);
  keepAnswer(threadId, { question, answer });
  return withKinds(answer);
}

// Later: POST /api/check. It reads and sorts new mail (about half a minute), then returns the same as getHome.
// If Google does not let it in any more, it fails, and the profile says gmail_connected: false
export async function checkNewEmails(): Promise<Home> {
  await fakeWait(1500);
  if (!kept().profile.gmail_connected) throw new Error("Gmail is lost");
  checked = true;
  return getHome();
}

// ---------- So far only the app uses the ones below ----------

// Later: GET /api/chats. Newest first
export async function getChats(): Promise<ChatInfo[]> {
  return kept().chats;
}

// Later: GET /api/chats/{id}
export async function getChat(id: string): Promise<Asked[]> {
  const chat = kept().chats.find((chat) => chat.id === id);
  if (!chat) throw new Error(`No chat ${id}`);
  return chat.asked.map(({ question, answer }) => ({
    question,
    answer: withKinds(answer),
  }));
}

// Later: DELETE /api/chats/{id}
export async function deleteChat(id: string): Promise<void> {
  keep({ chats: kept().chats.filter((chat) => chat.id !== id) });
}

// Later: PATCH /api/emails/{id} with { in_calendar: true }.
// The backend puts it in Google Calendar too, or takes it out again
export async function saveChoice(
  id: string,
  choice: Choice,
  on: boolean,
): Promise<void> {
  const { choices } = kept();
  keep({ choices: { ...choices, [id]: { ...choices[id], [choice]: on } } });
}

// Later: PATCH /api/emails/{id} with { category: "deal" }, when the AI had it under the wrong kind.
// The backend keeps your choice, and the AI looks for the facts of that kind. It returns the email with the new facts
export async function saveCategory(
  id: string,
  category: Category,
): Promise<Email> {
  await fakeWait(700);
  keep({ categories: { ...kept().categories, [id]: category } });
  return getEmail(id);
}

// Later: POST /api/events for a new one, PUT /api/events/{id} to change one.
// Returns the same as getHome, because your own events are in there with the ones from your email
export async function saveEvent(event: OwnEvent): Promise<Home> {
  const id = event.id ?? `own-${Date.now()}`;
  const others = kept().events.filter((other) => other.id !== id);
  keep({ events: [...others, { ...event, id }] });
  return getHome();
}

// Later: DELETE /api/events/{id}. Returns the same as getHome too
export async function deleteEvent(id: string): Promise<Home> {
  keep({ events: kept().events.filter((event) => event.id !== id) });
  return getHome();
}

// Later: GET /api/plans. The next payment comes first
export async function getPlans(): Promise<Plan[]> {
  const plans = checked ? fakePlansAfterCheck : fakePlans;
  const { categories } = kept();
  return plans.filter(
    ({ id }) => (categories[id] ?? "subscription") === "subscription",
  );
}

// Later: GET /api/profile. null until you sign in
export async function getProfile(): Promise<Profile | null> {
  const { signed_in, profile } = kept();
  return signed_in ? profile : null;
}

// For someone new it reads the last 30 days. That takes about a minute, so it tells on the way how far it is.
// Later: POST /api/check starts it, and then ask GET /api/check every second how far it is.
// The backend does not need the app for this. When the app closes it goes on, and the next call finds it on its way
export async function readFirstEmails(
  onProgress: (emails: { read: number; total: number }) => void,
): Promise<Home> {
  const total = fakeHome.checked_count;
  // The AI gets 8 emails at a time
  for (let read = 0; read < total; read += 8) {
    onProgress({ read, total });
    await fakeWait(1000);
  }
  return getHome();
}

// Later: PUT /api/profile. The backend does not take over email and gmail_connected, only signing in changes them
export async function saveProfile(profile: Profile): Promise<void> {
  keep({ profile });
}

// Later: opens Google's own page. You pick an account there, and allow the backend to read its email.
// So there is no password of our own, and signing in and connecting the mailbox is one step.
// Also for when Gmail is lost: Google then gives the backend a new access
export async function signIn(): Promise<Profile> {
  await fakeWait(1200);
  const profile = { ...kept().profile, gmail_connected: true };
  keep({ signed_in: true, profile });
  return profile;
}

// Later: POST /api/sign-out. Only this phone forgets you, the backend keeps everything
export async function signOut(): Promise<void> {
  keep({ signed_in: false });
}

// Later: DELETE /api/account. The backend gives its access to Gmail back, and forgets everything about you
export async function deleteAccount(): Promise<void> {
  checked = false;
  keep(empty);
}
