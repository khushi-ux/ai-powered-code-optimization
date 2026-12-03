const { execFile, exec } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

// Maps user-facing language aliases to a canonical name
const languageMap = {
  python: "python",
  py: "python",

  javascript: "javascript",
  js: "javascript",

  java: "java",

  c: "c",

  cpp: "cpp",
  "c++": "cpp",
  cplusplus: "cpp",

  csharp: "csharp",
  cs: "csharp",

  ruby: "ruby",
  rb: "ruby",

  go: "go",

  rust: "rust",
  rs: "rust",

  php: "php",

  swift: "swift",

  typescript: "typescript",
  ts: "typescript",

  bash: "bash",
  sh: "bash",
};

const extensionMap = {
  python: "py",
  javascript: "js",
  java: "java",
  c: "c",
  cpp: "cpp",
  csharp: "cs",
  ruby: "rb",
  go: "go",
  rust: "rs",
  php: "php",
  swift: "swift",
  typescript: "ts",
  bash: "sh",
};

const TIMEOUT_MS = 30000;

function getCommand(lang, filePath) {
  const dir = path.dirname(filePath);
  const base = path.basename(filePath, path.extname(filePath));
  const exeExt = process.platform === "win32" ? ".exe" : "";
  const outPath = path.join(dir, base + exeExt);

  switch (lang) {
    case "python":
      return `python3 "${filePath}"`;
    case "javascript":
      return `node "${filePath}"`;
    case "typescript":
      return `npx ts-node "${filePath}"`;
    case "bash":
      return `bash "${filePath}"`;
    case "ruby":
      return `ruby "${filePath}"`;
    case "php":
      return `php "${filePath}"`;
    case "go":
      return `go run "${filePath}"`;
    case "rust":
      return `rustc "${filePath}" -o "${outPath}" && "${outPath}"`;
    case "c":
      return `gcc "${filePath}" -o "${outPath}" && "${outPath}"`;
    case "cpp":
      return `g++ "${filePath}" -o "${outPath}" && "${outPath}"`;
    case "java":
      return `javac "${filePath}" && java -cp "${dir}" ${base}`;
    case "swift":
      return `swift "${filePath}"`;
    case "csharp":
      return `dotnet-script "${filePath}"`;
    default:
      return null;
  }
}

async function run(code, language) {
  const inputLang = language.toLowerCase();
  const lang = languageMap[inputLang] || inputLang;
  const ext = extensionMap[lang];

  if (!ext) {
    return `Error: Unsupported language "${language}".`;
  }

  const command = getCommand(lang, "");
  if (command === null && lang !== "java") {
    return `Error: Unsupported language "${language}".`;
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "code-run-"));
  const fileName = lang === "java" ? "Main.java" : `main.${ext}`;
  const filePath = path.join(tmpDir, fileName);

  try {
    fs.writeFileSync(filePath, code);

    const cmd = getCommand(lang, filePath);
    if (!cmd) {
      return `Error: Unsupported language "${language}".`;
    }

    const output = await new Promise((resolve, reject) => {
      exec(cmd, { timeout: TIMEOUT_MS, maxBuffer: 1024 * 1024 }, (error, stdout, stderr) => {
        if (error) {
          if (error.killed) {
            return reject(new Error("Execution timed out (15s limit)."));
          }
          return reject(new Error(stderr || stdout || error.message));
        }
        resolve(stdout || stderr || "");
      });
    });

    return output;
  } catch (error) {
    console.error("Execution error:", error.message);
    return `Error: ${error.message}`;
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch (_) {
    }
  }
}

module.exports = run;
