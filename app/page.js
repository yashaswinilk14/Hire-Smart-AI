
"use client";

import { useState } from "react";

export default function Home() {
  const [role, setRole] = useState("Frontend Developer");
  const [level, setLevel] = useState("Beginner");
  const [questions, setQuestions] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateQuestions() {
    setLoading(true);
    setError("");
    setQuestions("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, level }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setQuestions(data.questions);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="border-b border-slate-800 px-8 py-5">
        <h1 className="text-2xl font-bold text-cyan-400">HireSmart AI</h1>
      </nav>

      <section className="mx-auto max-w-4xl px-6 py-14">
        <h2 className="text-4xl font-bold">
          Prepare smarter. <span className="text-cyan-400">Interview better.</span>
        </h2>
        <p className="mt-4 text-slate-400">
          Generate personalized interview questions using AI.
        </p>

        <div className="mt-8 grid gap-5 rounded-2xl bg-slate-900 p-8 md:grid-cols-2">
          <div>
            <label className="mb-2 block">Job Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg bg-slate-800 p-3"
            >
              <option>Frontend Developer</option>
              <option>Backend Developer</option>
              <option>Full Stack Developer</option>
              <option>Java Developer</option>
              <option>Python Developer</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block">Experience Level</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full rounded-lg bg-slate-800 p-3"
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>

          <button
            onClick={generateQuestions}
            disabled={loading}
            className="rounded-lg bg-cyan-500 p-3 font-bold text-slate-950 disabled:opacity-50 md:col-span-2"
          >
            {loading ? "Generating..." : "Generate AI Questions"}
          </button>
        </div>

        {error && <p className="mt-5 text-red-400">{error}</p>}

        {questions && (
          <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-900 p-8">
            <h3 className="mb-4 text-2xl font-bold text-cyan-400">
              Your AI Interview Questions
            </h3>
            <pre className="whitespace-pre-wrap font-sans leading-8 text-slate-200">
              {questions}
            </pre>
          </div>
        )}
      </section>
    </main>
  );
}
