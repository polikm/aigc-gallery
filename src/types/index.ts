export interface Work {
  id: number;
  title: string;
  authorName: string;
  batchName: string;
  type: string;
  filePath: string;
  thumbnailPath: string;
  description: string;
  tools: string;
  date: string;
  featured: number;
  likes: number;
  favorites: number;
  views: number;
  liked: boolean;
  favorited: boolean;
}

export interface Gallery {
  id: number;
  name: string;
  description: string;
  coverImage: string;
  posterImage: string;
  createdAt: string;
  works?: Work[];
  workCount?: number;
}
