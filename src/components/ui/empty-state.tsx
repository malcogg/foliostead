export function EmptyState({
  title,
  action,
}: {
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-card border border-dashed border-line-strong bg-panel px-5 py-6">
      <p className="font-serif text-h3 font-[450]">{title}</p>
      {action}
    </div>
  );
}
