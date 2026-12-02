const fs = require('fs')
const QRCode = require('qrcode')

const BUSINESS_URL = 'https://frvg.net/business'

async function main() {
  const dataUrl = await QRCode.toDataURL(BUSINESS_URL, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 800,
    margin: 3,
    color: { dark: '#0f0e0d', light: '#ffffff' },
  })

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>FRVG — SETU Student Offer</title>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@600;800&family=Manrope:wght@500;700;800&display=swap" rel="stylesheet"/>
<style>
  :root {
    --bg: #0b0a09;
    --text: #f7f3ea;
    --muted: rgba(247, 243, 234, 0.72);
    --gold: #e0b84a;
    --gold-hot: #ffd56a;
    --gold-deep: #9a7420;
  }
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: #1c1916;
    color: var(--text);
    font-family: Manrope, Arial, Helvetica, sans-serif;
  }
  .screen-only {
    max-width: 760px;
    margin: 0 auto;
    padding: 20px 16px 8px;
    color: #ddd;
  }
  .screen-only button {
    appearance: none;
    border: 0;
    background: linear-gradient(135deg, var(--gold-hot), var(--gold));
    color: #0b0a09;
    font-weight: 800;
    padding: 11px 16px;
    cursor: pointer;
  }
  .sheet {
    width: 210mm;
    height: 297mm;
    margin: 12px auto 28px;
    position: relative;
    overflow: hidden;
    background:
      radial-gradient(90% 70% at 110% -5%, rgba(255, 213, 106, 0.38), transparent 50%),
      radial-gradient(80% 55% at -15% 105%, rgba(224, 184, 74, 0.2), transparent 48%),
      linear-gradient(145deg, #1c1916 0%, #0b0a09 55%, #16120c 100%);
    border: 1px solid rgba(224, 184, 74, 0.4);
    padding: 16mm 16mm 14mm 20mm;
    display: flex;
    flex-direction: column;
    gap: 9mm;
  }
  .sheet::before {
    content: "";
    position: absolute;
    left: 0; top: 0; bottom: 0;
    width: 7mm;
    background: linear-gradient(180deg, var(--gold-hot), var(--gold-deep));
  }
  .sheet::after {
    content: "";
    position: absolute;
    inset: 0;
    background:
      linear-gradient(115deg, transparent 0 62%, rgba(255,213,106,0.07) 62% 63%, transparent 63%),
      repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0 1px, transparent 1px 22px);
    pointer-events: none;
  }
  .content { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 8mm; height: 100%; }
  .brand {
    font-family: Orbitron, sans-serif;
    font-size: 14pt;
    letter-spacing: 0.32em;
    text-transform: uppercase;
    font-weight: 800;
    color: var(--gold-hot);
    text-shadow: 0 0 22px rgba(224, 184, 74, 0.45);
  }
  .badge {
    display: inline-block;
    width: fit-content;
    padding: 2mm 4mm;
    border: 1.5px solid rgba(224, 184, 74, 0.85);
    background: rgba(224, 184, 74, 0.12);
    color: var(--gold-hot);
    font-family: Orbitron, sans-serif;
    font-size: 9pt;
    font-weight: 800;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  h1 {
    margin: 0;
    font-size: 38pt;
    line-height: 1.05;
    font-weight: 800;
    max-width: 168mm;
    letter-spacing: -0.02em;
  }
  .offer {
    margin: 0;
    font-size: 19pt;
    font-weight: 800;
    line-height: 1.35;
    max-width: 168mm;
  }
  .offer span {
    display: inline-block;
    color: #0b0a09;
    background: linear-gradient(135deg, var(--gold-hot), var(--gold));
    padding: 2px 12px;
    box-shadow: 0 0 18px rgba(224, 184, 74, 0.35);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 3mm;
  }
  .chip {
    border: 1px solid rgba(224, 184, 74, 0.55);
    background: rgba(224, 184, 74, 0.08);
    color: var(--text);
    font-size: 10.5pt;
    font-weight: 700;
    padding: 2.4mm 4mm;
  }
  .steps {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 5mm;
    margin: 2mm 0;
  }
  .step {
    border: 1px solid rgba(224, 184, 74, 0.45);
    background: rgba(224, 184, 74, 0.06);
    padding: 6mm 5mm;
    min-height: 34mm;
  }
  .step-num {
    font-family: Orbitron, sans-serif;
    font-size: 9pt;
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--gold-hot);
    margin-bottom: 4mm;
  }
  .step-title {
    font-size: 15pt;
    font-weight: 800;
    line-height: 1.2;
    color: var(--text);
  }
  .discount-banner {
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 9mm 6mm;
    border: 2.5px solid var(--gold);
    background: linear-gradient(135deg, rgba(224, 184, 74, 0.22), rgba(224, 184, 74, 0.06));
    box-shadow: 0 0 32px rgba(224, 184, 74, 0.22);
  }
  .discount-banner span {
    font-family: Orbitron, sans-serif;
    font-size: 28pt;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--gold-hot);
    line-height: 1.15;
    text-shadow: 0 0 18px rgba(224, 184, 74, 0.4);
  }
  .panel {
    margin-top: auto;
    border: 1px solid rgba(224, 184, 74, 0.45);
    background: rgba(255, 255, 255, 0.03);
    padding: 8mm;
    display: grid;
    grid-template-columns: 58mm 1fr;
    gap: 9mm;
    align-items: center;
  }
  .qr {
    width: 58mm;
    height: 58mm;
    background: #ffffff;
    border: 2.5px solid var(--gold);
    padding: 4mm;
    box-shadow: 0 0 28px rgba(224, 184, 74, 0.28);
  }
  .qr img {
    width: 100%;
    height: 100%;
    display: block;
    image-rendering: pixelated;
  }
  .cta .scan {
    font-family: Orbitron, sans-serif;
    font-size: 11pt;
    font-weight: 800;
    color: var(--gold-hot);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    margin-bottom: 3mm;
    text-shadow: 0 0 14px rgba(224, 184, 74, 0.35);
  }
  .cta .url {
    font-family: Orbitron, sans-serif;
    font-size: 17pt;
    font-weight: 800;
    color: var(--text);
  }
  .cta .note {
    margin-top: 5mm;
    font-family: Orbitron, sans-serif;
    font-size: 9pt;
    font-weight: 800;
    color: var(--text);
    letter-spacing: 0.02em;
    line-height: 1.45;
    max-width: 112mm;
  }
  @media print {
    html, body {
      background: #0b0a09 !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }
    .screen-only { display: none !important; }
    .sheet {
      margin: 0;
      border: 0;
      width: 210mm;
      height: 297mm;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }
    .sheet *,
    .sheet::before,
    .sheet::after {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }
  }
</style>
</head>
<body>
  <div class="screen-only">
    <p>A4 SETU poster · cleaned layout · QR → <strong>${BUSINESS_URL}</strong></p>
    <p>Print tip: Headers and footers off, scale 100%. In Chrome, turn on <strong>Background graphics</strong>.</p>
    <button type="button" onclick="window.print()">Print / Save PDF</button>
  </div>

  <div class="sheet">
    <div class="content">
      <div class="brand">FRVG</div>
      <div class="badge">Student Offer</div>
      <h1>Need a website<br/>or web app?</h1>
      <p class="offer">
        SETU students get <span>20% Off</span> their quote.
      </p>
      <div class="chips">
        <div class="chip">Portfolios</div>
        <div class="chip">Shops</div>
        <div class="chip">Brands</div>
        <div class="chip">Booking Systems</div>
        <div class="chip">Complex Builds</div>
      </div>

      <div class="steps">
        <div class="step">
          <div class="step-num">Step 01</div>
          <div class="step-title">Contact me</div>
        </div>
        <div class="step">
          <div class="step-num">Step 02</div>
          <div class="step-title">Tell me what you want</div>
        </div>
        <div class="step">
          <div class="step-num">Step 03</div>
          <div class="step-title">Get your quote</div>
        </div>
      </div>

      <div class="discount-banner">
        <span>Students get 20% Off</span>
      </div>

      <div class="panel">
        <div class="qr">
          <img src="${dataUrl}" alt="QR code to frvg.net/business" width="360" height="360"/>
        </div>
        <div class="cta">
          <div class="scan">Scan To Enquire</div>
          <div class="url">frvg.net/business</div>
          <div class="note">
            Mention you are a SETU student when you enquire.
            Discount applies to the quoted project total.
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`

  fs.writeFileSync('FRVG-setu-student-poster.html', html)
  fs.writeFileSync('web/public/setu-student-poster.html', html)
  console.log('Cleaned SETU poster layout')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
