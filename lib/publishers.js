import publishersData from '../data/steam_publishers.json';

export function cleanPublisherName(name) {
  const original = String(name || '');
  const cleaned = original
    .replace(/\s*[\(\[\{]\s*official\s*[\)\]\}]\s*$/i, '')
    .replace(/\s*[-–—]\s*official\s*$/i, '')
    .replace(/[\s_\.]+official\s*$/i, '')
    .replace(/-official\s*$/i, '')
    .replace(/^official[\s_\-\.]+/i, '')
    .replace(/\s*[-–—]\s*$/g, '')
    .replace(/^\s*[-–—]\s*/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return cleaned || original;
}

export function normalizePublisherUrl(url) {
  return String(url || '').replace(
    /^(https?:\/\/store\.steampowered\.com)\/developer\//i,
    '$1/publisher/'
  );
}

export function loadPublishersFromCsv() {
  return publishersData
    .map((publisher) => {
      const followersNumber =
        typeof publisher.followers === 'number'
          ? publisher.followers
          : Number.parseInt(String(publisher.followersRaw || publisher.followers || '').replace(/[^\d]/g, ''), 10);

      return {
        name: cleanPublisherName(publisher.name),
        followers: Number.isFinite(followersNumber) ? followersNumber : null,
        followersRaw: publisher.followersRaw || String(publisher.followers ?? ''),
        url: normalizePublisherUrl(publisher.url),
      };
    })
    .sort((a, b) => (b.followers || 0) - (a.followers || 0))
    .map((publisher, index) => ({
      ...publisher,
      rank: index + 1,
    }));
}
