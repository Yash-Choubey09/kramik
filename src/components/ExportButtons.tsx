import React from 'react';
import jsPDF from 'jspdf';

export const ExportButtons: React.FC<{ plan: any }> = ({ plan }) => {
    const exportPDF = () => {
        const doc = new jsPDF();
        doc.text('Session Plan', 10, 10);
        // Simple placeholder: add activities
        plan.activities.forEach((act: any, i: number) => {
            doc.text(`${i + 1}. ${act.name}: ${act.description}`, 10, 20 + i * 10);
        });
        doc.save('session_plan.pdf');
    };

    const exportCSV = () => {
        const rows = [
            ['Activity', 'Description'],
            ...plan.activities.map((act: any) => [act.name, act.description]),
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
        <div className="flex gap-4 mt-4">
            <button onClick={exportPDF} className="bg-[var(--color-primary)] text-white px-4 py-2 rounded">
                Export PDF
            </button>
            <button onClick={exportCSV} className="bg-[var(--color-primary)] text-white px-4 py-2 rounded">
                Export CSV
            </button>
        </div>
    );
};
