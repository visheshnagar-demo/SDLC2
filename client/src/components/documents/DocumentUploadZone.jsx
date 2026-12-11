import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  X,
  CreditCard,
  BookOpen,
  UserCheck,
  Loader2,
  FileCheck
} from 'lucide-react';

const DOCUMENT_TYPES = [
  {
    id: 'PASSPORT',
    label: 'Passport',
    description: 'Full photo page with visible MRZ machine-readable zone',
    icon: BookOpen,
  },
  {
    id: 'DRIVERS_LICENSE',
    label: "Driver's License",
    description: 'State or regional issued driver photo identification',
    icon: CreditCard,
  },
  {
    id: 'NATIONAL_ID',
    label: 'National ID Card',
    description: 'Official government citizen identification card',
    icon: UserCheck,
  },
];

const DocumentUploadZone = ({ onUpload, isUploading, uploadProgress }) => {
  const [selectedDocType, setSelectedDocType] = useState('PASSPORT');
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const validateAndSetFile = (candidateFile) => {
    setError(null);
    if (!candidateFile) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'application/pdf'];
    if (!allowedTypes.includes(candidateFile.type)) {
      setError('Unsupported file type. Please upload a JPEG, PNG, WEBP, or PDF document.');
      return;
    }

    const maxSizeInBytes = 10 * 1024 * 1024; // 10MB
    if (candidateFile.size > maxSizeInBytes) {
      setError('File size exceeds 10MB limit. Please provide a compressed or smaller image/PDF.');
      return;
    }

    setFile(candidateFile);
    if (candidateFile.type.startsWith('image/')) {
      const url = URL.createObjectURL(candidateFile);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleClear = () => {
    setFile(null);
    setPreviewUrl(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select an ID document file to upload.');
      return;
    }
    try {
      await onUpload({
        file,
        documentType: selectedDocType,
      });
      handleClear();
    } catch (err) {
      setError(err?.response?.data?.detail || err.message || 'Upload failed. Please try again.');
    }
  };

  return (
    <div className="bg-surface-lowest rounded-xl border border-outline-variant/60 shadow-sm p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-outline-variant/40 pb-4">
        <div>
          <h2 className="text-lg font-bold text-on-surface">Upload Identity Document</h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Select document classification and upload a clear scan or photo for automated OCR extraction.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
          <FileCheck className="w-3.5 h-3.5" /> High-Accuracy OCR
        </span>
      </div>

      {/* Document Type Selector */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-text-secondary">
          1. Select Document Type
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {DOCUMENT_TYPES.map((docType) => {
            const Icon = docType.icon;
            const isSelected = selectedDocType === docType.id;
            return (
              <button
                key={docType.id}
                type="button"
                onClick={() => setSelectedDocType(docType.id)}
                className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between space-y-2 ${
                  isSelected
                    ? 'border-primary bg-primary/5 ring-2 ring-primary/20 shadow-sm'
                    : 'border-outline-variant/60 bg-background hover:border-outline-variant hover:bg-surface-lowest'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      isSelected ? 'bg-primary text-white' : 'bg-surface-low text-text-secondary'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-primary" />}
                </div>
                <div>
                  <p className="text-xs font-bold text-on-surface">{docType.label}</p>
                  <p className="text-[11px] text-text-secondary line-clamp-2 mt-0.5">
                    {docType.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Drag & Drop Zone */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-text-secondary">
          2. Document File
        </label>
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => !file && inputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all ${
            dragActive
              ? 'border-primary bg-primary/10'
              : file
              ? 'border-emerald-500/50 bg-emerald-50/20'
              : 'border-outline-variant/60 bg-background hover:bg-surface-lowest hover:border-primary/50 cursor-pointer'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/jpg,image/webp,application/pdf"
            onChange={handleChange}
            className="hidden"
            data-testid="document-file-input"
          />

          {!file ? (
            <div className="flex flex-col items-center justify-center space-y-3 py-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                <UploadCloud className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-on-surface">
                  Click to upload or drag and drop your document
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  Supported formats: JPEG, PNG, WEBP, PDF (Max 10MB)
                </p>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-medium bg-surface-low text-text-secondary">
                <span>Anti-glare</span> &bull; <span>All 4 corners visible</span> &bull; <span>Text sharp</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between p-2">
              <div className="flex items-center gap-3">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Document Preview"
                    className="w-14 h-14 object-cover rounded-lg border border-outline-variant"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-lg bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
                    <FileText className="w-6 h-6" />
                  </div>
                )}
                <div className="text-left">
                  <p className="text-sm font-bold text-on-surface truncate max-w-xs">{file.name}</p>
                  <p className="text-xs text-text-secondary">
                    {(file.size / 1024 / 1024).toFixed(2)} MB &bull; {file.type || 'Document'}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-semibold mt-1">
                    <CheckCircle2 className="w-3 h-3" /> Ready for OCR processing
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClear();
                }}
                disabled={isUploading}
                className="p-1.5 rounded-lg text-text-secondary hover:text-red-500 hover:bg-red-50 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Upload Progress Bar if active */}
      {isUploading && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-text-secondary">
            <span className="flex items-center gap-1.5 text-primary font-bold">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading & Triggering Neural OCR...
            </span>
            <span>{uploadProgress || 65}%</span>
          </div>
          <div className="w-full h-2 bg-surface-low rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${uploadProgress || 65}%` }}
            />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-2">
        {file && (
          <button
            type="button"
            onClick={handleClear}
            disabled={isUploading}
            className="px-4 py-2 rounded-lg border border-outline-variant/80 text-xs font-semibold text-text-secondary hover:bg-surface-low transition"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!file || isUploading}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold text-white transition-all shadow-sm ${
            !file || isUploading
              ? 'bg-slate-400 cursor-not-allowed opacity-70'
              : 'bg-primary hover:bg-primary-container active:scale-[0.98]'
          }`}
        >
          {isUploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Processing OCR...</span>
            </>
          ) : (
            <>
              <UploadCloud className="w-4 h-4" />
              <span>Submit & Extract Data</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default DocumentUploadZone;
