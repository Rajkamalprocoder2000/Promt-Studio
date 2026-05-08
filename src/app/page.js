"use client";

import { useState } from "react";
import styles from "./page.module.css";

export default function Home() {
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== "undefined" && window.location.hash === "#generator") {
      return "generator";
    }
    return "extractor";
  });
  const [mediaUrl, setMediaUrl] = useState("");
  const [isProcessingExt, setIsProcessingExt] = useState(false);
  const [resultExt, setResultExt] = useState(null);
  const [ideaInput, setIdeaInput] = useState("");
  const [isProcessingGen, setIsProcessingGen] = useState(false);
  const [resultGen, setResultGen] = useState(null);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("File is too large. Please upload a file smaller than 10MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const fileData = event.target.result;
      setIsProcessingExt(true);
      setResultExt(null);

      try {
        const response = await fetch("/api/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileData, fileMimeType: file.type }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Failed to process the file.");
        setResultExt(data);
      } catch (error) {
        alert(error.message);
      } finally {
        setIsProcessingExt(false);
      }
    };
    reader.onerror = () => alert("Failed to read file.");
    reader.readAsDataURL(file);
  };

  const handleUrlSubmit = async (e) => {
    e.preventDefault();
    if (!mediaUrl) return;

    setIsProcessingExt(true);
    setResultExt(null);

    try {
      const response = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: mediaUrl }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to process the URL.");
      setResultExt(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setIsProcessingExt(false);
    }
  };

  const handleIdeaSubmit = async (e) => {
    e.preventDefault();
    if (!ideaInput) return;

    setIsProcessingGen(true);
    setResultGen(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: ideaInput }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to generate prompts.");
      setResultGen(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setIsProcessingGen(false);
    }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    window.location.hash = tab === "generator" ? "generator" : "extractor";
  };

  return (
    <main className={styles.main}>
      <header className={`${styles.header} animate-fade-in`}>
        <h1 className={`${styles.title} title-gradient`}>PromptStudio</h1>
        <p className={styles.subtitle}>
          The ultimate toolkit for AI artists. Extract prompts from media or generate them from scratch.
        </p>

        <div className={styles.tabs} role="tablist" aria-label="PromptStudio tools">
          <button
            className="primary-btn"
            onClick={() => switchTab("extractor")}
            data-active={activeTab === "extractor"}
            type="button"
          >
            Media Extractor
          </button>
          <button
            className="primary-btn"
            onClick={() => switchTab("generator")}
            data-active={activeTab === "generator"}
            type="button"
          >
            Prompt Generator
          </button>
        </div>
      </header>

      {activeTab === "extractor" && (
        <div className={styles.workspace}>
          <section className={`glass-panel ${styles.panel} animate-fade-in`} style={{ animationDelay: "0.1s" }}>
            <h2 className={styles.panelTitle}>Input Media</h2>

            <label className={styles.uploadArea} htmlFor="fileUpload">
              <span className={styles.uploadIcon}>UPLOAD</span>
              <strong>Drag and drop or click to upload</strong>
              <span className={styles.helperText}>Supports .jpg, .png, .mp4, .mov up to 10MB.</span>
              <input
                type="file"
                id="fileUpload"
                className={styles.fileInput}
                accept="image/*,video/mp4,video/quicktime"
                onChange={handleFileUpload}
              />
            </label>

            <div className={styles.divider}>OR</div>

            <form onSubmit={handleUrlSubmit} className={styles.formStack}>
              <input
                type="url"
                placeholder="Paste image or video URL here"
                className="input-field"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
              />
              <button type="submit" className="primary-btn" disabled={!mediaUrl || isProcessingExt}>
                {isProcessingExt ? "Processing..." : "Extract Prompt"}
              </button>
            </form>
          </section>

          <section className={`glass-panel ${styles.panel} animate-fade-in`} style={{ animationDelay: "0.2s" }}>
            <h2 className={styles.panelTitle}>Extracted Results</h2>
            <div className={styles.resultBox}>
              {isProcessingExt ? (
                <div className={styles.emptyState}>Analyzing media... This may take a moment.</div>
              ) : resultExt ? (
                <div>
                  <strong>Extracted Description:</strong>
                  <p>{resultExt.extracted}</p>
                  <hr />
                  <strong>Generated Variation:</strong>
                  <p>{resultExt.generated}</p>
                </div>
              ) : (
                <div className={styles.emptyState}>Awaiting input. Results will appear here.</div>
              )}
            </div>
            {resultExt && !isProcessingExt && (
              <button
                className="primary-btn"
                type="button"
                onClick={() => navigator.clipboard.writeText(resultExt.extracted)}
              >
                Copy Base Prompt
              </button>
            )}
          </section>
        </div>
      )}

      {activeTab === "generator" && (
        <div className={styles.workspace}>
          <section className={`glass-panel ${styles.panel} animate-fade-in`} style={{ animationDelay: "0.1s" }}>
            <h2 className={styles.panelTitle}>Your Concept</h2>
            <form onSubmit={handleIdeaSubmit} className={styles.formStack}>
              <textarea
                placeholder="Describe your idea, for example: A futuristic city at night."
                className={`input-field ${styles.textarea}`}
                value={ideaInput}
                onChange={(e) => setIdeaInput(e.target.value)}
              />
              <button type="submit" className="primary-btn" disabled={!ideaInput || isProcessingGen}>
                {isProcessingGen ? "Generating..." : "Generate Prompts"}
              </button>
            </form>
          </section>

          <section className={`glass-panel ${styles.panel} animate-fade-in`} style={{ animationDelay: "0.2s" }}>
            <h2 className={styles.panelTitle}>Generated Masterpieces</h2>
            <div className={styles.resultBox}>
              {isProcessingGen ? (
                <div className={styles.emptyState}>Crafting prompts and gathering inspiration.</div>
              ) : resultGen && resultGen.length > 0 ? (
                <div className={styles.promptList}>
                  {resultGen.map((prompt, idx) => (
                    <article key={prompt} className={styles.promptItem}>
                      <div className={styles.promptHeader}>
                        <strong>Option {idx + 1}</strong>
                        <button type="button" onClick={() => navigator.clipboard.writeText(prompt)}>
                          Copy
                        </button>
                      </div>
                      <p>{prompt}</p>
                    </article>
                  ))}
                </div>
              ) : (
                <div className={styles.emptyState}>Type an idea to generate 3 professional-grade prompts.</div>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
