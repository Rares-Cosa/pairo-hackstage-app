import type { Option } from './types';

/**
 * Option lists shared by several roles. Using the SAME values on both sides
 * (e.g. creator "platforms" and business "preferred platforms") makes profiles
 * directly comparable for matching.
 */

export const AUDIENCE_TIERS: Option[] = [
  { value: 'under_10k', label: 'Under 10k', description: 'Nano: tight-knit, high-trust community' },
  { value: '10k_100k', label: '10k – 100k', description: 'Micro: engaged niche audience' },
  { value: '100k_1m', label: '100k – 1M', description: 'Mid-tier: strong reach in a vertical' },
  { value: '1m_plus', label: '1M+', description: 'Macro: mass reach' },
];

export const CONTENT_TYPES: Option[] = [
  { value: 'music', label: 'Music' },
  { value: 'comedy', label: 'Comedy' },
  { value: 'fashion', label: 'Fashion' },
  { value: 'beauty', label: 'Beauty' },
  { value: 'gaming', label: 'Gaming' },
  { value: 'tech', label: 'Tech' },
  { value: 'food', label: 'Food' },
  { value: 'lifestyle', label: 'Lifestyle' },
  { value: 'fitness', label: 'Fitness & wellness' },
  { value: 'travel', label: 'Travel' },
  { value: 'education', label: 'Education' },
  { value: 'art_design', label: 'Art & design' },
  { value: 'film', label: 'Film & video' },
  { value: 'sports', label: 'Sports' },
];

export const PLATFORMS: Option[] = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'twitch', label: 'Twitch' },
  { value: 'x', label: 'X' },
  { value: 'snapchat', label: 'Snapchat' },
  { value: 'podcasts', label: 'Podcasts' },
  { value: 'linkedin', label: 'LinkedIn' },
];

export const REGIONS: Option[] = [
  { value: 'north_america', label: 'North America' },
  { value: 'latin_america', label: 'Latin America' },
  { value: 'europe', label: 'Europe' },
  { value: 'middle_east_africa', label: 'Middle East & Africa' },
  { value: 'asia_pacific', label: 'Asia-Pacific' },
  { value: 'global', label: 'Global' },
];

export const LANGUAGES: Option[] = [
  { value: 'english', label: 'English' },
  { value: 'spanish', label: 'Spanish' },
  { value: 'portuguese', label: 'Portuguese' },
  { value: 'french', label: 'French' },
  { value: 'german', label: 'German' },
  { value: 'italian', label: 'Italian' },
  { value: 'romanian', label: 'Romanian' },
  { value: 'arabic', label: 'Arabic' },
  { value: 'hindi', label: 'Hindi' },
  { value: 'other', label: 'Other' },
];

export const AGE_GROUPS: Option[] = [
  { value: '13_17', label: '13–17' },
  { value: '18_24', label: '18–24' },
  { value: '25_34', label: '25–34' },
  { value: '35_44', label: '35–44' },
  { value: '45_plus', label: '45+' },
];

export const COLLAB_TYPES: Option[] = [
  { value: 'sponsored_post', label: 'Sponsored post' },
  { value: 'product_review', label: 'Product review' },
  { value: 'affiliate', label: 'Affiliate / commission' },
  { value: 'ambassador', label: 'Long-term ambassador' },
  { value: 'ugc', label: 'Content for brand channels (UGC)' },
  { value: 'event', label: 'Event appearance' },
  { value: 'livestream', label: 'Livestream' },
  { value: 'co_created_product', label: 'Co-created product' },
];

/** Categories creators may refuse to promote, and businesses declare if their product falls into. */
export const SENSITIVE_CATEGORIES: Option[] = [
  { value: 'alcohol', label: 'Alcohol' },
  { value: 'gambling', label: 'Gambling' },
  { value: 'tobacco_vape', label: 'Tobacco / vape' },
  { value: 'crypto', label: 'Crypto' },
  { value: 'fast_fashion', label: 'Fast fashion' },
  { value: 'fast_food', label: 'Fast food' },
];
