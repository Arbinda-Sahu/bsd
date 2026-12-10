import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto max-w-lg space-y-3 text-center">
      <h1 className="text-2xl font-extrabold text-maroon-800">Page not found</h1>
      <p className="text-sm">That address is not part of the Bhojpuri Samaaj Dhakuakhana site.</p>
      <Link href="/" className="btn">Back to home</Link>
    </div>
  );
}
