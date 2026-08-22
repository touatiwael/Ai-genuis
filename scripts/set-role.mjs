import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { createClient } from "@supabase/supabase-js";

async function setRole() {
  const email = process.argv[2];
  const role = process.argv[3];

  if (!email || !role) {
    console.error("Usage: node scripts/set-role.mjs <email> <role>");
    console.error("Example: node scripts/set-role.mjs admin@school.edu admin");
    process.exit(1);
  }

  if (!["admin", "teacher", "student"].includes(role)) {
    console.error("Role must be one of: admin, teacher, student");
    process.exit(1);
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  try {
    console.log(`Searching for user: ${email}...`);
    let page = 1;
    let foundUser = null;

    while (true) {
      const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw error;

      const users = data?.users || [];
      if (users.length === 0) break;

      const user = users.find((u) => u.email === email);
      if (user) {
        foundUser = user;
        break;
      }

      page++;
    }

    if (!foundUser) {
      console.error(`User with email ${email} not found.`);
      process.exit(1);
    }

    console.log(`Found user ${foundUser.id}. Updating role...`);

    const { error } = await supabase
      .from("user_roles")
      .upsert({ user_id: foundUser.id, role: role }, { onConflict: "user_id" });

    if (error) throw error;

    console.log(`Successfully updated ${email} to role: ${role}`);
    console.log("The user must sign out and sign back in for the changes to take effect.");
  } catch (err) {
    console.error("Error updating user role:", err);
  }
}

setRole();
