import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDate, formatTime } from './dates.js';
import { scheduleRows } from './share.js';

/** Gera um PDF com um ou vários cultos. */
export function exportPdf(title, events, data, songs = []) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(title, 14, 16);
  let y = 26;

  for (const event of events) {
    if (y > 250) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(12);
    doc.text(`${event.name} - ${formatDate(event.date)} às ${formatTime(event.start_time)}`, 14, y);
    const rows = scheduleRows(event, data);
    autoTable(doc, {
      startY: y + 3,
      head: [['Ministério', 'Função', 'Nome']],
      body: rows.length ? rows : [['-', '-', 'Escala ainda não montada']],
    });
    y = doc.lastAutoTable.finalY + 10;

    const extra = [
      event.sermon_theme && `Tema: ${event.sermon_theme}`,
      event.bible_text && `Texto bíblico: ${event.bible_text}`,
      ...(events.length === 1 ? songs.map((s) => `Música: ${s.title} ${s.song_key ? `(${s.song_key})` : ''}`) : []),
    ].filter(Boolean);
    doc.setFontSize(10);
    for (const line of extra) {
      if (y > 285) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, 14, y - 4);
      y += 6;
    }
  }
  doc.save(`${title.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}.pdf`);
}
