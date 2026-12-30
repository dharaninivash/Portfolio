import React, { useState } from 'react';
import { Award, ExternalLink, Maximize2, X, Calendar, Hash, Building2 } from 'lucide-react';
import { CERTIFICATIONS_DATA } from '../../game/data/certifications';
import type { CertificateItem } from '../../game/data/types';

export const CertificateGallery: React.FC = () => {
  const [viewerCert, setViewerCert] = useState<CertificateItem | null>(null);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-pixel-ui text-base font-bold text-white">
          Verified Oracle Certifications (2 / 2)
        </h2>
        <p className="text-xs text-slate-400">
          Displayed directly from the original uploaded Oracle University PDF files. Nothing altered or regenerated.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {CERTIFICATIONS_DATA.map((cert) => (
          <div
            key={cert.id}
            className="pixel-panel-gold flex flex-col overflow-hidden transition-transform duration-150 hover:-translate-y-0.5"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-2 border-b border-amber-500/30 bg-amber-950/20 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-amber-300/60 bg-amber-500/20">
                  <Award className="h-5 w-5 text-amber-300" />
                </div>
                <div>
                  <span className="font-mono-code text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                    Oracle Certified {cert.badgeTier}
                  </span>
                  <h3 className="text-sm font-bold leading-snug text-white">{cert.title}</h3>
                </div>
              </div>
            </div>

            {/* Embedded PDF preview inside pixel-art frame */}
            <div className="relative bg-slate-950 p-3">
              <div className="relative overflow-hidden rounded border-2 border-amber-400/50 bg-slate-900 shadow-inner">
                <iframe
                  src={`${cert.pdfPath}#view=FitH&toolbar=0&navpanes=0`}
                  title={cert.title}
                  className="h-60 w-full bg-white"
                />
              </div>
              <p className="mt-1.5 text-center font-mono-code text-[10px] text-slate-400">
                Original PDF loaded directly. Use Open PDF or Full-Size Viewer if inline preview is disabled.
              </p>
            </div>

            {/* Metadata + Actions */}
            <div className="flex flex-1 flex-col justify-between gap-3 p-4">
              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 text-cyan-300" />
                  <span>{cert.issuer}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-emerald-300" />
                  <span>Issued: {cert.issuedDate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Hash className="h-3.5 w-3.5 text-amber-300" />
                  <span className="font-mono-code text-[11px] text-amber-200">{cert.certificateId}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setViewerCert(cert)}
                  className="pixel-btn pixel-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-[11px]"
                >
                  <Maximize2 className="h-3.5 w-3.5" /> Full-Size Viewer
                </button>
                <a
                  href={cert.pdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[11px]"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Open PDF
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Full-size PDF Modal */}
      {viewerCert && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/90 p-3 sm:p-6 backdrop-blur-sm">
          <div className="pixel-panel-gold flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/30 bg-slate-900 px-4 py-3">
              <div>
                <h4 className="font-pixel-ui text-sm font-bold text-amber-300">{viewerCert.title}</h4>
                <p className="font-mono-code text-[10px] text-slate-300">
                  {viewerCert.issuer} • {viewerCert.issuedDate} • ID: {viewerCert.certificateId}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={viewerCert.pdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pixel-btn pixel-btn-cyan inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Open Original PDF
                </a>
                <button
                  type="button"
                  onClick={() => setViewerCert(null)}
                  className="rounded border border-slate-600 p-1.5 text-slate-200 hover:border-rose-400 hover:text-white"
                  aria-label="Close certificate viewer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <iframe
              src={`${viewerCert.pdfPath}#view=Fit`}
              title={viewerCert.title}
              className="w-full flex-1 bg-slate-800"
            />
          </div>
        </div>
      )}
    </div>
  );
};
