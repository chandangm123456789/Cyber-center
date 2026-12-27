import { useEffect, useState } from 'react';
import { Check, FileLock2, LockOpen, X } from 'lucide-react';
import { SECRET_FILES } from '../data/cyberData';
import type { SecretFile } from '../types';

interface SecretFilesProps {
  reviewedIds: string[];
  onMarkReviewed: (id: string) => void;
  activeFileId: string | null;
  onSelectFile: (id: string | null) => void;
  onPlaySound: (kind: 'click' | 'unlock') => void;
}

export function SecretFiles({
  reviewedIds,
  onMarkReviewed,
  activeFileId,
  onSelectFile,
  onPlaySound,
}: SecretFilesProps) {
  const activeFile: SecretFile | null =
    SECRET_FILES.find((f) => f.id === activeFileId) || null;
  const [decryptProgress, setDecryptProgress] = useState(0);

  useEffect(() => {
    if (!activeFile) {
      setDecryptProgress(0);
      return;
    }
    setDecryptProgress(0);
    onPlaySound('unlock');

    const start = performance.now();
    const duration = 850;
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setDecryptProgress(Math.round(p * 100));
      if (p < 1) {
        raf = window.requestAnimationFrame(tick);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [activeFile?.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeFile) {
        onSelectFile(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeFile, onSelectFile]);

  const unlocked = decryptProgress >= 100;

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-cyber text-xs tracking-[0.2em] text-[var(--accent)]">
          FICTIONAL CLASSIFIED ARCHIVE · EXHIBITION DEMO
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold tracking-[0.06em] text-[var(--text-primary)]">
          SECRET FILES
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Select any fictional dossier below to run the decryption preview and inspect its blueprint.
        </p>
      </div>

      {/* 4 Classified Files Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {SECRET_FILES.map((file, idx) => {
          const isReviewed = reviewedIds.includes(file.id);
          const accentVar =
            file.accent === 'secondary'
              ? 'var(--accent-secondary)'
              : file.accent === 'tertiary'
              ? 'var(--accent-tertiary)'
              : 'var(--accent)';

          return (
            <button
              key={file.id}
              type="button"
              onClick={() => onSelectFile(file.id)}
              className="cyber-panel cyber-panel-interactive group flex flex-col justify-between rounded-2xl p-6 text-left"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2 font-mono-cyber text-xs text-[var(--text-muted)]">
                    <span style={{ color: accentVar }}>0{idx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span>{file.classification}</span>
                  </div>
                  {isReviewed ? (
                    <span className="inline-flex items-center gap-1 font-mono-cyber text-[11px] text-[var(--accent)]">
                      <Check className="h-3.5 w-3.5" />
                      <span>Reviewed</span>
                    </span>
                  ) : (
                    <FileLock2 className="h-4 w-4 text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent)]" />
                  )}
                </div>

                <h2 className="font-display mt-3 text-2xl font-bold tracking-wide text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                  {file.codeName}
                </h2>
                <p className="mt-1 text-sm font-medium text-[var(--text-secondary)]">
                  {file.title}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                  {file.summary}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[var(--divider-subtle)] pt-4 font-mono-cyber text-xs">
                <span className="text-[var(--text-muted)]">
                  {file.sector} · {file.updated}
                </span>
                <span
                  className="inline-flex items-center gap-1.5 font-semibold"
                  style={{ color: accentVar }}
                >
                  <LockOpen className="h-3.5 w-3.5" />
                  <span>Open Dossier</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Futuristic Decryption Modal */}
      {activeFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => onSelectFile(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="dossier-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="cyber-panel animate-modal-in relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border-[var(--border-strong)] bg-[var(--bg-panel-solid)] p-6 sm:p-8"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => onSelectFile(null)}
              aria-label="Close dossier modal"
              className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="pr-10">
              <div className="flex flex-wrap items-center gap-2 font-mono-cyber text-xs text-[var(--accent)]">
                <span>{activeFile.classification}</span>
                <span aria-hidden="true">·</span>
                <span>{activeFile.sector}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--text-muted)]">Hash {activeFile.integrityHash}</span>
              </div>
              <h2
                id="dossier-title"
                className="font-display mt-2 text-3xl font-bold tracking-wide text-[var(--text-primary)]"
              >
                {activeFile.codeName}
              </h2>
              <p className="mt-1 text-base text-[var(--text-secondary)]">{activeFile.title}</p>
            </div>

            {!unlocked ? (
              <div className="my-12 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] p-6 text-center">
                <p className="font-mono-cyber text-xs tracking-[0.2em] text-[var(--accent)]">
                  DECRYPTING FICTIONAL DOSSIER...
                </p>
                <div className="font-mono-cyber mt-3 text-4xl font-bold text-[var(--text-primary)]">
                  {decryptProgress}%
                </div>
                <div className="mx-auto mt-4 h-2 max-w-md overflow-hidden rounded-full bg-[var(--bg-surface-hover)]">
                  <div
                    className="h-full rounded-full transition-[width] duration-75"
                    style={{
                      width: `${decryptProgress}%`,
                      background: 'linear-gradient(90deg, var(--accent-secondary), var(--accent))',
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-6">
                {/* Specs Strip */}
                <div className="grid grid-cols-2 gap-3 border-y border-[var(--divider-subtle)] py-4 sm:grid-cols-4">
                  {activeFile.specs.map((spec) => (
                    <div key={spec.label}>
                      <div className="font-mono-cyber text-[10px] uppercase text-[var(--text-muted)]">
                        {spec.label}
                      </div>
                      <div className="mt-0.5 font-mono-cyber text-xs font-semibold text-[var(--text-primary)]">
                        {spec.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Narrative Sections */}
                <div className="space-y-4">
                  {activeFile.sections.map((section) => (
                    <div key={section.heading}>
                      <h3 className="font-display text-base font-semibold text-[var(--accent)]">
                        {section.heading}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {section.body}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Key Objectives */}
                <div className="rounded-xl border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] p-4">
                  <h3 className="font-mono-cyber text-xs font-semibold uppercase text-[var(--text-primary)]">
                    Simulation Objectives
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm text-[var(--text-secondary)]">
                    {activeFile.objectives.map((obj) => (
                      <li key={obj} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Footer Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--divider-subtle)] pt-5">
                  <span className="text-xs text-[var(--text-muted)]">
                    Updated {activeFile.updated} · Fictional educational dossier
                  </span>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onMarkReviewed(activeFile.id);
                        onPlaySound('click');
                      }}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-dim)] px-4 py-2 font-mono-cyber text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] whitespace-nowrap"
                    >
                      <Check className="h-4 w-4" />
                      <span>
                        {reviewedIds.includes(activeFile.id) ? 'Marked Reviewed' : 'Mark Reviewed'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectFile(null)}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-4 py-2 font-mono-cyber text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] whitespace-nowrap"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
