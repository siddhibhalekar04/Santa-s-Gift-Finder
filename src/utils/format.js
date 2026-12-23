const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(amount) {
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
