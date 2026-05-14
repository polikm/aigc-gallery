import { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../utils/api';
import Hero from '../components/Hero';
import SiteFooter from '../components/SiteFooter';
import FilterBar from '../components/FilterBar';
import WorkCard from '../components/WorkCard';
import Lightbox from '../components/Lightbox';

function getVisitorId(): string {
  let id = localStorage.getItem('visitorId');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('visitorId', id);
  }
  return id;
}

interface Work {
  id: number;
  title: string;
  authorName?: string;
  batchName?: string;
  type: string;
  date: string;
  description: string;
  tools: string;
  filePath?: string;
  thumbnailPath?: string;
  likes: number;
  favorites: number;
  liked: boolean;
  favorited: boolean;
}

interface Batch {
  id: number;
  name: string;
}

export default function Home() {
  const [works, setWorks] = useState<Work[]>([]);
  const [filteredWorks, setFilteredWorks] = useState<Work[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [currentBatch, setCurrentBatch] = useState('');
  const [currentType, setCurrentType] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [visitorId] = useState(() => getVisitorId());

  const fetchWorks = useCallback(() => {
    const params = new URLSearchParams();
    if (currentBatch) params.append('batchId', currentBatch);
    if (currentType) params.append('type', currentType);
    if (searchQuery) params.append('search', searchQuery);

    apiFetch(`/works?${params.toString()}`).then((data) => {
      setWorks(data.works);
      setFilteredWorks(data.works);
    });
  }, [currentBatch, currentType, searchQuery]);

  useEffect(() => {
    fetchWorks();
  }, [fetchWorks]);

  useEffect(() => {
    apiFetch('/batches').then((data) => setBatches(data.batches));
  }, []);

  const openLightbox = useCallback((index: number) => {
    setLightboxIndex(index);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(-1);
  }, []);

  const prevWork = useCallback(() => {
    setLightboxIndex((prev) => (prev - 1 + filteredWorks.length) % filteredWorks.length);
  }, [filteredWorks.length]);

  const nextWork = useCallback(() => {
    setLightboxIndex((prev) => (prev + 1) % filteredWorks.length);
  }, [filteredWorks.length]);

  const currentWork = lightboxIndex >= 0 ? filteredWorks[lightboxIndex] : null;

  return (
    <div>
      <Hero />
      <FilterBar
        batches={batches}
        currentBatch={currentBatch}
        currentType={currentType}
        searchQuery={searchQuery}
        resultCount={filteredWorks.length}
        onBatchChange={setCurrentBatch}
        onTypeChange={setCurrentType}
        onSearchChange={setSearchQuery}
      />
      <section className="py-10 pb-20">
        <div className="max-w-[1400px] mx-auto px-6">
          {filteredWorks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredWorks.map((work, idx) => (
                <WorkCard
                  key={work.id}
                  work={work}
                  index={idx}
                  onClick={() => openLightbox(idx)}
                  visitorId={visitorId}
                  onLikeChange={fetchWorks}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20" style={{ color: 'var(--text-tertiary)' }}>
              <div className="text-5xl mb-4 opacity-50">🎨</div>
              <p>暂无符合条件的作品</p>
            </div>
          )}
        </div>
      </section>

      <SiteFooter />

      {currentWork && (
        <Lightbox
          work={currentWork}
          onClose={closeLightbox}
          onPrev={prevWork}
          onNext={nextWork}
        />
      )}
    </div>
  );
}
