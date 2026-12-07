(() => {
  const config = window.PDF_LIBRARY_CONFIG || {};
  const loginPanel = document.querySelector("#login-panel");
  const libraryPanel = document.querySelector("#library-panel");
  const loginForm = document.querySelector("#login-form");
  const loginMessage = document.querySelector("#login-message");
  const libraryMessage = document.querySelector("#library-message");
  const documentList = document.querySelector("#document-list");
  const viewer = document.querySelector("#viewer");
  const pdfFrame = document.querySelector("#pdf-frame");
  const viewerTitle = document.querySelector("#viewer-title");
  const openPdf = document.querySelector("#open-pdf");
  const storageKey = "pdf-library-authenticated";

  document.title = config.title || "PDF-Bibliothek";
  document.querySelector(".brand span").textContent = config.title || "PDF-Bibliothek";
  document.querySelector("#library-title").textContent = config.title || "Bibliothek";

  function showLibrary() {
    loginPanel.hidden = true;
    libraryPanel.hidden = false;
    loadDocuments();
  }

  function showLogin() {
    loginPanel.hidden = false;
    libraryPanel.hidden = true;
    viewer.hidden = true;
    pdfFrame.removeAttribute("src");
    sessionStorage.removeItem(storageKey);
  }

  async function loadDocuments() {
    libraryMessage.textContent = "";
    documentList.replaceChildren();

    try {
      const response = await fetch("pdfs.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`PDF-Liste konnte nicht geladen werden (${response.status}).`);
      const documents = await response.json();
      if (!Array.isArray(documents)) throw new Error("pdfs.json muss eine Liste von Dokumenten enthalten.");

      const validDocuments = documents.filter((document) =>
        document &&
        typeof document.title === "string" &&
        typeof document.file === "string" &&
        document.file.startsWith("pdfs/") &&
        !document.file.split("/").includes("..") &&
        document.file.toLowerCase().endsWith(".pdf")
      );

      if (validDocuments.length === 0) {
        libraryMessage.textContent = "Noch keine PDFs eingetragen. Lege Dateien in pdfs/ ab und ergänze pdfs.json.";
        return;
      }

      validDocuments.forEach((entry) => {
        const button = window.document.createElement("button");
        button.type = "button";
        button.className = "document-card";
        button.textContent = entry.title;
        button.addEventListener("click", () => openDocument(entry));
        documentList.append(button);
      });
    } catch (error) {
      libraryMessage.textContent = error.message || "Die Dokumentliste konnte nicht geladen werden.";
    }
  }

  function openDocument(document) {
    const encodedPath = document.file.split("/").map(encodeURIComponent).join("/");
    const fileUrl = new URL(encodedPath, window.location.href);
    viewerTitle.textContent = document.title;
    pdfFrame.src = fileUrl.href;
    openPdf.href = fileUrl.href;
    viewer.hidden = false;
    viewer.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const enteredCode = new FormData(loginForm).get("code");
    if (typeof config.accessCode !== "string" || config.accessCode === "BITTE-AENDERN") {
      loginMessage.textContent = "Bitte zuerst in config.js einen eigenen Zugangscode festlegen.";
      return;
    }
    if (enteredCode !== config.accessCode) {
      loginMessage.textContent = "Der Code stimmt nicht. Bitte versuche es erneut.";
      return;
    }
    sessionStorage.setItem(storageKey, "true");
    loginMessage.textContent = "";
    showLibrary();
  });

  document.querySelector("#logout-button").addEventListener("click", showLogin);

  if (config.accessCode && config.accessCode !== "BITTE-AENDERN" &&
      sessionStorage.getItem(storageKey) === "true") {
    showLibrary();
  }
})();
