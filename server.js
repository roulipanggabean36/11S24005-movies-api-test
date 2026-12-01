const http = require("http");
const crypto = require("crypto");

let movies = [];

const send = (res, code, data) => {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
};

http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const parts = req.url.split("?")[0].split("/").filter(Boolean);
    if (parts[0] !== "api" || parts[1] !== "movies") {
      return send(res, 404, { error: { code: "not_found", message: "Route not found" } });
    }
    const id = parts[2];
    let data = {};
    try { data = body ? JSON.parse(body) : {}; }
    catch (e) { return send(res, 400, { error: "Invalid JSON" }); }

    const idx = id ? movies.findIndex((m) => m.id === id) : -1;

    if (req.method === "POST" && !id) {
      const m = { ...data, id: crypto.randomBytes(10).toString("hex") };
      movies.push(m);
      return send(res, 200, m);
    }
    if (req.method === "GET" && !id) return send(res, 200, movies);
    if (id && idx === -1) {
      return send(res, 404, { error: { code: "not_found", message: "Requested resource with identifier " + id + " is not found." } });
    }
    if (req.method === "GET") return send(res, 200, movies[idx]);
    if (req.method === "PUT") { movies[idx] = { ...data, id }; return send(res, 200, movies[idx]); }
    if (req.method === "DELETE") { movies.splice(idx, 1); return send(res, 200, { success: true }); }
    send(res, 405, { error: "Method not allowed" });
  });
}).listen(3000, () => console.log("Mock Movies API jalan di http://localhost:3000"));