import { adminClient, requireUser, json, corsHeaders } from "../_shared/auth.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const user = await requireUser(req);
  if (!user) return json({ error: "Please login first." }, 401);

  const { taskId } = await req.json();
  if (typeof taskId !== "string" || !taskId.trim()) {
    return json({ error: "Invalid task ID." }, 400);
  }

  const db = adminClient();

  const { data: task } = await db
    .from("tasks")
    .select("completed, uid")
    .eq("id", taskId)
    .maybeSingle();

  if (!task || task.uid !== user.id) {
    return json({ error: "Task not found." }, 404);
  }

  const newStatus = !task.completed;
  const { error } = await db.from("tasks").update({ completed: newStatus }).eq("id", taskId);
  if (error) return json({ error: error.message }, 500);

  return json({ success: true, completed: newStatus });
});