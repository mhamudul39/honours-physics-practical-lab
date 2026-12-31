/**
 * Client-side A4 PDF report generator for Honours Physics Practical Lab.
 *
 * Uses the browser's native text shaping (Noto Sans Bengali + DM Sans + IBM Plex Mono)
 * via html2canvas-pro + jsPDF so every Bangla conjunct renders identically to screen
 * (never broken boxes), with section-aware A4 page breaks, crisp embedded SVG graphs,
 * and self-contained page footers (zero dependency on external PDF system fonts).
 */

export const PDF_PAGE_WIDTH_MM = 210;
export const PDF_PAGE_HEIGHT_MM = 297;
export const PDF_MARGIN_X_MM = 13;
export const PDF_MARGIN_TOP_MM = 11;
export const PDF_MARGIN_BOTTOM_MM = 11;

export const PDF_CONTENT_WIDTH_MM = PDF_PAGE_WIDTH_MM - PDF_MARGIN_X_MM * 2; // 184 mm
export const PDF_CONTENT_HEIGHT_MM =
  PDF_PAGE_HEIGHT_MM - PDF_MARGIN_TOP_MM - PDF_MARGIN_BOTTOM_MM; // 275 mm

/** Fixed logical render width in CSS px for crisp, deterministic A4 typography */
export const PDF_RENDER_WIDTH_PX = 760;

/** Total full-page CSS height matching the A4 content box aspect ratio */
export const PDF_FULL_PAGE_HEIGHT_PX = Math.floor(
  (PDF_CONTENT_HEIGHT_MM * PDF_RENDER_WIDTH_PX) / PDF_CONTENT_WIDTH_MM
);

/** Reserved CSS height for the page footer strip at the bottom of each A4 page */
export const PDF_FOOTER_HEIGHT_PX = 28;

/** Max vertical CSS pixels available for report blocks on one A4 page */
export const PDF_MAX_PAGE_HEIGHT_PX =
  PDF_FULL_PAGE_HEIGHT_PX - PDF_FOOTER_HEIGHT_PX;

/**
 * Builds the canonical PDF download filename for any experiment slug:
 * e.g. "meter-bridge" -> "meter-bridge-lab-report.pdf".
 */
export function buildPdfFilename(experimentId: string): string {
  const cleaned = experimentId
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  const slug = cleaned || 'physics';
  return `${slug}-lab-report.pdf`;
}

/**
 * Pure deterministic block-packing pagination algorithm.
 * Groups consecutive block indices into A4 pages without splitting any block across
 * a page boundary whenever it fits on a page. If an individual block exceeds
 * `maxPageHeight`, it gets its own page entry (which the renderer then slices cleanly).
 */
export function paginateBlocks(
  blockHeights: number[],
  maxPageHeight: number,
  gapPx = 12
): number[][] {
  if (blockHeights.length === 0) return [];
  const safeMax = Math.max(100, maxPageHeight);
  const pages: number[][] = [];
  let currentPage: number[] = [];
  let currentHeight = 0;

  for (let i = 0; i < blockHeights.length; i++) {
    const h = Math.max(0, blockHeights[i]);
    if (currentPage.length === 0) {
      currentPage.push(i);
      currentHeight = h;
    } else if (currentHeight + gapPx + h <= safeMax) {
      currentPage.push(i);
      currentHeight += gapPx + h;
    } else {
      pages.push(currentPage);
      currentPage = [i];
      currentHeight = h;
    }
  }

  if (currentPage.length > 0) {
    pages.push(currentPage);
  }

  return pages;
}

export interface PdfPagePlan {
  indices: number[];
  gapPx: number;
}

function measurePageIndicesHeight(
  indices: number[],
  blockHeights: number[],
  gapPx: number
): number {
  if (indices.length === 0) return 0;
  let total = 0;
  for (let i = 0; i < indices.length; i++) {
    total += Math.max(0, blockHeights[indices[i]] ?? 0);
    if (i > 0) total += gapPx;
  }
  return total;
}

/**
 * Eliminates a nearly empty trailing PDF page (e.g., lone signature strip or
 * 1-2 short trailing blocks) when tightening the vertical gap slightly and/or
 * gently fitting onto the preceding page keeps content comfortably legible
 * (within <= 12% vertical compression max).
 */
export function consolidateOrphanFinalPage(
  pages: number[][],
  blockHeights: number[],
  maxPageHeight: number,
  defaultGapPx = 12,
  minGapPx = 7
): PdfPagePlan[] {
  const safeMax = Math.max(100, maxPageHeight);
  const plans: PdfPagePlan[] = pages.map((indices) => ({
    indices: [...indices],
    gapPx: defaultGapPx,
  }));

  if (plans.length < 2) return plans;

  const last = plans[plans.length - 1];
  const prev = plans[plans.length - 2];

  const lastHeight = measurePageIndicesHeight(last.indices, blockHeights, defaultGapPx);
  const isNearlyEmptyFinalPage = lastHeight <= safeMax * 0.24;
  if (!isNearlyEmptyFinalPage) return plans;

  const mergedIndices = [...prev.indices, ...last.indices];
  const mergedHeightDefault = measurePageIndicesHeight(
    mergedIndices,
    blockHeights,
    defaultGapPx
  );
  const mergedHeightTight = measurePageIndicesHeight(
    mergedIndices,
    blockHeights,
    minGapPx
  );

  // Merge onto preceding page if it fits cleanly at tighter gap or within gentle <=12% fit
  if (mergedHeightDefault <= safeMax) {
    prev.indices = mergedIndices;
    prev.gapPx = defaultGapPx;
    plans.pop();
  } else if (mergedHeightTight <= safeMax * 1.12) {
    prev.indices = mergedIndices;
    prev.gapPx = minGapPx;
    plans.pop();
  }

  return plans;
}

export interface PdfExportResult {
  filename: string;
  pageCount: number;
}

/**
 * Ensures inline SVGs inside a cloned DOM node have explicit pixel width/height
 * attributes matching their rendered box or viewBox so html2canvas-pro never
 * collapses or clips them.
 */
function normalizeInlineSvgs(container: HTMLElement): void {
  const svgs = container.querySelectorAll('svg');
  svgs.forEach((svg) => {
    const rect = svg.getBoundingClientRect();
    let w = rect.width;
    let h = rect.height;

    if (!w || !h) {
      const vb = svg.getAttribute('viewBox');
      if (vb) {
        const parts = vb.trim().split(/[\s,]+/).map(Number);
        if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
          const parentWidth = svg.parentElement?.clientWidth || PDF_RENDER_WIDTH_PX - 24;
          w = w || Math.min(parentWidth, parts[2]);
          h = h || (w * parts[3]) / parts[2];
        }
      }
    }

    if (w > 0 && h > 0) {
      svg.setAttribute('width', `${Math.round(w)}`);
      svg.setAttribute('height', `${Math.round(h)}`);
      svg.style.width = `${Math.round(w)}px`;
      svg.style.height = `${Math.round(h)}px`;
      svg.style.display = 'block';
    }
  });
}

function createFooterElement(pageNumber: number, totalPages: number): HTMLElement {
  const footer = document.createElement('div');
  footer.style.marginTop = 'auto';
  footer.style.paddingTop = '8px';
  footer.style.borderTop = '1px solid #cbd5e1';
  footer.style.display = 'flex';
  footer.style.alignItems = 'center';
  footer.style.justifyContent = 'space-between';
  footer.style.fontSize = '11px';
  footer.style.fontWeight = '500';
  footer.style.color = '#334155';
  footer.style.fontFamily =
    '"Noto Sans Bengali", "DM Sans", system-ui, -apple-system, sans-serif';

  const left = document.createElement('span');
  left.textContent = 'Physics Lab BD · Honours Physics Practical Lab';

  const right = document.createElement('span');
  right.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
  right.textContent = `Page ${pageNumber} / ${totalPages}`;

  footer.appendChild(left);
  footer.appendChild(right);
  return footer;
}

/**
 * Generates and directly downloads a clean multi-page A4 PDF report from the
 * mounted `[data-testid="lab-report-article"]` element — no print dialog.
 */
export async function exportReportElementToPdf(
  sourceElement: HTMLElement,
  experimentId: string
): Promise<PdfExportResult> {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    throw new Error('PDF export is only available in the browser.');
  }

  // Wait for Noto Sans Bengali & monospace fonts so Bangla conjuncts render cleanly
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  // Lazy-load PDF libraries on demand to keep initial page load fast
  const [{ jsPDF }, html2canvasModule] = await Promise.all([
    import('jspdf'),
    import('html2canvas-pro'),
  ]);
  const html2canvas = html2canvasModule.default;

  const filename = buildPdfFilename(experimentId);

  // Create an isolated off-screen white A4 container to measure blocks accurately
  const sandbox = document.createElement('div');
  sandbox.setAttribute('data-pdf-sandbox', 'true');
  sandbox.style.position = 'fixed';
  sandbox.style.left = '-10000px';
  sandbox.style.top = '0';
  sandbox.style.width = `${PDF_RENDER_WIDTH_PX}px`;
  sandbox.style.backgroundColor = '#ffffff';
  sandbox.style.color = '#000000';
  sandbox.style.fontFamily =
    '"Noto Sans Bengali", "DM Sans", system-ui, -apple-system, sans-serif';
  sandbox.style.zIndex = '-1';
  sandbox.style.pointerEvents = 'none';
  sandbox.style.opacity = '1';
  sandbox.style.visibility = 'visible';

  const clonedArticle = sourceElement.cloneNode(true) as HTMLElement;
  clonedArticle.style.display = 'block';
  clonedArticle.style.width = `${PDF_RENDER_WIDTH_PX}px`;
  clonedArticle.style.padding = '0';
  clonedArticle.style.margin = '0';
  clonedArticle.style.backgroundColor = '#ffffff';
  clonedArticle.style.color = '#000000';

  sandbox.appendChild(clonedArticle);
  document.body.appendChild(sandbox);

  try {
    normalizeInlineSvgs(clonedArticle);

    const rawBlockNodes = Array.from(
      clonedArticle.querySelectorAll<HTMLElement>(':scope > [data-pdf-block]')
    );

    // Unpack splittable sections (e.g., Calculation reading cards) into individual atomic items
    // while keeping the section heading paired with its first item so headings are never orphaned.
    const expandedBlocks: HTMLElement[] = [];
    for (const block of rawBlockNodes) {
      if (block.getAttribute('data-pdf-splittable') === 'true') {
        const sectionHead = block.querySelector<HTMLElement>('[data-pdf-section-head="true"]');
        const items = Array.from(block.querySelectorAll<HTMLElement>('[data-pdf-item]'));
        if (items.length > 0) {
          if (sectionHead) {
            const headWithFirst = document.createElement('div');
            headWithFirst.style.display = 'flex';
            headWithFirst.style.flexDirection = 'column';
            headWithFirst.style.gap = '10px';
            headWithFirst.style.width = '100%';
            headWithFirst.appendChild(sectionHead.cloneNode(true));
            headWithFirst.appendChild(items[0].cloneNode(true));
            expandedBlocks.push(headWithFirst);
            for (let k = 1; k < items.length; k++) {
              expandedBlocks.push(items[k].cloneNode(true) as HTMLElement);
            }
          } else {
            for (const item of items) {
              expandedBlocks.push(item.cloneNode(true) as HTMLElement);
            }
          }
          continue;
        }
      }
      expandedBlocks.push(block.cloneNode(true) as HTMLElement);
    }

    const gapPx = 12;
    const blocksToPaginate =
      expandedBlocks.length > 0 ? expandedBlocks : [clonedArticle];

    // Measure expanded blocks inside sandbox at exact render width
    const measureHost = document.createElement('div');
    measureHost.style.width = `${PDF_RENDER_WIDTH_PX}px`;
    measureHost.style.backgroundColor = '#ffffff';
    measureHost.style.color = '#000000';
    measureHost.style.display = 'flex';
    measureHost.style.flexDirection = 'column';
    measureHost.style.gap = `${gapPx}px`;
    measureHost.style.fontFamily =
      '"Noto Sans Bengali", "DM Sans", system-ui, -apple-system, sans-serif';
    for (const blk of blocksToPaginate) {
      blk.style.marginTop = '0';
      blk.style.marginBottom = '0';
      measureHost.appendChild(blk);
    }
    sandbox.innerHTML = '';
    sandbox.appendChild(measureHost);
    normalizeInlineSvgs(measureHost);

    const blockHeights = blocksToPaginate.map((el) =>
      Math.ceil(el.getBoundingClientRect().height)
    );

    const rawPageGroups = paginateBlocks(
      blockHeights,
      PDF_MAX_PAGE_HEIGHT_PX,
      gapPx
    );
    const pagePlans = consolidateOrphanFinalPage(
      rawPageGroups,
      blockHeights,
      PDF_MAX_PAGE_HEIGHT_PX,
      gapPx,
      7
    );

    // First capture content canvases for each page plan (slicing only truly oversized single blocks)
    const contentCanvases: HTMLCanvasElement[] = [];

    for (const plan of pagePlans) {
      const contentBox = document.createElement('div');
      contentBox.style.width = `${PDF_RENDER_WIDTH_PX}px`;
      contentBox.style.backgroundColor = '#ffffff';
      contentBox.style.color = '#000000';
      contentBox.style.display = 'flex';
      contentBox.style.flexDirection = 'column';
      contentBox.style.gap = `${plan.gapPx}px`;
      contentBox.style.padding = '0';
      contentBox.style.fontFamily =
        '"Noto Sans Bengali", "DM Sans", system-ui, -apple-system, sans-serif';

      for (const idx of plan.indices) {
        const blockClone = blocksToPaginate[idx].cloneNode(true) as HTMLElement;
        blockClone.style.marginTop = '0';
        blockClone.style.marginBottom = '0';
        contentBox.appendChild(blockClone);
      }

      sandbox.innerHTML = '';
      sandbox.appendChild(contentBox);
      normalizeInlineSvgs(contentBox);

      const canvas = await html2canvas(contentBox, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        width: PDF_RENDER_WIDTH_PX,
        windowWidth: PDF_RENDER_WIDTH_PX,
      });

      const maxContentCanvasPx = Math.floor(
        (PDF_MAX_PAGE_HEIGHT_PX / PDF_RENDER_WIDTH_PX) * canvas.width
      );

      // Fit cleanly on one page when within <=12% tolerance (e.g., consolidated trailing signatures)
      // instead of slicing off a tiny sliver onto a nearly blank final page.
      if (canvas.height <= Math.ceil(maxContentCanvasPx * 1.12)) {
        contentCanvases.push(canvas);
      } else {
        let offsetY = 0;
        while (offsetY < canvas.height) {
          const remaining = canvas.height - offsetY;
          // Avoid a tiny orphan last slice if remaining fits within <=10% gentle fit
          const sliceHeight =
            remaining <= Math.ceil(maxContentCanvasPx * 1.1)
              ? remaining
              : Math.min(maxContentCanvasPx, remaining);
          const sliceCanvas = document.createElement('canvas');
          sliceCanvas.width = canvas.width;
          sliceCanvas.height = sliceHeight;
          const ctx = sliceCanvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
            ctx.drawImage(
              canvas,
              0,
              offsetY,
              canvas.width,
              sliceHeight,
              0,
              0,
              canvas.width,
              sliceHeight
            );
          }
          contentCanvases.push(sliceCanvas);
          offsetY += sliceHeight;
        }
      }
    }

    const totalPages = Math.max(1, contentCanvases.length);

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    for (let i = 0; i < contentCanvases.length; i++) {
      if (i > 0) {
        pdf.addPage('a4', 'portrait');
      }

      const contentCanvas = contentCanvases[i];
      const imgData = contentCanvas.toDataURL('image/png');
      const imgHeightMm =
        (contentCanvas.height / contentCanvas.width) * PDF_CONTENT_WIDTH_MM;
      const maxContentMm =
        (PDF_MAX_PAGE_HEIGHT_PX / PDF_FULL_PAGE_HEIGHT_PX) * PDF_CONTENT_HEIGHT_MM;

      // Preserve exact aspect ratio if a consolidated page slightly exceeds maxContentMm
      const fitScale = imgHeightMm > maxContentMm ? maxContentMm / imgHeightMm : 1;
      const drawWidthMm = PDF_CONTENT_WIDTH_MM * fitScale;
      const drawHeightMm = imgHeightMm * fitScale;
      const drawXMm = PDF_MARGIN_X_MM + (PDF_CONTENT_WIDTH_MM - drawWidthMm) / 2;

      pdf.addImage(
        imgData,
        'PNG',
        drawXMm,
        PDF_MARGIN_TOP_MM,
        drawWidthMm,
        drawHeightMm,
        undefined,
        'FAST'
      );

      // Render crisp Bangla+English footer as a self-contained raster strip (zero external font issues)
      const footerHost = document.createElement('div');
      footerHost.style.width = `${PDF_RENDER_WIDTH_PX}px`;
      footerHost.style.backgroundColor = '#ffffff';
      footerHost.appendChild(createFooterElement(i + 1, totalPages));
      sandbox.innerHTML = '';
      sandbox.appendChild(footerHost);

      const footerCanvas = await html2canvas(footerHost, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        width: PDF_RENDER_WIDTH_PX,
        windowWidth: PDF_RENDER_WIDTH_PX,
      });

      const footerHeightMm =
        (footerCanvas.height / footerCanvas.width) * PDF_CONTENT_WIDTH_MM;
      const footerY = PDF_PAGE_HEIGHT_MM - PDF_MARGIN_BOTTOM_MM - footerHeightMm;

      pdf.addImage(
        footerCanvas.toDataURL('image/png'),
        'PNG',
        PDF_MARGIN_X_MM,
        footerY,
        PDF_CONTENT_WIDTH_MM,
        footerHeightMm,
        undefined,
        'FAST'
      );
    }

    // Direct browser file download (no print dialog)
    pdf.save(filename);

    return {
      filename,
      pageCount: totalPages,
    };
  } finally {
    if (sandbox.parentNode) {
      sandbox.parentNode.removeChild(sandbox);
    }
  }
}
