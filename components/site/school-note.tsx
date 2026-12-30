import Link from "next/link";
import s from "./editorial.module.css";

/**
 * Goes under every register button meant for students. An account made on the
 * site opens the lessons, but only a registration with the school's code puts a
 * student in the teacher's list and in a team.
 */
export function SchoolNote() {
  return (
    <p className={s.schoolNote}>
      At a participating high school?{" "}
      <Link href="/eventi/vivere-piu-a-lungo/licei/iscrizione" className={s.link}>
        Register with your school code instead
      </Link>
      .
    </p>
  );
}
