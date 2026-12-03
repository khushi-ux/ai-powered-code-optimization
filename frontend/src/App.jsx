import React, { useState } from "react";
import Editor from "@monaco-editor/react";
import "./App.css";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function detectLanguage(code) {
  if (!code || !code.trim()) return "javascript";
  const c = code;
  if (/#include\s*<(iostream|vector|string|algorithm|bits\/stdc\+\+\.h)>|\bstd::|\bcout\s*<<|\bcin\s*>>/.test(c)) {
    return "cpp";
  }
  if (/#include\s*<(stdio\.h|stdlib\.h|string\.h)>|\bprintf\s*\(|\bscanf\s*\(/.test(c)) {
    return "c";
  }
  if (/\bpublic\s+class\b|\bSystem\.out\.print|\bpublic\s+static\s+void\s+main\b/.test(c)) {
    return "java";
  }
  if (/^\s*(def |class |from .+ import |import )|:\s*$|print\s*\(|elif\b/m.test(c) && !/[{};]/.test(c)) {
    return "python";
  }
  return "javascript";
}

function App() {
  const [code, setCode] = useState("");
  const [correctedCode, setCorrectedCode] = useState("");
  const [downloadText, setDownloadText] = useState("");
  const [loading, setLoading] = useState(false);
  const [purpose, setpurpose] = useState("Analyze Code");
  const [language, setLanguage] = useState("auto");
  const [fontSize, setFontSize] = useState(14);
  const activeLanguage =
    language === "auto" ? detectLanguage(code) : language;
  const handleAnalyzeCode = async () => {
    if (!code.trim()) {
      alert("Please enter some code first.");
      return;
    }
    setLoading(true);
    setCorrectedCode("");
    setDownloadText("");
    try {
      setpurpose("Analysis Result");
      const response = await axios.post(`${API_URL}/issue`, {
        code,
        language: activeLanguage,
      });
      setCorrectedCode(response.data);
      setDownloadText(response.data);
    } catch (error) {
      console.error("Code analysis request failed:", error);
      const message = error.response?.data?.error || error.message;
      setCorrectedCode(`Could not reach the analysis service: ${message}`);
      setDownloadText("");
    }
    setLoading(false);
  };

  const handleOptimizeCode = async () => {
    if (!code.trim()) {
      alert("Please enter some code first.");
      return;
    }
    setLoading(true);
    setCorrectedCode("");
    setDownloadText("");
    try {
      setpurpose("Optimized Code");
      const response = await axios.post(`${API_URL}/optimize`, {
        code,
        language: activeLanguage,
      });
      setCorrectedCode(response.data);
      setDownloadText(response.data);
    } catch (error) {
      console.error("Code optimization request failed:", error);
      const message = error.response?.data?.error || error.message;
      setCorrectedCode(`Could not reach the optimization service: ${message}`);
      setDownloadText("");
    }
    setLoading(false);
  };

  const handleDownloadIssues = () => {
    if (!downloadText) {
      alert("Please analyze code first.");
      return;
    }
    const element = document.createElement("a");
    const file = new Blob([downloadText], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = "code-issues.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleLanguageChange = (event) => {
    setLanguage(event.target.value);
  };

  const handleRunCode = async () => {
     try {
      setpurpose("output");
      setLoading(true);
      setCorrectedCode("");
      const response = await axios.post(`${API_URL}/run`, {
        code,
        language: activeLanguage,
      });
      console.log(response);
      setCorrectedCode(response.data);
     } catch (error) {
        alert("An error occurred while running the code.");
        setCorrectedCode(error.message);
     }
     setLoading(false);
  };

  return (
    <>
      {loading && (
        <div className="loader-overlay">
          <div className="loader-spinner"></div>
          <p className="loader-text">Processing your code...</p>
        </div>
      )}
      <div className="container">
        <nav className="navbar">
          <h1 className="navbar-title">Code Analyzer</h1>
          <div className="navbar-options">
            <select
              className="language-selector"
              value={language}
              onChange={handleLanguageChange}
              aria-label="Language"
            >
              <option value="auto">Auto Detect</option>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="c">C</option>
              <option value="cpp">C++</option>
            </select>
            <button className="navbar-button" onClick={handleRunCode}>
              Run Code
            </button>
          </div>
        </nav>
        
          <p className="description">
            Paste your code on the left and click analyze to see issues on the
            right.
          </p>
          <div className="code-container">
            <div className="code-editor">
              <div className="editor-header">
                <label className="label">
                  Your Code{" "}
                  {language === "auto" && (
                    <span className="detected-badge">
                      Auto: {activeLanguage}
                    </span>
                  )}
                </label>
                <div className="editor-toolbar">
                  <button
                    type="button"
                    className="toolbar-btn"
                    onClick={() => setFontSize((s) => Math.max(11, s - 1))}
                    title="Decrease Font Size"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    className="toolbar-btn"
                    onClick={() => setFontSize((s) => Math.min(24, s + 1))}
                    title="Increase Font Size"
                  >
                    A+
                  </button>
                </div>
              </div>
              <Editor
                height="600px"
                language={activeLanguage}
                value={code}
                onChange={(value) => setCode(value || "")}
                theme="vs-light"
                options={{
                  minimap: { enabled: true },
                  fontSize,
                  automaticLayout: true,
                  bracketPairColorization: { enabled: true },
                  autoClosingBrackets: "always",
                  autoClosingQuotes: "always",
                  suggestOnTriggerCharacters: true,
                  scrollBeyondLastLine: false,
                  smoothScrolling: true,
                  cursorBlinking: "smooth",
                  tabSize: 2,
                  padding: { top: 12 },
                }}
              />
            </div>
            <div className="issues">
              <label className="label">{purpose}</label>
              <textarea
                className="textarea"
                value={correctedCode}
                readOnly
                placeholder="Corrected code will appear here"
              />
            </div>
          </div>
          <div className="button-row">
            <button className="analyze-button" onClick={handleAnalyzeCode}>
              Analyze Code
            </button>
            <button className="optimize-button" onClick={handleOptimizeCode}>
              Optimize Code
            </button>
            <button
              className="download-button"
              onClick={handleDownloadIssues}
              disabled={!downloadText}
            >
              Download Report
            </button>
          </div>

      </div>
    </>
  );
}

export default App;
