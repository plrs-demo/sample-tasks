import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import { createTaskStore } from "./tasks.js"

const port = Number(process.env.PORT ?? 3000)
const store = createTaskStore()

function sendJson(response, status, body) {
  response.writeHead(status, { "content-type": "application/json" })
  response.end(JSON.stringify(body))
}

async function readJson(request) {
  let raw = ""
  for await (const chunk of request) raw += chunk
  return raw === "" ? {} : JSON.parse(raw)
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`)
  const idMatch = url.pathname.match(/^\/api\/tasks\/(\d+)$/)

  try {
    if (request.method === "GET" && url.pathname === "/") {
      const html = await readFile(new URL("./public/index.html", import.meta.url))
      response.writeHead(200, { "content-type": "text/html; charset=utf-8" })
      return response.end(html)
    }
    if (request.method === "GET" && url.pathname === "/api/tasks") {
      return sendJson(response, 200, store.list())
    }
    if (request.method === "POST" && url.pathname === "/api/tasks") {
      const result = store.add((await readJson(request)).title)
      return result.ok ? sendJson(response, 201, result.task) : sendJson(response, 400, { error: result.error })
    }
    if (request.method === "PATCH" && idMatch) {
      const result = store.toggle(Number(idMatch[1]))
      return result.ok ? sendJson(response, 200, result.task) : sendJson(response, 404, { error: result.error })
    }
    if (request.method === "DELETE" && idMatch) {
      const result = store.remove(Number(idMatch[1]))
      return result.ok ? (response.writeHead(204), response.end()) : sendJson(response, 404, { error: result.error })
    }
    sendJson(response, 404, { error: "Not found." })
  } catch {
    sendJson(response, 400, { error: "Invalid request." })
  }
})

server.listen(port, () => {
  console.log(`Sample Tasks is running at http://localhost:${port}`)
})
