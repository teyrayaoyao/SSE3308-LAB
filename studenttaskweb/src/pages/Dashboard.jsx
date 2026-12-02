import { useState, useEffect, useCallback } from "react";
import { supabase } from "../supabase";

const Pencil = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

const Trash = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="M19 6l-1 14H6L5 6" />
  </svg>
);

export default function Dashboard({ user }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [busy, setBusy] = useState(false);

  const loadTasks = useCallback(async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Task load error:", error);
      return;
    }
    setTasks(data ?? []);
  }, []);

  useEffect(() => {
    loadTasks();

    const channel = supabase
      .channel("tasks-changes")
      .on("postgres_changes",
          { event: "*", schema: "public", table: "tasks" },
          () => loadTasks())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [loadTasks]);

  const call = async (fn, body) => {
    setBusy(true);
    const { data, error } = await supabase.functions.invoke(fn, { body });
    setBusy(false);
    if (error) { alert(error.message); return false; }
    if (data?.error) { alert(data.error); return false; }
    return true;
  };

  const addTask = async () => {
    if (!title.trim()) return;
    if (await call("create-task", { title })) setTitle("");
  };

  const saveEdit = async (id) => {
    if (await call("update-task", { taskId: id, title: editText })) {
      setEditId(null);
      setEditText("");
    }
  };

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;

  return (
    <div className="shell">
      <header className="topbar">Task Web App</header>

      <div className="body">
        <nav className="sidebar">
          <button className="active">Dashboard</button>
          <button onClick={() => supabase.auth.signOut()}>Logout</button>
        </nav>

        <main className="main">
          <div className="head">
            <div>
              <h1 className="page">My Tasks</h1>
              <p className="page-sub">Manage, track and complete your tasks</p>
            </div>
          </div>

          <div className="stats">
            <div className="stat"><b>{total}</b><span>Total Tasks</span></div>
            <div className="stat"><b style={{ color: "var(--green)" }}>{completed}</b><span>Completed</span></div>
            <div className="stat"><b style={{ color: "var(--amber)" }}>{pending}</b><span>Pending</span></div>
          </div>

          <div className="addbar">
            <input type="text" value={title} maxLength={100}
                   placeholder="Enter a new task"
                   onChange={(e) => setTitle(e.target.value)}
                   onKeyDown={(e) => { if (e.key === "Enter") addTask(); }} />
            <button className="btn" onClick={addTask} disabled={busy}>+ Add Task</button>
          </div>

          {tasks.length === 0 && (
            <p className="empty">No tasks yet. Add your first one above.</p>
          )}

          {tasks.map((task) => (
            <div className="row" key={task.id}>
              <input type="checkbox" checked={task.completed}
                     aria-label="Toggle task"
                     onChange={() => call("toggle-task", { taskId: task.id })} />

              {editId === task.id ? (
                <>
                  <input type="text" value={editText} autoFocus maxLength={100}
                         onChange={(e) => setEditText(e.target.value)}
                         onKeyDown={(e) => { if (e.key === "Enter") saveEdit(task.id); }} />
                  <button className="btn" onClick={() => saveEdit(task.id)} disabled={busy}>Save</button>
                  <button className="btn ghost" onClick={() => setEditId(null)}>Cancel</button>
                </>
              ) : (
                <>
                  <span className={task.completed ? "title done" : "title"}>{task.title}</span>
                  <button className="icon" aria-label="Edit task"
                          onClick={() => { setEditId(task.id); setEditText(task.title); }}>
                    <Pencil />
                  </button>
                  <button className="icon" aria-label="Delete task"
                          onClick={() => call("delete-task", { taskId: task.id })}>
                    <Trash />
                  </button>
                </>
              )}
            </div>
          ))}

          <p style={{ marginTop: 24, fontSize: 13, color: "var(--muted)" }}>
            Signed in as {user.email}
          </p>
        </main>
      </div>

      <nav className="bottomnav">
        <button>Home</button>
        <button onClick={() => document.querySelector(".addbar input")?.focus()}>Add</button>
        <button onClick={() => supabase.auth.signOut()}>Logout</button>
      </nav>
    </div>
  );
}
