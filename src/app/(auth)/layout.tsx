export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-rose-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <a href="/" className="inline-block">
            <span className="text-2xl font-bold text-rose-700 tracking-tight">
              Petit<span className="text-rose-400">&</span>Co
            </span>
          </a>
        </div>
        {children}
      </div>
    </div>
  );
}
