import { ACCOUNT_CONFIG } from './account-config.js';

const NAVY = [18, 32, 63];
const CYAN = [0, 191, 219];
const WHITE = [255, 255, 255];
const LIGHT_GRAY = [240, 240, 240];
const GRAY = [120, 130, 145];
const DARK = [40, 40, 40];
const TABLE_BORDER = [200, 200, 200];

const pad = (value) => String(value).padStart(2, '0');
const shortDate = (date) => `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}`;
const slashDate = (date) => `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
const fileDate = (date) => `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
const timestamp = (date) => `${slashDate(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;

function drawHeader(doc) {
  const width = doc.internal.pageSize.getWidth();
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, width, 8, 'F');
  doc.setFillColor(...CYAN);
  doc.rect(0, 8, width, 1.5, 'F');
  doc.setTextColor(...DARK);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text(ACCOUNT_CONFIG.ownerName, 15, 16);
  doc.text(ACCOUNT_CONFIG.email, 15, 20);
  doc.text(ACCOUNT_CONFIG.address, 15, 24);
  doc.setTextColor(...NAVY);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('BBVA', width - 15, 20, { align: 'right' });
  doc.setTextColor(...CYAN);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'italic');
  doc.text('Creando Oportunidades', width - 15, 25, { align: 'right' });
}

function drawSectionTitle(doc, title, y) {
  const width = doc.internal.pageSize.getWidth();
  doc.setFillColor(...NAVY);
  doc.rect(15, y, width - 30, 8, 'F');
  doc.setTextColor(...WHITE);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 18, y + 5.5);
  return y + 12;
}

function drawInfoRow(doc, label, value, x, y, labelWidth = 45) {
  doc.setTextColor(...GRAY);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.text(label, x, y);
  doc.setTextColor(...DARK);
  doc.setFont('helvetica', 'bold');
  doc.text(value, x + labelWidth, y);
}

function drawOfficeAndAccountInfo(doc, balance, startDate, endDate, initialY) {
  const width = doc.internal.pageSize.getWidth();
  let y = initialY;
  doc.setTextColor(...NAVY);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Extracto de Cuenta', 15, y);
  y += 8;
  y = drawSectionTitle(doc, 'Información de la oficina', y);
  drawInfoRow(doc, 'DIRECCIÓN:', ACCOUNT_CONFIG.branchAddress, 18, y);
  y += 5;
  drawInfoRow(doc, 'TELÉFONO:', ACCOUNT_CONFIG.branchPhone, 18, y);
  y += 9;
  y = drawSectionTitle(doc, 'Información de la cuenta', y);
  const halfWidth = (width - 30) / 2;
  drawInfoRow(doc, 'Número de cuenta:', ACCOUNT_CONFIG.iban, 18, y, 35);
  drawInfoRow(doc, 'Fecha de corte:', shortDate(endDate), 18 + halfWidth, y, 30);
  y += 5;
  drawInfoRow(doc, 'Saldo disponible:', `${balance.toFixed(2)} €`, 18, y, 35);
  drawInfoRow(doc, 'Período:', `${slashDate(startDate)} - ${slashDate(endDate)}`, 18 + halfWidth, y, 30);
  return y + 9;
}

function drawMovementSummary(doc, transactions, balance, initialY) {
  const width = doc.internal.pageSize.getWidth();
  let y = drawSectionTitle(doc, 'Resumen de movimientos', initialY);
  const credits = transactions.filter((transaction) => transaction.amount > 0);
  const debits = transactions.filter((transaction) => transaction.amount < 0);
  const totalCredits = credits.reduce((sum, transaction) => sum + transaction.amount, 0);
  const totalDebits = debits.reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0);
  const previousBalance = balance - transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  const tableX = 15;
  const tableWidth = width - 30;
  const columns = [tableWidth * 0.35, tableWidth * 0.08, tableWidth * 0.22, tableWidth * 0.13, tableWidth * 0.22];
  const rowHeight = 7;

  doc.setFillColor(...LIGHT_GRAY);
  doc.rect(tableX, y, tableWidth, rowHeight, 'F');
  doc.setDrawColor(...TABLE_BORDER);
  doc.setLineWidth(0.3);
  doc.rect(tableX, y, tableWidth, rowHeight, 'S');
  doc.setTextColor(...NAVY);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('No.', tableX + columns[0] + 2, y + 5);
  doc.text('Valor', tableX + columns[0] + columns[1] + 2, y + 5);
  doc.text('Valor', tableX + columns[0] + columns[1] + columns[2] + columns[3] + 2, y + 5);
  y += rowHeight;

  const rows = [
    ['SALDO CIERRE MES ANTERIOR', '', previousBalance.toFixed(2), '', ''],
    ['+ ABONOS', String(credits.length), totalCredits.toFixed(2), '', ''],
    ['- CARGOS', String(debits.length), totalDebits.toFixed(2), '', ''],
    ['', '', '', 'SALDO FINAL', balance.toFixed(2)],
  ];
  rows.forEach((row, index) => {
    if (index % 2 === 0) {
      doc.setFillColor(250, 250, 250);
      doc.rect(tableX, y, tableWidth, rowHeight, 'F');
    }
    doc.setDrawColor(...TABLE_BORDER);
    doc.rect(tableX, y, tableWidth, rowHeight, 'S');
    doc.setFontSize(6.5);
    doc.setFont('helvetica', row[0].startsWith('+') || row[0].startsWith('-') ? 'normal' : 'bold');
    doc.setTextColor(...DARK);
    doc.text(row[0], tableX + 2, y + 5);
    doc.setFont('helvetica', 'normal');
    doc.text(row[1], tableX + columns[0] + 2, y + 5);
    doc.text(row[2], tableX + columns[0] + columns[1] + 2, y + 5);
    if (row[3]) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...NAVY);
      doc.text(row[3], tableX + columns[0] + columns[1] + columns[2] + 2, y + 5);
      doc.setFontSize(7);
      doc.text(row[4], tableX + columns[0] + columns[1] + columns[2] + columns[3] + 2, y + 5);
    }
    y += rowHeight;
  });
  return y + 6;
}

function drawTransactionTableHeader(doc, y) {
  const width = doc.internal.pageSize.getWidth();
  const tableX = 15;
  const tableWidth = width - 30;
  doc.setFillColor(...NAVY);
  doc.rect(tableX, y, tableWidth, 8, 'F');
  doc.setTextColor(...WHITE);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('Movi-', tableX + 2, y + 5.5);
  doc.text('Fecha', tableX + 18, y + 5.5);
  doc.text('Concepto', tableX + 42, y + 5.5);
  doc.text('Cargos', tableX + tableWidth - 55, y + 5.5);
  doc.text('Abonos', tableX + tableWidth - 30, y + 5.5);
  doc.text('Saldo', tableX + tableWidth - 8, y + 5.5, { align: 'right' });
  return y + 8;
}

function drawTransactionRow(doc, transaction, index, y, runningBalance) {
  const width = doc.internal.pageSize.getWidth();
  const tableX = 15;
  const tableWidth = width - 30;
  const rowHeight = 6.5;
  if (index % 2 === 0) {
    doc.setFillColor(248, 249, 252);
    doc.rect(tableX, y, tableWidth, rowHeight, 'F');
  }
  doc.setDrawColor(...TABLE_BORDER);
  doc.setLineWidth(0.15);
  doc.line(tableX, y + rowHeight, tableX + tableWidth, y + rowHeight);
  doc.setTextColor(...DARK);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'normal');
  doc.text(String(10000 + index), tableX + 2, y + 4.5);
  doc.text(shortDate(transaction.date), tableX + 18, y + 4.5);
  const description = transaction.description.length > 40
    ? `${transaction.description.substring(0, 38)}...`
    : transaction.description;
  doc.text(description, tableX + 42, y + 4.5);
  doc.setFont('helvetica', 'bold');
  if (transaction.amount < 0) {
    doc.setTextColor(180, 40, 40);
    doc.text(Math.abs(transaction.amount).toFixed(2), tableX + tableWidth - 42, y + 4.5, { align: 'right' });
  } else {
    doc.setTextColor(0, 120, 60);
    doc.text(transaction.amount.toFixed(2), tableX + tableWidth - 18, y + 4.5, { align: 'right' });
  }
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'normal');
  doc.text(runningBalance.toFixed(2), tableX + tableWidth - 2, y + 4.5, { align: 'right' });
  return y + rowHeight;
}

function drawFooter(doc) {
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  doc.setFillColor(...NAVY);
  doc.rect(0, height - 14, width, 14, 'F');
  doc.setFillColor(...CYAN);
  doc.rect(0, height - 14, width, 1, 'F');
  doc.setTextColor(...WHITE);
  doc.setFontSize(5.5);
  doc.setFont('helvetica', 'normal');
  doc.text('En cumplimiento de lo dispuesto en la Ley de Protección de Datos. Este documento es informativo.', width / 2, height - 8, { align: 'center' });
  doc.text(`BBVA, S.A. — Generado el ${timestamp(new Date())}`, width / 2, height - 4, { align: 'center' });
}

function drawPageNumber(doc, page, total) {
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  doc.setTextColor(...GRAY);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'normal');
  doc.text(`Página ${page} de ${total}`, width - 15, height - 17, { align: 'right' });
}

export function generateStatementPDF(transactions, balance, startDate, endDate) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageHeight = doc.internal.pageSize.getHeight();
  const sorted = [...transactions].sort((a, b) => a.date.getTime() - b.date.getTime());
  const totalChange = sorted.reduce((sum, transaction) => sum + transaction.amount, 0);
  let runningBalance = balance - totalChange;

  drawHeader(doc);
  let y = drawOfficeAndAccountInfo(doc, balance, startDate, endDate, 30);
  y = drawMovementSummary(doc, sorted, balance, y);
  y = drawSectionTitle(doc, 'Detalles de transacciones', y);
  y = drawTransactionTableHeader(doc, y);

  sorted.forEach((transaction, index) => {
    if (y > pageHeight - 25) {
      drawFooter(doc);
      doc.addPage();
      drawHeader(doc);
      y = drawTransactionTableHeader(doc, 30);
    }
    runningBalance += transaction.amount;
    y = drawTransactionRow(doc, transaction, index, y, runningBalance);
  });
  drawFooter(doc);

  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    drawPageNumber(doc, page, totalPages);
  }
  doc.save(`BBVA_Extracto_${fileDate(startDate)}_${fileDate(endDate)}.pdf`);
}
