
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { role, level, answerText } = await request.json();

    if (!answerText || !answerText.trim()) {
      return NextResponse.json(
        { error: "Please submit your answers." },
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
              contents: [{
                parts: [{
                  text: `Act as an interview coach. Evaluate these answers for a ${level} ${role} candidate. Give constructive feedback, mention strengths, areas to improve, and specific suggestions. Do not invent a numerical score.\n\n${answerText}`
                }]
              }]
            }),
            signal: AbortSignal.timeout(20000)
          }
        );

        const data = await response.json();

        if (response.ok) {
          const feedback = data.candidates?.[0]?.content?.parts
            ?.map(part => part.text || "")
            .join("\n");

          if (feedback) {
            return NextResponse.json({
              feedback,
              demoMode: false
            });
          }
        }

        console.error("Gemini evaluation error:", data);
      } catch (apiError) {
        console.error("Evaluation connection error:", apiError.message);
      }
    }

    return NextResponse.json({
      feedback:
        "Your answers have been submitted!\n\nStrengths:\nYou have made an effort to answer the interview questions.\n\nAreas to improve:\n- Explain concepts clearly.\n- Include relevant examples.\n- Use technical terminology correctly.\n- Structure answers with an introduction and conclusion.\n\nSuggestion:\nReview the topics related to your selected job role and practise explaining them in your own words.\n\nNote: This is general demo feedback, not an AI-generated evaluation.",
      demoMode: true
    });

  } catch (error) {
    console.error("Evaluation server error:", error);

    return NextResponse.json(
      { error: "Unable to evaluate your answers." },
      { status: 500 }
    );
  }
}
