import React from 'react';
import jsPDF from 'jspdf';
import { Download, FileSpreadsheet } from 'lucide-react';

interface ExportPlan {
    activities: Array<{ name: string; description: string }>;
    strategy?: string;
    quantum?: { trajectory?: string; sessionQualityScore?: number; currentIndependenceRate?: number };
}

function escapeCsvCell(value: string) {
    const safe = String(value ?? '');
    if (/[",\n\r]/.test(safe)) {
        return `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
}

export const ExportButtons: React.FC<{ plan: ExportPlan }> = ({ plan }) => {
    const exportPDF = () => {
        const doc = new jsPDF({ unit: 'mm', format: 'a4' });
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 15;
        const maxWidth = pageWidth - margin * 2;
        let cursorY = 18;

        const ensureSpace = (needed: number) => {
            if (cursorY + needed > pageHeight - margin) {
                doc.addPage();
                cursorY = margin;
            }
        };

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.text('KRAMIK Session Blueprint', margin, cursorY);
        cursorY += 8;

        if (plan.strategy) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            const stratLines = doc.splitTextToSize(`Strategy: ${plan.strategy}`, maxWidth);
            ensureSpace(stratLines.length * 5 + 4);
            doc.text(stratLines, margin, cursorY);
            cursorY += stratLines.length * 5 + 3;
        }

        if (plan.quantum) {
            doc.setFontSize(9);
            const summary = `Trajectory: ${plan.quantum.trajectory || 'Baseline'}  |  Independence: ${plan.quantum.currentIndependenceRate ?? 0}%  |  Quality: ${plan.quantum.sessionQualityScore ?? 0}/100`;
            ensureSpace(8);
            doc.text(summary, margin, cursorY);
            cursorY += 8;
        }

        doc.setDrawColor(200);
        doc.line(margin, cursorY, pageWidth - margin, cursorY);
        cursorY += 8;

        plan.activities.forEach((act, i) => {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            const titleLines = doc.splitTextToSize(`${i + 1}. ${act.name}`, maxWidth);
            ensureSpace(titleLines.length * 5.5 + 8);
            doc.text(titleLines, margin, cursorY);
            cursorY += titleLines.length * 5.5 + 1.5;

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9.5);
            const descLines = doc.splitTextToSize(act.description, maxWidth);
            ensureSpace(descLines.length * 4.8 + 6);
            doc.text(descLines, margin, cursorY);
            cursorY += descLines.length * 4.8 + 6;
        });

        doc.save('kramik_session_plan.pdf');
    };

    const exportCSV = () => {
        const rows = [
            ['Phase', 'Description'],
            ...plan.activities.map((act) => [act.name, act.description]),
        ];
        const csvContent = rows
            .map((row) => row.map(escapeCsvCell).join(','))
            .join('\r\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'kramik_session_plan.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    return (
        <div className="flex flex-wrap gap-2">
            <button
                type="button"
                onClick={exportPDF}
                className="inline-flex items-center gap-2 bg-[var(--color-primary)] text-white px-3.5 h-9 rounded-lg text-xs font-semibold hover:opacity-90 cursor-pointer"
            >
                <Download size={14} /> Export PDF
            </button>
            <button
                type="button"
                onClick={exportCSV}
                className="inline-flex items-center gap-2 bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--color-border)] px-3.5 h-9 rounded-lg text-xs font-semibold hover:border-[var(--color-primary)] cursor-pointer"
            >
                <FileSpreadsheet size={14} /> Export CSV
            </button>
        </div>
    );
};
