import Link from "next/link";
import { JOIN_PATH } from "@/lib/auth/join";
import s from "./editorial.module.css";

/**
 * Goes under every register button meant for students. The account is the same
 * for everyone; the school's code, added right after, puts a student in the
 * teacher's list and in a team.
 */
export function SchoolNote() {
  return (
    <p className={s.schoolNote}>
      At a participating high school?{" "}
      <Link href={JOIN_PATH} className={s.link}>
        Register and add your school code
      </Link>
      .
    </p>
  );
}
