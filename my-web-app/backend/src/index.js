import { drizzle } from "drizzle-orm/d1";
import { eq } from "drizzle-orm";
import { students } from "./schema.js";

export default {
  async fetch(request, env) {
    const db = drizzle(env.DB);
    const url = new URL(request.url);

    // GET: Read all students
    if (request.method === "GET") {
      const data = await db.select().from(students);
      return Response.json(data);
    }

    // POST: Add a student
    if (request.method === "POST") {
      const data = await request.json();

      if (!data.name || !data.email) {
        return Response.json(
          { error: "Name and email are required" },
          { status: 400 }
        );
      }

      await db.insert(students).values({
        name: data.name,
        email: data.email
      });

      return Response.json({ message: "Student added" }, { status: 201 });
    }

    // DELETE: Remove a student by ID
    if (request.method === "DELETE") {
      const id = Number(url.searchParams.get("id"));

      if (!Number.isInteger(id) || id < 1) {
        return Response.json(
          { error: "A valid student ID is required" },
          { status: 400 }
        );
      }

      await db.delete(students).where(eq(students.id, id));
      return Response.json({ message: "Delete request completed" });
    }

    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }
};
