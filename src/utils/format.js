const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    return 'Price unavailable';
  }
  return inrFormatter.format(amount);
}

export function getMatchTier(score) {
  if (score >= 85) {
    return {
      label: 'Top Match',
      className: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35',
      barClass: 'from-emerald-400 to-gold-400',
    };
  }
  if (score >= 70) {
    return {
      label: 'Great Match',
      className: 'bg-gold-500/20 text-gold-200 border-gold-400/35',
      barClass: 'from-gold-400 to-gold-300',
    };
  }
  return {
    label: 'Good Match',
    className: 'bg-navy-700/80 text-slate-200 border-white/15',
    barClass: 'from-sky-300/80 to-emerald-400/80',
  };
}

export function formatLastChecked(isoString) {
  if (!isoString) return null;
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return null;
  const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function getAvailabilityMeta(status) {
  switch (status) {
    case 'in_stock':
      return { label: 'In stock', className: 'text-emerald-300 border-emerald-400/30 bg-emerald-500/15' };
    case 'limited':
      return { label: 'Limited stock', className: 'text-gold-200 border-gold-400/30 bg-gold-500/15' };
    case 'out_of_stock':
      return { label: 'Out of stock', className: 'text-crimson-300 border-crimson-400/30 bg-crimson-700/20' };
    default:
      return null;
  }
}
