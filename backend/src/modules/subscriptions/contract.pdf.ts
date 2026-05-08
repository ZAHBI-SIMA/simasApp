/**
 * contract.pdf.ts
 * Génère le PDF du contrat d'assurance santé EFFICIENCE'IES
 * Reproduit le document officiel SIM ASSURANCES / NOVELIA ASSURANCES
 *
 * IMPORTANT : utilise un buffer mémoire pour éviter tout PDF tronqué en cas d'erreur.
 */

// ── Import pdfkit (CommonJS, esModuleInterop) ──────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-var-requires
const PDFDocument = require('pdfkit') as typeof import('pdfkit');

import { Response } from 'express';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ContractData {
  contractNumber:   string;
  subscriberName:   string;
  subscriberPhone:  string;
  formulaName:      string;
  coverageType:     string | null;
  premiumPaid:      string | null;
  startDate:        string | null;
  endDate:          string | null;
  paidAt:           string | null;
  activityType:     string | null;
  activityClass:    string | null;
  productName:      string;
  insuredPersons:   InsuredPerson[];
  guarantees:       GuaranteeCategory[];
}

export interface InsuredPerson {
  type:       string;
  name:       string;
  birthDate?: string;
  gender?:    string;
  phone?:     string;
  cmuNumber?: string;
  profession?: string;
}

export interface GuaranteeCategory {
  code?:        string;
  category:     string;
  coverageRate?: string;
  items?:       string[];
}

// ── Couleurs & dimensions ─────────────────────────────────────────────────────
const C = {
  primary:   '#004B9C',
  accent:    '#E8A000',
  light:     '#EEF4FC',
  text:      '#1A1A2E',
  sub:       '#4A5568',
  white:     '#FFFFFF',
  border:    '#CBD5E0',
  green:     '#059669',
  gray:      '#718096',
  tableHead: '#2C5282',
};

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const M      = 45;
const COL_W  = PAGE_W - M * 2;

// ── Helpers ───────────────────────────────────────────────────────────────────

const fmt = (iso: string | null | undefined): string => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch { return iso; }
};

const fmtAmt = (v: string | null | undefined): string => {
  if (!v) return '—';
  const n = parseInt(v);
  return isNaN(n) ? '—' : n.toLocaleString('fr-FR') + ' FCFA';
};

const personTypeLabel = (type: string): string => {
  if (!type) return 'Assuré';
  if (type.startsWith('enfant_supp_')) return 'Enfant supplémentaire';
  const map: Record<string, string> = {
    principal: 'Assuré principal', conjoint: 'Conjoint(e)',
    enfant: 'Enfant', parent: 'Parent', autre: 'Autre',
  };
  return map[type] ?? type;
};

// ── Primitives de dessin ──────────────────────────────────────────────────────

function rect(doc: PDFKit.PDFDocument, x: number, y: number, w: number, h: number, fill: string, strokeColor?: string): void {
  if (strokeColor) {
    doc.rect(x, y, w, h).fillAndStroke(fill, strokeColor);
  } else {
    doc.rect(x, y, w, h).fill(fill);
  }
}

function text(
  doc: PDFKit.PDFDocument,
  str: string,
  x: number,
  y: number,
  opts: { width?: number; align?: string; color?: string; fontSize?: number; bold?: boolean },
): void {
  const { width, align = 'left', color = C.text, fontSize = 8, bold = false } = opts;
  doc.font(bold ? 'Helvetica-Bold' : 'Helvetica')
     .fontSize(fontSize)
     .fillColor(color);
  const textOpts: PDFKit.Mixins.TextOptions = { align: align as any };
  if (width !== undefined) textOpts.width = Math.max(width, 1);
  doc.text(str ?? '', x, y, textOpts);
}

function sectionHeader(doc: PDFKit.PDFDocument, title: string, y: number): number {
  rect(doc, M, y, COL_W, 18, C.tableHead);
  text(doc, title.toUpperCase(), M + 8, y + 5, { color: C.white, fontSize: 7.5, bold: true });
  return y + 22;
}

// ── Ligne de tableau ──────────────────────────────────────────────────────────

interface Col {
  text: string;
  x: number;
  w: number;
  align?: 'left' | 'right' | 'center';
  bold?: boolean;
}

function drawRow(doc: PDFKit.PDFDocument, cols: Col[], y: number, h: number, bg: string, textColor = C.text, fs = 7.5): void {
  for (const col of cols) {
    rect(doc, col.x, y, col.w, h, bg, C.border);
  }
  for (const col of cols) {
    const w = Math.max(col.w - 8, 1);
    doc.font(col.bold ? 'Helvetica-Bold' : 'Helvetica')
       .fontSize(fs)
       .fillColor(textColor);
    doc.text(col.text ?? '', col.x + 4, y + Math.max((h - fs) / 2, 1), { width: w, align: col.align ?? 'left' });
  }
}

function drawHeadRow(doc: PDFKit.PDFDocument, cols: Col[], y: number, h = 16): void {
  for (const col of cols) {
    rect(doc, col.x, y, col.w, h, C.tableHead, C.border);
  }
  for (const col of cols) {
    const w = Math.max(col.w - 8, 1);
    doc.font('Helvetica-Bold').fontSize(7).fillColor(C.white);
    doc.text(col.text ?? '', col.x + 4, y + Math.max((h - 7) / 2, 1), { width: w, align: col.align ?? 'center' });
  }
}

// ── En-tête pages intérieures ─────────────────────────────────────────────────

function pageHeader(doc: PDFKit.PDFDocument): void {
  rect(doc, M, M, COL_W, 20, C.primary);
  text(doc, "CONTRAT D'ASSURANCE SANTÉ  –  EFFICIENCE'IES", M + 8, M + 6, {
    color: C.white, fontSize: 7, bold: true,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// GÉNÉRATEUR PRINCIPAL (avec buffer mémoire)
// ─────────────────────────────────────────────────────────────────────────────

export function generateContractPdf(data: ContractData, res: Response): void {
  try {
    const doc = new PDFDocument({
      size: 'A4',
      margin: M,
      bufferPages: true,
      info: {
        Title:   `Contrat d'assurance santé – ${data.contractNumber}`,
        Author:  'SIM ASSURANCES',
        Subject: "EFFICIENCE'IES – Contrat d'assurance santé",
        Creator: 'SimasApp',
      },
    });

    // Collecter tout en mémoire
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));

    doc.on('end', () => {
      try {
        const pdfBuffer = Buffer.concat(chunks);
        const safeName  = (data.contractNumber ?? 'contrat').replace(/[^a-zA-Z0-9-_]/g, '-');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="contrat-${safeName}.pdf"`);
        res.setHeader('Content-Length', pdfBuffer.length);
        res.end(pdfBuffer);
      } catch (e) {
        console.error('[PDF] Erreur envoi réponse:', e);
        if (!res.headersSent) {
          res.status(500).json({ success: false, message: 'Erreur génération PDF' });
        }
      }
    });

    doc.on('error', (err: Error) => {
      console.error('[PDF] Erreur pdfkit:', err);
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: 'Erreur génération PDF' });
      }
    });

    // ── Dessiner le contenu ─────────────────────────────────────────────────

    // Page 1 — Couverture
    drawCover(doc, data);

    // Page 2 — Conditions Particulières
    doc.addPage();
    drawConditionsParticulieres(doc, data);

    // Page 3 — Tableau Récapitulatif des Primes
    doc.addPage();
    drawTableauPrimes(doc, data);

    // Page 4 — Listing des Assurés
    doc.addPage();
    drawListingAssures(doc, data);

    // Page 5 — Conditions Générales (Articles I–VI)
    doc.addPage();
    drawArticlesItoVI(doc);

    // Page 6 — Conditions Générales (Articles VII–XII)
    doc.addPage();
    drawArticlesVIItoXII(doc);

    // Page 7 — Barème des prestations (Pt. 1)
    doc.addPage();
    drawBaremePart1(doc);

    // Page 8 — Barème des prestations (Pt. 2)
    doc.addPage();
    drawBaremePart2(doc);

    // Page 9 — Réseau de soins
    doc.addPage();
    drawReseauSoins(doc);

    // Page 10 — Exclusions
    doc.addPage();
    drawExclusions(doc);

    // Page 11 — Affections Rachetables
    doc.addPage();
    drawAffectionsRachetables(doc);

    doc.end();

  } catch (err) {
    console.error('[PDF] Erreur génération:', err);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Erreur lors de la génération du contrat PDF' });
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE 1 — COUVERTURE
// ─────────────────────────────────────────────────────────────────────────────

function drawCover(doc: PDFKit.PDFDocument, data: ContractData): void {
  // Fond haut
  rect(doc, 0, 0, PAGE_W, 220, C.primary);

  // Titre
  doc.font('Helvetica-Bold').fontSize(22).fillColor(C.white)
     .text("CONTRAT D'ASSURANCE SANTÉ", M, 55, { align: 'center', width: COL_W });
  doc.font('Helvetica-Bold').fontSize(26).fillColor(C.accent)
     .text("EFFICIENCE'IES", M, 88, { align: 'center', width: COL_W });
  doc.font('Helvetica').fontSize(11).fillColor(C.white)
     .text('Assurance Individuelle & Collective', M, 124, { align: 'center', width: COL_W });

  // Ligne accent
  rect(doc, M + 80, 152, COL_W - 160, 2, C.accent);

  // Fiche contrat
  rect(doc, M, 190, COL_W, 220, C.white, C.border);
  doc.font('Helvetica-Bold').fontSize(10).fillColor(C.primary)
     .text('INFORMATIONS DU CONTRAT', M + 16, 206);
  rect(doc, M, 222, COL_W, 1, C.border);

  const infoItems: [string, string][] = [
    ['N° DE POLICE',        data.contractNumber || '—'],
    ['SOUSCRIPTEUR',        data.subscriberName || '—'],
    ['PRODUIT',             data.productName    || '—'],
    ['FORMULE',             data.formulaName    || '—'],
    ['DATE D\'EFFET',       fmt(data.startDate)],
    ['DATE D\'EXPIRATION',  fmt(data.endDate)],
    ['PRIME TOTALE TTC',    fmtAmt(data.premiumPaid)],
  ];

  let iy = 228;
  for (let i = 0; i < infoItems.length; i++) {
    const [label, value] = infoItems[i];
    const bg = i % 2 === 0 ? C.light : C.white;
    rect(doc, M, iy, COL_W, 20, bg);
    doc.font('Helvetica-Bold').fontSize(7.5).fillColor(C.sub)
       .text(label, M + 12, iy + 6);
    doc.font('Helvetica').fontSize(8.5).fillColor(C.text)
       .text(value, M + 190, iy + 5, { width: COL_W - 200 });
    iy += 20;
  }

  // Zone logos
  rect(doc, M, 422, COL_W, 1, C.border);
  const logoY = 438;
  const boxW  = COL_W / 2 - 8;

  rect(doc, M, logoY, boxW, 80, C.light, C.border);
  doc.font('Helvetica-Bold').fontSize(13).fillColor(C.primary)
     .text('SIM ASSURANCES', M + 8, logoY + 18, { width: boxW - 16, align: 'center' });
  doc.font('Helvetica').fontSize(8).fillColor(C.sub)
     .text('Courtier en Assurances', M + 8, logoY + 40, { width: boxW - 16, align: 'center' });

  rect(doc, M + boxW + 16, logoY, boxW, 80, C.light, C.border);
  doc.font('Helvetica-Bold').fontSize(12).fillColor(C.primary)
     .text('NOVELIA ASSURANCES', M + boxW + 24, logoY + 12, { width: boxW - 16, align: 'center' });
  doc.font('Helvetica').fontSize(8).fillColor(C.sub)
     .text("Compagnie d'Assurance\nCocody, II Plateaux Derrière Soccoce\nTél. Médecin Conseil : 0141751272",
           M + boxW + 24, logoY + 32, { width: boxW - 16, align: 'center', lineGap: 2 });

  // Pied de page
  rect(doc, 0, PAGE_H - 70, PAGE_W, 70, C.primary);
  doc.font('Helvetica').fontSize(7.5).fillColor(C.white)
     .text('Ce document est strictement confidentiel et constitue le contrat d\'assurance santé de l\'assuré.',
           M, PAGE_H - 56, { align: 'center', width: COL_W });
  doc.font('Helvetica-Bold').fontSize(8.5).fillColor(C.accent)
     .text('www.simassurances.ci  |  SIM ASSURANCES – CÔTE D\'IVOIRE',
           M, PAGE_H - 40, { align: 'center', width: COL_W });
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE 2 — CONDITIONS PARTICULIÈRES
// ─────────────────────────────────────────────────────────────────────────────

function drawConditionsParticulieres(doc: PDFKit.PDFDocument, data: ContractData): void {
  pageHeader(doc);
  let y = M + 28;

  y = sectionHeader(doc, 'CONDITIONS PARTICULIÈRES SANTÉ', y) + 4;

  const LW = 175; // largeur colonne label
  const VW = COL_W - LW; // largeur colonne valeur
  const RH = 18;

  const rows: [string, string][] = [
    ['Contrat N°',              data.contractNumber || '—'],
    ["Date d'émission",         fmt(data.paidAt ?? new Date().toISOString())],
    ["Date d'effet",            fmt(data.startDate)],
    ["Date d'expiration",       fmt(data.endDate)],
    ["L'assureur",              'SIM ASSURANCES'],
    ['Gestionnaire',            'NOVELIA ASSURANCES'],
    ['Le souscripteur',         data.subscriberName || '—'],
    ['Téléphone',               data.subscriberPhone || '—'],
    ['Type de couverture',      data.coverageType ?? '—'],
    ['Activité',                data.activityType ?? '—'],
    ["Classe d'activité",       data.activityClass ?? '—'],
  ];

  for (let i = 0; i < rows.length; i++) {
    const [label, value] = rows[i];
    const bg = i % 2 === 0 ? C.light : C.white;
    rect(doc, M, y, LW, RH, C.tableHead, C.border);
    doc.font('Helvetica-Bold').fontSize(7.5).fillColor(C.white)
       .text(label, M + 6, y + 5, { width: LW - 12 });
    rect(doc, M + LW, y, VW, RH, bg, C.border);
    doc.font('Helvetica').fontSize(7.5).fillColor(C.text)
       .text(value, M + LW + 6, y + 5, { width: VW - 12 });
    y += RH;
  }

  y += 14;
  y = sectionHeader(doc, 'TABLEAU DES PRIMES', y) + 4;

  const prem     = data.premiumPaid ? parseInt(data.premiumPaid) : 0;
  const net      = Math.round(prem * 0.892);
  const acc      = Math.round(prem * 0.028);
  const taxe     = prem - net - acc;
  const fNum     = (n: number) => n > 0 ? n.toLocaleString('fr-FR') + ' FCFA' : '—';

  const pCols: Col[] = [
    { text: 'Formule',      x: M,       w: 150 },
    { text: 'Prime nette',  x: M + 150, w: 90  },
    { text: 'Accessoires',  x: M + 240, w: 90  },
    { text: 'Taxe (8%)',    x: M + 330, w: 80  },
    { text: 'Total TTC',    x: M + 410, w: COL_W - 360 },
  ];
  drawHeadRow(doc, pCols, y, 18); y += 18;
  drawRow(doc, [
    { text: data.formulaName, x: M,       w: 150 },
    { text: fNum(net),         x: M + 150, w: 90,  align: 'right' },
    { text: fNum(acc),         x: M + 240, w: 90,  align: 'right' },
    { text: fNum(taxe),        x: M + 330, w: 80,  align: 'right' },
    { text: fNum(prem),        x: M + 410, w: COL_W - 360, align: 'right' },
  ], y, 20, C.light); y += 20;
  // Ligne total
  drawRow(doc, [
    { text: 'TOTAL',           x: M,       w: 150, bold: true },
    { text: fNum(net),          x: M + 150, w: 90,  align: 'right', bold: true },
    { text: fNum(acc),          x: M + 240, w: 90,  align: 'right', bold: true },
    { text: fNum(taxe),         x: M + 330, w: 80,  align: 'right', bold: true },
    { text: fNum(prem),         x: M + 410, w: COL_W - 360, align: 'right', bold: true },
  ], y, 20, '#DBEAFE', C.primary); y += 20;

  y += 24;
  y = sectionHeader(doc, 'SIGNATURES', y) + 10;

  const sigW = Math.floor((COL_W - 20) / 3);
  const sigH = 70;
  const sigLabels = ["L'ASSUREUR", 'LE GESTIONNAIRE', 'LE SOUSCRIPTEUR'];
  const sigVals   = ['SIM ASSURANCES', 'NOVELIA ASSURANCES', data.subscriberName];

  for (let i = 0; i < 3; i++) {
    const sx = M + i * (sigW + 10);
    rect(doc, sx, y, sigW, sigH, C.light, C.border);
    doc.font('Helvetica-Bold').fontSize(7.5).fillColor(C.primary)
       .text(sigLabels[i], sx + 6, y + 8, { width: sigW - 12 });
    doc.font('Helvetica').fontSize(7).fillColor(C.sub)
       .text(sigVals[i], sx + 6, y + 22, { width: sigW - 12 });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE 3 — TABLEAU RÉCAPITULATIF DES PRIMES
// ─────────────────────────────────────────────────────────────────────────────

function drawTableauPrimes(doc: PDFKit.PDFDocument, data: ContractData): void {
  pageHeader(doc);
  let y = M + 28;

  y = sectionHeader(doc, 'TABLEAU RÉCAPITULATIF DES PRIMES', y) + 6;

  doc.font('Helvetica').fontSize(7.5).fillColor(C.sub)
     .text(`Contrat N° : ${data.contractNumber}   |   ${data.subscriberName}   |   ${data.formulaName}`,
           M, y, { width: COL_W }); y += 16;

  const subCols: Col[] = [
    { text: 'SOUS-POLICE',  x: M,       w: 120 },
    { text: 'DÉSIGNATION',  x: M + 120, w: 175 },
    { text: 'PRIME NETTE',  x: M + 295, w: 85  },
    { text: 'ACCESSOIRES',  x: M + 380, w: 75  },
    { text: 'TOTAL TTC',    x: M + 455, w: COL_W - 410 },
  ];
  drawHeadRow(doc, subCols, y, 18); y += 18;

  const prem    = data.premiumPaid ? parseInt(data.premiumPaid) : 0;
  const net     = Math.round(prem * 0.892);
  const defaultCats = [
    { code: '01', name: 'Diagnostic & Consultations', pct: 0.25 },
    { code: '02', name: 'Hospitalisation & Chirurgie', pct: 0.45 },
    { code: '03', name: 'Soins médicaux & Pharmacie', pct: 0.30 },
  ];
  const cats = data.guarantees?.length
    ? data.guarantees.map((g, i) => ({
        code: String(i + 1).padStart(2, '0'),
        name: g.category || `Garantie ${i + 1}`,
        pct:  defaultCats[i]?.pct ?? (1 / Math.max(data.guarantees.length, 1)),
      }))
    : defaultCats;

  let totalNet = 0; let totalAcc = 0; let totalTTC = 0;

  for (let i = 0; i < cats.length; i++) {
    const cat   = cats[i];
    const sp    = `${data.contractNumber}/${cat.code}`;
    const cNet  = Math.round(net * cat.pct);
    const cAcc  = Math.round(cNet * 0.032);
    const cTTC  = Math.round((cNet + cAcc) * 1.08);
    totalNet += cNet; totalAcc += cAcc; totalTTC += cTTC;
    const bg = i % 2 === 0 ? C.light : C.white;
    drawRow(doc, [
      { text: sp,                             x: M,       w: 120 },
      { text: cat.name,                        x: M + 120, w: 175 },
      { text: cNet.toLocaleString('fr-FR'),    x: M + 295, w: 85,  align: 'right' },
      { text: cAcc.toLocaleString('fr-FR'),    x: M + 380, w: 75,  align: 'right' },
      { text: cTTC.toLocaleString('fr-FR'),    x: M + 455, w: COL_W - 410, align: 'right' },
    ], y, 20, bg); y += 20;
  }

  // Total
  drawRow(doc, [
    { text: 'TOTAL', x: M, w: 295, bold: true, align: 'right' },
    { text: totalNet.toLocaleString('fr-FR'), x: M + 295, w: 85,  align: 'right', bold: true },
    { text: totalAcc.toLocaleString('fr-FR'), x: M + 380, w: 75,  align: 'right', bold: true },
    { text: prem.toLocaleString('fr-FR'),     x: M + 455, w: COL_W - 410, align: 'right', bold: true },
  ], y, 22, '#DBEAFE', C.primary, 8); y += 22;

  y += 8;
  doc.font('Helvetica').fontSize(7).fillColor(C.gray)
     .text('* Montants en FCFA. Taxe applicable : 8% (réglementation ivoirienne).', M, y, { width: COL_W });
  y += 22;

  // Barème de couverture résumé
  y = sectionHeader(doc, 'BARÈME DE COUVERTURE', y) + 6;

  const covCols: Col[] = [
    { text: 'GARANTIE',           x: M,       w: 210 },
    { text: 'TAUX COUVERTURE',    x: M + 210, w: 100 },
    { text: 'PLAFOND / PERSONNE', x: M + 310, w: 135 },
    { text: 'PLAFOND / FAMILLE',  x: M + 445, w: COL_W - 400 },
  ];
  drawHeadRow(doc, covCols, y, 16); y += 16;

  const covRows: [string, string, string, string][] = [
    ['Consultations médicales',    '80%', '12 000 – 14 000 FCFA', '—'],
    ['Hospitalisation',            '80%', 'Frais réels',          '250 000 FCFA / an'],
    ['Soins médicaux & Pharmacie', '80%', 'Frais réels',          '—'],
    ['Maternité',                  '80%', 'Jusqu\'à 120 000 FCFA','100 000 FCFA / an'],
    ['Dentisterie',                '80%', 'Frais réels (D1200)',   '50 000 FCFA / an'],
    ['Optique',                    '80%', '50 000 FCFA',          'Tous les 2 ans'],
    ['Transport ambulance',        '80%', 'Frais réels',          '10 000 FCFA'],
    ['PLAFOND / PERSONNE',         '',    '500 000 FCFA',         '—'],
    ['PLAFOND / FAMILLE',          '',    '—',                    '1 000 000 FCFA'],
  ];

  for (let i = 0; i < covRows.length; i++) {
    const [nm, rate, pp, pf] = covRows[i];
    const bg   = i >= 7 ? '#DBEAFE' : (i % 2 === 0 ? C.light : C.white);
    const bold = i >= 7;
    const col  = bold ? C.primary : C.text;
    drawRow(doc, [
      { text: nm,   x: M,       w: 210, bold },
      { text: rate, x: M + 210, w: 100, align: 'center', bold },
      { text: pp,   x: M + 310, w: 135, align: 'right',  bold },
      { text: pf,   x: M + 445, w: COL_W - 400, align: 'right', bold },
    ], y, 18, bg, col); y += 18;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE 4 — LISTING DES ASSURÉS
// ─────────────────────────────────────────────────────────────────────────────

function drawListingAssures(doc: PDFKit.PDFDocument, data: ContractData): void {
  pageHeader(doc);
  let y = M + 28;

  doc.font('Helvetica-Bold').fontSize(8.5).fillColor(C.primary)
     .text('NOVELIA ASSURANCES', M, y);
  doc.font('Helvetica').fontSize(8).fillColor(C.sub)
     .text('COCODY, II PLATEAUX DERRIÈRE SOCCOCE', M, y + 12)
     .text('TÉLÉPHONE : Médecin Conseil : 0141751272', M, y + 23);
  y += 42;

  y = sectionHeader(doc, 'LISTING DES ASSURÉS', y) + 8;

  const hw = COL_W / 2;
  doc.font('Helvetica-Bold').fontSize(8).fillColor(C.text)
     .text(`CLIENT :  EFFICIENCE'IES`, M, y)
     .text(`POLICE :  ${data.contractNumber}`, M, y + 13);
  doc.font('Helvetica').fontSize(8).fillColor(C.text)
     .text(`DATE D'ÉMISSION :  ${fmt(data.paidAt ?? new Date().toISOString())}`, M + hw, y)
     .text(`DATE D'EFFET :  ${fmt(data.startDate)}`, M + hw, y + 13)
     .text(`DATE D'EXPIRATION :  ${fmt(data.endDate)}`, M + hw, y + 26);
  y += 44;

  // Tableau assurés — colonnes fixes
  const cols: Col[] = [
    { text: 'N° CARTE',    x: M,       w: 90  },
    { text: 'DATE ENTRÉE', x: M + 90,  w: 65  },
    { text: 'FORMULE',     x: M + 155, w: 70  },
    { text: 'MATR.',       x: M + 225, w: 40  },
    { text: 'FILIATION',   x: M + 265, w: 100 },
    { text: 'NOM PRÉNOM',  x: M + 365, w: COL_W - 320 },
  ];
  drawHeadRow(doc, cols, y, 16); y += 16;

  const persons = Array.isArray(data.insuredPersons) && data.insuredPersons.length
    ? data.insuredPersons
    : [{ type: 'principal', name: data.subscriberName }];

  for (let i = 0; i < persons.length; i++) {
    const p   = persons[i];
    const bg  = i % 2 === 0 ? C.light : C.white;
    const num = `${data.contractNumber}${String(i + 1).padStart(4, '0')}`;
    drawRow(doc, [
      { text: num,                                    x: M,       w: 90  },
      { text: fmt(data.startDate),                    x: M + 90,  w: 65  },
      { text: (data.formulaName || '').substring(0, 12), x: M + 155, w: 70 },
      { text: String(i + 1),                          x: M + 225, w: 40, align: 'center' },
      { text: personTypeLabel(p.type),                x: M + 265, w: 100 },
      { text: (p.name || '').toUpperCase(),            x: M + 365, w: COL_W - 320 },
    ], y, 22, bg); y += 22;
  }

  y += 10;
  const pCount = persons.length;
  const pMain  = persons.filter(p => p.type === 'principal').length;
  const pConj  = persons.filter(p => p.type === 'conjoint').length;
  const pEnf   = persons.filter(p => p.type === 'enfant' || p.type?.startsWith('enfant')).length;
  doc.font('Helvetica').fontSize(7).fillColor(C.sub)
     .text(`TOTAL : ${pCount}   |   ASSURÉ PRINCIPAL : ${pMain}   |   CONJOINT : ${pConj}   |   ENFANT : ${pEnf}`,
           M, y, { width: COL_W });
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE 5 — CONDITIONS GÉNÉRALES – ARTICLES I–VI
// ─────────────────────────────────────────────────────────────────────────────

function drawArticlesItoVI(doc: PDFKit.PDFDocument): void {
  pageHeader(doc);
  let y = M + 28;

  y = sectionHeader(doc, 'CONDITIONS GÉNÉRALES', y) + 8;

  const articles: [string, string][] = [
    ['Article I – Objet du contrat',
     "Le présent contrat a pour objet de couvrir les frais médicaux, chirurgicaux, pharmaceutiques et d'hospitalisation engagés par l'assuré et les membres de sa famille garantis, en cas de maladie ou d'accident survenu pendant la période de validité du contrat."],
    ['Article II – Période de couverture',
     "La garantie est acquise à compter de la date d'effet mentionnée dans les Conditions Particulières et se renouvelle par tacite reconduction pour une période d'un (1) an, sauf résiliation par l'une des parties par lettre recommandée avec accusé de réception trois (3) mois avant l'échéance."],
    ['Article III – Gestion des prestations',
     "La gestion technique et médicale du contrat est confiée à NOVELIA ASSURANCES, sis à Cocody, II Plateaux Derrière Soccoce. Tout recours aux soins, demande de remboursement ou prise en charge doit être adressé directement à NOVELIA ASSURANCES (Tél. Médecin Conseil : 0141751272)."],
    ['Article IV – Système Tiers-Payant',
     "L'assureur met en place un système de Tiers-Payant permettant à l'assuré de bénéficier de soins auprès des prestataires agréés du réseau sans avancer les frais, sous réserve de présentation de sa carte d'assuré. La liste des prestataires est transmise à la souscription et régulièrement mise à jour."],
    ['Article V – Bénéficiaires',
     "Peuvent bénéficier des garanties :\n- L'assuré principal, jusqu'à l'âge de 70 ans.\n- Le conjoint de l'assuré principal, jusqu'à 70 ans.\n- Les enfants à charge jusqu'à 21 ans, porté à 25 ans pour les étudiants.\n- Tout autre bénéficiaire expressément mentionné dans les Conditions Particulières."],
    ['Article VI – Territorialité',
     "Les garanties s'appliquent exclusivement sur le territoire de la République de CÔTE D'IVOIRE. Tout soin réalisé à l'étranger est exclu, sauf disposition contractuelle contraire mentionnée dans les Conditions Particulières."],
  ];

  for (const [title, body] of articles) {
    if (y > PAGE_H - 80) break;
    doc.font('Helvetica-Bold').fontSize(8.5).fillColor(C.primary)
       .text(title, M, y, { width: COL_W });
    y += 13;
    const h = doc.heightOfString(body, { width: COL_W - 14 });
    doc.font('Helvetica').fontSize(7.5).fillColor(C.text)
       .text(body, M + 12, y, { width: COL_W - 14, lineGap: 1.5 });
    y += h + 10;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE 6 — ARTICLES VII–XII
// ─────────────────────────────────────────────────────────────────────────────

function drawArticlesVIItoXII(doc: PDFKit.PDFDocument): void {
  pageHeader(doc);
  let y = M + 28;

  const articles: [string, string][] = [
    ['Article VII – Taux de remboursement',
     "Les frais médicaux sont remboursés à hauteur de 80% des frais réels ou du plafond contractuel, le montant le moins élevé étant retenu. Les 20% restants constituent le ticket modérateur à la charge de l'assuré."],
    ['Article VIII – Délais de carence',
     "Période pendant laquelle certaines garanties ne sont pas couvertes :\n- Maternité et accouchement : 9 mois.\n- Affections chroniques déclarées : 3 mois.\n- Soins dentaires (prothèses) : 6 mois.\n- Interventions chirurgicales non urgentes : 3 mois.\n- Hospitalisation médicale non urgente : 1 mois.\nLes soins d'urgence ne font l'objet d'aucun délai de carence."],
    ['Article IX – Clause d\'ajustement S/P',
     "En cours de contrat, si le taux de sinistralité (S/P) atteint ou dépasse 115%, l'assureur est fondé à suspendre le système de Tiers-Payant tout en maintenant les garanties de remboursement. Le rétablissement interviendra dès le retour du S/P à un niveau acceptable."],
    ['Article X – Obligations de l\'assuré',
     "L'assuré s'engage à fournir des déclarations exactes à la souscription, signaler tout changement de situation, présenter sa carte lors des soins, fournir les justificatifs originaux dans un délai de 90 jours et rembourser toute indemnité perçue indûment."],
    ['Article XI – Résiliation et suspension',
     "L'assuré peut résilier par lettre recommandée avec préavis de 3 mois avant la date d'anniversaire. L'assureur peut suspendre les garanties en cas de non-paiement de prime après mise en demeure de 15 jours. La résiliation est effective 30 jours après notification écrite."],
    ['Article XII – Prescription et litiges',
     "Toute action dérivant du présent contrat est prescrite après deux (2) ans. En cas de litige, les parties s'engagent à rechercher une solution amiable avant tout recours judiciaire. La loi applicable est la loi ivoirienne. Juridiction compétente : Abidjan."],
  ];

  for (const [title, body] of articles) {
    if (y > PAGE_H - 80) break;
    doc.font('Helvetica-Bold').fontSize(8.5).fillColor(C.primary)
       .text(title, M, y, { width: COL_W });
    y += 13;
    const h = doc.heightOfString(body, { width: COL_W - 14 });
    doc.font('Helvetica').fontSize(7.5).fillColor(C.text)
       .text(body, M + 12, y, { width: COL_W - 14, lineGap: 1.5 });
    y += h + 10;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE 7 — BARÈME DES PRESTATIONS (partie 1)
// ─────────────────────────────────────────────────────────────────────────────

function drawBaremePart1(doc: PDFKit.PDFDocument): void {
  pageHeader(doc);
  let y = M + 28;

  y = sectionHeader(doc, "BARÈME DES REMBOURSEMENTS – FORMULE CLASSIC 80%", y) + 4;

  const hCols: Col[] = [
    { text: 'PRESTATIONS',        x: M,       w: 185 },
    { text: 'TAUX',               x: M + 185, w: 55  },
    { text: 'PLAFOND / ACTE',     x: M + 240, w: 150 },
    { text: 'PLAFOND / AN',       x: M + 390, w: COL_W - 345 },
  ];
  drawHeadRow(doc, hCols, y, 14); y += 14;

  const rows: [string, string, string, string, boolean][] = [
    ['Consultation',                              '',    '',                       '', true],
    ['Consultation généraliste',                  '80%', '12 000 FCFA',            '', false],
    ['Consultation spécialiste',                  '80%', '14 000 FCFA',            '', false],
    ['Radiographie et assimilés',                 '',    '',                       '', true],
    ['Radiographie standard',                     '80%', 'Frais réels (Z1000)',    '', false],
    ['Échographie simple',                        '80%', '20 000 FCFA',            '', false],
    ['Échographie spécialisée',                   '80%', '30 000 FCFA',            '', false],
    ['Échodoppler cardiaque',                     '80%', '40 000 FCFA',            '', false],
    ['Scanner simple',                            '80%', '65 000 FCFA',            '', false],
    ['Scanner spécialisé / IRM',                  '0%',  'Non garanti',            '', false],
    ['ECG',                                       '80%', '15 000 FCFA',            '150 000', false],
    ['Holter (tensionnel / ECG)',                  '80%', '45 000 – 50 000 FCFA',   '', false],
    ['Fibroscopie digestive haute',               '80%', '60 000 FCFA',            '', false],
    ['Fond d\'œil / Champ visuel / EEG / EMG',    '80%', '10 000 – 50 000 FCFA',   '', false],
    ['Laboratoire médical',                       '',    '',                       '', true],
    ['Analyses médicales (biologie)',              '80%', 'Frais réels (B250)',     '150 000', false],
    ['Biopsie / Anapath',                         '0%',  'Non garanti',            '', false],
    ['Soins ambulatoires',                        '',    '',                       '', true],
    ['Petits soins (injection, pansement…)',       '80%', 'Frais réels',            '50 000', false],
    ['Chirurgie (K chirurgie)',                   '80%', 'Frais réels (K1600)',     '', false],
    ['Hospitalisation',                           '',    '',                       '', true],
    ['Chambre',                                   '80%', '20 000 FCFA',            '', false],
    ['Hospitalisation médicale',                  '80%', 'Frais réels',            '250 000', false],
    ['Hospitalisation chirurgicale',              '80%', 'Frais réels',            '', false],
    ['Actes médicaux infirmiers',                 '80%', '15 000 FCFA',            '', false],
  ];

  const rh = 12;
  for (let i = 0; i < rows.length; i++) {
    const [label, taux, acte, an, iscat] = rows[i];
    if (y + rh > PAGE_H - M) break;
    if (iscat) {
      rect(doc, M, y, COL_W, rh + 2, '#DBEAFE');
      doc.font('Helvetica-Bold').fontSize(7).fillColor(C.primary)
         .text(label, M + 4, y + 3, { width: COL_W - 8 });
    } else {
      const bg = i % 2 === 0 ? C.white : '#F7FAFC';
      drawRow(doc, [
        { text: '  ' + label, x: M,       w: 185 },
        { text: taux,          x: M + 185, w: 55,  align: 'center' },
        { text: acte,          x: M + 240, w: 150, align: 'right'  },
        { text: an,            x: M + 390, w: COL_W - 345, align: 'right' },
      ], y, rh + 2, bg, C.text, 7);
    }
    y += rh + 2;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE 8 — BARÈME DES PRESTATIONS (partie 2)
// ─────────────────────────────────────────────────────────────────────────────

function drawBaremePart2(doc: PDFKit.PDFDocument): void {
  pageHeader(doc);
  let y = M + 28;

  y = sectionHeader(doc, 'BARÈME DES REMBOURSEMENTS (SUITE)', y) + 4;

  const hCols: Col[] = [
    { text: 'PRESTATIONS',        x: M,       w: 185 },
    { text: 'TAUX',               x: M + 185, w: 55  },
    { text: 'PLAFOND / ACTE',     x: M + 240, w: 150 },
    { text: 'PLAFOND / AN',       x: M + 390, w: COL_W - 345 },
  ];
  drawHeadRow(doc, hCols, y, 14); y += 14;

  const rows: [string, string, string, string, boolean][] = [
    ['Maternité',                             '',        '',                       '', true],
    ['Frais pré et post natals',              '80%',     'Frais réels',            '100 000', false],
    ['Accouchement simple',                   '80%',     '80 000 FCFA',            '', false],
    ['Accouchement gémellaire',               '80%',     '100 000 FCFA',           '', false],
    ['Césarienne',                            '80%',     '120 000 FCFA',           '', false],
    ['Forfait centres publics',               'Forfait', '50 000 FCFA',            '', false],
    ['Dentisterie',                           '',        '',                       '', true],
    ['Soins dentaires courants',              '80%',     'Frais réels (D1200)',    '50 000', false],
    ['Prothèses dentaires',                   '80%',     'Non garanti',            '', false],
    ['Optique médicale',                      '',        '',                       '', true],
    ['Adulte : Verres + monture',             '80%',     '50 000 FCFA',            'Tous les 2 ans', false],
    ['Pharmacie',                             '',        '',                       '', true],
    ['Pharmacie usuelle',                     '80%',     'Frais réels',            '100 000', false],
    ['Vitamines / Fortifiants / Vaccins',     '0%',      'Non garanti',            '', false],
    ['Autres',                               '',        '',                       '', true],
    ['Prothèses diverses',                    '0%',      'Non garanti',            '', false],
    ['Transport ambulance',                   '80%',     'Frais réels',            '10 000', false],
  ];

  const rh = 14;
  for (let i = 0; i < rows.length; i++) {
    const [label, taux, acte, an, iscat] = rows[i];
    if (y + rh > PAGE_H - 100) break;
    if (iscat) {
      rect(doc, M, y, COL_W, rh + 1, '#DBEAFE');
      doc.font('Helvetica-Bold').fontSize(7).fillColor(C.primary)
         .text(label, M + 4, y + 4, { width: COL_W - 8 });
    } else {
      const bg = i % 2 === 0 ? C.white : '#F7FAFC';
      drawRow(doc, [
        { text: '  ' + label, x: M,       w: 185 },
        { text: taux,          x: M + 185, w: 55,  align: 'center' },
        { text: acte,          x: M + 240, w: 150, align: 'right'  },
        { text: an,            x: M + 390, w: COL_W - 345, align: 'right' },
      ], y, rh + 1, bg, C.text, 7);
    }
    y += rh + 1;
  }

  y += 4;
  rect(doc, M, y, COL_W, 20, C.tableHead);
  doc.font('Helvetica-Bold').fontSize(8).fillColor(C.white)
     .text('Plafond annuel / personne', M + 8, y + 6)
     .text('500 000 FCFA', M + 390, y + 6, { width: COL_W - 345, align: 'right' });
  y += 20;
  rect(doc, M, y, COL_W, 20, '#1A365D');
  doc.font('Helvetica-Bold').fontSize(8).fillColor(C.accent)
     .text('Plafond annuel / famille', M + 8, y + 6)
     .text('1 000 000 FCFA', M + 390, y + 6, { width: COL_W - 345, align: 'right' });
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE 9 — RÉSEAU DE SOINS
// ─────────────────────────────────────────────────────────────────────────────

function drawReseauSoins(doc: PDFKit.PDFDocument): void {
  pageHeader(doc);
  let y = M + 28;

  y = sectionHeader(doc, 'RÉSEAU DE SOINS', y) + 10;
  doc.font('Helvetica').fontSize(8.5).fillColor(C.text)
     .text('Transmis en pièce jointe à la cotation.', M, y, { width: COL_W }); y += 14;
  doc.font('Helvetica').fontSize(8.5).fillColor(C.text)
     .text('Les différentes mises à jour du réseau seront transmises par le canal choisi par le client.', M, y, { width: COL_W }); y += 24;

  y = sectionHeader(doc, 'ARTICLE : SUSPENSION DU TIERS-PAYANT EN CAS DE SINISTRALITÉ ÉLEVÉE', y) + 8;
  doc.font('Helvetica').fontSize(7.5).fillColor(C.text)
     .text("Dans le cadre de la gestion technique du contrat, un mécanisme de régulation basé sur le niveau de sinistralité est institué. Lorsque le taux de sinistralité (S/P) atteint ou dépasse 115%, les dispositions suivantes s'appliquent :", M, y, { width: COL_W, lineGap: 2 }); y += 30;

  const points: [string, string][] = [
    ['1. Suspension du Tiers-Payant',
     "Le bénéfice du Tiers-Payant est suspendu pour l'ensemble de la famille assurée (contrat collectif/familial) ou l'assuré principal (contrat individuel). Les prises en charge directes auprès des prestataires ne sont plus accordées."],
    ['2. Maintien des garanties',
     'Les garanties prévues au contrat restent pleinement en vigueur. Aucune réduction de couverture ni modification des niveaux de remboursement ne s\'applique.'],
    ['3. Modalités de remboursement',
     "L'assuré devra avancer l'intégralité des frais de santé. Les demandes de remboursement devront être effectuées sur présentation des pièces justificatives requises (factures normalisées, ordonnances, bulletins de prescription). Les remboursements seront effectués conformément aux barèmes contractuels."],
    ['4. Rétablissement du Tiers-Payant',
     "Le bénéfice du Tiers-Payant pourra être rétabli dès lors que le taux de sinistralité revient à un niveau jugé acceptable par l'assureur, après analyse technique."],
    ['5. Information de l\'assuré',
     "L'assuré sera informé de la mise en œuvre de cette mesure par tout moyen approprié, notamment par notification écrite."],
  ];

  for (const [title, body] of points) {
    if (y > PAGE_H - 80) break;
    doc.font('Helvetica-Bold').fontSize(8).fillColor(C.primary)
       .text(title, M, y, { width: COL_W }); y += 12;
    const h = doc.heightOfString(body, { width: COL_W - 14 });
    doc.font('Helvetica').fontSize(7.5).fillColor(C.text)
       .text(body, M + 12, y, { width: COL_W - 14, lineGap: 1.5 });
    y += h + 10;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE 10 — EXCLUSIONS
// ─────────────────────────────────────────────────────────────────────────────

function drawExclusions(doc: PDFKit.PDFDocument): void {
  pageHeader(doc);
  let y = M + 28;

  y = sectionHeader(doc, 'LES EXCLUSIONS', y) + 6;
  doc.font('Helvetica').fontSize(7.5).fillColor(C.text)
     .text("Sont exclues des garanties les événements, affections, actes et produits pharmaceutiques suivants :", M, y, { width: COL_W }); y += 14;

  const sections: [string, string[]][] = [
    ['1. Les événements', [
      "Participation à une rixe, un duel, un crime, des actes de terrorisme, grève ou émeutes",
      "Conséquences d'une insurrection militaire, guerre civile ou étrangère",
      "Ionisation et pollution chimique ou nucléaire",
      "Actes illégaux commis par l'Assuré au cours d'un séjour en prison",
      "Frais d'évacuation sanitaire et de rapatriement hors établissement hospitalier",
      "Ivresse, éthylisme, usage de stupéfiants non prescrits médicalement",
      "Mutilation volontaire, blessure infligée à soi-même ou tentative de suicide",
      "Sports dangereux (parachutisme, alpinisme, plongée sous-marine, etc.)",
      "Compétitions sportives professionnelles, matchs ou paris",
    ]],
    ['2. Les affections (général)', [
      "Affections congénitales ou héréditaires",
      "Retards et anomalies psychiques, retards scolaires, dyslexie",
      "Maladies immunodéficitaires et opportunistes",
      "Affections psychiatriques, maladies mentales, dépressions",
      "Accidents du travail et maladies professionnelles",
      "Affections antérieures à la souscription",
      "Maladies systémiques (connectivites, collagénoses)",
      "Tumeurs et kystes, affections lourdes coûteuses (cancer, insuffisances d'organe)",
      "Cirrhoses du foie, valvulopathies",
    ]],
    ['3. Les actes exclus', [
      "Ordonnances non nominatives ou délivrées par des praticiens non reconnus",
      "Bilans et visites prénuptiaux",
      "Médecine naturelle et par les plantes, tradipraticiens, naturopathes",
      "Chirurgie esthétique à but de rajeunissement ou de beauté",
      "Chirurgie plastique, changement de sexe, circoncisions, implants",
      "Séjours en établissements de rééducation ou cures thermales (hors urgence)",
      "Dialyse, chimiothérapie, radiothérapie",
      "Contraception, IVG, amniocentèse, péridurale",
      "Soins dispensés par coiffeurs, manucures, podologues, esthéticiens",
    ]],
  ];

  for (const [sTitle, items] of sections) {
    if (y > PAGE_H - 80) break;
    doc.font('Helvetica-Bold').fontSize(8).fillColor(C.primary)
       .text(sTitle, M, y, { width: COL_W }); y += 12;
    for (const item of items) {
      if (y > PAGE_H - 40) break;
      doc.font('Helvetica').fontSize(7).fillColor(C.text)
         .text('–  ' + item, M + 8, y, { width: COL_W - 8, lineGap: 1 });
      y += doc.heightOfString('–  ' + item, { width: COL_W - 8 }) + 3;
    }
    y += 6;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE 11 — AFFECTIONS RACHETABLES
// ─────────────────────────────────────────────────────────────────────────────

function drawAffectionsRachetables(doc: PDFKit.PDFDocument): void {
  pageHeader(doc);
  let y = M + 28;

  y = sectionHeader(doc, 'LISTE DES AFFECTIONS RACHETABLES ET GARANTIES CORRESPONDANTES', y) + 8;

  const colW0 = 135;
  const colW1 = 72;
  const cols: Col[] = [
    { text: 'AFFECTION CHRONIQUE', x: M,            w: colW0 },
    { text: 'CONSULTATIONS',       x: M + colW0,    w: colW1 },
    { text: 'EXAMENS',             x: M + colW0 + colW1,    w: colW1 },
    { text: 'PHARMACIE',           x: M + colW0 + colW1 * 2, w: colW1 },
    { text: 'PETITS SOINS',        x: M + colW0 + colW1 * 3, w: colW1 },
    { text: 'HOSPITALISATION',     x: M + colW0 + colW1 * 4, w: COL_W - colW0 - colW1 * 4 },
  ];
  drawHeadRow(doc, cols, y, 18); y += 18;

  const affections: [string, string, string, string, string, string][] = [
    ['Adénome de la prostate', 'Ok', 'Ok', 'Ok',        'Non garanti', 'Non garanti'],
    ['Asthme',                 'Ok', 'Ok', 'Ok',        'Ok',          'Ok'         ],
    ['Diabète',                'Ok', 'Ok', 'Ok',        'Ok',          'Ok'         ],
    ['Drépanocytose',          'Ok', 'Ok', 'Ok',        'Ok',          'Ok'         ],
    ['Dysthyroïdie',           'Ok', 'Ok', 'Ok',        'Ok',          'Ok'         ],
    ['Epilepsie',              'Ok', 'Ok', 'Ok',        'Ok',          'Ok'         ],
    ['Fibrome utérin',         'Ok', 'Ok', 'Non garanti','Non garanti','Non garanti'],
    ['Glaucome',               'Ok', 'Ok', 'Ok',        'Non garanti', 'Non garanti'],
    ['Goutte',                 'Ok', 'Ok', 'Ok',        'Ok',          'Ok'         ],
    ['Hépatite virale',        'Ok', 'Ok', 'Non garanti','Non garanti','Non garanti'],
    ['Hernie discale',         'Ok', 'Ok', 'Ok',        'Non garanti', 'Non garanti'],
    ['Hypercholestérolémie',   'Ok', 'Ok', 'Ok',        'Ok',          'Ok'         ],
    ['Hypertension artérielle','Ok', 'Ok', 'Ok',        'Ok',          'Ok'         ],
    ['Kyste ovarien',          'Ok', 'Ok', 'Non garanti','Non garanti','Non garanti'],
  ];

  const rh = 17;
  for (let i = 0; i < affections.length; i++) {
    const [nm, c1, c2, c3, c4, c5] = affections[i];
    const bg = i % 2 === 0 ? C.light : C.white;
    drawRow(doc, [
      { text: nm, x: M,            w: colW0 },
      { text: c1, x: M + colW0,    w: colW1, align: 'center' },
      { text: c2, x: M + colW0 + colW1,    w: colW1, align: 'center' },
      { text: c3, x: M + colW0 + colW1 * 2, w: colW1, align: 'center' },
      { text: c4, x: M + colW0 + colW1 * 3, w: colW1, align: 'center' },
      { text: c5, x: M + colW0 + colW1 * 4, w: COL_W - colW0 - colW1 * 4, align: 'center' },
    ], y, rh, bg); y += rh;
  }

  y += 18;
  doc.font('Helvetica').fontSize(7.5).fillColor(C.sub)
     .text("Note : Les affections rachetables peuvent bénéficier d'une couverture partielle sous réserve de déclaration préalable à la souscription et d'acceptation par le gestionnaire.", M, y, { width: COL_W, lineGap: 2 });
  y += 30;

  rect(doc, M, y, COL_W, 1, C.border); y += 8;
  doc.font('Helvetica-Bold').fontSize(7.5).fillColor(C.primary)
     .text('SIM ASSURANCES  |  CÔTE D\'IVOIRE  |  NOVELIA ASSURANCES', M, y, { align: 'center', width: COL_W }); y += 12;
  doc.font('Helvetica').fontSize(7).fillColor(C.gray)
     .text("Ce document est établi conformément aux dispositions du Code CIMA et aux lois en vigueur en République de Côte d'Ivoire.", M, y, { align: 'center', width: COL_W });
}
