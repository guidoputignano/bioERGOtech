import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Get involved",
  description:
    "Take part in the bioERGOtech Foundation as a student, a school, a researcher, an Ambassador or a member company. Every way to join, on one page.",
  alternates: { canonical: "/join-us" },
};

export default function JoinUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
