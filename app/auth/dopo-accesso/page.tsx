import { redirect } from "next/navigation";

/**
 * Where an account goes after setting its password. Everyone lands in their
 * space, which links to the student, teacher or committee area of the account.
 * The address is kept: links and open pages still point to it.
 */
export default function DopoAccesso() {
  redirect("/member-portal");
}
