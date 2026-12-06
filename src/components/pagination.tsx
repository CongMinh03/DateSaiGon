import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function buildPageList(current: number, total: number): (number | 'dots')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = new Set<number>([1, total, current]);
  if (current - 1 > 1) pages.add(current - 1);
  if (current + 1 < total) pages.add(current + 1);
  if (current <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  }
  if (current >= total - 2) {
    pages.add(total - 1);
    pages.add(total - 2);
    pages.add(total - 3);
  }

  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const result: (number | 'dots')[] = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) result.push('dots');
    result.push(sorted[i]);
  }
  return result;
}

export function Pagination({
  page,
  pages,
  hrefForPage,
}: {
  page: number;
  pages: number;
  hrefForPage: (p: number) => string;
}) {
  if (pages <= 1) return null;
  const items = buildPageList(page, pages);

  return (
    <nav className="pagination" aria-label="Phân trang">
      {page > 1 ? (
        <Link
          className="page-arrow"
          href={hrefForPage(page - 1)}
          aria-label="Trang trước"
        >
          <ChevronLeft size={18} strokeWidth={2.6} />
          <span>Trước</span>
        </Link>
      ) : (
        <span className="page-arrow is-disabled" aria-disabled="true">
          <ChevronLeft size={18} strokeWidth={2.6} />
          <span>Trước</span>
        </span>
      )}

      <div className="page-numbers">
        {items.map((item, idx) =>
          item === 'dots' ? (
            <span className="page-dots" key={`dots-${idx}`} aria-hidden="true">
              •••
            </span>
          ) : item === page ? (
            <span
              className="page-num is-active"
              key={item}
              aria-current="page"
            >
              {item}
            </span>
          ) : (
            <Link
              className="page-num"
              key={item}
              href={hrefForPage(item)}
              aria-label={`Trang ${item}`}
            >
              {item}
            </Link>
          ),
        )}
      </div>

      {page < pages ? (
        <Link
          className="page-arrow"
          href={hrefForPage(page + 1)}
          aria-label="Trang sau"
        >
          <span>Sau</span>
          <ChevronRight size={18} strokeWidth={2.6} />
        </Link>
      ) : (
        <span className="page-arrow is-disabled" aria-disabled="true">
          <span>Sau</span>
          <ChevronRight size={18} strokeWidth={2.6} />
        </span>
      )}
    </nav>
  );
}
