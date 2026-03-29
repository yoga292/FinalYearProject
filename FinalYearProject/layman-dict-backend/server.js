import express from "express";
import cors from "cors";
import fs from "fs";

const app = express();
const PORT = 8080;

app.use(cors());

const terms = JSON.parse(fs.readFileSync("./terms.json", "utf-8"));

// API route
app.get("/api/layman", (req, res) => {
  const term = (req.query.term || "").toLowerCase();

  const match = terms.find((t) => t.term.toLowerCase() === term);

  if (match) {
    res.json({
      term: match.term,
      definition: match.definition,
      found: true,
      source: "JSON",
    });
  } else {
    res.json({
      found: false,
      suggestions: terms
        .map((t) => t.term)
        .filter((t) => t.startsWith(term.slice(0, 2))) // simple suggestion
        .slice(0, 5),
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});