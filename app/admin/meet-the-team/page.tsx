import { redirect } from "next/navigation";

export default function MeetTheTeamEditorRedirect() {
  redirect("/admin/account/#meet-team-profile");
}
