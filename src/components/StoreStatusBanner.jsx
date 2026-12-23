import { CheckCircle2, ExternalLink, Search } from 'lucide-react';
import RetailerBadge from './RetailerBadge';

export default function StoreStatusBanner({ storeStatuses = [], liveCount = 0 }) {
  if (!storeStatuses.length) return null;

  return (
    <div className="mt-5 rounded-2xl border border-white/10 bg-navy-950/65 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <p className="flex items-center gap-2 text-xs font-semibold text-ivory">
          {liveCount > 0 ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          ) : (
            <Search className="h-4 w-4 text-sky-300" aria-hidden="true" />
          )}
          <span>
            {liveCount > 0
              ? `Showing ${liveCount} Verified Product(s) + direct Retailer Search links`
              : 'Quick Search Links — Open Official Shopping Websites Directly'}
          </span>
        </p>
        <span className="text-[11px] text-slate-400">
          Independent · No affiliate links or commissions
        </span>
      </div>

      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Official shopping website search links">
        {storeStatuses.map((store) => (
          <li key={store.retailerId}>
            <a
              href={store.searchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-xl border border-white/12 bg-navy-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/45 hover:bg-sky-500/10 hover:text-ivory"
            >
              <RetailerBadge
                retailerId={store.retailerId}
                name={store.shortName}
                size="xs"
              />
              <ExternalLink
                className="h-3 w-3 text-slate-400 transition-colors group-hover:text-sky-300"
                aria-hidden="true"
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
