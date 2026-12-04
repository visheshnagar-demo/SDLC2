import React, { useState } from 'react';
import { UploadCloud, CheckCircle2, AlertCircle, FileText, Globe, Shield, ArrowRight } from 'lucide-react';
import { documentApi, ProcessOcrResponse } from '../../api/documentApi';

interface Props {
  applicationId: string;
  onComplete: (data: ProcessOcrResponse) => void;
}

export const DocumentUploadStep: React.FC<Props> = ({ applicationId, onComplete }) => {
  const [docType, setDocType] = useState<'PASSPORT' | 'DRIVERS_LICENSE' | 'NATIONAL_ID'>('PASSPORT');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<ProcessOcrResponse | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleProcessDocument = async () => {
    if (!selectedFile) {
      setError('Please select or drag an identity document file first.');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      // Step 1: Upload Intent
      const intent = await documentApi.createUploadIntent({
        applicationId,
        documentType: docType,
        fileName: selectedFile.name,
      });

      // Step 2: Trigger OCR Analysis
      const result = await documentApi.processOcr({
        applicationId,
        documentType: docType,
        storagePath: intent.storagePath,
      });

      setOcrResult(result);
    } catch (err: any) {
      // In case backend is offline during early frontend audit, handle gracefully but do NOT fake success
      const msg = err?.response?.data?.detail || err?.message || 'Document OCR analysis failed.';
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-slate-900">Step 1: Identity Document Verification</h3>
        <p className="text-sm text-slate-500">
          Upload a high-resolution color scan or photo of your government-issued ID.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-start space-x-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3">
        {(['PASSPORT', 'DRIVERS_LICENSE', 'NATIONAL_ID'] as const).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setDocType(type)}
            className={`p-3 rounded-xl border text-center transition ${
              docType === type
                ? 'border-blue-600 bg-blue-50 text-blue-700 font-semibold shadow-sm'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <div className="text-xs uppercase tracking-wide">
              {type.replace('_', ' ')}
            </div>
          </button>
        ))}
      </div>

      <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center hover:border-blue-400 bg-slate-50 transition cursor-pointer relative">
        <input
          type="file"
          accept="image/*,.pdf"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="flex flex-col items-center justify-center space-y-2">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div className="text-sm font-medium text-slate-700">
            {selectedFile ? selectedFile.name : 'Click to select or drag and drop ID image'}
          </div>
          <div className="text-xs text-slate-400">Supported formats: JPG, PNG, PDF (Max 15MB)</div>
        </div>
      </div>

      {!ocrResult ? (
        <button
          type="button"
          onClick={handleProcessDocument}
          disabled={uploading || !selectedFile}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition flex items-center justify-center space-x-2 shadow-sm disabled:opacity-50"
        >
          <span>{uploading ? 'Extracting OCR & Checking MRZ...' : 'Analyze Document'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      ) : (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center space-x-2 text-emerald-800 font-semibold text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Document Extracted Successfully</span>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-white p-4 rounded-xl border border-emerald-100 text-xs">
            <div>
              <span className="text-slate-400 block">Issuing Country</span>
              <span className="font-semibold text-slate-800 text-sm">{ocrResult.issuingCountry}</span>
            </div>
            <div>
              <span className="text-slate-400 block">OCR Confidence</span>
              <span className="font-semibold text-slate-800 text-sm">
                {(ocrResult.ocrConfidence * 100).toFixed(1)}%
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">MRZ Checksum</span>
              <span className={`font-semibold inline-flex items-center space-x-1 ${ocrResult.mrzValid ? 'text-emerald-600' : 'text-red-600'}`}>
                {ocrResult.mrzValid ? 'VALID' : 'INVALID'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Document ID</span>
              <span className="font-mono text-slate-700 truncate block">{ocrResult.documentId}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onComplete(ocrResult)}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition shadow-sm text-sm"
          >
            Continue to Biometric Liveness Check &rarr;
          </button>
        </div>
      )}
    </div>
  );
};

export default DocumentUploadStep;
