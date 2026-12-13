import { createClient } from "@supabase/supabase-js";

const email = process.argv[2]?.toLowerCase();
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!email || !url || !serviceRoleKey) {
  console.error("Usage: SUPABASE_SERVICE_ROLE_KEY=... npm run admin:grant -- admin@example.com");
  process.exitCode = 1;
} else {
  const supabase = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  let user;
  let page = 1;
  let lookupError;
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
  if (lookupError || !user) {
    console.error(lookupError?.message ?? `No Supabase Auth user found for ${email}.`);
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
