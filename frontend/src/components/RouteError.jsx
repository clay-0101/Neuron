import { Link } from "react-router-dom";

export function RouteError() {
  return (
    <main className="grid h-full place-items-center bg-base px-6 text-center">
      <div>
        <h1 className="text-2xl font-medium">Something went wrong</h1>
        <p className="mt-2 text-sm text-dim">Please try again in a moment.</p>
        <Link to="/" className="mt-6 inline-block rounded-full bg-white px-5 py-2 text-sm font-medium text-black">
          Back to home
        </Link>
      </div>
    </main>
  );
}
