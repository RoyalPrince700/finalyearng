import { useEffect, useMemo, useState } from 'react';
import { aiAPI } from '../api/api';
import { campusFor } from '../constants/topicBank/institutions';
import { focusNeedsGemini, generateLocalTopics, hashString } from '../constants/topicBank/generateLocalTopics';

const GAP_CACHE = 'fyng-topic-gap-v1';

const readGap = (key) => {
  try {
    const saved = JSON.parse(localStorage.getItem(GAP_CACHE) || '{}');
    return saved[key] || null;
  } catch {
    return null;
  }
};

const writeGap = (key, topics) => {
  try {
    const saved = JSON.parse(localStorage.getItem(GAP_CACHE) || '{}');
    const keys = Object.keys(saved);
    if (keys.length > 40) delete saved[keys[0]];
    saved[key] = topics;
    localStorage.setItem(GAP_CACHE, JSON.stringify(saved));
  } catch {
    // The local bank still stands if storage is full.
  }
};

const nearbyAreas = (campus) => {
  if (!campus) return [];
  const key = campus.town.toLowerCase().split(/[\s,/-]/).find((part) => part.length >= 4) || '';
  const near = key ? campus.lgas.filter((area) => area.toLowerCase().includes(key)) : [];
  return (near.length ? near : campus.lgas).slice(0, 4);
};

export const useGeneratedTopics = ({ university, faculty, department, focus, batch, enabled }) => {
  const [geminiTopics, setGeminiTopics] = useState([]);
  const [gapStatus, setGapStatus] = useState('idle');

  const topics = useMemo(() => {
    if (!enabled) return [];
    return generateLocalTopics({
      university,
      faculty,
      department,
      focus,
      batch,
      campus: campusFor(university),
    });
  }, [enabled, university, faculty, department, focus, batch]);

  useEffect(() => {
    if (!enabled || topics.length === 0) return;
    aiAPI
      .reportTopicBank({
        university,
        faculty,
        department,
        focus: focus || '',
        topicCount: topics.length,
        topics: topics.map((topic) => topic.title).filter(Boolean),
        usedAiGap: focusNeedsGemini(focus, department, faculty),
      })
      .catch(() => {
        // Telemetry must not block the topic page.
      });
  }, [enabled, university, faculty, department, focus, batch, topics]);

  useEffect(() => {
    if (!enabled) {
      setGeminiTopics([]);
      setGapStatus('idle');
      return undefined;
    }
    const needsGemini = focusNeedsGemini(focus, department, faculty);
    if (!needsGemini) {
      setGeminiTopics([]);
      setGapStatus('idle');
      return undefined;
    }
    const campus = campusFor(university);
    const key = String(hashString([university, faculty, department, focus].join('|').toLowerCase()));
    const cached = readGap(key);
    if (cached?.length) {
      setGeminiTopics(cached);
      setGapStatus('saved');
      return undefined;
    }

    let cancelled = false;
    setGapStatus('loading');
    setGeminiTopics([]);
    // Stable local-bank sample (batch 0) so paging does not re-spend gap quota
    const localTitles = generateLocalTopics({
      university,
      faculty,
      department,
      focus,
      batch: 0,
      campus,
    })
      .map((topic) => topic.title)
      .filter(Boolean)
      .slice(0, 8);
    aiAPI
      .supplementTopics({
        university,
        faculty,
        department,
        focus,
        state: campus?.state || '',
        areas: nearbyAreas(campus),
        institutions: (campus?.institutions || []).slice(0, 4),
        localTopics: localTitles,
      })
      .then((response) => {
        if (cancelled) return;
        const seen = new Set(localTitles.map((title) => title.toLowerCase()));
        const extra = (response.data?.data || [])
          .filter((topic) => {
            const title = String(topic.title || '').trim().toLowerCase();
            return title.length > 12 && !seen.has(title);
          })
          .map((topic, index) => ({
            ...topic,
            id: `gemini-${key}-${index}`,
            summary: topic.description,
            source: 'gemini',
            locationSpecific: /local government|area council/i.test(topic.title),
          }));
        setGeminiTopics(extra);
        if (extra.length) writeGap(key, extra);
        setGapStatus(extra.length ? 'done' : 'skipped');
      })
      .catch((error) => {
        if (cancelled) return;
        setGapStatus(error.response?.status === 429 ? 'limited' : 'skipped');
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, university, faculty, department, focus]);

  return { topics, geminiTopics, gapStatus };
};
