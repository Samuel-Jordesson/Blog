import express from "express";
import { prisma } from "./lib/prisma.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.sendFile(process.cwd() + "/index.html");
});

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