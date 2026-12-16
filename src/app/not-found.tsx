import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F4F4] text-[#111111] p-6">
      <h2 className="text-2xl font-extrabold">Page Not Found</h2>
      <p className="text-sm text-neutral-500 mt-2">Return to NK Admin Command Center.</p>
      <Link
        href="/"
        className="mt-4 px-4 py-2 rounded-xl bg-[#E50914] text-white text-sm font-bold"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
