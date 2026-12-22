import { useEffect, useState } from "react";

function App() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  async function loadStudents() {
    const response = await fetch("/api/students");
    const data = await response.json();
    setStudents(data);
  }

  async function addStudent(event) {
    event.preventDefault();

    const response = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email })
    });

    if (!response.ok) {
      alert("Could not add student");
      return;
    }

    setName("");
    setEmail("");
    await loadStudents();
  }

  async function deleteStudent(id) {
    await fetch(`/api/students?id=${id}`, {
      method: "DELETE"
    });
    await loadStudents();
  }

  useEffect(() => {
    loadStudents();
  }, []);

  return (
    <main>
      <h1>Student Management</h1>

      <form onSubmit={addStudent}>
        <input
          placeholder="Name"
          value={name}
          onChange={event => setName(event.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={event => setEmail(event.target.value)}
          required
        />
        <button type="submit">Add Student</button>
      </form>

      <h2>Student List</h2>

      {students.map(student => (
        <p key={student.id}>
          {student.name} - {student.email}
          <button onClick={() => deleteStudent(student.id)}>
            Delete
          </button>
        </p>
      ))}
    </main>
  );
}

export default App;
