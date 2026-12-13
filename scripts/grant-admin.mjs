import { createClient } from "@supabase/supabase-js";
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());
const identifier = process.argv[2]?.trim();
const email = identifier?.toLowerCase();
const userId = identifier && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier)
  ? identifier
  : null;
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const missing = [
  !identifier && "email or Auth user ID argument",
  !url && "NEXT_PUBLIC_SUPABASE_URL (load .env.local from the project root)",
  !serviceRoleKey && "SUPABASE_SERVICE_ROLE_KEY in this terminal",
].filter(Boolean);

if (missing.length > 0) {
  console.error(`Missing required value: ${missing.join(", ")}.`);
  console.error("Usage: SUPABASE_SERVICE_ROLE_KEY=... npm run admin:grant -- admin@example.com|user-uuid");
  process.exitCode = 1;
} else {
  const supabase = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  let user;
  let lookupError;

  if (userId) {
    const { data, error } = await supabase.auth.admin.getUserById(userId);
    if (error) lookupError = error;
    else user = data.user;
  } else {
    let page = 1;
    while (!user) {
      const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) {
        lookupError = error;
        break;
      }
      user = data.users.find((candidate) => candidate.email?.toLowerCase() === email);
      if (user || data.users.length < 1000) break;
      page += 1;
    }
  }

  if (lookupError || !user) {
    console.error(lookupError?.message ?? `No Supabase Auth user found for ${identifier}.`);
    process.exitCode = 1;
  } else {
    const { error: updateError } = await supabase.auth.admin.updateUserById(user.id, {
      app_metadata: { ...user.app_metadata, role: "admin" },
    });
    if (updateError) {
      console.error(updateError.message);
      process.exitCode = 1;
    } else {
      console.log(`Granted admin role to ${email}.`);
    }
  }
}
