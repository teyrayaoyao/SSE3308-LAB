import { useState, useEffect, useCallback } from "react";
import { supabase } from "../supabase";

const sv = (p, w = 18) => (
  <svg width={w} height={w} viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{p}</svg>
);

const I = {
  check: sv(<path d="M20 6L9 17l-5-5" />, 20),
  home: sv(<><path d="M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></>),
  list: sv(<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />),
  chart: sv(<><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 5-6" /></>),
  out: sv(<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5M21 12H9" /></>),
  search: sv(<><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></>, 17),
  pencil: sv(<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z" /></>, 17),
  trash: sv(<><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /></>, 17),
};

export default function Dashboard({ user }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [query, setQuery] = useState("");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [busy, setBusy] = useState(false);

  const loadTasks = useCallback(async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) { console.error("Task load error:", error); return; }
    setTasks(data ?? []);
  }, []);

  useEffect(() => {
    loadTasks();
    const channel = supabase
      .channel("tasks-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => loadTasks())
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
      setEditId(null); setEditText("");
    }
  };

  const logout = () => supabase.auth.signOut();

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  const name = user.user_metadata?.full_name || user.email.split("@")[0];
  const initials = name.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
  const shown = tasks.filter((t) => t.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="app">
      <aside className="rail">
        <div className="logo">{I.check}</div>
        <button className="active" title="Dashboard">{I.home}</button>
        <div className="spacer" />
        <button title="Logout" onClick={logout}>{I.out}</button>
      </aside>

      <div className="content">
        <div className="topbar">
          <div className="search">
            {I.search}
            <input type="text" value={query} placeholder="Search tasks..."
                   onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="userchip">
            <div className="avatar">{initials}</div>
            <div className="who">
              <b>{name}</b>
              <span>Student</span>
            </div>
          </div>
        </div>

        <div className="welcome">
          <h1>Welcome back, {name} 👋</h1>
          <p>Here's where your tasks stand today.</p>
        </div>

        <div className="statrow">
          <div className="stat">
            <div className="n"><i className="dot" style={{ background: "var(--pink)" }} />{total}</div>
            <span>Total Tasks</span>
          </div>
          <div className="stat">
            <div className="n"><i className="dot" style={{ background: "var(--mint)" }} />{completed}</div>
            <span>Completed</span>
          </div>
          <div className="stat">
            <div className="n"><i className="dot" style={{ background: "var(--amber)" }} />{pending}</div>
            <span>Pending</span>
          </div>
        </div>

        <div className="grid">
          <section className="card">
            <div className="cardhead">
              <div>
                <h2>My Tasks</h2>
                <p>Manage, track and complete your tasks</p>
              </div>
            </div>

            <div className="addbar">
              <input type="text" value={title} maxLength={100}
                     placeholder="What needs doing?"
                     onChange={(e) => setTitle(e.target.value)}
                     onKeyDown={(e) => { if (e.key === "Enter") addTask(); }} />
              <button className="btn" onClick={addTask} disabled={busy}>+ Add Task</button>
            </div>

            {shown.length === 0 ? (
              <div className="empty">
                <div className="big">🌸</div>
                <p>{query ? "No tasks match that search." : "Nothing here yet — add your first task above."}</p>
              </div>
            ) : (
              <ul className="tasklist">
                {shown.map((task) => (
                  <li className="row" key={task.id}>
                    <input type="checkbox" className="check" checked={task.completed}
                           aria-label="Toggle task"
                           onChange={() => call("toggle-task", { taskId: task.id })} />

                    {editId === task.id ? (
                      <>
                        <input type="text" value={editText} autoFocus maxLength={100}
                               onChange={(e) => setEditText(e.target.value)}
                               onKeyDown={(e) => { if (e.key === "Enter") saveEdit(task.id); }} />
                        <button className="btn sm" onClick={() => saveEdit(task.id)} disabled={busy}>Save</button>
                        <button className="btn sm ghost" onClick={() => setEditId(null)}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <span className={task.completed ? "title done" : "title"}>{task.title}</span>
                        <span className={task.completed ? "pill done" : "pill pending"}>
                          {task.completed ? "Completed" : "Pending"}
                        </span>
                        <button className="icon" aria-label="Edit task"
                                onClick={() => { setEditId(task.id); setEditText(task.title); }}>
                          {I.pencil}
                        </button>
                        <button className="icon danger" aria-label="Delete task"
                                onClick={() => call("delete-task", { taskId: task.id })}>
                          {I.trash}
                        </button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <aside className="card">
            <div className="cardhead">
              <div>
                <h2>Progress</h2>
                <p>How far you've got</p>
              </div>
            </div>

            <div className="ring" style={{ "--p": percent }}>
              <i>{percent}%</i>
            </div>

            <div className="legend">
              <div><i className="dot" style={{ background: "var(--mint)" }} /> Completed <b>{completed}</b></div>
              <div><i className="dot" style={{ background: "var(--amber)" }} /> Pending <b>{pending}</b></div>
              <div><i className="dot" style={{ background: "var(--pink)" }} /> Total <b>{total}</b></div>
            </div>
          </aside>
        </div>

        <p className="footnote">Signed in as {user.email}</p>
      </div>

      <nav className="bottomnav">
        <button className="active">{I.home}Home</button>
        <button onClick={() => document.querySelector(".addbar input")?.focus()}>{I.list}Add</button>
        <button onClick={logout}>{I.out}Logout</button>
      </nav>
    </div>
  );
}