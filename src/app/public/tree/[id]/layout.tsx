import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shared Family Tree — Smriti',
  description: 'View a shared family archive on Smriti.',
};

export default function PublicTreeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      {children}
    </div>
  );
}
