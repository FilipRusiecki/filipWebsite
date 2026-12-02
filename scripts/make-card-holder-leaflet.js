const fs = require('fs')
const QRCode = require('qrcode')

const BUSINESS_URL = 'https://frvg.net/business'
// Sized from pen reference (standard Bic ≈ 147–150mm):
// height ≈ pen body, width ≈ half pen → ~80 × 130 mm
const W = 80
const H = 130

async function main() {
  const dataUrl = await QRCode.toDataURL(BUSINESS_URL, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    width: 800,
    margin: 4,
    color: { dark: '#000000', light: '#ffffff' },
  })

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>FRVG — Card Holder Leaflet</title>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@600;800&family=Manrope:wght@500;700;800&display=swap" rel="stylesheet"/>
<style>
:root{
  --ink:#0b0a09;
  --gold:#e0b84a;
  --gold-hot:#ffd56a;
  --gold-deep:#9a7420;
  --text:#f7f3ea;
  --muted:rgba(247,243,234,.72);
}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#171513;color:var(--text);font-family:Manrope,Arial,Helvetica,sans-serif}
.screen-only{max-width:720px;margin:0 auto;padding:24px 18px 8px;color:#c9c4bb}
.screen-only h1{margin:0 0 8px;font-size:1.25rem;font-family:Orbitron,sans-serif;color:var(--text)}
.screen-only p{margin:0 0 10px;font-size:.95rem;line-height:1.45}
.screen-only a{color:var(--gold-hot)}
.screen-only button{
  appearance:none;border:0;background:linear-gradient(135deg,var(--gold-hot),var(--gold));
  color:var(--ink);font-weight:800;padding:11px 16px;cursor:pointer;margin-top:6px;
}
.wrap{display:flex;justify-content:center;padding:12px 16px 36px}
.leaflet{
  width:${W}mm;height:${H}mm;position:relative;overflow:hidden;
  background:
    radial-gradient(95% 55% at 110% -8%, rgba(255,213,106,.42), transparent 48%),
    radial-gradient(80% 50% at -20% 110%, rgba(224,184,74,.22), transparent 50%),
    linear-gradient(155deg,#1c1916 0%, #0b0a09 52%, #16120c 100%);
  box-shadow:0 18px 50px rgba(0,0,0,.45), 0 0 0 1px rgba(224,184,74,.35);
  padding:4mm 5mm 0 6.5mm;
  display:flex;flex-direction:column;
}
.leaflet::before{
  content:"";position:absolute;left:0;top:0;bottom:0;width:2.4mm;
  background:linear-gradient(180deg,var(--gold-hot),var(--gold-deep));
}
.leaflet::after{
  content:"";position:absolute;inset:0;pointer-events:none;
  background:
    linear-gradient(115deg, transparent 0 60%, rgba(255,213,106,.07) 60% 61%, transparent 61%),
    repeating-linear-gradient(90deg, rgba(255,255,255,.02) 0 1px, transparent 1px 16px);
}
/* Content hugs the top — bottom ~half empty for holder cover */
.inner{
  position:relative;z-index:1;
  display:flex;flex-direction:column;align-items:center;gap:2mm;
  height:auto;
  max-height:48%;
  flex:0 0 auto;
  text-align:center;
}
.holder-zone{flex:1 1 auto;min-height:0}
.brand{
  font-family:Orbitron,sans-serif;font-size:9pt;letter-spacing:.26em;
  font-weight:800;color:var(--gold-hot);
  text-shadow:0 0 18px rgba(224,184,74,.4);
}
.badge{
  display:inline-block;width:fit-content;
  border:0.35mm solid rgba(224,184,74,.75);
  background:rgba(224,184,74,.14);
  color:var(--gold-hot);font-size:6pt;font-weight:800;
  letter-spacing:.1em;text-transform:uppercase;padding:0.8mm 2mm;
}
.service{
  font-family:Orbitron,sans-serif;font-size:10pt;font-weight:800;
  line-height:1.08;letter-spacing:.01em;color:var(--gold-hot);
  text-shadow:0 0 16px rgba(224,184,74,.35);
}
.chips{display:flex;flex-wrap:wrap;justify-content:center;gap:1.2mm}
.chip{
  border:1px solid rgba(224,184,74,.5);
  background:rgba(224,184,74,.08);
  color:var(--text);font-size:5.8pt;font-weight:700;padding:0.9mm 1.6mm;
}
.qr-wrap{
  display:flex;flex-direction:column;align-items:center;gap:1.6mm;
  width:100%;
  border:1px solid rgba(224,184,74,.45);
  background:rgba(255,255,255,.03);
  padding:2.4mm;
}
.qr{
  width:24mm;height:24mm;background:#fff;border:1.5px solid var(--gold);padding:1.5mm;
}
.qr img{width:100%;height:100%;display:block;image-rendering:pixelated}
.cta{display:flex;flex-direction:column;align-items:center;gap:0.8mm}
.scan{
  font-family:Orbitron,sans-serif;font-size:6pt;font-weight:800;
  letter-spacing:.1em;text-transform:uppercase;color:var(--gold-hot);
}
.url{
  font-family:Orbitron,sans-serif;font-size:7.2pt;font-weight:800;color:var(--text);
}
.hook{
  font-family:Orbitron,sans-serif;font-size:6pt;font-weight:800;
  color:var(--text);letter-spacing:.02em;line-height:1.3;
}

@media print{
  @page{ size: ${W}mm ${H}mm; margin: 0; }
  html, body{
    width:${W}mm;height:${H}mm;margin:0!important;padding:0!important;
    background:#0b0a09!important;
    -webkit-print-color-adjust:exact!important;
    print-color-adjust:exact!important;
    color-adjust:exact!important;
  }
  .screen-only{display:none!important}
  .wrap{margin:0!important;padding:0!important;width:${W}mm;height:${H}mm}
  .leaflet,.leaflet *,.leaflet::before,.leaflet::after{
    -webkit-print-color-adjust:exact!important;
    print-color-adjust:exact!important;
    color-adjust:exact!important;
  }
  .leaflet{
    margin:0!important;box-shadow:none!important;
    width:${W}mm!important;height:${H}mm!important;
  }
}
</style>
</head>
<body>
<div class="screen-only">
  <h1>FRVG card-holder leaflet</h1>
  <p>Vertical <strong>${W}×${H} mm</strong> · content hugged to top · bottom half empty for holder · QR → <a href="${BUSINESS_URL}" target="_blank" rel="noreferrer">${BUSINESS_URL}</a></p>
  <p>Print tip: Headers/footers off, scale 100%. In Chrome turn on <strong>Background graphics</strong>.</p>
  <button type="button" onclick="window.print()">Print / Save PDF</button>
</div>

<div class="wrap">
  <div class="leaflet">
    <div class="inner">
      <div class="brand">FRVG</div>
      <div class="badge">Open For Clients</div>
      <div class="service">I Make Websites<br/>&amp; Web Apps</div>
      <div class="chips">
        <div class="chip">Portfolios</div>
        <div class="chip">Shops</div>
        <div class="chip">Brands</div>
        <div class="chip">Booking</div>
        <div class="chip">Complex Builds</div>
      </div>
      <div class="qr-wrap">
        <div class="qr">
          <img src="${dataUrl}" alt="QR code to frvg.net/business" width="280" height="280"/>
        </div>
        <div class="cta">
          <div class="scan">Scan To Enquire</div>
          <div class="url">frvg.net/business</div>
          <div class="hook">No scan? Type the link.</div>
        </div>
      </div>
    </div>
    <div class="holder-zone" aria-hidden="true"></div>
  </div>
</div>
</body>
</html>`

  fs.writeFileSync('FRVG-card-holder-leaflet.html', html)
  fs.writeFileSync('web/public/card-holder-leaflet.html', html)
  console.log(`Card-holder leaflet written at ${W}×${H} mm`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
