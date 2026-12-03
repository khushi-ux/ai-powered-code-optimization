import React, { useState } from "react";
import Editor from "@monaco-editor/react";
import {
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
  RedirectToSignIn,
} from "@clerk/react";
import "./App.css";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function App() {
  const [code, setCode] = useState("");
  const [correctedCode, setCorrectedCode] = useState("");
  const [downloadText, setDownloadText] = useState("");
  const [loading, setLoading] = useState(false);
  const [purpose,setpurpose]=useState("Analyze Code");
  const [language, setLanguage] = useState("javascript");
  const handleAnalyzeCode = async () => {
    setLoading(true);
    setCorrectedCode("");
    setDownloadText("");
    try {
      setpurpose("analyze");
      const response = await axios.post(`${API_URL}/issue`, {
        code,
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
        language,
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
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="c">C</option>
              <option value="cpp">C++</option>
            </select>
            <button className="navbar-button" onClick={handleRunCode}>
              Run Code
            </button>
            <div className="navbar-signin">
              <Show when="signed-out">
                <SignInButton mode="modal" />
                <SignUpButton mode="modal" />
              </Show>
              <Show when="signed-in">
                <UserButton />
              </Show>
            </div>
          </div>
        </nav>
        
          <p className="description">
            Paste your code on the left and click analyze to see issues on the
            right.
          </p>
          <div className="code-container">
            <div className="code-editor">
              <label className="label">Your Code</label>
              <Editor
                height="800px"
                defaultLanguage={language}
                language={language}
                value={code}
                onChange={(value) => setCode(value || "")}
                theme="vs-light"
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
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
            <button
              className="analyze-button"
              onClick={handleDownloadIssues}
              disabled={!downloadText}
              style={{ marginLeft: "10px" }}
            >
              Download Issues
            </button>
          </div>

         <Show when="signed-out">
          <div style={{ textAlign: "center", marginTop: "50px", color: "var(--text)" }}>
            <h2>Welcome to Code Analyzer</h2>
            <p>Please sign in or sign up to analyze and run your code.</p>
          </div>
        </Show>
      </div>
    </>
  );
}

export default App;
