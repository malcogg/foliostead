import { currentUser } from "@clerk/nextjs/server";
import { emailHasUnlimitedCredits } from "./unlimited-credits";

export async function folioCallerEmail() {
  const user = await currentUser();
  return user?.primaryEmailAddress?.emailAddress ?? user?.emailAddresses[0]?.emailAddress ?? null;
}

export async function folioCallerUnlimited() {
  return emailHasUnlimitedCredits(await folioCallerEmail());
}
