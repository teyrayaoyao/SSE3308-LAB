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
  user: sv(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  out: sv(<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5M21 12H9" /></>),
  search: sv(<><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></>, 17),
  pencil: sv(<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z" /></>, 17),
  trash: sv(<><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /></>, 17),
  cal: sv(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></>, 16),
};

const todayStr = () => new Date().toLocaleDateString("en-CA");

const diffDays = (d) => {
  if (!d) return null;
  const a = new Date(d + "T00:00:00");
  const b = new Date(todayStr() + "T00:00:00");
  return Math.round((a - b) / 86400000);
};

const urgency = (d) => {
  const n = diffDays(d);
  if (n === null) return { cls: "none", text: "No due date" };
  if (n < 0) return { cls: "overdue", text: n === -1 ? "1 day late" : `${-n} days late` };
  if (n === 0) return { cls: "today", text: "Due today" };
  if (n === 1) return { cls: "today", text: "Due tomorrow" };
  if (n <= 7) return { cls: "soon", text: `In ${n} days` };
  return { cls: "later", text: new Date(d + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short" }) };
};

export default function Dashboard({ user }) {
  const [page, setPage] = useState("dashboard");
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editDue, setEditDue] = useState("");
  const [busy, setBusy] = useState(false);

  const loadTasks = useCallback(async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });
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
    if (await call("create-task", { title, dueDate: due || null })) {
      setTitle(""); setDue("");
    }
  };

  const startEdit = (t) => { setEditId(t.id); setEditText(t.title); setEditDue(t.due_date || ""); };

  const saveEdit = async (id) => {
    if (await call("update-task", { taskId: id, title: editText, dueDate: editDue || null })) {
      setEditId(null); setEditText(""); setEditDue("");
    }
  };

  const logout = () => supabase.auth.signOut();

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const overdue = tasks.filter((t) => !t.completed && diffDays(t.due_date) < 0).length;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  const name = user.user_metadata?.full_name || user.email.split("@")[0];
  const initials = name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  const byUrgency = (a, b) => {
    const da = diffDays(a.due_date), db = diffDays(b.due_date);
    if (da === null && db === null) return 0;
    if (da === null) return 1;
    if (db === null) return -1;
    return da - db;
  };

  const match = (t) => t.title.toLowerCase().includes(query.toLowerCase());
  const urgent = tasks.filter((t) => !t.completed && match(t)).sort(byUrgency);
  const record = tasks.filter(match).filter((t) =>
    filter === "all" ? true : filter === "done" ? t.completed : !t.completed
  );

  const TaskRow = ({ task, showDate = true }) => {
    const u = urgency(task.due_date);
    return (
      <li className="row" key={task.id}>
        <input type="checkbox" className="check" checked={task.completed}
               aria-label="Toggle task"
               onChange={() => call("toggle-task", { taskId: task.id })} />

        {editId === task.id ? (
          <>
            <input type="text" value={editText} autoFocus maxLength={100}
                   onChange={(e) => setEditText(e.target.value)}
                   onKeyDown={(e) => { if (e.key === "Enter") saveEdit(task.id); }} />
            <input type="date" className="datefield" value={editDue}
                   onChange={(e) => setEditDue(e.target.value)} />
            <button className="btn sm" onClick={() => saveEdit(task.id)} disabled={busy}>Save</button>
            <button className="btn sm ghost" onClick={() => setEditId(null)}>Cancel</button>
          </>
        ) : (
          <>
            <span className={task.completed ? "title done" : "title"}>{task.title}</span>
            {showDate && !task.completed && <span className={`pill ${u.cls}`}>{u.text}</span>}
            {task.completed && <span className="pill done">Completed</span>}
            <button className="icon" aria-label="Edit task" onClick={() => startEdit(task)}>{I.pencil}</button>
            <button className="icon danger" aria-label="Delete task"
                    onClick={() => call("delete-task", { taskId: task.id })}>{I.trash}</button>
          </>
        )}
      </li>
    );
  };

  const navBtn = (id, icon, label) => (
    <button className={page === id ? "active" : ""} title={label} onClick={() => setPage(id)}>{icon}</button>
  );

  return (
    <div className="app">
      <aside className="rail">
        <div className="logo">{I.check}</div>
        {navBtn("dashboard", I.home, "Dashboard")}
        {navBtn("tasks", I.list, "All tasks")}
        {navBtn("profile", I.user, "Profile")}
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
            <div className="who"><b>{name}</b><span>Student</span></div>
          </div>
        </div>

        {page === "dashboard" && (
          <>
            <div className="welcome">
              <h1>Welcome back, {name} 👋</h1>
              <p>{overdue > 0
                ? `${overdue} task${overdue > 1 ? "s" : ""} past the due date.`
                : "Here's what needs doing, most urgent first."}</p>
            </div>

            <div className="statrow">
              <div className="stat"><div className="n"><i className="dot" style={{ background: "var(--rose)" }} />{total}</div><span>Total Tasks</span></div>
              <div className="stat"><div className="n"><i className="dot" style={{ background: "var(--mint)" }} />{completed}</div><span>Completed</span></div>
              <div className="stat"><div className="n"><i className="dot" style={{ background: "var(--butter)" }} />{pending}</div><span>Pending</span></div>
            </div>

            <div className="grid">
              <section className="card">
                <div className="cardhead">
                  <div>
                    <h2>To do</h2>
                    <p>Sorted by urgency — overdue first</p>
                  </div>
                </div>

                <div className="addbar">
                  <input type="text" value={title} maxLength={100}
                         placeholder="What needs doing?"
                         onChange={(e) => setTitle(e.target.value)}
                         onKeyDown={(e) => { if (e.key === "Enter") addTask(); }} />
                  <input type="date" className="datefield" value={due}
                         onChange={(e) => setDue(e.target.value)} />
                  <button className="btn" onClick={addTask} disabled={busy}>+ Add</button>
                </div>

                {urgent.length === 0 ? (
                  <div className="empty">
                    <div className="big">🌷</div>
                    <p>{query ? "No pending tasks match that search." : "All caught up — nothing pending."}</p>
                  </div>
                ) : (
                  <ul className="tasklist">{urgent.map((t) => <TaskRow key={t.id} task={t} />)}</ul>
                )}
              </section>

              <aside className="card">
                <div className="cardhead">
                  <div><h2>Progress</h2><p>How far you've got</p></div>
                </div>
                <div className="ring" style={{ "--p": percent }}><i>{percent}%</i></div>
                <div className="legend">
                  <div><i className="dot" style={{ background: "var(--mint)" }} /> Completed <b>{completed}</b></div>
                  <div><i className="dot" style={{ background: "var(--butter)" }} /> Pending <b>{pending}</b></div>
                  <div><i className="dot" style={{ background: "var(--rose)" }} /> Overdue <b>{overdue}</b></div>
                </div>
              </aside>
            </div>
          </>
        )}

        {page === "tasks" && (
          <>
            <div className="welcome">
              <h1>All tasks</h1>
              <p>Every task you've created, including completed ones.</p>
            </div>

            <section className="card">
              <div className="cardhead">
                <div><h2>Task record</h2><p>Newest first</p></div>
              </div>

              <div className="chips">
                <button className={filter === "all" ? "chip active" : "chip"} onClick={() => setFilter("all")}>All ({total})</button>
                <button className={filter === "pending" ? "chip active" : "chip"} onClick={() => setFilter("pending")}>Pending ({pending})</button>
                <button className={filter === "done" ? "chip active" : "chip"} onClick={() => setFilter("done")}>Completed ({completed})</button>
              </div>

              {record.length === 0 ? (
                <div className="empty"><div className="big">📋</div><p>Nothing to show here.</p></div>
              ) : (
                <ul className="tasklist">{record.map((t) => <TaskRow key={t.id} task={t} />)}</ul>
              )}
            </section>
          </>
        )}

        {page === "profile" && (
          <>
            <div className="welcome">
              <h1>Profile</h1>
              <p>Your account and activity.</p>
            </div>

            <section className="card profilecard">
              <div className="bigavatar">{initials}</div>
              <h2 className="pname">{name}</h2>
              <p className="pmail">{user.email}</p>

              <div className="meta">
                <div><span>Member since</span><b>{new Date(user.created_at).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}</b></div>
                <div><span>Total tasks</span><b>{total}</b></div>
                <div><span>Completed</span><b>{completed}</b></div>
                <div><span>Pending</span><b>{pending}</b></div>
                <div><span>Overdue</span><b>{overdue}</b></div>
                <div><span>Completion rate</span><b>{percent}%</b></div>
              </div>

              <button className="btn" style={{ marginTop: 22 }} onClick={logout}>Logout</button>
            </section>
          </>
        )}

        <p className="footnote">Signed in as {user.email}</p>
      </div>

      <nav className="bottomnav">
        <button className={page === "dashboard" ? "active" : ""} onClick={() => setPage("dashboard")}>{I.home}Home</button>
        <button className={page === "tasks" ? "active" : ""} onClick={() => setPage("tasks")}>{I.list}Tasks</button>
        <button className={page === "profile" ? "active" : ""} onClick={() => setPage("profile")}>{I.user}Profile</button>
      </nav>
    </div>
  );
}