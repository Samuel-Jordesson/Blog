import express from "express";
import { prisma } from "./lib/prisma.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.sendFile(process.cwd() + "/pagina/home.html");
});

app.get("/post", (req, res) => {
  res.sendFile(process.cwd() + "/pagina/post.html");
});

app.get("/post-view", (req, res) => {
  res.sendFile(process.cwd() + "/pagina/post-view.html");
});

app.get("/posts/:id", async (req, res) => {
  const { id } = req.params;

  const post = await prisma.post.findUnique({
    where: { id: Number(id) },
  });

  if (!post) {
    return res.status(404).json({ error: "Post não encontrado" });
  }

  res.json(post);
});

app.get("/posts", async (req, res) => {
  const posts = await prisma.post.findMany();
  res.json(posts);
});

app.post("/posts", async (req, res) => {
  const { titulo, conteudo, imagem } = req.body; // ← corrigido
  const post = await prisma.post.create({
    data: { titulo, conteudo, imagem },
  });
  res.json(post);
});

// Adicione também o DELETE de posts:
app.delete("/posts/:id", async (req, res) => {
  const { id } = req.params;
  await prisma.post.delete({ where: { id: Number(id) } });
  res.json({ message: "Post deleted" });
});

// E aumente o limite do JSON para imagens base64:
app.use(express.json({ limit: "5000mb" }));

app.get("/users", async (req, res) => {
  const users = await prisma.user.findMany();
  res.json(users);
});

app.post("/users", async (req, res) => {
  const { name, numero, email, senha } = req.body;
    const user = await prisma.user.create({
    data: { name, numero, email, senha},
  });
  res.json(user);
});

app.delete("/users/:id", async (req, res) => {
  const { id } = req.params;
  await prisma.user.delete({
    where: { id: Number(id) },
  });
  res.json({ message: "User deleted" });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});