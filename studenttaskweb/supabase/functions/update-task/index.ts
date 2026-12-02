import { adminClient, requireUser, json, corsHeaders } from "../_shared/auth.ts";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const user = await requireUser(req);
  if (!user) return json({ error: "Please login first." }, 401);

  const { taskId, title, dueDate } = await req.json();

  if (typeof taskId !== "string" || !taskId.trim()) {
    return json({ error: "Invalid task ID." }, 400);
  }

  const patch: Record<string, unknown> = {};

  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim() || title.trim().length > 100) {
      return json({ error: "Task title must contain 1-100 characters." }, 400);
    }
    patch.title = title.trim();
  }

  if (dueDate !== undefined) {
    if (dueDate !== null && dueDate !== "" && (typeof dueDate !== "string" || !DATE.test(dueDate))) {
      return json({ error: "Due date must be in YYYY-MM-DD format." }, 400);
    }
    patch.due_date = dueDate || null;
  }

  if (Object.keys(patch).length === 0) {
    return json({ error: "Nothing to update." }, 400);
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

  const { error } = await db.from("tasks").update(patch).eq("id", taskId);
  if (error) return json({ error: error.message }, 500);

  return json({ success: true, message: "Task updated successfully!" });
});