import Link from 'next/link';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="py-6">
        <div className="container mx-auto px-4">
          <Link href="/" className="flex items-center gap-2 justify-center">
            <span className="text-3xl">🍳</span>
            <span className="text-2xl font-bold text-gray-900">miKitchen</span>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 flex items-center justify-center py-12 px-4">
        {children}
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} miKitchen. Todos los derechos reservados.
      </footer>
    </div>
  );
}
