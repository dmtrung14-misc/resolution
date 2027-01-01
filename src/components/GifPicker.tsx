import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';

interface GifPickerProps {
  onSelect: (gif: GifSelection) => void;
  onClose: () => void;
}

export interface GifSelection {
  id: string;
  previewUrl: string;
}

interface GiphyImage {
  url: string;
}

interface GiphyGif {
  id: string;
  title?: string;
  alt_text?: string;
  images?: {
    fixed_width_small?: GiphyImage;
    fixed_width?: GiphyImage;
  };
}

interface GiphyResponse {
  data?: GiphyGif[];
  meta?: {
    msg?: string;
  };
}

const GIPHY_API_KEY = import.meta.env.VITE_GIPHY_API_KEY;
const GIPHY_API_URL = 'https://api.giphy.com/v1/gifs';

export default function GifPicker({ onSelect, onClose }: GifPickerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [gifs, setGifs] = useState<GiphyGif[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadTrendingGifs();
  }, []);

  const fetchGifs = async (endpoint: 'trending' | 'search', query?: string) => {
    setLoading(true);
    setError(null);
    try {
      if (!GIPHY_API_KEY) {
        throw new Error('Add VITE_GIPHY_API_KEY to .env and restart the app.');
      }

      const params = new URLSearchParams({
        api_key: GIPHY_API_KEY,
        limit: '20',
        rating: 'pg',
      });
      if (query) params.set('q', query);

      const response = await fetch(`${GIPHY_API_URL}/${endpoint}?${params.toString()}`);
      const data = (await response.json()) as GiphyResponse;
      if (!response.ok) {
        throw new Error(data.meta?.msg || `GIPHY request failed (${response.status}).`);
      }

      setGifs(data.data || []);
    } catch (requestError) {
      console.error('Error loading GIFs from GIPHY:', requestError);
      setGifs([]);
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to load GIFs from GIPHY.'
      );
    } finally {
      setLoading(false);
    }
  };

  const loadTrendingGifs = () => fetchGifs('trending');

  const searchGifs = (query: string) => {
    if (!query.trim()) {
      return loadTrendingGifs();
    }
    return fetchGifs('search', query.trim());
  };

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    void searchGifs(searchTerm);
  };

  return (
    <div className="border border-gray-200 rounded-lg bg-white p-4 shadow-lg w-80">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900">Choose a GIF</h3>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700"
          aria-label="Close GIF picker"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSearch} className="mb-3">
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search GIFs..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
        </div>
      </form>

      <div className="h-96 overflow-y-auto custom-scrollbar">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-500">Loading GIFs...</div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full text-sm text-red-600">
            {error}
          </div>
        ) : gifs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-sm text-gray-500">
            No GIFs found.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {gifs.map((gif) => {
              const thumbnailUrl = gif.images?.fixed_width_small?.url;
              const previewUrl = gif.images?.fixed_width?.url || thumbnailUrl;
              if (!thumbnailUrl || !previewUrl) return null;

              return (
                <button
                  key={gif.id}
                  onClick={() => {
                    onSelect({ id: gif.id, previewUrl });
                    onClose();
                  }}
                  className="relative aspect-square overflow-hidden rounded-lg hover:opacity-80 transition-opacity"
                  aria-label={`Select ${gif.title || gif.alt_text || 'GIF'}`}
                >
                  <img
                    src={thumbnailUrl}
                    alt={gif.alt_text || gif.title || 'GIF'}
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-2 text-xs text-gray-500 text-center">
        Powered by GIPHY
      </div>
    </div>
  );
}
