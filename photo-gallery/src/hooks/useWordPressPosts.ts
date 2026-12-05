import { useCallback, useEffect, useState } from 'react';

const WORDPRESS_ORIGIN = 'https://dev-cs-55-13-week-16.pantheonsite.io';

export const PICTURES_URL = `${WORDPRESS_ORIGIN}/wp-json/wp/v2/picture?per_page=100`;
export const STORAGE_URL = `${WORDPRESS_ORIGIN}/wp-json/wp/v2/storage?per_page=100`;

export interface WordPressRestItem {
  id: number;
  title?: { rendered?: string };
  acf?: Record<string, unknown> | unknown[];
}

export interface PicturePost {
  id: number;
  title: string;
  picture: string;
  imageDescription: string;
  image?: string;
  question: boolean;
}

export interface StoragePost {
  id: number;
  title: string;
  storage: string;
  content: string;
  images?: string;
  rating: number;
}

export function imageUrl(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value : undefined;
}

function acfObject(item: WordPressRestItem): Record<string, unknown> {
  if (item.acf && typeof item.acf === 'object' && !Array.isArray(item.acf)) {
    return item.acf;
  }
  return {};
}

function renderedTitle(item: WordPressRestItem): string {
  return item.title?.rendered ?? '';
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asNumber(value: unknown): number {
  return typeof value === 'number' && !Number.isNaN(value) ? value : 0;
}

export function mapPicture(item: WordPressRestItem): PicturePost {
  const acf = acfObject(item);
  return {
    id: item.id,
    title: renderedTitle(item),
    picture: asText(acf.picture),
    imageDescription: asText(acf.image_description),
    image: imageUrl(acf.image),
    question: acf.question === true,
  };
}

export function mapStorage(item: WordPressRestItem): StoragePost {
  const acf = acfObject(item);
  return {
    id: item.id,
    title: renderedTitle(item),
    storage: asText(acf.storage),
    content: asText(acf.content),
    images: imageUrl(acf.images),
    rating: asNumber(acf.rating),
  };
}

async function fetchPosts<T>(url: string, mapItem: (item: WordPressRestItem) => T): Promise<T[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('WordPress did not return a list of posts');
  }
  return (data as WordPressRestItem[])
    .slice()
    .sort((a, b) => a.id - b.id)
    .map(mapItem);
}

export function useWordPressPosts<T>(
  url: string,
  mapItem: (item: WordPressRestItem) => T,
): {
  posts: T[];
  loading: boolean;
  error: string;
  reload: () => Promise<void>;
} {
  const [posts, setPosts] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      const mapped = await fetchPosts(url, mapItem);
      setPosts(mapped);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load posts');
    } finally {
      setLoading(false);
    }
  }, [url, mapItem]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const mapped = await fetchPosts(url, mapItem);
        if (!active) {
          return;
        }
        setPosts(mapped);
        setError('');
      } catch (err) {
        if (!active) {
          return;
        }
        setError(err instanceof Error ? err.message : 'Could not load posts');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [url, mapItem]);

  return {
    posts,
    loading,
    error,
    reload,
  };
}
