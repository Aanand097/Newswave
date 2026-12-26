import type { ReactNode } from "react";

interface EditorialLayoutProps {
  header: ReactNode;
  leftSidebar: ReactNode;
  mainContent: ReactNode;
  rightSidebar: ReactNode;
}

export function EditorialLayout({
  header,
  leftSidebar,
  mainContent,
  rightSidebar,
}: EditorialLayoutProps) {
  return (
    <div id="top" className="min-h-screen bg-wave-bg text-wave-text">
      {header}
      <div className="mx-auto flex max-w-[1440px] items-start">
        {leftSidebar}
        <div className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:py-6">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
            <main className="min-w-0 flex-1 space-y-6">{mainContent}</main>
            {rightSidebar}
          </div>
        </div>
      </div>
    </div>
  );
}
