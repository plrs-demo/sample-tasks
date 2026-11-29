// In-memory task store. Data resets when the server restarts.
export function createTaskStore() {
  const tasks = []
  let nextId = 1

  return {
    list() {
      return tasks.map((task) => ({ ...task }))
    },
    add(title) {
      const trimmed = String(title ?? "").trim()
      if (trimmed === "") return { ok: false, error: "Title is required." }
      const task = { id: nextId++, title: trimmed, done: false }
      tasks.push(task)
      return { ok: true, task: { ...task } }
    },
    toggle(id) {
      const task = tasks.find((candidate) => candidate.id === id)
      if (task === undefined) return { ok: false, error: "Task not found." }
      task.done = !task.done
      return { ok: true, task: { ...task } }
    },
    remove(id) {
      const index = tasks.findIndex((candidate) => candidate.id === id)
      if (index === -1) return { ok: false, error: "Task not found." }
      tasks.splice(index, 1)
      return { ok: true }
    },
  }
}
