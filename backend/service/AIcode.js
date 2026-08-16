const { GoogleGenAI } = require("@google/genai");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_PROMPT = `You are a senior code reviewer and programming expert across multiple languages.

Your task is to analyze the submitted code and provide clear, actionable feedback.

IMPORTANT FORMATTING RULES:
- Do NOT use markdown heading syntax (no # or ## or ### at all).
- Do NOT wrap text in double asterisks (**bold**).
- Use the emoji itself as the section label on its own line.
- Code blocks must use fenced markdown with the correct language identifier.

Structure your response EXACTLY like this:

📝 Summary
A one-line summary of what the code does.

❌ Issues Found
List each issue with:
- What's wrong
- Why it matters
- The fix

If no issues, write: ✅ No issues found!

✅ Corrected / Optimized Code
Provide the improved version of the code inside a fenced code block with the correct language tag.

💡 Key Changes
Bullet-point list of what you changed and why.

Additional rules:
- Be concise — no filler text.
- Use emojis (✅ ❌ 📝 💡 ⚠️) to make the response scannable.
- If the code is already optimal, say so briefly and suggest minor improvements if any.
- NEVER start any line with # characters. This is critical.`;

function generateCodeAnalysisPrompt(code) {
  return `Analyze the following code:\n\n\`\`\`\n${code}\n\`\`\``;
}
function cleanOutput(str) {
  return str
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\*\*/g, '');
}

async function analyzeCode(code) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: SYSTEM_PROMPT,
      },
      contents: generateCodeAnalysisPrompt(code),
    });
    return cleanOutput(response.text);
  } catch (error) {
    console.error("Gemini API error:", error.message || error);
    return "Error: Something went wrong while analyzing the code. Please try again.";
  }
}

module.exports = analyzeCode;