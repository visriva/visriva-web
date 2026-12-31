/** Admin / dedicated flows: no navbar, footer, visual builder, or homepage intro. */
export function AdminLeanShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-5 focus:py-3 focus:text-[#203F30]"
      >
        Skip to content
      </a>
      <main id="content" className="flex min-h-0 w-full flex-1 flex-col">
        {children}
      </main>
    </>
  );
}