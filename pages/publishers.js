import Head from 'next/head';
import TrackableRankBadge from '@/components/TrackableRankBadge';
import { formatFollowers } from '@/lib/formatFollowers';
import { loadPublishersFromCsv } from '@/lib/publishers';
import { getPublisherTrackId, useTrackedPublishers } from '@/lib/useTrackedPublishers';
import MadeByRogueDuck from '@/components/MadeByRogueDuck';

export default function PublishersPage({ publishers }) {
  const { trackedPublisherIds, toggleTrackedPublisher } = useTrackedPublishers();
  const seoTitle = 'steampeek — Top Steam publishers and franchises';
  const seoDescription =
    'Browse the top 1,000 Steam publishers and developer homes by follower count. Scraped from Steam\'s public creator directory.';
  const seoCanonicalUrl = 'https://steampeek.net/publishers';

  return (
    <>
      <Head>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={seoCanonicalUrl} />
        <meta property="og:image" content="https://steampeek.net/og-image.png" />
        <meta property="og:site_name" content="steampeek" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDescription} />
        <meta name="robots" content="index, follow" />
        <meta name="theme-color" content="#000000" />
        <link rel="canonical" href={seoCanonicalUrl} />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-black text-white" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
        <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-gray-800/60 bg-black/80 backdrop-blur-md text-center md:static md:left-auto md:right-auto">
          <div className="px-8 pb-10 pt-16 md:px-10 md:pb-12 md:pt-24" style={{ paddingTop: 'max(10px, env(safe-area-inset-top, 0px))' }}>
            <a
              href="/"
              className="inline-block focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded-md"
              aria-label="steampeek home"
            >
              <img
                src="/logo.svg"
                alt="steampeek"
                width={168}
                height={37}
                className="block h-7 w-auto md:h-8"
              />
            </a>
          </div>
        </header>

        <div
          className="w-full shrink-0 md:hidden"
          aria-hidden="true"
          style={{
            height: 'calc(env(safe-area-inset-top, 0px) + 6px + 1.75rem + 1.75rem)',
          }}
        />

        <div className="relative overflow-hidden bg-gradient-to-br from-blue-950/30 via-black to-purple-950/30">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900/20 via-gray-900/10 to-transparent"></div>
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.02)_1px,transparent_1px)] bg-[size:64px_64px]"></div>

          <div className="relative flex w-full justify-center pb-16 pt-8 md:pb-24 md:pt-24">
            <div className="mx-auto w-full max-w-5xl px-8 md:px-10">
              <div className="flex flex-col items-center gap-3 text-center md:gap-4">
                <h1
                  className="w-full text-xl font-semibold leading-snug tracking-tight text-gray-100 sm:text-2xl md:text-3xl"
                  style={{ marginTop: '10px', marginBottom: '0px' }}
                >
                  Top Steam publishers and franchises
                </h1>
                <p className="mx-auto w-full max-w-[550px] text-sm leading-relaxed text-gray-400 md:text-base">
                  The top {publishers.length.toLocaleString('en-US')} Steam creator homes ranked by followers,
                  refreshed on every deploy.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full flex justify-center">
          <div className="mx-auto w-full max-w-5xl px-8 pb-20 pt-10 md:px-10 md:pb-24 md:pt-14">
            {publishers.length === 0 ? (
              <div className="text-center py-16">
                <div className="bg-gray-900/30 backdrop-blur-sm border border-gray-800/60 rounded-xl p-8 max-w-sm mx-auto">
                  <h3 className="text-lg font-semibold text-white mb-2">No publishers found</h3>
                  <p className="text-gray-400 text-sm">
                    Run <code className="text-cyan-300">yarn scrape:publishers</code> to generate the CSV.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="block md:hidden mb-3 flex justify-center">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-900/40 backdrop-blur border border-gray-800/60 rounded-full text-gray-400 text-xs">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                    </svg>
                    Swipe to scroll
                  </div>
                </div>

                <div className="mx-auto mb-12 mt-14 w-full max-w-5xl overflow-hidden rounded-xl border border-gray-800/60 bg-gray-900/30 pt-5 shadow-2xl backdrop-blur-sm md:mt-20 md:pt-6">
                  <div className="overflow-x-auto">
                    <div className="min-w-[720px]">
                      <div className="border-b border-gray-800/60 bg-gray-900/60 px-8 py-4 backdrop-blur md:px-6">
                        <div className="grid grid-cols-[56px_minmax(160px,1.4fr)_130px_64px] gap-x-4 font-semibold text-xs text-gray-300 uppercase tracking-wider items-center">
                          <div className="flex justify-center tabular-nums">Rank</div>
                          <div className="min-w-0">Publisher</div>
                          <div className="w-full text-right">Steam followers</div>
                          <div className="w-full text-center">Link</div>
                        </div>
                      </div>

                      <div className="divide-y divide-gray-800/60">
                        {publishers.map((publisher) => {
                          const publisherTrackId = getPublisherTrackId(publisher);
                          const isTrackedPublisher = Boolean(
                            publisherTrackId && trackedPublisherIds.includes(publisherTrackId)
                          );
                          const isMaker = /\/(developer|publisher)\/rogueduck\/?$/i.test(publisher.url || '');

                          return (
                          <div
                            key={`${publisher.rank}-${publisher.url || publisher.name}`}
                            id={isMaker ? 'rogue-duck' : undefined}
                            className={`px-8 py-4 transition-all duration-200 group md:px-6 ${
                              isMaker
                                ? 'bg-amber-400/10 hover:bg-amber-400/15 ring-1 ring-inset ring-amber-400/60'
                                : isTrackedPublisher ? 'bg-green-900/15 hover:bg-green-900/25' : 'hover:bg-gray-800/30'
                            }`}
                          >
                            <div className="grid grid-cols-[56px_minmax(160px,1.4fr)_130px_64px] gap-x-4 items-center">
                              <div className="flex justify-center">
                                <TrackableRankBadge
                                  rank={publisher.rank}
                                  isTracked={isTrackedPublisher}
                                  disabled={!publisherTrackId}
                                  onToggle={() => toggleTrackedPublisher(publisherTrackId)}
                                />
                              </div>

                              <div className="min-w-0 pr-1">
                                <h3 className="font-semibold text-white text-base group-hover:text-blue-300 transition-colors truncate">
                                  {publisher.name}
                                </h3>
                              </div>

                              <div className="w-full text-right">
                                <span className="text-cyan-300 font-semibold text-sm tabular-nums">
                                  {formatFollowers(publisher.followers)}
                                </span>
                              </div>

                              <div className="flex w-full justify-center">
                                {publisher.url ? (
                                  <a
                                    href={publisher.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center w-8 h-8 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all duration-200 hover:scale-105 shadow-md"
                                    title={`View ${publisher.name} on Steam`}
                                  >
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.568 8.16c-.169-.331-.486-.56-.886-.56H6.318c-.4 0-.717.229-.886.56L12 17.64l6.568-9.48z" />
                                    </svg>
                                  </a>
                                ) : (
                                  <span className="text-gray-600 text-xs">—</span>
                                )}
                              </div>
                            </div>
                            {isMaker && (
                              <a
                                href="https://rogueduck.net/"
                                target="_blank"
                                rel="noopener"
                                className="sticky left-2 mt-3 flex w-[calc(100vw-5rem)] items-center justify-center gap-2 rounded-lg bg-amber-300 md:static md:w-auto px-4 py-2.5 text-center text-sm font-bold leading-snug text-black hover:bg-amber-200 transition-colors"
                                style={{ color: '#111' }}
                              >
                                <span aria-hidden="true" className="text-base">👋</span>
                                <span>Hey, this tool is made by this publisher! Say hi to Rogue Duck →</span>
                              </a>
                            )}
                          </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <footer className="bg-gradient-to-r from-gray-900/50 to-black border-t border-gray-800/60 py-12 mt-16" style={{ marginTop: '20px', paddingTop: '20px', paddingBottom: '30px' }}>
          <div className="w-full flex justify-center">
            <div className="mx-auto w-full max-w-4xl px-8 md:px-10">
              <div className="mx-4 flex flex-col items-center space-y-4 px-4 text-center md:mx-6 md:px-6">
                <p className="mx-auto w-full max-w-xl px-6 text-sm leading-relaxed text-gray-400">
                  Publisher data is scraped from Steam&apos;s public creator directory during each Vercel deploy.
                </p>
                <p className="text-gray-600 text-xs max-w-lg mx-auto">
                  This service is not affiliated with Valve Corporation or Steam. All names and trademarks belong to their respective owners.
                </p>
                <MadeByRogueDuck />
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

export async function getStaticProps() {
  const publishers = loadPublishersFromCsv();

  return {
    props: {
      publishers,
    },
  };
}
