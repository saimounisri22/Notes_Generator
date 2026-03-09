import { useState } from 'react';
import { Copy, Download, Check } from 'lucide-react';

interface Note {
  id: string;
  topic: string;
  notes: string;
  created_at: string;
}

interface NotesDisplayProps {
  note: Note;
}

export default function NotesDisplay({ note }: NotesDisplayProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(note.notes);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const downloadAsPDF = () => {
    const content = `
${note.topic.toUpperCase()}
${'='.repeat(note.topic.length + 10)}

${note.notes}

---
Generated on: ${new Date(note.created_at).toLocaleDateString()}
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.topic.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_notes.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fadeIn">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-6">
        <h2 className="text-2xl font-bold text-white">{note.topic}</h2>
        <p className="text-blue-100 text-sm mt-1">
          Generated on {new Date(note.created_at).toLocaleDateString()} at{' '}
          {new Date(note.created_at).toLocaleTimeString()}
        </p>
      </div>

      <div className="p-8">
        <div className="prose prose-lg max-w-none mb-6">
          <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
            {note.notes}
          </div>
        </div>

        <div className="flex gap-4 pt-6 border-t border-gray-200">
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            {copied ? (
              <>
                <Check className="w-5 h-5 text-green-600" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" />
                Copy Notes
              </>
            )}
          </button>

          <button
            onClick={downloadAsPDF}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Download className="w-5 h-5" />
            Download as Text
          </button>
        </div>
      </div>
    </div>
  );
}
