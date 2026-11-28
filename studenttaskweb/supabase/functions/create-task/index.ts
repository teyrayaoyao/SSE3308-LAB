import { adminClient, requireUser, json, corsHeaders } from "../_shared/auth.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const user = await requireUser(req);
  if (!user) return json({ error: "Please login first." }, 401);

  const { title } = await req.json();

  if (typeof title !== "string" || !title.trim() || title.trim().length > 100) {
    return json({ error: "Task title must contain 1-100 characters." }, 400);
  }

  const { data, error } = await adminClient()
    .from("tasks")
    .insert({ uid: user.id, title: title.trim(), completed: false })
    .select("id")
    .single();

  if (error) return json({ error: error.message }, 500);

  return json({ success: true, message: "Task created successfully!", taskId: data.id });
});