export function AnnouncementBar({ text, href }: { text: string; href: string | null }) {
  const inner = (
    <span className="inline-flex items-center gap-3">
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-lure" />
      {text}
    </span>
  );
  return (
    <div className="border-b border-hairline bg-porcelain text-[13px] text-stone">
      <div className="shell flex min-h-9 items-center py-1.5">
        {href ? (
          <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener" className="link-u">
            {inner}
          </a>
        ) : (
          inner
        )}
      </div>
    </div>
  );
}
