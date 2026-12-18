'use client';

import { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/TextLayer.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url
).toString();

export default function SyllabusReader({ file }: { file: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);

  function go(next: number) {
    setPage(next);
    frame.current?.scrollTo(0, 0);
  }

  return (
    <section className="card stack" style={{ minWidth: 0 }} aria-label="Exam guide reader">
      <h2>AWS Certified Cloud Practitioner · CLF-C02</h2>
      <div className="actions">
        <button className="secondary" disabled={page <= 1} onClick={() => go(page - 1)}>Previous</button>
        <span aria-live="polite">Page {page} of {count || '…'}</span>
        <button className="secondary" disabled={page >= count} onClick={() => go(page + 1)}>Next</button>
        <select aria-label="Syllabus zoom" value={zoom} onChange={e => setZoom(Number(e.target.value))}>
          {[100, 125, 150, 200, 250].map(n => <option key={n} value={n}>{n === 100 ? 'Fit width' : n + '%'}</option>)}
        </select>
      </div>
      <div ref={frame} tabIndex={0} style={{ overflow: 'auto', maxHeight: '72dvh', minWidth: 0, background: 'var(--canvas)' }}>
        <Document file={file} loading="Opening syllabus…" error="Unable to open the syllabus. Refresh to retry." externalLinkTarget="_blank" onLoadSuccess={pdf => setCount(pdf.numPages)}>
          {width > 0 && <Page pageNumber={page} width={Math.min(width, 920) * zoom / 100} devicePixelRatio={Math.min(window.devicePixelRatio, 2)} />}
        </Document>
      </div>
    </section>
  );
}
