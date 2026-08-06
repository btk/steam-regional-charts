import { useEffect, useState } from 'react';

const TRACKED_PUBLISHERS_STORAGE_KEY = 'steampeek-tracked-publishers';

export function getPublisherTrackId(publisher) {
  if (!publisher) return '';
  return String(publisher.url || publisher.name || '').trim();
}

export function useTrackedPublishers() {
  const [trackedPublisherIds, setTrackedPublisherIds] = useState([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(TRACKED_PUBLISHERS_STORAGE_KEY);
      if (!stored) return;
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) return;
      const normalized = [...new Set(parsed.map((id) => String(id)).filter(Boolean))];
      setTrackedPublisherIds(normalized);
    } catch {
      /* ignore */
    }
  }, []);

  const toggleTrackedPublisher = (publisherId) => {
    if (!publisherId) return;
    const normalizedId = String(publisherId);
    setTrackedPublisherIds((previous) => {
      const nextTracked = previous.includes(normalizedId)
        ? previous.filter((id) => id !== normalizedId)
        : [...previous, normalizedId];
      try {
        localStorage.setItem(TRACKED_PUBLISHERS_STORAGE_KEY, JSON.stringify(nextTracked));
      } catch {
        /* ignore */
      }
      return nextTracked;
    });
  };

  return { trackedPublisherIds, toggleTrackedPublisher };
}
