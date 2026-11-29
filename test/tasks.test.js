import { test } from "node:test"
import assert from "node:assert/strict"
import { createTaskStore } from "../tasks.js"

test("adds a task with a trimmed title", () => {
  const store = createTaskStore()
  const result = store.add("  Buy milk  ")
  assert.deepEqual(result, { ok: true, task: { id: 1, title: "Buy milk", done: false } })
  assert.deepEqual(store.list(), [{ id: 1, title: "Buy milk", done: false }])
})

test("rejects an empty title", () => {
  const store = createTaskStore()
  assert.deepEqual(store.add("   "), { ok: false, error: "Title is required." })
  assert.deepEqual(store.list(), [])
})

test("toggles and removes a task", () => {
  const store = createTaskStore()
  store.add("Write tests")
  assert.equal(store.toggle(1).task.done, true)
  assert.equal(store.toggle(1).task.done, false)
  assert.deepEqual(store.remove(1), { ok: true })
  assert.deepEqual(store.remove(1), { ok: false, error: "Task not found." })
})
