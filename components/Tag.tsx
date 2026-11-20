/** Small pill eyebrow with a dot (.tag / .tag.dk from shell.css). */
export function Tag({
  children,
  dark = false,
  className = "",
}: {
  children: React.ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <span className={`tag${dark ? " dk" : ""} ${className}`}>
      <i aria-hidden />
      {children}
    </span>
  );
}

export function Chip({
  children,
  dark = false,
  className = "",
}: {
  children: React.ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex min-h-9 items-center rounded-full px-4 text-[14px] font-medium ${
        dark ? "bg-white/10 text-on-dark" : "bg-frost text-ink"
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function ConfirmChip(props: { note?: string; className?: string }) {
  void props;
  return null;
}
