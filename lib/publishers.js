import publishersData from '../data/steam_publishers.json';

export function loadPublishersFromCsv() {
  return publishersData
    .map((publisher) => {
      const followersNumber =
        typeof publisher.followers === 'number'
          ? publisher.followers
          : Number.parseInt(String(publisher.followersRaw || publisher.followers || '').replace(/[^\d]/g, ''), 10);

      return {
        name: publisher.name,
        followers: Number.isFinite(followersNumber) ? followersNumber : null,
        followersRaw: publisher.followersRaw || String(publisher.followers ?? ''),
        url: publisher.url || '',
      };
    })
    .sort((a, b) => (b.followers || 0) - (a.followers || 0))
    .map((publisher, index) => ({
      ...publisher,
      rank: index + 1,
    }));
}
