import { requireUser } from "@/lib/supabase/require-user";
import { NewApplicationForm } from "./new-application-form";

export const instant = false;

export default async function NewApplicationPage() {
  const { supabase } = await requireUser();
  const { data: companies, error } = await supabase
    .from("companies")
    .select("id, name")
    .order("name");
  if (error) {
    console.error("Failed to load companies for application form:", error.message);
    throw new Error("Could not load your companies.");
  }

  return <NewApplicationForm companies={companies ?? []} />;
}
