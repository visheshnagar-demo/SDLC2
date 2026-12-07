import React, { useState } from 'react';
import { Code2, Key, Globe, Send, ShieldCheck, CheckCircle2, Copy, Check } from 'lucide-react';

export const PartnerConsolePage: React.FC = () => {
  const [targetUrl, setTargetUrl] = useState('https://partner.enterprise.com/webhooks/kyc');
  const [selectedEvents, setSelectedEvents] = useState<string[]>([
    'VERIFICATION_COMPLETED',
    'APPLICATION_FLAGGED',
  ]);
  const [registered, setRegistered] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  const apiKey = 'live_pk_9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d';

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegistered(true);
    setTimeout(() => setRegistered(false), 3000);
  };

  const copyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center space-x-2">
          <Code2 className="w-7 h-7 text-blue-600" />
          <span>B2B Partner API & Webhook Console</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage developer credentials, HMAC-SHA256 signature verification, and real-time event webhooks.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* API Credentials Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
            <Key className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900">API Credentials & mTLS</h3>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
              Production API Secret Key
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="password"
                readOnly
                value={apiKey}
                className="w-full bg-slate-50 border border-slate-300 font-mono text-xs p-2.5 rounded-xl outline-none"
              />
              <button
                onClick={copyKey}
                className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition"
                title="Copy API Key"
              >
                {copiedKey ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Include as <code>X-Partner-Key</code> header on all REST requests.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">mTLS Handshake</span>
              <span className="font-semibold text-emerald-600">ENFORCED (TLS 1.3)</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Rate Limit Quota</span>
              <span className="font-semibold text-slate-800">2,500 / 5,000 req/min</span>
            </div>
          </div>
        </div>

        {/* Webhook Configuration Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
            <Globe className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900">Webhook Notification Dispatcher</h3>
          </div>

          {registered && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Webhook destination registered and HMAC secret provisioned!</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Target Endpoint URL
              </label>
              <input
                type="url"
                required
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://your-domain.com/webhook"
                className="w-full border border-slate-300 p-2.5 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">
                Subscribed Topics
              </label>
              <div className="space-y-1.5">
                {[
                  'VERIFICATION_COMPLETED',
                  'APPLICATION_FLAGGED',
                  'BIOMETRIC_ANOMALY_DETECTED',
                ].map((ev) => (
                  <label key={ev} className="flex items-center space-x-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedEvents.includes(ev)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedEvents([...selectedEvents, ev]);
                        } else {
                          setSelectedEvents(selectedEvents.filter((x) => x !== ev));
                        }
                      }}
                      className="rounded text-blue-600"
                    />
                    <span>{ev}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition flex items-center justify-center space-x-1.5 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Save & Test Webhook Payload</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PartnerConsolePage;
