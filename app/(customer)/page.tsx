import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { getCentres } from '@/lib/data'

export const dynamic = 'force-dynamic'

export default async function DirectoryPage() {
  const centres = await getCentres()

  return (
    <>
      <Header />
      <div className="px-4">
        <section className="py-5">
          <h1 className="text-2xl font-extrabold leading-tight text-gray-900">
            Skip the queue,
            <br />
            not the hawker food.
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Pick a centre, see live wait times, and pre-order so your food is
            ready when you arrive.
          </p>
        </section>

        <div className="grid gap-3 pb-6 sm:grid-cols-2">
          {centres.map((centre) => (
            <Link
              key={centre.id}
              href={`/centre/${centre.slug}`}
              className="group overflow-hidden rounded-2xl bg-surface shadow-sm ring-1 ring-orange-100 transition hover:shadow-md"
            >
              <div className="flex h-28 items-center justify-center bg-gradient-to-br from-orange-100 to-amber-50 text-5xl">
                {centre.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={centre.photo_url}
                    alt={centre.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>🏬</span>
                )}
              </div>
              <div className="p-4">
                <h2 className="font-bold text-gray-900">{centre.name}</h2>
                <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">
                  {centre.address}
                </p>
                {centre.description && (
                  <p className="mt-2 line-clamp-2 text-xs text-gray-500">
                    {centre.description}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
