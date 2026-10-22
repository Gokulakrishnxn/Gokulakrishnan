// Left-margin sidebar beside the 36rem column; fits from 1024px screens up
export function SideRail({ children }: { children: React.ReactNode }) {
  return (
    <aside className="absolute top-0 right-[calc(100%+2.5rem)] hidden h-full w-44 lg:block">
      <div className="sticky top-24">{children}</div>
    </aside>
  );
}
