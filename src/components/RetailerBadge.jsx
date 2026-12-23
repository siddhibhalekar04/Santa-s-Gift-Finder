import { Gift, Store } from 'lucide-react';

const RETAILER_STYLES = {
  amazon: {
    code: 'A',
    label: 'Amazon India',
    bg: 'bg-[#232F3E]',
    text: 'text-[#FF9900]',
    ring: 'border-[#FF9900]/40',
  },
  flipkart: {
    code: 'F',
    label: 'Flipkart',
    bg: 'bg-[#2874F0]/20',
    text: 'text-[#60A5FA]',
    ring: 'border-[#2874F0]/45',
  },
  meesho: {
    code: 'M',
    label: 'Meesho',
    bg: 'bg-[#9F2089]/25',
    text: 'text-[#F0ABFC]',
    ring: 'border-[#9F2089]/50',
  },
  blinkit: {
    code: 'B',
    label: 'Blinkit',
    bg: 'bg-[#F8CB46]/20',
    text: 'text-[#FDE047]',
    ring: 'border-[#F8CB46]/45',
  },
  myntra: {
    code: 'My',
    label: 'Myntra',
    bg: 'bg-[#FF3F6C]/20',
    text: 'text-[#FDA4AF]',
    ring: 'border-[#FF3F6C]/45',
  },
  croma: {
    code: 'C',
    label: 'Croma',
    bg: 'bg-[#12DAA8]/15',
    text: 'text-[#5EEAD4]',
    ring: 'border-[#12DAA8]/40',
  },
  demo: {
    code: null,
    label: 'Demo Catalogue',
    bg: 'bg-gold-500/15',
    text: 'text-gold-300',
    ring: 'border-gold-400/35',
  },
};

export default function RetailerBadge({ retailerId, name, size = 'sm', showLabel = true }) {
  const style = RETAILER_STYLES[retailerId] || {
    code: null,
    label: name || 'Retailer',
    bg: 'bg-white/10',
    text: 'text-slate-200',
    ring: 'border-white/20',
  };

  const iconSize = size === 'xs' ? 'h-5 w-5 text-[10px]' : 'h-6 w-6 text-[11px]';

  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-md border font-bold tracking-tight ${iconSize} ${style.bg} ${style.text} ${style.ring}`}
      >
        {style.code ? (
          style.code
        ) : retailerId === 'demo' ? (
          <Gift className="h-3.5 w-3.5" />
        ) : (
          <Store className="h-3.5 w-3.5" />
        )}
      </span>
      {showLabel && (
        <span className={`${size === 'xs' ? 'text-[11px]' : 'text-xs'} font-medium text-slate-200`}>
          {name || style.label}
        </span>
      )}
    </span>
  );
}
