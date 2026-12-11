import React from 'react';
import {
  BookOpen,
  CreditCard,
  UserCheck,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  Sparkles,
  ChevronRight,
  Eye
} from 'lucide-react';

const DocumentCard = ({ document, isSelected, onSelect, onReprocess, isReprocessing }) => {
  const {
    id,
    document_type,
    documentType,
    document_number,
    documentNumber,
    extracted_name,
    extractedName,
    ocr_status,
    ocrStatus,
    created_at,
    createdAt
  } = document;

  const docType = document_type || documentType || 'PASSPORT';
  const docNum = document_number || documentNumber || 'Pending Extraction';
  const name = extracted_name || extractedName || 'Pending Name';
  const status = ocr_status || ocrStatus || 'SUCCESS';
  const dateStr = created_at || createdAt ? new Date(created_at || createdAt).toLocaleString() : 'Recently uploaded';

  const getDocIcon = (type) => {
    switch (type) {
      case 'PASSPORT':
        return BookOpen;
      case 'DRIVERS_LICENSE':
        return CreditCard;
      case 'NATIONAL_ID':
      default:
        return UserCheck;
    }
  };

  const Icon = getDocIcon(docType);

  const getStatusBadge = (st) => {
    switch (st?.toUpperCase()) {
      case 'SUCCESS':
      case 'PASSED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Extracted
          </span>
        );
      case 'PENDING':
      case 'PROCESSING':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
            <Clock className="w-3 h-3 text-amber-600" /> In OCR Queue
          </span>
        );
      case 'FAILED':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-red-700 border border-red-200">
            <XCircle className="w-3 h-3 text-red-600" /> Failed
          </span>
        );
    }
  };

  return (
    <div
      onClick={() => onSelect && onSelect(document)}
      className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
        isSelected
          ? 'bg-primary/5 border-primary ring-2 ring-primary/20 shadow-md'
          : 'bg-surface-lowest border-outline-variant/60 hover:border-outline-variant hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isSelected ? 'bg-primary text-white' : 'bg-surface-low text-text-secondary'
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-on-surface uppercase tracking-wide">
              {docType.replace('_', ' ')}
            </h4>
            <p className="text-sm font-mono font-bold text-on-surface">{docNum}</p>
          </div>
        </div>
        {getStatusBadge(status)}
      </div>

      <div className="pt-1 border-t border-outline-variant/40 flex items-center justify-between text-xs text-text-secondary">
        <div>
          <span className="font-semibold text-on-surface">{name}</span>
          <span className="block text-[11px] text-text-secondary mt-0.5">{dateStr}</span>
        </div>

        <div className="flex items-center gap-1">
          {onReprocess && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onReprocess(id);
              }}
              disabled={isReprocessing}
              title="Reprocess OCR"
              className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-primary/10 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'text-primary translate-x-0.5' : 'text-text-secondary'}`} />
        </div>
      </div>
    </div>
  );
};

export default DocumentCard;
