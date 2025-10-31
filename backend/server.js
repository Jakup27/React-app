const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");

const app = express();

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

const SECRET = "TAJNY_KLUCZ";

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === "admin" && password === "1234") {
    const token = jwt.sign({ user: username }, SECRET, { expiresIn: "1h" });

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax"
    });

    return res.json({ message: "Zalogowano!" });
  }

  res.status(401).json({ message: "Niepoprawne dane logowania" });
});

function verify(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.status(401).send("Brak tokenu");

  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.status(403).send("Zły token");
    req.user = user;
    next();
  });
}

app.get("/secret", verify, (req, res) => {
  res.json({ message: `Witaj, ${req.user.user}! Masz dostęp!`, user: req.user });
});

app.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Wylogowano" });
});

app.listen(4000, () => console.log("Backend działa pod http://localhost:4000"));
