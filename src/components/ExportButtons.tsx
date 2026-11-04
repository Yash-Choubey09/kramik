import React from 'react';
import jsPDF from 'jspdf';
import { Download, FileSpreadsheet } from 'lucide-react';

interface ExportPlan {
    activities: Array<{ name: string; description: string }>;
    strategy?: string;
    quantum?: { trajectory?: string; sessionQualityScore?: number; currentIndependenceRate?: number };
}

export const ExportButtons: React.FC<{ plan: ExportPlan }> = ({ plan }) => {
    const exportPDF = () => {
        const doc = new jsPDF();
        doc.text('Session Plan', 10, 10);
        // Simple placeholder: add activities
        plan.activities.forEach((act, i) => {
            doc.text(`${i + 1}. ${act.name}: ${act.description}`, 10, 20 + i * 10);
        });
        doc.save('session_plan.pdf');
    };

    const exportCSV = () => {
        const rows = [
            ['Activity', 'Description'],
            ...plan.activities.map((act) => [act.name, act.description]),
        ];
        const csvContent = rows.map(e => e.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'session_plan.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="flex flex-wrap gap-2 mt-4 not-italic">
            <button onClick={exportPDF} className="inline-flex items-center gap-2 bg-[var(--color-primary)] text-white px-3 py-2 rounded-lg text-xs font-semibold hover:opacity-90">
                <Download size={14} /> Export PDF
            </button>
            <button onClick={exportCSV} className="inline-flex items-center gap-2 bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--color-border)] px-3 py-2 rounded-lg text-xs font-semibold hover:border-[var(--color-primary)]">
                <FileSpreadsheet size={14} /> Export CSV
            </button>
        </div>
    );
};
