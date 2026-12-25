import {
  fakeAnswer,
  fakeEmails,
  fakeHome,
  fakeHomeAfterCheck,
  fakeWait,
} from "./fakeData";
import type { Answer, Email, Home } from "./types";

// The page gets all its data from these four functions, so connecting the backend only changes this file.
// They return fake data for now. Keep the return types the same and nothing else has to change.
// Throw an error when a request fails: the page catches it and shows a message.

// Later: GET /api/home
export async function getHome(): Promise<Home> {
  return fakeHome;
}

// Later: GET /api/emails/{id}
export async function getEmail(id: string): Promise<Email> {
  return fakeEmails[id];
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
  return fakeAnswer(question);
}

// Later: POST /api/check. It reads and sorts new mail (about half a minute), then returns the same as getHome
export async function checkNewEmails(): Promise<Home> {
  await fakeWait(1500);
  return fakeHomeAfterCheck;
}
