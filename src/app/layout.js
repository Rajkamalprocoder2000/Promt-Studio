import "./globals.css";

export const metadata = {
  title: "PromptStudio | AI Prompt Generator & Extractor",
  description: "Extract prompts from media and generate creative prompt variations using multimodal AI.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="app-container">
          {children}
        </div>
      </body>
    </html>
  );
}
