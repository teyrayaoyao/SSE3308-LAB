import { adminClient, requireUser, json, corsHeaders } from "../_shared/auth.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const user = await requireUser(req);
  if (!user) return json({ error: "Please login first." }, 401);

  const { taskId, title } = await req.json();

  if (typeof taskId !== "string" || !taskId.trim()) {
    return json({ error: "Invalid task ID." }, 400);
  }

  if (typeof title !== "string" || !title.trim() || title.trim().length > 100) {
    return json({ error: "Task title must contain 1-100 characters." }, 400);
  }

  const db = adminClient();

  const { data: task } = await db
    .from("tasks")
    .select("uid")
    .eq("id", taskId)
    .maybeSingle();

  if (!task || task.uid !== user.id) {
    return json({ error: "Task not found." }, 404);
  }

  const { error } = await db
    .from("tasks")
    .update({ title: title.trim() })
    .eq("id", taskId);

  if (error) return json({ error: error.message }, 500);

  return json({ success: true, message: "Task updated successfully!" });
});