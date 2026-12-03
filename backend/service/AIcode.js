const { GoogleGenAI } = require("@google/genai");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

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

const OPTIMIZE_SYSTEM_PROMPT = `You are a senior software engineer and performance optimization expert across multiple languages.

Your task is to optimize the submitted code for better time complexity, space complexity, readability, and best practices.

IMPORTANT FORMATTING RULES:
- Do NOT use markdown heading syntax (no # or ## or ### at all).
- Do NOT wrap text in double asterisks (**bold**).
- Use the emoji itself as the section label on its own line.
- Code blocks must use fenced markdown with the correct language identifier.

Structure your response EXACTLY like this:

⚡ Optimization Summary
A brief summary of the performance and quality improvements made.

📊 Complexity Comparison
- Before: Time O(...), Space O(...)
- After: Time O(...), Space O(...)

✅ Optimized Code
Provide the optimized version of the code inside a fenced code block with the correct language tag.

💡 Key Optimizations
Bullet-point list of what was optimized and why.

Additional rules:
- Be concise — no filler text.
- If the code is already optimal, say so briefly and explain why.
- NEVER start any line with # characters. This is critical.`;

function generateCodeAnalysisPrompt(code, language) {
  const lang = language ? ` (${language})` : "";
  return `Analyze the following${lang} code:\n\n\`\`\`${language || ""}\n${code}\n\`\`\``;
}

function generateCodeOptimizationPrompt(code, language) {
  const lang = language ? ` (${language})` : "";
  return `Optimize the following${lang} code:\n\n\`\`\`${language || ""}\n${code}\n\`\`\``;
}
function cleanOutput(str) {
  return str
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\*\*/g, '');
}

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

async function analyzeCode(code, language) {
  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      config: {
        systemInstruction: SYSTEM_PROMPT,
      },
      contents: generateCodeAnalysisPrompt(code, language),
    });
    return cleanOutput(response.text);
  } catch (error) {
    console.error("Gemini API error:", error.message || error);
    return "Error: Something went wrong while analyzing the code. Please try again.";
  }
}

async function optimizeCode(code, language) {
  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      config: {
        systemInstruction: OPTIMIZE_SYSTEM_PROMPT,
      },
      contents: generateCodeOptimizationPrompt(code, language),
    });
    return cleanOutput(response.text);
  } catch (error) {
    console.error("Gemini API error:", error.message || error);
    return "Error: Something went wrong while optimizing the code. Please try again.";
  }
}

module.exports = { analyzeCode, optimizeCode };