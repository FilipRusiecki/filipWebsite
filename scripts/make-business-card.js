const fs = require('fs')
const QRCode = require('qrcode')

const BUSINESS_URL = 'https://frvg.net/business'

async function main() {
  // Extra quiet zone (margin: 4) helps phones lock on when the card is dark/flashy
  const dataUrl = await QRCode.toDataURL(BUSINESS_URL, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 1024,
    margin: 4,
    color: { dark: '#000000', light: '#ffffff' },
  })

  await QRCode.toFile('web/public/images/frvg-business-card-qr.png', BUSINESS_URL, {
    errorCorrectionLevel: 'H',
    type: 'png',
    width: 1024,
    margin: 4,
    color: { dark: '#000000', light: '#ffffff' },
  })

  console.log('QR target confirmed:', BUSINESS_URL)

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>FRVG Business Card</title>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@600;800&family=Manrope:wght@500;700;800&display=swap" rel="stylesheet"/>
<script src="https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js"></script>
<style>
:root{
  --ink:#0b0a09;
  --gold:#e0b84a;
  --gold-hot:#ffd56a;
  --gold-deep:#9a7420;
}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{
  font-family:Manrope,Segoe UI,Helvetica Neue,Arial,sans-serif;
  background:#171513;
  color:#f7f3ea;
}
.screen-only{max-width:780px;margin:0 auto;padding:28px 20px 10px}
.screen-only h1{margin:0 0 8px;font-size:1.35rem;font-family:Orbitron,sans-serif}
.screen-only p{margin:0 0 10px;color:#c9c4bb;font-size:.95rem;line-height:1.45}
.screen-only a{color:var(--gold-hot)}
.screen-only .actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
.screen-only button{
  appearance:none;border:0;background:linear-gradient(135deg,var(--gold-hot),var(--gold));
  color:var(--ink);font-weight:800;padding:11px 18px;cursor:pointer;
}
.screen-only button.secondary{
  background:transparent;color:var(--gold-hot);border:1px solid rgba(224,184,74,.55);
}
.wrap{display:flex;justify-content:center;padding:16px 20px 40px}
.card{
  width:85mm;height:55mm;position:relative;overflow:hidden;border-radius:0;
  background:
    radial-gradient(90% 120% at 100% -10%, rgba(255,213,106,.45), transparent 42%),
    radial-gradient(70% 90% at -10% 110%, rgba(224,184,74,.22), transparent 45%),
    linear-gradient(135deg,#1c1916 0%, #0b0a09 48%, #16120c 100%);
  color:#f7f3ea;
  box-shadow:0 18px 50px rgba(0,0,0,.45), 0 0 0 1px rgba(224,184,74,.35);
}
.card::before{
  content:"";position:absolute;inset:0;
  background:
    linear-gradient(115deg, transparent 0 58%, rgba(255,213,106,.06) 58% 59%, transparent 59% 100%),
    repeating-linear-gradient(90deg, rgba(255,255,255,.02) 0 1px, transparent 1px 18px);
  pointer-events:none;
}
.card::after{
  content:"";position:absolute;left:0;top:0;bottom:0;width:2.2mm;
  background:linear-gradient(180deg,var(--gold-hot),var(--gold-deep));
}
.inner{
  position:relative;z-index:1;height:100%;
  display:grid;grid-template-columns:1fr 30mm;gap:2mm;
  padding:4.5mm 5mm 4.5mm 6.5mm;
  align-items:stretch;
}
.left{display:flex;flex-direction:column;justify-content:space-between;min-width:0}
.brand{
  font-family:Orbitron,sans-serif;font-size:8pt;letter-spacing:.28em;
  color:var(--gold-hot);font-weight:800;
}
.badge{
  display:inline-block;margin-top:1.6mm;padding:.6mm 2mm;border-radius:0;
  border:0.3mm solid rgba(224,184,74,.75);color:var(--gold-hot);
  font-size:5.8pt;font-weight:800;letter-spacing:.1em;text-transform:uppercase;
  background:rgba(224,184,74,.14);
}
.service{
  margin-top:2.2mm;font-family:Orbitron,sans-serif;font-size:9.5pt;font-weight:800;
  letter-spacing:.02em;line-height:1.05;color:var(--gold-hot);
  text-shadow:0 0 16px rgba(224,184,74,.35);
}
.name{
  margin-top:1.8mm;font-size:10.5pt;font-weight:800;letter-spacing:-.02em;line-height:1.1;
  color:#f7f3ea;
}
.role{margin-top:1mm;font-size:6.6pt;color:rgba(247,243,234,.72);font-weight:500;line-height:1.3;max-width:50mm}
.url{
  font-family:Orbitron,sans-serif;font-size:8pt;color:var(--gold-hot);
  letter-spacing:.02em;font-weight:800;margin-top:1mm;
}
.hook{font-size:6.8pt;color:rgba(247,243,234,.55);max-width:48mm;line-height:1.3}
.right{
  position:relative;
  height:100%;
  min-height:0;
}
.qr-block{
  position:absolute;
  top:50%;
  left:50%;
  transform:translate(-50%, -50%);
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:1.2mm;
  width:26mm;
}
/*
  QR must stay high-contrast:
  - solid white pad (quiet zone)
  - gold frame OUTSIDE with gap
  - no glow/shadow on the code itself
*/
.qr-frame{
  width:26mm;height:26mm;
  background:#ffffff;
  border:0.45mm solid var(--gold);
  padding:1.6mm;
  box-sizing:border-box;
}
.qr-frame img{
  width:100%;height:100%;display:block;
  image-rendering:pixelated;
  image-rendering:crisp-edges;
  background:#fff;
}
.scan{
  font-size:5.8pt;font-weight:800;letter-spacing:.12em;text-transform:uppercase;
  color:var(--gold-hot);text-align:center;
}

@media print{
  @page{ size: 85mm 55mm; margin: 0; }
  html, body{
    width:85mm;height:55mm;margin:0!important;padding:0!important;background:#0b0a09!important;
  }
  .screen-only{display:none!important}
  .wrap{margin:0!important;padding:0!important;width:85mm;height:55mm}
  .card{margin:0!important;box-shadow:none!important;outline:none!important;width:85mm!important;height:55mm!important}
}
</style>
</head>
<body>
<div class="screen-only">
  <h1>FRVG business card</h1>
  <p>True size <strong>85×55 mm</strong> · QR → <a href="${BUSINESS_URL}" target="_blank" rel="noreferrer">${BUSINESS_URL}</a></p>
  <p>Phones often fail to scan QR codes on dark/shiny screens. Use <strong>Download card PDF</strong>, then scan the PDF or a printed copy (best test).</p>
  <div class="actions">
    <button type="button" id="downloadPdfBtn">Download card PDF</button>
    <button type="button" class="secondary" onclick="window.print()">Browser print</button>
  </div>
  <p id="pdfStatus" style="margin-top:12px;color:#9ad67a;display:none"></p>
</div>

<div class="wrap">
  <div class="card" id="businessCard">
    <div class="inner">
      <div class="left">
        <div>
          <div class="brand">FRVG</div>
          <div class="badge">Open For Clients</div>
          <div class="service">I Make Websites &amp; Web Apps</div>
          <div class="name">Filip Rusiecki</div>
          <div class="role">Portfolios · Shops · Brands · Booking Systems · Complex Builds</div>
        </div>
        <div>
          <div class="hook">No scan? Type this link:</div>
          <div class="url">frvg.net/business</div>
        </div>
      </div>
      <div class="right">
        <div class="qr-block">
          <div class="qr-frame">
            <img id="qrImg" src="${dataUrl}" width="256" height="256" alt="QR code linking to https://frvg.net/business"/>
          </div>
          <div class="scan">Scan me</div>
        </div>
      </div>
    </div>
  </div>
</div>

<script>
const QR_DATA_URL = ${JSON.stringify(dataUrl)};

async function downloadCardPdf() {
  const btn = document.getElementById('downloadPdfBtn');
  const status = document.getElementById('pdfStatus');
  const card = document.getElementById('businessCard');
  if (!window.html2canvas || !window.jspdf) {
    status.style.display = 'block';
    status.style.color = '#f87171';
    status.textContent = 'PDF tools still loading — wait a second and try again.';
    return;
  }
  btn.disabled = true;
  status.style.display = 'block';
  status.style.color = '#9ad67a';
  status.textContent = 'Creating PDF…';
  try {
    // Hide QR during capture so html2canvas doesn't blur it, then stamp crisp QR into PDF
    const qrFrame = card.querySelector('.qr-frame');
    const qrImg = document.getElementById('qrImg');
    const prevVisibility = qrImg.style.visibility;
    qrImg.style.visibility = 'hidden';

    const canvas = await html2canvas(card, {
      scale: 4,
      backgroundColor: '#0b0a09',
      useCORS: true,
    });
    qrImg.style.visibility = prevVisibility;

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [85, 55] });
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 85, 55);

    // Stamp sharp QR centered in the right column
    // Card 85×55, padding-right 5mm, right col 30mm → col center at 85 - 5 - 15 = 65mm
    const frameSize = 26
    const framePad = 1.6
    const qrDraw = frameSize - framePad * 2
    const colCenterX = 85 - 5 - 15
    const qrX = colCenterX - frameSize / 2 + framePad
    const qrY = 55 / 2 - frameSize / 2 + framePad - 1.2 // nudge up half of SCAN ME gap so block looks centered
    pdf.addImage(QR_DATA_URL, 'PNG', qrX, qrY, qrDraw, qrDraw)

    pdf.save('FRVG-business-card.pdf');
    status.textContent = 'Saved FRVG-business-card.pdf — scan that file or a print. Screen scans on dark cards are unreliable.';
  } catch (e) {
    console.error(e);
    status.style.color = '#f87171';
    status.textContent = 'Could not create PDF. Try again.';
  } finally {
    btn.disabled = false;
  }
}
document.getElementById('downloadPdfBtn').addEventListener('click', downloadCardPdf);
</script>
</body>
</html>`

  fs.writeFileSync('web/public/business-card-print.html', html)
  fs.writeFileSync('FRVG-business-card-print.html', html)
  fs.writeFileSync('web/public/business-card.html', html)
  console.log('Updated QR quiet zone + crisp PDF stamp')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
