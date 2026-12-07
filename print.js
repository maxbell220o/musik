(() => {
  const config = window.PDF_LIBRARY_CONFIG || {};
  const form = document.querySelector("#card-form");
  const urlInput = document.querySelector("#site-url");
  const codeInput = document.querySelector("#card-code");
  const countInput = document.querySelector("#card-count");
  const qrCanvas = document.querySelector("#qr-code");
  const message = document.querySelector("#qr-message");
  const frontGrid = document.querySelector("#front-grid");
  const backGrid = document.querySelector("#back-grid");
  const title = config.title || "PDF-Bibliothek";

  document.title = `Druckkarte – ${title}`;
  urlInput.value = config.siteUrl || new URL("./", window.location.href).href;
  codeInput.value = config.accessCode === "BITTE-AENDERN" ? "" : (config.accessCode || "");

  function makeTextElement(tagName, className, text) {
    const element = window.document.createElement(tagName);
    element.className = className;
    element.textContent = text;
    return element;
  }

  function addFrontCard(qrImage) {
    const card = window.document.createElement("article");
    card.className = "card-side card-front";
    const image = window.document.createElement("img");
    image.className = "qr-image";
    image.src = qrImage;
    image.alt = "QR-Code zur PDF-Bibliothek";

    const copy = window.document.createElement("div");
    copy.className = "front-copy";
    copy.append(
      makeTextElement("p", "eyebrow", title),
      makeTextElement("h2", "card-heading", "Scannen & ansehen"),
      makeTextElement("p", "front-note", "QR-Code scannen und Zugangscode eingeben.")
    );
    card.append(image, copy);
    frontGrid.append(card);
  }

  function addBackCard(url, code) {
    const card = window.document.createElement("article");
    card.className = "card-side card-back";
    card.append(
      makeTextElement("p", "eyebrow", "Dein Zugang"),
      makeTextElement("h2", "card-heading", title)
    );

    const urlDetail = window.document.createElement("div");
    urlDetail.className = "back-detail";
    urlDetail.append(
      makeTextElement("span", "", "Webseite"),
      makeTextElement("strong", "card-url", url)
    );

    const codeDetail = window.document.createElement("div");
    codeDetail.className = "back-detail";
    codeDetail.append(
      makeTextElement("span", "", "Zugangscode"),
      makeTextElement("strong", "access-code", code)
    );
    card.append(urlDetail, codeDetail);
    backGrid.append(card);
  }

  function renderSheets(qrImage, url, code) {
    const count = Number(countInput.value);
    frontGrid.className = `card-grid grid-${count}`;
    backGrid.className = `card-grid grid-${count}`;
    frontGrid.replaceChildren();
    backGrid.replaceChildren();

    for (let i = 0; i < count; i += 1) {
      addFrontCard(qrImage);
      addBackCard(url, code);
    }
  }

  function updateCard() {
    const url = urlInput.value.trim();
    const code = codeInput.value.trim();
    frontGrid.replaceChildren();
    backGrid.replaceChildren();
    if (!url || !code) {
      message.textContent = "Bitte URL und Zugangscode eintragen.";
      return false;
    }
    if (!/^[0-9]{8}$/.test(code)) {
      message.textContent = "Der Zugangscode muss genau aus 8 Ziffern bestehen.";
      return false;
    }

    message.textContent = "";

    qrCanvas.width = 0;
    qrCanvas.height = 0;
    if (!window.drawQrCode) {
      message.textContent = "Der QR-Code-Generator konnte nicht geladen werden. Lade die Seite erneut.";
      return false;
    }
    try {
      window.drawQrCode(qrCanvas, url);
    } catch (error) {
      message.textContent = error.message || "Der QR-Code konnte nicht erstellt werden.";
      return false;
    }
    renderSheets(qrCanvas.toDataURL("image/png"), url, code);
    return true;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    updateCard();
  });
  countInput.addEventListener("change", updateCard);
  document.querySelector("#print-button").addEventListener("click", () => {
    if (updateCard()) window.print();
  });
  updateCard();
})();
