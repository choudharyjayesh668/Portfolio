import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import {
  ALL_PROJECTS,
  EDUCATION,
  EXPERIENCE,
  FEATURED_ADOBE_PR,
  HACKATHONS,
  JDRIVE_ARCHITECTURE,
  PROFILE,
  VOLTDEX_DIAGRAMS,
} from '../data/portfolioContent';
import type { PullRequestPayload, PullRequestStatus } from '../types/portfolio';
import { formatDate } from '../utils/formatters';

export type PrFilter = 'all' | PullRequestStatus;

const INITIAL_VISIBLE = 5;
const PAGE_STEP = 10;

function PrStatusBadge({ status, draft }: { status: PullRequestStatus; draft: boolean }) {
  if (status === 'merged') return <span className="pr-tag pr-tag-merged">Merged</span>;
  if (status === 'open' && draft) return <span className="pr-tag pr-tag-draft">Open · Draft</span>;
  if (status === 'open') return <span className="pr-tag pr-tag-open">Open</span>;
  return <span className="pr-tag pr-tag-closed">Closed</span>;
}

function DetailShell({
  title,
  onBack,
  children,
}: {
  title: string;
  onBack: () => void;
  children: React.ReactNode;
}) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    headingRef.current?.focus();
  }, [title]);

  return (
    <div className="detail-shell">
      <header className="detail-topbar">
        <div className="detail-topbar-inner">
          <button type="button" className="detail-back-btn" onClick={onBack}>
            ← Back to portfolio
          </button>
          <span className="detail-kicker">{PROFILE.name}</span>
        </div>
      </header>
      <main id="main-content" className="detail-main">
        <span ref={headingRef} tabIndex={-1} className="sr-only">
          {title}
        </span>
        {children}
      </main>
    </div>
  );
}

export function ProjectDetailView({
  projectId,
  onBack,
}: {
  projectId: string;
  onBack: () => void;
}) {
  const project = ALL_PROJECTS.find((p) => p.id === projectId);
  if (!project) {
    return (
      <DetailShell title="Project not found" onBack={onBack}>
        <h1 className="detail-h1">Project not found</h1>
        <p className="detail-prose">Return to the homepage to inspect all selected work.</p>
      </DetailShell>
    );
  }

  return (
    <DetailShell title={`${project.name} — technical details`} onBack={onBack}>
      <header className="detail-header">
        <div className="detail-brand-row">
          {project.id === 'voltdex' && (
            <img
              src="/assets/voltdex-logo.svg"
              alt="VoltDex official mark"
              width={44}
              height={38}
            />
          )}
          {project.id === 'quickquit' && (
            <img
              src="/assets/quickquit-icon.png"
              alt="Official QuickQuit macOS app icon"
              width={52}
              height={52}
            />
          )}
          <div>
            <p className="detail-kicker">{project.category}</p>
            <h1 className="detail-h1">{project.name}</h1>
          </div>
        </div>

        <p className="detail-lead">{project.headline}</p>
        <p className="detail-prose">{project.summary}</p>

        <div className="action-row" style={{ justifyContent: 'flex-start' }}>
          {project.links.map((link, idx) => (
            <a
              key={link.href}
              href={link.href}
              className={
                idx === 0
                  ? 'poster-btn poster-btn-solid-dark'
                  : 'poster-btn poster-btn-outline-dark'
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              {link.label}
            </a>
          ))}
        </div>
      </header>

      {project.id === 'j-drive' && (
        <>
          <section className="detail-section" aria-labelledby="jd-arch-h2">
            <h2 id="jd-arch-h2" className="detail-h2">
              System architecture
            </h2>
            <p className="sr-only">
              J-Drive architecture diagram: React Vite client sends authenticated HTTPS requests to
              the Node.js and Express API (JWT verification, per-user Telegram config middleware,
              in-memory multer upload buffer up to 50 MB, and stream proxy). The API splits storage
              into two distinct planes: MongoDB stores Users, Folders, and File metadata pointers
              with compound cursor indexes, while the Telegram Bot API stores and streams actual
              binary files inside the user’s own private Telegram channel.
            </p>
            <div className="arch-diagram" aria-hidden="true">
              <div className="arch-tier arch-tier-single">
                <div className="arch-box arch-box-client">
                  <span className="arch-tag">Frontend</span>
                  <strong>React + Vite Client</strong>
                  <span className="arch-sub">
                    Auth · Folder explorer · Multi-file upload · Inline preview &amp; download
                  </span>
                </div>
              </div>

              <div className="arch-connector">
                <span className="arch-arrow-line">↓</span>
                <span className="arch-conn-label">
                  HTTPS + JWT (<code>verifyToken</code> · <code>telegramConfig</code> ·{' '}
                  <code>folderRateLimiter</code>)
                </span>
              </div>

              <div className="arch-tier arch-tier-single">
                <div className="arch-box arch-box-api">
                  <span className="arch-tag arch-tag-accent">API &amp; Stream Proxy</span>
                  <strong>Node.js + Express Backend</strong>
                  <span className="arch-sub">
                    <code>multer.memoryStorage()</code> (50 MB limit, zero server disk storage) ·
                    Base64 cursor pagination (<code>limit + 1</code>) · Axios stream pipe
                  </span>
                </div>
              </div>

              <div className="arch-split-connectors">
                <div className="arch-split-branch">
                  <span className="arch-arrow-line">↓</span>
                  <span className="arch-conn-label">Metadata &amp; folder tree</span>
                </div>
                <div className="arch-split-branch">
                  <span className="arch-arrow-line">↓</span>
                  <span className="arch-conn-label">
                    <code>sendDocument</code> · <code>getFile</code> · <code>deleteMessage</code>
                  </span>
                </div>
              </div>

              <div className="arch-tier arch-tier-split">
                <div className="arch-box">
                  <span className="arch-tag">Metadata Store</span>
                  <strong>MongoDB (Mongoose)</strong>
                  <span className="arch-sub">
                    <code>User</code> · <code>Folder</code> · <code>File</code> metadata only (
                    <code>telegramFileId</code>, <code>messageId</code>, <code>mimeType</code>)
                  </span>
                </div>

                <div className="arch-box arch-box-accent">
                  <span className="arch-tag arch-tag-accent">Binary Storage Layer</span>
                  <strong>User’s Private Telegram Channel</strong>
                  <span className="arch-sub">
                    Stores actual uploaded files via the user’s own Telegram Bot API token — zero
                    file blobs stored in MongoDB
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="detail-section" aria-labelledby="jd-upload-h2">
            <h2 id="jd-upload-h2" className="detail-h2">
              How multi-file upload works
            </h2>
            <ol className="flow-strip">
              {JDRIVE_ARCHITECTURE.uploadPath.map((node, i) => (
                <li key={node.step} className="flow-step">
                  <strong className="mono" style={{ fontSize: '0.875rem' }}>
                    {i + 1}. {node.step}
                  </strong>
                  <span className="detail-kicker">{node.detail}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="detail-section" aria-labelledby="jd-stream-h2">
            <h2 id="jd-stream-h2" className="detail-h2">
              How preview, download and deletion work
            </h2>
            <ol className="flow-strip">
              {JDRIVE_ARCHITECTURE.streamPath.map((node, i) => (
                <li key={node.step} className="flow-step">
                  <strong className="mono" style={{ fontSize: '0.875rem' }}>
                    {i + 1}. {node.step}
                  </strong>
                  <span className="detail-kicker">{node.detail}</span>
                </li>
              ))}
            </ol>
            <p className="detail-prose detail-muted">
              Because Express resolves <code>getFile</code> and pipes Telegram’s response stream
              server-side, the user’s Telegram Bot Token is never exposed to browser network tabs.
              Deleting a file or an entire folder removes the corresponding Telegram messages via{' '}
              <code>deleteMessage</code> using each stored <code>messageId</code> before deleting
              the MongoDB records.
            </p>
          </section>

          <section className="detail-section" aria-labelledby="jd-cursor-h2">
            <h2 id="jd-cursor-h2" className="detail-h2">
              Cursor-based pagination
            </h2>
            <div className="specimen-box">
              <div className="specimen-row">
                <div>
                  <p className="detail-kicker">Compound sort index on File</p>
                  <code style={{ fontWeight: 600, fontSize: '1rem' }}>
                    {'{ owner: 1, folder: 1, createdAt: -1, _id: -1 }'}
                  </code>
                </div>
                <span aria-hidden="true" style={{ fontSize: '1.5rem' }}>
                  →
                </span>
                <div>
                  <p className="detail-kicker">Next page token</p>
                  <code className="specimen-token-chip" style={{ fontSize: '1rem' }}>
                    base64({'{ createdAt, id }'})
                  </code>
                </div>
              </div>
              <p className="detail-prose">
                <code>getFiles</code> fetches <code>limit + 1</code> documents (capped at 50 per
                page) with <code>.lean()</code> and filters strictly before the last seen{' '}
                <code>(createdAt, _id)</code> pair using <code>$or</code>. That detects{' '}
                <code>hasMore</code> without an extra <code>countDocuments()</code> scan and
                prevents duplicate or skipped rows when files are uploaded or deleted mid-scroll.
              </p>
            </div>
          </section>

          <section className="detail-section" aria-labelledby="jd-schema-h2">
            <h2 id="jd-schema-h2" className="detail-h2">
              MongoDB models and indexes
            </h2>
            <div className="schema-scroll" tabIndex={0} aria-label="J-Drive MongoDB schema">
              <table className="schema-table">
                <thead>
                  <tr>
                    <th scope="col">Model</th>
                    <th scope="col">Key fields</th>
                    <th scope="col">Index</th>
                    <th scope="col">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {JDRIVE_ARCHITECTURE.collections.map((row) => (
                    <tr key={row.model}>
                      <td>
                        <code>{row.model}</code>
                      </td>
                      <td>{row.fields}</td>
                      <td>
                        <code>{row.index}</code>
                      </td>
                      <td>{row.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {project.id === 'voltdex' && (
        <>
          <section className="detail-section" aria-labelledby="vd-arch-h2">
            <h2 id="vd-arch-h2" className="detail-h2">
              System architecture
            </h2>
            <p className="sr-only">
              VoltDex architecture diagram: Shop owner imports Excel price lists through
              AdminImportTab and ExcelStreamParser into Supabase PostgreSQL with Row Level Security,
              private company logo storage, and FCM update notices. Android devices run
              CatalogueSyncEngine into local Room staging tables before swapping atomically into
              companies, products, and products_fts SQLite FTS4 tables, powering fully offline
              Jetpack Compose and StateFlow search via SearchQueryBuilder.
            </p>
            <div className="arch-diagram" aria-hidden="true">
              <div className="arch-tier arch-tier-single">
                <div className="arch-box">
                  <span className="arch-tag">Owner Publishing</span>
                  <strong>Excel Price List Import (AdminImportTab)</strong>
                  <span className="arch-sub">
                    <code>ExcelStreamParser</code> validates brand rows, ratings and prices in paise
                  </span>
                </div>
              </div>

              <div className="arch-connector">
                <span className="arch-arrow-line">↓</span>
                <span className="arch-conn-label">
                  Authenticated publish · RLS policies · Catalogue version bump
                </span>
              </div>

              <div className="arch-tier arch-tier-single">
                <div className="arch-box arch-box-api">
                  <span className="arch-tag arch-tag-accent">Cloud Sync Plane</span>
                  <strong>Supabase PostgreSQL + Storage + FCM</strong>
                  <span className="arch-sub">
                    Versioned catalogue rows, private company logo storage and Firebase Cloud
                    Messaging update hints — devices sync without an app update
                  </span>
                </div>
              </div>

              <div className="arch-split-connectors">
                <div className="arch-split-branch">
                  <span className="arch-arrow-line">↓</span>
                  <span className="arch-conn-label">
                    <code>CatalogueSyncEngine</code> → <code>staging_*</code> swap
                  </span>
                </div>
                <div className="arch-split-branch">
                  <span className="arch-arrow-line">↓</span>
                  <span className="arch-conn-label">Offline query at the counter</span>
                </div>
              </div>

              <div className="arch-tier arch-tier-split">
                <div className="arch-box">
                  <span className="arch-tag">Local Persistence</span>
                  <strong>Room + SQLite FTS4 (VoltDexDatabase v3)</strong>
                  <span className="arch-sub">
                    <code>companies</code> · <code>products</code> · <code>products_fts</code>{' '}
                    (simple tokenizer) · <code>sync_metadata</code>
                  </span>
                </div>

                <div className="arch-box arch-box-accent">
                  <span className="arch-tag arch-tag-accent">Android Client (Offline-First)</span>
                  <strong>Jetpack Compose + StateFlow + SearchQueryBuilder</strong>
                  <span className="arch-sub">
                    Normalises <code>6 amp</code> → exact token <code>6a</code> (keeping{' '}
                    <code>16A</code> out) and prefix-matches words like <code>switch*</code>
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="detail-section" aria-labelledby="vd-example-h2">
            <h2 id="vd-example-h2" className="detail-h2">
              Offline search example
            </h2>
            <div className="voltdex-detail-grid">
              <div className="specimen-box">
                <div className="specimen-row">
                  <div>
                    <p className="detail-kicker">Query typed at the counter (illustrative)</p>
                    <span className="specimen-query-big">6 amp</span>
                  </div>
                  <span aria-hidden="true" style={{ fontSize: '1.75rem', paddingBottom: '6px' }}>
                    →
                  </span>
                  <div>
                    <p className="detail-kicker">Exact SQLite FTS4 token</p>
                    <code className="specimen-token-chip">6a</code>
                  </div>
                </div>

                <div className="specimen-compare">
                  <div className="specimen-card">
                    <span className="mono" style={{ fontWeight: 700, fontSize: '1.125rem' }}>
                      6A · Matched offline
                    </span>
                    <strong>6A Modular Bell Push Switch</strong>
                    <span className="detail-kicker">Anchor · ANC-BL-1106 · Demo catalogue</span>
                  </div>
                  <div className="specimen-card specimen-card-excluded">
                    <span
                      className="mono"
                      style={{
                        fontWeight: 700,
                        fontSize: '1.125rem',
                        textDecoration: 'line-through',
                      }}
                    >
                      16A · Excluded
                    </span>
                    <strong>16A Socket &amp; 60A MCB stay out</strong>
                    <span className="detail-kicker">
                      Current ratings emit exact token <code>6a</code>, never <code>6a*</code>
                    </span>
                  </div>
                </div>

                <p className="detail-prose">{project.engineeringDecision}</p>
              </div>

              <figure style={{ margin: 0 }}>
                <img
                  src="/assets/voltdex-search.png"
                  alt="VoltDex Android search screen showing 6a switch returning Anchor 6A Modular Bell Push Switch with Demo Data labels"
                  width={540}
                  height={1200}
                  style={{ width: '100%', height: 'auto', border: '2px solid #000' }}
                />
                <figcaption className="detail-kicker" style={{ marginTop: '8px' }}>
                  Android search screen running on VoltDex’s built-in public Demo Data.
                </figcaption>
              </figure>
            </div>
          </section>

          <section className="detail-section" aria-labelledby="vd-search-path">
            <h2 id="vd-search-path" className="detail-h2">
              Offline search path
            </h2>
            <p className="sr-only">
              Left to right: SearchScreen Compose input to SearchViewModel StateFlow to
              SearchQueryBuilder normalising 6 amp to exact 6a and switch to prefix switch* to
              ProductRepository and ProductDao to local SQLite FTS4 products_fts joined with
              products.
            </p>
            <ol className="flow-strip">
              {VOLTDEX_DIAGRAMS.searchPath.map((node, i) => (
                <li key={node.step} className="flow-step">
                  <strong className="mono" style={{ fontSize: '0.875rem' }}>
                    {i + 1}. {node.step}
                  </strong>
                  <span className="detail-kicker">{node.detail}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="detail-section" aria-labelledby="vd-update-path">
            <h2 id="vd-update-path" className="detail-h2">
              Catalogue update path
            </h2>
            <p className="sr-only">
              Left to right: Owner Excel price list to ExcelStreamParser validation to Supabase
              PostgreSQL with RLS to CatalogueSyncEngine triggered by FCM hint or manual sync to
              staging tables swapped atomically into Room tables and products_fts.
            </p>
            <ol className="flow-strip">
              {VOLTDEX_DIAGRAMS.updatePath.map((node, i) => (
                <li key={node.step} className="flow-step">
                  <strong className="mono" style={{ fontSize: '0.875rem' }}>
                    {i + 1}. {node.step}
                  </strong>
                  <span className="detail-kicker">{node.detail}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="detail-section" aria-labelledby="vd-schema">
            <h2 id="vd-schema" className="detail-h2">
              Local Room database entities (VoltDexDatabase v3)
            </h2>
            <div className="schema-scroll" tabIndex={0} aria-label="VoltDex Room schema">
              <table className="schema-table">
                <thead>
                  <tr>
                    <th scope="col">SQLite table</th>
                    <th scope="col">Room entity</th>
                    <th scope="col">Key columns</th>
                    <th scope="col">Relationship</th>
                  </tr>
                </thead>
                <tbody>
                  {VOLTDEX_DIAGRAMS.roomEntities.map((row) => (
                    <tr key={row.table}>
                      <td>
                        <code>{row.table}</code>
                      </td>
                      <td>
                        <code>{row.entity}</code>
                      </td>
                      <td>{row.keys}</td>
                      <td>{row.relation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {project.id === 'quickquit' && (
        <section className="detail-section" aria-labelledby="qq-shortcut-h2">
          <h2 id="qq-shortcut-h2" className="detail-h2">
            Shortcut and macOS app icon
          </h2>
          <div className="quickquit-specimen">
            <img
              src="/assets/quickquit-icon.png"
              alt="Official QuickQuit macOS application icon"
              width={256}
              height={256}
              style={{ width: '76px', height: '76px' }}
            />
            <div className="keycaps-inline" aria-label="Control plus Shift plus Q shortcut">
              <kbd className="keycap-sharp">Control</kbd>
              <span aria-hidden="true">+</span>
              <kbd className="keycap-sharp">Shift</kbd>
              <span aria-hidden="true">+</span>
              <kbd className="keycap-sharp">Q</kbd>
            </div>
          </div>
          {project.note && <p className="detail-prose detail-muted">{project.note}</p>}
        </section>
      )}

      {project.id === 'zerohour' && (
        <section className="detail-section" aria-labelledby="zh-arch-h2">
          <h2 id="zh-arch-h2" className="detail-h2">
            System architecture
          </h2>
          <p className="sr-only">
            ZEROHOUR architecture diagram: libpcap captures network packets and reassembles up to
            64 KB of TCP streams without decrypting payloads (src/sensor.cpp). OpenSSL computes JA4,
            JA4S, X.509 certificate key hashes and IP TTL (src/tls.cpp). The pipeline splits into
            Threshold Random Walk sequential hypothesis testing (src/trw.cpp) comparing Checks A, B
            and D against a learned baseline, and a libsodium BLAKE2b hash-chained evidence log
            (src/chainlog.cpp).
          </p>
          <div className="arch-diagram" aria-hidden="true">
            <div className="arch-tier arch-tier-single">
              <div className="arch-box">
                <span className="arch-tag">Passive Capture</span>
                <strong>Packet Capture &amp; TCP Reassembly (src/sensor.cpp)</strong>
                <span className="arch-sub">
                  <code>libpcap</code> reads raw traffic and reassembles the first 64 KB per
                  direction — encrypted payloads are never decrypted
                </span>
              </div>
            </div>

            <div className="arch-connector">
              <span className="arch-arrow-line">↓</span>
              <span className="arch-conn-label">TLS ClientHello / ServerHello / Certificate</span>
            </div>

            <div className="arch-tier arch-tier-single">
              <div className="arch-box arch-box-api">
                <span className="arch-tag arch-tag-accent">Handshake Fingerprinting</span>
                <strong>OpenSSL Fingerprint Extractor (src/tls.cpp)</strong>
                <span className="arch-sub">
                  Computes <code>JA4</code>, <code>JA4S</code> (SHA-256), X.509 certificate key hash
                  and IP <code>TTL</code> for each destination site
                </span>
              </div>
            </div>

            <div className="arch-split-connectors">
              <div className="arch-split-branch">
                <span className="arch-arrow-line">↓</span>
                <span className="arch-conn-label">Checks A (JA4S), B (cert key), D (TTL Δ &gt; 2)</span>
              </div>
              <div className="arch-split-branch">
                <span className="arch-arrow-line">↓</span>
                <span className="arch-conn-label">Verdicts &amp; tamper-evident audit trail</span>
              </div>
            </div>

            <div className="arch-tier arch-tier-split">
              <div className="arch-box arch-box-accent">
                <span className="arch-tag arch-tag-accent">Detection Engine</span>
                <strong>Threshold Random Walk — TRW (src/trw.cpp)</strong>
                <span className="arch-sub">
                  Compares handshakes against <code>baseline.tsv</code> using capped log-likelihood
                  steps per site; alerts at <code>+4.60</code> and clears at <code>−4.60</code>
                </span>
              </div>

              <div className="arch-box">
                <span className="arch-tag">Evidence &amp; UI</span>
                <strong>BLAKE2b Hash-Chained Log (src/chainlog.cpp)</strong>
                <span className="arch-sub">
                  <code>libsodium</code> chains every notice and alert for verifiable integrity,
                  surfaced through the local server and Vercel web demo
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {project.id === 'monsoon-twin' && (
        <section className="detail-section" aria-labelledby="mt-arch-h2">
          <h2 id="mt-arch-h2" className="detail-h2">
            System architecture
          </h2>
          <p className="sr-only">
            Monsoon Twin architecture diagram: Offline training (train.py and mlx_twin.py) trains on
            2005–2021 Indian climate grids using Apple MLX and exports PyTorch weights (weights/twin.pt,
            13 MB). The FastAPI and PyTorch server (serve.py and twin.py) exposes POST /simulate taking
            3 days of 6-channel 32 by 36 grid states and runs paired baseline and perturbed rollouts up
            to 14 days ahead, displayed on an offline Leaflet map.
          </p>
          <div className="arch-diagram" aria-hidden="true">
            <div className="arch-tier arch-tier-single">
              <div className="arch-box">
                <span className="arch-tag">Offline Training</span>
                <strong>Apple MLX Trainer (train.py · mlx_twin.py)</strong>
                <span className="arch-sub">
                  Trained on 2005–2021 India climate grids (32 × 36, 1° resolution) across 6
                  variables (<code>t2m, tp, u10, v10, msl, tcwv</code>) → exports PyTorch{' '}
                  <code>weights/twin.pt</code> (13 MB)
                </span>
              </div>
            </div>

            <div className="arch-connector">
              <span className="arch-arrow-line">↓</span>
              <span className="arch-conn-label">
                <code>POST /simulate</code> — <code>init_states [3,6,32,36]</code> ·{' '}
                <code>steps: 1..14</code> · optional <code>perturbation</code>
              </span>
            </div>

            <div className="arch-tier arch-tier-single">
              <div className="arch-box arch-box-api">
                <span className="arch-tag arch-tag-accent">Autoregressive Rollout Engine</span>
                <strong>FastAPI + PyTorch Server (serve.py · twin.py)</strong>
                <span className="arch-sub">
                  Steps 1 day at a time up to 14 days on CPU (~0.09–0.14 s for a 10-day forecast),
                  enforcing physical units and heavy-rain limits
                </span>
              </div>
            </div>

            <div className="arch-split-connectors">
              <div className="arch-split-branch">
                <span className="arch-arrow-line">↓</span>
                <span className="arch-conn-label">Unperturbed 3-day history</span>
              </div>
              <div className="arch-split-branch">
                <span className="arch-arrow-line">↓</span>
                <span className="arch-conn-label">+3 °C Bay of Bengal shock (or custom region)</span>
              </div>
            </div>

            <div className="arch-tier arch-tier-split">
              <div className="arch-box">
                <span className="arch-tag">Universe A</span>
                <strong>Baseline Rollout</strong>
                <span className="arch-sub">
                  Day-by-day forecast tensor <code>[steps, 6, 32, 36]</code> from observed starting
                  conditions
                </span>
              </div>

              <div className="arch-box arch-box-accent">
                <span className="arch-tag arch-tag-accent">Universe B · Visualisation</span>
                <strong>Perturbed Twin + Leaflet Map (demo/)</strong>
                <span className="arch-sub">
                  Compares baseline vs. warmed rollout deltas side by side on Leaflet maps (Forecast,
                  Climate twin and Flood risk views)
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="detail-section" aria-labelledby="engineering-h2">
        <h2 id="engineering-h2" className="detail-h2">
          Engineering notes
        </h2>
        <p className="detail-prose">{project.engineeringDecision}</p>
        {project.details.map((para) => (
          <p key={para} className="detail-prose detail-muted">
            {para}
          </p>
        ))}
        <ul className="stack-strip" aria-label={`${project.name} stack`}>
          {project.stack.map((tech) => (
            <li key={tech} className="stack-pill">
              {tech}
            </li>
          ))}
        </ul>
      </section>
    </DetailShell>
  );
}

export function PullRequestsDetailView({
  payload,
  filter,
  onFilterChange,
  onBack,
  heading = 'Open source and pull requests',
}: {
  payload: PullRequestPayload;
  filter: PrFilter;
  onFilterChange: (next: PrFilter) => void;
  onBack: () => void;
  heading?: string;
}) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  const filtered = useMemo(() => {
    if (filter === 'all') return payload.items;
    return payload.items.filter((pr) => pr.status === filter);
  }, [payload.items, filter]);

  const visibleItems = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - visibleItems.length);
  const relatedMap = new Map(
    payload.featured.related.map((pr) => [`${pr.repo.toLowerCase()}#${pr.number}`, pr])
  );

  const handleFilter = (next: PrFilter) => {
    onFilterChange(next);
    setVisibleCount(INITIAL_VISIBLE);
  };

  return (
    <DetailShell title={heading} onBack={onBack}>
      <header className="detail-header">
        <p className="detail-kicker">Open source · {FEATURED_ADOBE_PR.role}</p>
        <h1 className="detail-h1">{heading}</h1>
      </header>

      {/* Featured Adobe summary intentionally outside the list counts */}
      <section className="specimen-box" aria-labelledby="featured-adobe-h2">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <h2 id="featured-adobe-h2" className="detail-h2">
            <a href={FEATURED_ADOBE_PR.url} target="_blank" rel="noopener noreferrer">
              Adobe React Spectrum #{FEATURED_ADOBE_PR.number}
            </a>
          </h2>
          <PrStatusBadge
            status={payload.featured.merged?.status ?? 'merged'}
            draft={payload.featured.merged?.draft ?? false}
          />
        </div>

        <p className="detail-prose">{FEATURED_ADOBE_PR.summary}</p>

        <div className="detail-two-col" style={{ gap: '16px' }}>
          {FEATURED_ADOBE_PR.relatedRefs.map((ref) => {
            const live = relatedMap.get(`${ref.repo.toLowerCase()}#${ref.number}`);
            return (
              <div key={ref.url} className="specimen-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                    flexWrap: 'wrap',
                  }}
                >
                  <a href={ref.url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600 }}>
                    {ref.repo} #{ref.number}
                  </a>
                  {live && <PrStatusBadge status={live.status} draft={live.draft} />}
                </div>
                <span className="detail-kicker">{live?.title || ref.note}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="detail-section" aria-labelledby="all-prs-h2">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div>
            <h2 id="all-prs-h2" className="detail-h2">
              Authored public pull requests
            </h2>
            <p className="detail-kicker">
              {!payload.complete || !payload.updatedAt
                ? 'Live totals are currently unavailable; verified Adobe links remain available above.'
                : payload.source === 'snapshot'
                  ? `Verified public GitHub snapshot · ${formatDate(payload.updatedAt)}`
                  : payload.stale
                    ? `Cached GitHub data from ${formatDate(payload.updatedAt)} (refresh failed)`
                    : `Refreshed from public GitHub data · ${formatDate(payload.updatedAt)}`}
            </p>
          </div>

          {payload.complete && payload.counts && (
            <div className="filter-bar" role="group" aria-label="Filter pull requests">
              {(
                [
                  ['all', 'All', payload.counts.all],
                  ['merged', 'Merged', payload.counts.merged],
                  ['open', 'Open', payload.counts.open],
                  ['closed', 'Closed', payload.counts.closed],
                ] as const
              ).map(([key, label, count]) => (
                <button
                  key={key}
                  type="button"
                  className="filter-tab"
                  aria-pressed={filter === key}
                  onClick={() => handleFilter(key)}
                >
                  {label} ({count})
                </button>
              ))}
            </div>
          )}
        </div>

        {!payload.complete ? (
          <p className="detail-prose" role="status">
            Complete pull request history could not be loaded right now. Browse{' '}
            <a
              href="https://github.com/pulls?q=is%3Apr+author%3Achoudharyjayesh668+is%3Apublic"
              target="_blank"
              rel="noopener noreferrer"
            >
              all public pull requests on GitHub
            </a>
            .
          </p>
        ) : visibleItems.length === 0 ? (
          <p className="detail-prose detail-muted" role="status">
            No pull requests match this filter.
          </p>
        ) : (
          <>
            <ul className="pr-table-list" aria-label="Authored pull requests list">
              {visibleItems.map((pr) => (
                <li key={`${pr.repo}#${pr.number}`} className="pr-table-row">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span className="mono detail-kicker">
                      {pr.repo} #{pr.number}
                    </span>
                    <a
                      href={pr.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontWeight: 500, textDecoration: 'none' }}
                    >
                      {pr.title}
                    </a>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <time className="detail-kicker" dateTime={pr.createdAt}>
                      {formatDate(pr.createdAt)}
                    </time>
                    <PrStatusBadge status={pr.status} draft={pr.draft} />
                  </div>
                </li>
              ))}
            </ul>

            <div className="action-row" style={{ justifyContent: 'flex-start' }}>
              {remaining > 0 && (
                <button
                  type="button"
                  className="poster-btn poster-btn-solid-dark"
                  onClick={() => setVisibleCount((n) => n + PAGE_STEP)}
                >
                  Show more ({remaining} remaining)
                </button>
              )}
              {visibleCount > INITIAL_VISIBLE && (
                <button
                  type="button"
                  className="poster-btn poster-btn-outline-dark"
                  onClick={() => setVisibleCount(INITIAL_VISIBLE)}
                >
                  Show fewer
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </DetailShell>
  );
}

export function BackgroundDetailView({
  onBack,
  onNavigate,
}: {
  onBack: () => void;
  onNavigate: (route: string) => void;
}) {
  const handleInternal = (event: MouseEvent<HTMLAnchorElement>, route: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(route);
  };

  return (
    <DetailShell title="Background — Experience, Education and Hackathons" onBack={onBack}>
      <header className="detail-header">
        <p className="detail-kicker">Software developer · Bengaluru, India</p>
        <h1 className="detail-h1">Background</h1>
        <p className="detail-prose">
          <strong>Interests:</strong> {PROFILE.interests}
        </p>
        <div className="action-row" style={{ justifyContent: 'flex-start' }}>
          <a
            href={PROFILE.resumeHref}
            className="poster-btn poster-btn-solid-dark"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open résumé (PDF)
          </a>
        </div>
      </header>

      <div className="detail-two-col">
        <section className="detail-section" aria-labelledby="bg-exp-h2">
          <h2 id="bg-exp-h2" className="detail-h2">
            Experience
          </h2>
          <ul className="detail-list">
            {EXPERIENCE.map((item) => (
              <li key={item.role} className="detail-list-item">
                <strong>{item.role}</strong>
                <span className="detail-kicker">
                  {item.organization} · {item.period}
                </span>
                <p className="detail-prose detail-muted">{item.summary}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="detail-section" aria-labelledby="bg-edu-h2">
          <h2 id="bg-edu-h2" className="detail-h2">
            Education
          </h2>
          <ul className="detail-list">
            {EDUCATION.map((item) => (
              <li key={item.degree} className="detail-list-item">
                <strong>{item.degree}</strong>
                <span className="detail-kicker">
                  {item.institution} · {item.period}
                </span>
                <span className="detail-kicker">{item.status}.</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="detail-section" aria-labelledby="bg-hack-h2">
        <h2 id="bg-hack-h2" className="detail-h2">
          Hackathons and community
        </h2>
        <ol className="detail-list" style={{ counterReset: 'hack' }}>
          {HACKATHONS.map((entry, idx) => (
            <li key={entry.id} className="detail-list-item">
              <div>
                <strong>
                  {idx + 1}. {entry.title} · {entry.placement}
                </strong>{' '}
                <span className="detail-kicker">— {entry.role}</span>
              </div>
              <p className="detail-prose">{entry.description}</p>
              {entry.teamPrs && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                  {entry.teamPrs.map((pr) => (
                    <a
                      key={pr.href}
                      href={pr.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {pr.label} ({pr.status})
                    </a>
                  ))}
                </div>
              )}
              {entry.note && <p className="detail-kicker">{entry.note}</p>}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                {entry.links.map((link) =>
                  link.kind === 'internal' ? (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={(e) => handleInternal(e, link.href)}
                    >
                      {link.label}
                    </a>
                  ) : (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.label}
                    </a>
                  )
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </DetailShell>
  );
}
