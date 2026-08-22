import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

config({ path: ".env.local" });

const supabaseUrl = process.env.VITE_SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing env vars");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  console.log("Checking auth.users...");
  const { data: users, error: err1 } = await supabase.auth.admin.listUsers();
  if (err1) {
    console.error("Error fetching users:", err1);
    return;
  }

  console.log(`Found ${users.users.length} users in auth.users`);

  for (const user of users.users) {
    console.log(`Checking profile for user ${user.id} (${user.email})...`);
    const { data: profile, error: err2 } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (err2) {
      console.error("Error fetching profile:", err2);
      continue;
    }

    if (!profile) {
      console.log(`Missing profile for ${user.id}. Creating it...`);
      const { error: err3 } = await supabase.from("profiles").insert({
        id: user.id,
        display_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "User",
        locale: "fr",
      });
      if (err3) {
        console.error("Failed to insert profile:", err3);
      } else {
        console.log("Profile created successfully!");
      }
    } else {
      console.log(`Profile exists for ${user.id}`);
    }

    const { data: role, error: err4 } = await supabase
      .from("user_roles")
      .select("*")
      .eq("user_id", user.id)
      .eq("role", "student")
      .maybeSingle();

    if (!role) {
      console.log(`Missing student role for ${user.id}. Creating it...`);
      const { error: err5 } = await supabase.from("user_roles").insert({
        user_id: user.id,
        role: "student",
      });
      if (err5) {
        console.error("Failed to insert role:", err5);
      } else {
        console.log("Role created successfully!");
      }
    } else {
      console.log(`Role exists for ${user.id}`);
    }
  }
}

main().catch(console.error);
