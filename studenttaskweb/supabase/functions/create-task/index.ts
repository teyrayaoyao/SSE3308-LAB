import { adminClient, requireUser, json, corsHeaders } from "../_shared/auth.ts";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const user = await requireUser(req);
  if (!user) return json({ error: "Please login first." }, 401);

  const { title, dueDate } = await req.json();

  if (typeof title !== "string" || !title.trim() || title.trim().length > 100) {
    return json({ error: "Task title must contain 1-100 characters." }, 400);
  }

  if (dueDate != null && dueDate !== "" && (typeof dueDate !== "string" || !DATE.test(dueDate))) {
    return json({ error: "Due date must be in YYYY-MM-DD format." }, 400);
  }

  const { data, error } = await adminClient()
    .from("tasks")
    .insert({
      uid: user.id,
      title: title.trim(),
      completed: false,
      due_date: dueDate || null,
    })
    .select("id")
    .single();

  if (error) return json({ error: error.message }, 500);

  return json({ success: true, message: "Task created successfully!", taskId: data.id });
});