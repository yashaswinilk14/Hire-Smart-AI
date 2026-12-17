
import { NextResponse } from "next/server";

const demoQuestions = {
  "Frontend Developer": [
    "What is HTML and why is it used?",
    "Explain the difference between let, const and var.",
    "What is React and what are its advantages?",
    "Explain the use of the useState hook.",
    "What is the difference between CSS Flexbox and Grid?"
  ],
  "Backend Developer": [
    "What is backend development?",
    "Explain the difference between SQL and NoSQL.",
    "What is a REST API?",
    "What is authentication?",
    "How does a server handle a client request?"
  ],
  "Full Stack Developer": [
    "What is full stack development?",
    "Explain frontend and backend development.",
    "What is the purpose of a database?",
    "What is API integration?",
    "How does React communicate with a backend?"
  ],
  "Java Developer": [
    "What are the main features of Java?",
    "Explain the four pillars of OOP.",
    "What is method overloading?",
    "Explain exception handling in Java.",
    "Differentiate ArrayList and LinkedList."
  ],
  "Python Developer": [
    "What are the main features of Python?",
    "Explain lists and tuples.",
    "What is a dictionary in Python?",
    "What are Python functions?",
    "Explain object-oriented programming in Python."
  ]
};

export async function POST(request) {
  try {
    const { role, level } = await request.json();

    if (!role || !level) {
      return NextResponse.json(
        { error: "Role and experience level are required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      try {
        const response = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Generate exactly 5 useful interview questions for a ${level} level ${role} candidate. Return only a numbered list.`
                    }
                  ]
                }
              ]
            }),
            signal: AbortSignal.timeout(20000)
          }
        );

        const data = await response.json();

        if (response.ok) {
          const questions = data.candidates?.[0]?.content?.parts
            ?.map(part => part.text || "")
            .join("\n");

          if (questions) {
            return NextResponse.json({
              questions,
              demoMode: false
            });
          }
        }

        console.error("Gemini API error:", data);
      } catch (apiError) {
        console.error("Gemini connection error:", apiError.message);
      }
    }

    return NextResponse.json({
      questions: (
        demoQuestions[role] || demoQuestions["Frontend Developer"]
      ).map((question, index) => `${index + 1}. ${question}`).join("\n"),
      demoMode: true,
      message: "Showing sample questions because Gemini is temporarily unavailable."
    });

  } catch (error) {
    console.error("Server error:", error);

    return NextResponse.json(
      { error: "Unable to process your request." },
      { status: 500 }
    );
  }
}
