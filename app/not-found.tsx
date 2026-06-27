import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="text-6xl">🍜</div>
      <h1 className="mt-4 text-2xl font-extrabold text-gray-900">
        Nothing cooking here
      </h1>
      <p className="mt-2 text-gray-500">
        We could not find the page you were looking for.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-primary px-6 py-3 font-bold text-white"
      >
        Back to hawker centres
      </Link>
    </div>
  )
}
