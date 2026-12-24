import { useEffect, useState } from "react";

function App() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState("");
  const [editingId, setEditingId] = useState(null);

  async function loadStudents() {
    const response = await fetch("/api/students");
    const data = await response.json();
    setStudents(data);
  }

  function clearForm() {
    setName("");
    setEmail("");
    setCourse("");
    setEditingId(null);
  }

  async function addStudent(event) {
    event.preventDefault();

    const response = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, course })
    });

    if (!response.ok) {
      alert("Could not add student");
      return;
    }

    clearForm();
    await loadStudents();
  }

  async function updateStudent(event) {
    event.preventDefault();

    const response = await fetch(`/api/students?id=${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, course })
    });

    if (!response.ok) {
      alert("Could not update student");
      return;
    }

    clearForm();
    await loadStudents();
  }

  function startEditing(student) {
    setEditingId(student.id);
    setName(student.name);
    setEmail(student.email);
    setCourse(student.course ?? "");
  }

  async function deleteStudent(id) {
    const response = await fetch(`/api/students?id=${id}`, {
      method: "DELETE"
    });

    if (response.ok && id === editingId) {
      clearForm();
    }

    await loadStudents();
  }

  useEffect(() => {
    queueMicrotask(loadStudents);
  }, []);

  return (
    <main className="app-shell">
      <section className="page-header">
        <span className="eyebrow">Student portal</span>
        <h1>Student Registration</h1>
        <p>Add students and manage their details in one place.</p>
      </section>

      <div className="content-grid">
        <section className="card form-card" aria-labelledby="registration-heading">
          <div className="card-heading">
            <span className="heading-icon" aria-hidden="true">+</span>
            <div>
              <h2 id="registration-heading">Register a student</h2>
              <p>Enter the student&apos;s contact details below.</p>
            </div>
          </div>

          <form onSubmit={editingId === null ? addStudent : updateStudent}>
            <div className="field-group">
              <label htmlFor="student-name">Name</label>
              <input
                id="student-name"
                name="name"
                placeholder="e.g. Jordan Lee"
                value={name}
                onChange={event => setName(event.target.value)}
                autoComplete="name"
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="student-email">Email</label>
              <input
                id="student-email"
                name="email"
                type="email"
                placeholder="jordan@example.com"
                value={email}
                onChange={event => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="student-course">Course</label>
              <input
                id="student-course"
                name="course"
                placeholder="e.g. Computer Science"
                value={course}
                onChange={event => setCourse(event.target.value)}
                required
              />
            </div>

            <div className="form-actions">
              <button className="add-button" type="submit">
                {editingId === null && <span aria-hidden="true">+</span>}
                {editingId === null ? "Add Student" : "Save Changes"}
              </button>
              {editingId !== null && (
                <button
                  className="cancel-button"
                  type="button"
                  onClick={clearForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="card list-card" aria-labelledby="student-list-heading">
          <div className="list-heading">
            <div>
              <h2 id="student-list-heading">Student List</h2>
              <p>All registered students</p>
            </div>
            <span className="student-count">
              {students.length} {students.length === 1 ? "student" : "students"}
            </span>
          </div>

          {students.length === 0 ? (
            <div className="empty-state">
              <span aria-hidden="true">◎</span>
              <h3>No students yet</h3>
              <p>Registered students will appear here.</p>
            </div>
          ) : (
            <ul className="student-list">
              {students.map(student => (
                <li key={student.id} className="student-row">
                  <span className="avatar" aria-hidden="true">
                    {student.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="student-details">
                    <strong>{student.name}</strong>
                    <span>{student.email}</span>
                    <span>{student.course?.trim() || "No course"}</span>
                  </div>
                  <div className="student-actions">
                    <button
                      className="edit-button"
                      type="button"
                      onClick={() => startEditing(student)}
                      aria-label={`Edit ${student.name}`}
                    >
                      Edit
                    </button>
                    <button
                      className="delete-button"
                      type="button"
                      onClick={() => deleteStudent(student.id)}
                      aria-label={`Delete ${student.name}`}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

export default App;
