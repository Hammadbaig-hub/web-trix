const paths: Record<string, React.ReactNode> = {
  websites: (<><rect x="6" y="10" width="36" height="28" rx="6" stroke="currentColor" strokeWidth="2.4" fill="none" /><line x1="6" y1="19" x2="42" y2="19" stroke="#E0602F" strokeWidth="2.4" /></>),
  software: (<><circle cx="24" cy="24" r="9" stroke="currentColor" strokeWidth="2.4" fill="none" /><path d="M24 7v6M24 35v6M7 24h6M35 24h6" stroke="#E0602F" strokeWidth="2.4" strokeLinecap="round" /></>),
  shopify: (<><path d="M8 12h6l4 20h18l4-14H15" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinejoin="round" /><circle cx="20" cy="37" r="2.8" fill="#E0602F" /><circle cx="34" cy="37" r="2.8" fill="#E0602F" /></>),
  wordpress: (<><rect x="10" y="10" width="28" height="28" rx="8" stroke="currentColor" strokeWidth="2.4" fill="none" /><path d="M16 18l4 12 4-8 4 8 4-12" stroke="#E0602F" strokeWidth="2.4" fill="none" strokeLinecap="round" /></>),
  ai: (<><path d="M10 14h28v18H22l-8 6v-6h-4V14z" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinejoin="round" /><circle cx="19" cy="23" r="2.2" fill="#E0602F" /><circle cx="29" cy="23" r="2.2" fill="#E0602F" /></>),
  automation: (<path d="M10 24h9l4-9 5 18 4-9h6" stroke="#E0602F" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />),
  seo: (<><path d="M10 32a14 14 0 1 1 28 0" stroke="currentColor" strokeWidth="2.4" fill="none" /><line x1="24" y1="32" x2="34" y2="20" stroke="#E0602F" strokeWidth="2.6" strokeLinecap="round" /></>),
};

export function ServiceIcon({ id, className = "h-7 w-7" }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      {paths[id] ?? paths.websites}
    </svg>
  );
}
