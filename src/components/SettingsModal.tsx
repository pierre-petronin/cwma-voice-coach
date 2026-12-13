import React, { useState } from 'react';
import { Check, Copy, Eye, EyeOff, KeyRound, ShieldCheck, X, ExternalLink } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsModalProps {
  settings: AppSettings;
  onSave: (next: AppSettings) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onSave,
  onClose,
}) => {
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [liveModel, setLiveModel] = useState(settings.liveModel);
  const [scoringModel, setScoringModel] = useState(settings.scoringModel);
  const [showKey, setShowKey] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyMagicLink = async () => {
    const trimmed = apiKey.trim();
    if (!trimmed) return;
    const baseUrl = window.location.origin + window.location.pathname;
    const magicUrl = `${baseUrl}#key=${encodeURIComponent(trimmed)}`;
    await navigator.clipboard.writeText(magicUrl);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      apiKey: apiKey.trim(),
      liveModel,
      scoringModel,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A2433]/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-[#E5E0D5] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#EFECE4] bg-[#FAF9F6]">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#1A2433] text-[#C5A467] flex items-center justify-center">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#1A2433]">Gemini API Setup</h2>
              <p className="text-xs text-[#647082]">Stored privately in your browser only</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#647082] hover:bg-[#EFECE4] transition-colors cursor-pointer"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="rounded-xl bg-[#F4F6F9] border border-[#DDE3EC] p-3.5 flex gap-3 text-xs text-[#374558]">
            <ShieldCheck className="h-4 w-4 text-[#2B6B57] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Your API key is saved only in this browser&apos;s <code className="font-mono text-[11px]">localStorage</code> and connects directly to Google&apos;s Gemini API. It is never stored on GitHub or any third-party server.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium text-[#1A2433]">
                Gemini API Key
              </label>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-[#8C6D32] hover:underline inline-flex items-center gap-1"
              >
                Get a key in Google AI Studio
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-[#D8D2C5] bg-white px-3.5 py-2.5 pr-11 text-sm text-[#1A2433] focus:outline-none focus:ring-2 focus:ring-[#C5A467]/50 focus:border-[#C5A467]"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#647082] hover:text-[#1A2433] cursor-pointer"
                aria-label={showKey ? 'Hide key' : 'Show key'}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#526072] mb-1.5">
                Live Voice Model
              </label>
              <select
                value={liveModel}
                onChange={(e) => setLiveModel(e.target.value)}
                className="w-full rounded-xl border border-[#D8D2C5] bg-white px-3 py-2 text-sm text-[#1A2433] focus:outline-none focus:ring-2 focus:ring-[#C5A467]/50"
              >
                <option value="gemini-4-live">gemini-4-live (Recommended)</option>
                <option value="gemini-2.5-flash-native-audio-preview-12-2025">
                  gemini-2.5-flash-native-audio (Fallback)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#526072] mb-1.5">
                Observer Scorecard Model
              </label>
              <select
                value={scoringModel}
                onChange={(e) => setScoringModel(e.target.value)}
                className="w-full rounded-xl border border-[#D8D2C5] bg-white px-3 py-2 text-sm text-[#1A2433] focus:outline-none focus:ring-2 focus:ring-[#C5A467]/50"
              >
                <option value="gemini-3.8-flash">gemini-3.8-flash (Recommended)</option>
                <option value="gemini-flash-latest">gemini-flash-latest (Auto-Latest)</option>
              </select>
            </div>
          </div>

          {apiKey.trim() && (
            <div className="rounded-xl bg-[#FAF8F2] border border-[#E5D7B8] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-[#526072]">
                <div className="font-semibold text-[#1A2433]">Share one-click setup link</div>
                <p className="mt-0.5 leading-relaxed">
                  Send this private link so she never has to paste the key — it auto-saves and clears from the URL bar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyMagicLink()}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A2433] hover:bg-[#263448] text-white text-xs font-medium transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#7CE0B5]" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#E5C98E]" />
                    Copy Magic Link
                  </>
                )}
              </button>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-[#526072] hover:bg-[#EFECE4] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-medium bg-[#1A2433] text-white hover:bg-[#263448] transition-colors cursor-pointer"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
