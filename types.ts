export type RouteView =
  | { page: 'home' }
  | { page: 'cases' }
  | { page: 'case'; slug: string }
  | { page: 'about'; section?: string };

export interface ProjectCase {
  id: string;
  slug: string;
  title: string;
  client: string;
  category: string;
  categoryKey: 'product' | 'ai' | 'brand';
  description: string;
  imageUrl: string;
  fallbackImage: string;
  projectUrl: string;
  year: string;
  stack: string[];
  metrics: { label: string; value: string }[];
  challenge: string;
  solution: string;
  deliverables: string[];
}

export interface ServiceItem {
  id: string;
  code: string;
  title: string;
  shortScope: string;
  description: string;
  priceUsd: string;
  priceKgs: string;
  timeline: string;
  deliverables: string[];
  stack: string[];
}

export interface EcosystemPillar {
  id: string;
  index: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  items: string[];
  stack: string[];
  sla: string;
  highlightStat: { value: string; label: string };
}

export interface SquadItem {
  id: string;
  name: string;
  role: string;
  leadTitle: string;
  handle: string;
  initials: string;
  accentHue: string;
  summary: string;
  path: string;
  approach: string;
  roles: string[];
  stack: string[];
}

export interface AIProjectBrief {
  summary: string;
  technologies: string[];
  estimatedTimeline: string;
  estimatedBudget?: string;
  keyFeatures: string[];
}

export interface ReviewItem {
  id: string;
  author: string;
  role: string;
  text: string;
  rating: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string[];
  photoUrl: string;
  fallbackPhoto: string;
  handle: string;
  socialUrl: string;
}

export interface InquiryContext {
  source: 'service' | 'estimator' | 'ai-brief' | 'case';
  label: string;
  details: string;
}