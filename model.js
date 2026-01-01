const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());

const USERS_FILE = path.join(__dirname, "users.json");

function readUsers() {
  try {
    const data = fs.readFileSync(USERS_FILE, "utf-8");
    if (!data.trim()) return [];
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// Q1
app.post("/user", (req, res) => {
  const users = readUsers();
  const { name, age, email } = req.body;

  if (!name || age == null || !email)
    return res.status(400).json({ message: "name, age, email required" });

  const exists = users.find((u) => u.email === email);
  if (exists)
    return res.status(400).json({ message: "Email already exists" });

  const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;

  const newUser = { id: newId, name, age, email };
  users.push(newUser);
  writeUsers(users);

  res.status(201).json({ message: "User added", user: newUser });
});

// Q2
app.patch("/user/:id", (req, res) => {
  const users = readUsers();
  const id = parseInt(req.params.id);
  const { name, age, email } = req.body;

  const index = users.findIndex((u) => u.id === id);
  if (index === -1)
    return res.status(404).json({ message: "User ID not found" });

  if (name !== undefined) users[index].name = name;
  if (age !== undefined) users[index].age = age;
  if (email !== undefined) users[index].email = email;

  writeUsers(users);

  res.json({ message: "User updated", user: users[index] });
});

//Q3
app.delete("/user/:id", (req, res) => {
  const users = readUsers();

  const id = parseInt(req.params.id || req.body.id);

  if (isNaN(id))
    return res.status(400).json({ message: "User ID required" });

  const index = users.findIndex((u) => u.id === id);
  if (index === -1)
    return res.status(404).json({ message: "User ID not found" });

  users.splice(index, 1);
  writeUsers(users);

  res.json({ message: "User deleted" });
});

// Q4
app.get("/user/getByName", (req, res) => {
  const users = readUsers();
  const { name } = req.query;

  if (!name)
    return res.status(400).json({ message: "name query required" });

  const user = users.find((u) => u.name === name);

  if (!user)
    return res.status(404).json({ message: "User name not found" });

  res.json(user);
});

// Q5
app.get("/user", (req, res) => {
  const users = readUsers();
  res.json(users);
});

// Q6
app.get("/user/filter", (req, res) => {
  const users = readUsers();
  const minAge = parseInt(req.query.minAge);

  if (isNaN(minAge))
    return res.status(400).json({ message: "minAge must be number" });

  const filtered = users.filter((u) => u.age >= minAge);

  if (filtered.length === 0)
    return res.status(404).json({ message: "no user found" });

  res.json(filtered);
});

// Q7
app.get("/user/:id", (req, res) => {
  const users = readUsers();
  const id = parseInt(req.params.id);

  const user = users.find((u) => u.id === id);

  if (!user)
    return res.status(404).json({ message: "User ID not found" });

  res.json(user);
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
