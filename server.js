import express from "express";
import { prisma } from "./lib/prisma.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || "default-secret-key";

app.use(express.json({ limit: "5000mb" }));

// ── MIDDLEWARE ──
function autenticar(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: "Token não fornecido" });
  const token = auth.split(" ")[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Token inválido ou expirado" });
  }
}

// ── PÁGINAS ──
app.get("/", (req, res) => res.sendFile(process.cwd() + "/pagina/home.html"));
app.get("/post", (req, res) => res.sendFile(process.cwd() + "/pagina/post.html"));
app.get("/post-view", (req, res) => res.sendFile(process.cwd() + "/pagina/post-view.html"));
app.get("/usuarios", (req, res) => res.sendFile(process.cwd() + "/pagina/usuarios.html"));
app.get("/login", (req, res) => res.sendFile(process.cwd() + "/pagina/login.html"));

// ── AUTH ──
app.post("/auth/register", async (req, res) => {
  const { name, numero, email, senha } = req.body;
  const existe = await prisma.user.findUnique({ where: { email } });
  if (existe) return res.status(400).json({ error: "Email já cadastrado" });
  const hash = await bcrypt.hash(senha, 10);
  const user = await prisma.user.create({
    data: { name, numero, email, senha: hash },
  });
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.post("/auth/login", async (req, res) => {
  const { email, senha } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "Email ou senha incorretos" });
  const senhaCorreta = await bcrypt.compare(senha, user.senha);
  if (!senhaCorreta) return res.status(401).json({ error: "Email ou senha incorretos" });
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.get("/auth/me", autenticar, (req, res) => res.json({ user: req.user }));

// ── POSTS ──
app.get("/posts", async (req, res) => {
  const posts = await prisma.post.findMany();
  res.json(posts);
});

app.get("/posts/:id", async (req, res) => {
  const post = await prisma.post.findUnique({ where: { id: Number(req.params.id) } });
  if (!post) return res.status(404).json({ error: "Post não encontrado" });
  res.json(post);
});

app.post("/posts", autenticar, async (req, res) => {
  const { titulo, conteudo, imagem } = req.body;
  const post = await prisma.post.create({ data: { titulo, conteudo, imagem } });
  res.json(post);
});

app.delete("/posts/:id", autenticar, async (req, res) => {
  await prisma.post.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: "Post deleted" });
});

// ── USERS ──
app.get("/users", autenticar, async (req, res) => {
  const users = await prisma.user.findMany();
  res.json(users);
});

app.post("/users", async (req, res) => {
  const { name, numero, email, senha } = req.body;
  const user = await prisma.user.create({ data: { name, numero, email, senha } });
  res.json(user);
});

app.delete("/users/:id", autenticar, async (req, res) => {
  await prisma.user.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: "User deleted" });
});

app.listen(3000, () => console.log("Server is running on port 3000"));