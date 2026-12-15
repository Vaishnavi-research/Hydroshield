const offers = {
  "coastal-purchase": {
    label: "Hydroshield Coastal System",
    unitLabel: "Hydroshield Coastal System",
    rate: 54999,
    rental: false,
    minimumMonths: 1
  },
  "enterprise-purchase": {
    label: "Hydroshield Project Bundle",
    unitLabel: "Hydroshield Project Bundle",
    rate: 145000,
    rental: false,
    minimumMonths: 1
  },
  "coastal-rental": {
    label: "Hydroshield Trial Access",
    unitLabel: "Hydroshield Trial Access",
    rental: true,
    minimumMonths: 3,
    packageTotal: 19500,
    extraMonthlyRate: 4000
  },
  "enterprise-rental": {
    label: "Hydroshield Project Rental",
    unitLabel: "Hydroshield Project Rental",
    rental: true,
    minimumMonths: 6,
    packageTotal: 132000,
    extraMonthlyRate: 20000
  }
};

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});
const pdfCurrency = (amount) => `INR ${Number(amount).toLocaleString("en-IN")}`;
const form = document.querySelector("#estimate-form");

if (form) {
  const offerInput = document.querySelector("#offer");
  const quantityInput = document.querySelector("#quantity");
  const termInput = document.querySelector("#term");
  const totalOutput = document.querySelector("#estimate-total");
  const unitOutput = document.querySelector("#estimate-unit");
  const breakdownOutput = document.querySelector("#estimate-breakdown");
  const termHint = document.querySelector("#term-hint");
  const status = document.querySelector("#quote-status");
  function createQuotePdf({ offer, quantity, months, total }) {
    const commands = [];
    const colors = {
      ocean: "0.03 0.18 0.22",
      ink: "0.09 0.23 0.33",
      teal: "0.14 0.49 0.6",
      muted: "0.38 0.49 0.55",
      pale: "0.93 0.96 0.97",
      line: "0.75 0.83 0.87",
      white: "1 1 1"
    };

    function safeText(value) {
      return String(value)
        .replace(/[–—]/g, "-")
        .replace(/[^\x20-\x7E]/g, "?")
        .replace(/[\\()]/g, "\\$&");
    }

    function text(x, y, size, value, color, bold) {
      const font = bold ? "F2" : "F1";
      commands.push(`BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${x} ${y} Tm (${safeText(value)}) Tj ET`);
    }

    function rightText(right, y, size, value, color, bold) {
      const approximateWidth = String(value).length * size * (bold ? 0.56 : 0.52);
      text(right - approximateWidth, y, size, value, color, bold);
    }

    function rect(x, y, width, height, color) {
      commands.push(`${color} rg ${x} ${y} ${width} ${height} re f`);
    }

    function rule(x1, y1, x2, y2, color, width) {
      commands.push(`${color} RG ${width || 0.7} w ${x1} ${y1} m ${x2} ${y2} l S`);
    }

    const issued = new Date();
    const dateStamp = `${issued.getFullYear()}${String(issued.getMonth() + 1).padStart(2, "0")}${String(issued.getDate()).padStart(2, "0")}`;
    const reference = `HS-${dateStamp}-${String(issued.getHours()).padStart(2, "0")}${String(issued.getMinutes()).padStart(2, "0")}${String(issued.getSeconds()).padStart(2, "0")}`;
    const issueDate = issued.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    const extraMonths = offer.rental ? months - offer.minimumMonths : 0;
    const itemRows = offer.rental
      ? [{
          description: `${offer.unitLabel} rental - ${offer.minimumMonths}-month package`,
          rate: offer.packageTotal,
          amount: offer.packageTotal * quantity
        }].concat(extraMonths > 0 ? [{
          description: `Rental extension - ${extraMonths} additional month${extraMonths === 1 ? "" : "s"}`,
          rate: extraMonths * offer.extraMonthlyRate,
          amount: extraMonths * offer.extraMonthlyRate * quantity
        }] : [])
      : [{
          description: offer.label,
          rate: offer.rate,
          amount: offer.rate * quantity
        }];

    rect(0, 728, 595, 114, colors.ocean);
    commands.push(`${colors.pale} RG 1.3 w 45 784 m 45 796 54 805 66 805 c 78 805 87 796 87 784 c 87 772 78 763 66 763 c 54 763 45 772 45 784 c S`);
    commands.push(`${colors.pale} RG 0.9 w 47 785 m 53 790 79 790 85 785 c S 47 780 m 53 785 79 785 85 780 c S 47 775 m 53 780 79 780 85 775 c S`);
    text(101, 791, 18, "HYDROSHIELD", colors.white, true);
    text(102, 775, 8, "ADAPTIVE MARINE SYSTEMS", colors.pale, false);
    rightText(550, 793, 22, "QUOTE", colors.white, true);
    rightText(550, 776, 8, "PLANNING ESTIMATE", colors.pale, true);

    text(45, 695, 7, "QUOTE REFERENCE", colors.muted, true);
    text(45, 679, 10, reference, colors.ink, true);
    text(320, 695, 7, "ISSUED", colors.muted, true);
    text(320, 679, 10, issueDate, colors.ink, true);
    rule(45, 662, 550, 662, colors.line);

    text(45, 635, 15, offer.label, colors.ink, true);
    text(45, 617, 8, offer.rental ? `RENTAL TERM: ${months} MONTHS` : "PURCHASE", colors.teal, true);

    rect(45, 576, 505, 25, colors.ocean);
    text(54, 585, 8, "DESCRIPTION", colors.white, true);
    rightText(414, 585, 8, "UNIT PRICE", colors.white, true);
    rightText(472, 585, 8, "QTY", colors.white, true);
    rightText(540, 585, 8, "AMOUNT", colors.white, true);

    const rowHeight = 42;
    itemRows.forEach((row, index) => {
      const rowBottom = 534 - (index * rowHeight);
      if (index % 2 === 0) rect(45, rowBottom, 505, rowHeight, colors.pale);
      text(54, rowBottom + 23, 9, row.description, colors.ink, false);
      rightText(414, rowBottom + 23, 9, pdfCurrency(row.rate), colors.ink, false);
      rightText(472, rowBottom + 23, 9, String(quantity), colors.ink, false);
      rightText(540, rowBottom + 23, 9, pdfCurrency(row.amount), colors.ink, false);
      rule(45, rowBottom, 550, rowBottom, colors.line, 0.45);
    });

    const rowsBottom = 534 - (itemRows.length * rowHeight);
    const totalsTop = rowsBottom - 22;
    rightText(470, totalsTop, 9, "Subtotal", colors.muted, false);
    rightText(540, totalsTop, 9, pdfCurrency(total), colors.ink, false);
    rightText(470, totalsTop - 18, 8, "GST", colors.muted, false);
    rightText(540, totalsTop - 18, 8, "Excluded", colors.muted, false);
    rect(368, totalsTop - 49, 182, 23, colors.pale);
    text(378, totalsTop - 41, 9, "ESTIMATED TOTAL", colors.ocean, true);
    rightText(540, totalsTop - 41, 11, pdfCurrency(total), colors.ocean, true);

    const termsTop = totalsTop - 78;
    text(45, termsTop, 8, "TERMS & NOTES", colors.teal, true);
    rule(45, termsTop - 7, 550, termsTop - 7, colors.line);
    text(45, termsTop - 25, 8, "Planning estimate only; all amounts are in INR and exclude GST.", colors.ink, false);
    text(45, termsTop - 40, 8, "Payment due within 10 days of invoice date is proposed and subject to written agreement.", colors.ink, false);
    text(45, termsTop - 55, 8, "Final price depends on confirmed scope, availability, delivery, installation and service.", colors.ink, false);

    rule(45, 83, 550, 83, colors.line);
    text(45, 64, 10, "Thank you for considering Hydroshield.", colors.ocean, true);
    text(45, 48, 7, "MEASURE  |  ADAPT  |  LEARN", colors.muted, true);
    rightText(550, 48, 7, "Illustrative quote - not a tax invoice", colors.muted, false);

    const stream = commands.join("\n");
    const objects = [
      null,
      "<< /Type /Catalog /Pages 2 0 R >>",
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>",
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"
    ];
    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    for (let id = 1; id < objects.length; id += 1) {
      offsets[id] = pdf.length;
      pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
    }
    const xrefOffset = pdf.length;
    pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
    for (let id = 1; id < objects.length; id += 1) {
      pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
    return new Blob([pdf], { type: "application/pdf" });
  }

  function updateEstimate() {
    const offer = offers[offerInput.value];
    const quantity = Number(quantityInput.value);
    const requestedTerm = Number(termInput.value);

    if (!offer || !Number.isSafeInteger(quantity) || quantity < 1) {
      totalOutput.textContent = "Enter a valid quantity";
      unitOutput.textContent = "—";
      breakdownOutput.textContent = "Quantity must be a whole number greater than zero.";
      status.textContent = "Enter a valid quantity to calculate an estimate.";
      return;
    }

    if (offer.rental && (!Number.isSafeInteger(requestedTerm) || requestedTerm < 1)) {
      totalOutput.textContent = "Enter a valid term";
      unitOutput.textContent = "—";
      breakdownOutput.textContent = "Rental term must be a whole number of months greater than zero.";
      status.textContent = "Enter a valid rental term to calculate an estimate.";
      return;
    }

    const months = offer.rental ? Math.max(offer.minimumMonths, requestedTerm || 0) : 1;
    const perUnit = offer.rental
      ? offer.packageTotal + ((months - offer.minimumMonths) * offer.extraMonthlyRate)
      : offer.rate;
    const total = perUnit * quantity;

    if (!Number.isSafeInteger(total)) {
      totalOutput.textContent = "Quantity is too large";
      unitOutput.textContent = "—";
      breakdownOutput.textContent = "Reduce the quantity to calculate this estimate.";
      status.textContent = "The estimate is too large to calculate safely.";
      return;
    }

    totalOutput.textContent = currency.format(total);
    unitOutput.textContent = currency.format(perUnit);
    if (offer.rental) {
      const extraMonths = months - offer.minimumMonths;
      breakdownOutput.textContent = extraMonths > 0
        ? `${quantity} ${offer.unitLabel.toLowerCase()}${quantity === 1 ? "" : "s"} × ${currency.format(offer.packageTotal)} package + ${currency.format(offer.extraMonthlyRate)} × ${extraMonths} extra month${extraMonths === 1 ? "" : "s"}`
        : `${quantity} ${offer.unitLabel.toLowerCase()}${quantity === 1 ? "" : "s"} × ${currency.format(offer.packageTotal)} for ${offer.minimumMonths} months`;
    } else {
      breakdownOutput.textContent = `${quantity} ${offer.unitLabel.toLowerCase()}${quantity === 1 ? "" : "s"} × ${currency.format(offer.rate)} per unit`;
    }
    status.textContent = offer.rental && requestedTerm < offer.minimumMonths
      ? `Minimum modelled rental term is ${offer.minimumMonths} months; estimate uses that minimum.`
      : "Illustrative estimate only. No enquiry has been sent.";
  }

  function configureOffer() {
    const offer = offers[offerInput.value];
    if (!offer) return;
    termInput.disabled = !offer.rental;
    termInput.min = String(offer.minimumMonths);
    termHint.textContent = offer.rental
      ? `Modelled minimum: ${offer.minimumMonths} months.`
      : "Only applies to rental offers.";
    if (offer.rental && Number(termInput.value) < offer.minimumMonths) {
      termInput.value = String(offer.minimumMonths);
    }
    updateEstimate();
  }

  offerInput.addEventListener("change", configureOffer);
  quantityInput.addEventListener("input", updateEstimate);
  termInput.addEventListener("input", updateEstimate);

  document.querySelectorAll("[data-offer]").forEach((link) => {
    link.addEventListener("click", () => {
      if (offers[link.dataset.offer]) {
        offerInput.value = link.dataset.offer;
        document.querySelectorAll(".offer-card").forEach((card) => {
          card.classList.toggle("is-selected", card === link);
        });
        configureOffer();
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const offer = offers[offerInput.value];
    const quantity = Number(quantityInput.value);
    const months = offer.rental ? Math.max(offer.minimumMonths, Number(termInput.value)) : 1;
    const perUnit = offer.rental
      ? offer.packageTotal + ((months - offer.minimumMonths) * offer.extraMonthlyRate)
      : offer.rate;
    const total = perUnit * quantity;
    if (!Number.isSafeInteger(total)) {
      status.textContent = "The estimate is too large to create a quote safely.";
      return;
    }

    const file = createQuotePdf({ offer, quantity, months, total });
    const url = URL.createObjectURL(file);
    const download = document.createElement("a");
    download.href = url;
    download.download = "hydroshield-quote.pdf";
    document.body.appendChild(download);
    download.click();
    download.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = "Quote PDF downloaded to this device. No enquiry was sent.";
  });

  configureOffer();
}
