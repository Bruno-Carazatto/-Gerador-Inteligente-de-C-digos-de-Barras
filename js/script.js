/* ==========================================================================
  GERADOR DE CÓDIGOS DE BARRAS (JsBarcode)
  - Projeto: Barcode Generator (HTML/CSS/JS + Bootstrap)
  - Observação: Este projeto é front-end e salva em PNG/SVG no navegador.
========================================================================== */

(function () {
  "use strict";

  // -----------------------------
  // Seletores
  // -----------------------------
  const appBg = document.getElementById("appBg");

  const themeSelect = document.getElementById("themeSelect");
  const formatSelect = document.getElementById("formatSelect");
  const valueInput = document.getElementById("valueInput");

  const widthInput = document.getElementById("widthInput");
  const heightInput = document.getElementById("heightInput");
  const marginInput = document.getElementById("marginInput");

  const lineColorInput = document.getElementById("lineColorInput");
  const bgColorInput = document.getElementById("bgColorInput");

  const displayValueCheck = document.getElementById("displayValueCheck");
  const fontSizeInput = document.getElementById("fontSizeInput");

  const btnGenerate = document.getElementById("btnGenerate");
  const btnDownloadPNG = document.getElementById("btnDownloadPNG");
  const btnDownloadSVG = document.getElementById("btnDownloadSVG");
  const btnPrint = document.getElementById("btnPrint");

  const btnAuto = document.getElementById("btnAuto");
  const btnReset = document.getElementById("btnReset");

  const alertArea = document.getElementById("alertArea");
  const barcodeSvg = document.getElementById("barcode");

  const printArea = document.getElementById("printArea");
  const printSvgWrap = document.getElementById("printSvgWrap");

  // ✅ PIX
  const pixKeyEl = document.getElementById("pixKey");
  const btnCopyPix = document.getElementById("btnCopyPix");
  const pixCopyMsg = document.getElementById("pixCopyMsg");

  // -----------------------------
  // Temas -> imagens
  // -----------------------------
  const themeBgMap = {
    branco: "assets/bg/branco.webp",
    preto: "assets/bg/preto.webp",
    azul: "assets/bg/azul.webp",
    vermelho: "assets/bg/vermelho.webp",
    verde: "assets/bg/verde.webp",
    amarelo: "assets/bg/amarelo.webp",
    laranja: "assets/bg/laranja.webp",
    rosa: "assets/bg/rosa.webp",
    roxo: "assets/bg/roxo.webp",
  };

  // Paletas sugeridas
  const themePalette = {
    branco: { line: "#111111", bg: "#ffffff" },
    preto: { line: "#ffffff", bg: "#0d0d0d" },
    azul: { line: "#0b1b2b", bg: "#ffffff" },
    vermelho: { line: "#1a0b0b", bg: "#ffffff" },
    verde: { line: "#0b1a12", bg: "#ffffff" },
    amarelo: { line: "#1a1400", bg: "#ffffff" },
    laranja: { line: "#1a0f00", bg: "#ffffff" },
    rosa: { line: "#220013", bg: "#ffffff" },
    roxo: { line: "#170026", bg: "#ffffff" },
  };

  // -----------------------------
  // Helpers
  // -----------------------------
  function showAlert(type, message) {
    alertArea.innerHTML = `
      <div class="alert alert-${type} mb-0" role="alert">
        ${escapeHtml(message)}
      </div>
    `;
  }

  function clearAlert() {
    alertArea.innerHTML = "";
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function setThemeBg(themeKey) {
    const src = themeBgMap[themeKey] || themeBgMap.branco;
    appBg.style.backgroundImage = `url("${src}")`;
  }

  function applyPaletteByTheme(themeKey) {
    const pal = themePalette[themeKey];
    if (!pal) return;
    lineColorInput.value = pal.line;
    bgColorInput.value = pal.bg;
  }

  // -----------------------------
  // Validações
  // -----------------------------
  function onlyDigits(value) {
    return /^[0-9]+$/.test(value);
  }

  function validateValueByFormat(format, value) {
    const v = String(value).trim();

    if (!v) return { ok: false, msg: "Digite um valor para gerar o código." };

    if (format === "EAN13") {
      if (!onlyDigits(v)) return { ok: false, msg: "EAN13 aceita apenas números." };
      if (!(v.length === 12 || v.length === 13)) return { ok: false, msg: "EAN13 deve ter 12 ou 13 dígitos." };
    }

    if (format === "EAN8") {
      if (!onlyDigits(v)) return { ok: false, msg: "EAN8 aceita apenas números." };
      if (!(v.length === 7 || v.length === 8)) return { ok: false, msg: "EAN8 deve ter 7 ou 8 dígitos." };
    }

    if (format === "UPC") {
      if (!onlyDigits(v)) return { ok: false, msg: "UPC aceita apenas números." };
      if (!(v.length === 11 || v.length === 12)) return { ok: false, msg: "UPC deve ter 11 ou 12 dígitos." };
    }

    if (format === "ITF") {
      if (!onlyDigits(v)) return { ok: false, msg: "ITF aceita apenas números." };
      if (v.length % 2 !== 0) return { ok: false, msg: "ITF geralmente requer quantidade PAR de dígitos." };
    }

    if (format === "CODE39") {
      const ok = /^[0-9A-Z \-\.\$\/\+\%]+$/.test(v);
      if (!ok) return { ok: false, msg: "CODE39: use letras MAIÚSCULAS, números e - . $ / + % (e espaço)." };
    }

    return { ok: true, msg: "" };
  }

  // -----------------------------
  // Gerar barcode
  // -----------------------------
  function generateBarcode() {
    clearAlert();

    const themeKey = themeSelect.value;
    const format = formatSelect.value;
    const value = valueInput.value.trim();

    const width = Number(widthInput.value || 2);
    const height = Number(heightInput.value || 90);
    const margin = Number(marginInput.value || 10);
    const lineColor = lineColorInput.value || "#111111";
    const bgColor = bgColorInput.value || "#ffffff";
    const displayValue = Boolean(displayValueCheck.checked);
    const fontSize = Number(fontSizeInput.value || 16);

    const validation = validateValueByFormat(format, value);
    if (!validation.ok) {
      showAlert("warning", validation.msg);
      return;
    }

    try {
      barcodeSvg.innerHTML = "";

      JsBarcode(barcodeSvg, value, {
        format,
        lineColor,
        background: bgColor,
        width,
        height,
        margin,
        displayValue,
        fontSize,
        textMargin: 6,
        flat: true
      });

      setThemeBg(themeKey);
      showAlert("success", "Código gerado com sucesso! ✅ Agora você pode baixar em PNG ou SVG.");
    } catch (err) {
      console.error(err);
      showAlert("danger", "Erro ao gerar o código. Verifique o formato e o valor digitado.");
    }
  }

  // -----------------------------
  // Download SVG
  // -----------------------------
  function downloadSVG() {
    clearAlert();

    if (!barcodeSvg || !barcodeSvg.innerHTML.trim()) {
      showAlert("warning", "Gere um código antes de baixar.");
      return;
    }

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(barcodeSvg);

    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const filename = buildFileName("svg");
    triggerDownload(url, filename);
    URL.revokeObjectURL(url);
  }

  // -----------------------------
  // Download PNG
  // -----------------------------
  function downloadPNG() {
    clearAlert();

    if (!barcodeSvg || !barcodeSvg.innerHTML.trim()) {
      showAlert("warning", "Gere um código antes de baixar.");
      return;
    }

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(barcodeSvg);

    const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const scale = 2;
      const w = img.width * scale;
      const h = img.height * scale;

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        showAlert("danger", "Seu navegador não suportou a conversão para PNG.");
        URL.revokeObjectURL(url);
        return;
      }

      ctx.drawImage(img, 0, 0, w, h);

      canvas.toBlob((blob) => {
        if (!blob) {
          showAlert("danger", "Falha ao gerar PNG.");
          URL.revokeObjectURL(url);
          return;
        }

        const pngUrl = URL.createObjectURL(blob);
        const filename = buildFileName("png");
        triggerDownload(pngUrl, filename);

        URL.revokeObjectURL(pngUrl);
        URL.revokeObjectURL(url);
      }, "image/png");
    };

    img.onerror = () => {
      showAlert("danger", "Não foi possível converter o SVG em PNG (erro ao carregar imagem).");
      URL.revokeObjectURL(url);
    };

    img.src = url;
  }

  function triggerDownload(url, filename) {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function buildFileName(ext) {
    const format = formatSelect.value;
    const value = valueInput.value.trim().replaceAll(" ", "_").slice(0, 32) || "barcode";
    const stamp = new Date().toISOString().replaceAll(":", "-").slice(0, 19);
    return `${format}_${value}_${stamp}.${ext}`;
  }

  // -----------------------------
  // Print
  // -----------------------------
  function printBarcode() {
    clearAlert();

    if (!barcodeSvg || !barcodeSvg.innerHTML.trim()) {
      showAlert("warning", "Gere um código antes de imprimir.");
      return;
    }

    printSvgWrap.innerHTML = "";
    const clone = barcodeSvg.cloneNode(true);
    clone.removeAttribute("id");
    printSvgWrap.appendChild(clone);

    printArea.classList.remove("d-none");
    window.print();

    setTimeout(() => {
      printArea.classList.add("d-none");
      printSvgWrap.innerHTML = "";
    }, 200);
  }

  // -----------------------------
  // Auto gerar (demo)
  // -----------------------------
  function autoGenerate() {
    const options = [
      { format: "CODE128", value: "TEXTO-2026" },
      { format: "EAN13", value: "7891234567895" },
      { format: "UPC", value: "036000291452" },
      { format: "CODE39", value: "DEV PORTFOLIO 01" },
      { format: "ITF", value: "12345678" },
    ];

    const pick = options[Math.floor(Math.random() * options.length)];
    formatSelect.value = pick.format;
    valueInput.value = pick.value;

    const themes = Object.keys(themeBgMap);
    const t = themes[Math.floor(Math.random() * themes.length)];
    themeSelect.value = t;

    applyPaletteByTheme(t);
    generateBarcode();
  }

  function resetAll() {
    themeSelect.value = "branco";
    formatSelect.value = "CODE128";
    valueInput.value = "";

    widthInput.value = 2;
    heightInput.value = 90;
    marginInput.value = 10;

    lineColorInput.value = "#111111";
    bgColorInput.value = "#ffffff";

    displayValueCheck.checked = true;
    fontSizeInput.value = 16;

    barcodeSvg.innerHTML = "";
    setThemeBg("branco");
    showAlert("info", "Tudo resetado. Configure e gere um novo código. ♻️");
  }

  // -----------------------------
  // ✅ Copiar Pix (com fallback)
  // -----------------------------
  async function copyPixKey() {
    if (!pixKeyEl || !btnCopyPix || !pixCopyMsg) return;

    const key = (pixKeyEl.textContent || "").trim();
    if (!key) {
      pixCopyMsg.textContent = "Chave Pix não encontrada.";
      return;
    }

    btnCopyPix.disabled = true;
    const originalText = btnCopyPix.textContent;
    btnCopyPix.textContent = "Copiando...";

    try {
      // Método moderno
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(key);
      } else {
        // Fallback compatível
        const tmp = document.createElement("textarea");
        tmp.value = key;
        tmp.setAttribute("readonly", "");
        tmp.style.position = "absolute";
        tmp.style.left = "-9999px";
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        tmp.remove();
      }

      pixCopyMsg.textContent = "✅ Chave Pix copiada! Obrigado por apoiar 🙌";
      btnCopyPix.textContent = "✅ Copiado";

      setTimeout(() => {
        btnCopyPix.textContent = originalText;
        pixCopyMsg.textContent = "";
      }, 2200);

    } catch (e) {
      console.error(e);
      pixCopyMsg.textContent = "⚠️ Não consegui copiar automaticamente. Selecione e copie manualmente.";
      btnCopyPix.textContent = originalText;
    } finally {
      btnCopyPix.disabled = false;
    }
  }

  // -----------------------------
  // Eventos
  // -----------------------------
  btnGenerate.addEventListener("click", generateBarcode);
  btnDownloadSVG.addEventListener("click", downloadSVG);
  btnDownloadPNG.addEventListener("click", downloadPNG);
  btnPrint.addEventListener("click", printBarcode);

  btnAuto.addEventListener("click", autoGenerate);
  btnReset.addEventListener("click", resetAll);

  if (btnCopyPix) btnCopyPix.addEventListener("click", copyPixKey);

  // UX: gerar ao mudar configurações
  const liveInputs = [
    themeSelect, formatSelect, valueInput,
    widthInput, heightInput, marginInput,
    lineColorInput, bgColorInput,
    displayValueCheck, fontSizeInput
  ];

  liveInputs.forEach((el) => {
    el.addEventListener("change", () => {
      if (valueInput.value.trim()) generateBarcode();
      else setThemeBg(themeSelect.value);
    });
  });

  valueInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      generateBarcode();
    }
  });

  // Init
  setThemeBg("branco");
  showAlert("info", "Escolha um formato, digite um valor e clique em “Gerar código”. 💡");

})();
