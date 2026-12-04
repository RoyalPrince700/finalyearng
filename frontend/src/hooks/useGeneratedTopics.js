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
    aiAPI
      .supplementTopics({
        university,
        faculty,
        department,
        focus,
        state: campus?.state || '',
        areas: nearbyAreas(campus),
      })
      .then((response) => {
        if (cancelled) return;
        const extra = (response.data?.data || []).map((topic, index) => ({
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
