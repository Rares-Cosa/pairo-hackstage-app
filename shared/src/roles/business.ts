import { answerList, answerRange, answerText } from '../questionnaire/describe';
import {
  AGE_GROUPS,
  AUDIENCE_TIERS,
  COLLAB_TYPES,
  CONTENT_TYPES,
  LANGUAGES,
  PLATFORMS,
  REGIONS,
  SENSITIVE_CATEGORIES,
} from '../questionnaire/options';
import type { Questionnaire } from '../questionnaire/types';
import type { RoleDefinition } from './types';

export const businessQuestionnaire: Questionnaire = {
  version: 1,
  title: 'Tell creators about your campaign',
  intro: 'A few quick taps so we can find creators whose audience is your audience.',
  questions: [
    {
      id: 'display_name',
      type: 'text',
      title: 'What’s your brand called?',
      placeholder: 'Company or brand name',
      maxLength: 60,
    },
    {
      id: 'industry',
      type: 'single',
      title: 'Which industry are you in?',
      options: [
        { value: 'fashion_apparel', label: 'Fashion & apparel' },
        { value: 'beauty_personal_care', label: 'Beauty & personal care' },
        { value: 'food_beverage', label: 'Food & beverage' },
        { value: 'tech_software', label: 'Tech & software' },
        { value: 'consumer_electronics', label: 'Consumer electronics' },
        { value: 'gaming_esports', label: 'Gaming & esports' },
        { value: 'entertainment_media', label: 'Entertainment & media' },
        { value: 'music_audio', label: 'Music & audio' },
        { value: 'health_fitness', label: 'Health & fitness' },
        { value: 'travel_hospitality', label: 'Travel & hospitality' },
        { value: 'finance', label: 'Finance' },
        { value: 'home_living', label: 'Home & living' },
        { value: 'education', label: 'Education' },
        { value: 'retail_ecommerce', label: 'Retail & e-commerce' },
      ],
    },
    {
      id: 'campaign_goals',
      type: 'multi',
      display: 'cards',
      title: 'What should this campaign achieve?',
      options: [
        { value: 'awareness', label: 'Awareness', description: 'Get the brand in front of new people' },
        { value: 'sales', label: 'Sales', description: 'Drive purchases and conversions' },
        { value: 'launch', label: 'Product launch', description: 'Make noise around something new' },
        { value: 'engagement', label: 'Engagement', description: 'Build community and conversation' },
        { value: 'ugc_content', label: 'Content library', description: 'Get assets for our own channels' },
      ],
    },
    {
      id: 'budget_range',
      type: 'range',
      title: 'Campaign budget',
      help: 'Total budget for creator partnerships.',
      min: 0,
      max: 100000,
      step: 500,
      unit: 'USD',
      defaultValue: { min: 2000, max: 10000 },
    },
    {
      id: 'target_age',
      type: 'multi',
      title: 'Who are you trying to reach?',
      options: AGE_GROUPS,
    },
    {
      id: 'target_regions',
      type: 'multi',
      title: 'Which markets?',
      options: REGIONS,
    },
    {
      id: 'target_languages',
      type: 'multi',
      title: 'In which languages?',
      options: LANGUAGES,
    },
    {
      id: 'preferred_platforms',
      type: 'multi',
      title: 'Preferred platforms',
      options: PLATFORMS,
    },
    {
      id: 'preferred_content_types',
      type: 'multi',
      title: 'What kind of content fits your brand?',
      options: CONTENT_TYPES,
    },
    {
      id: 'creator_tiers',
      type: 'multi',
      display: 'cards',
      title: 'Which creator sizes are you open to?',
      options: AUDIENCE_TIERS,
    },
    {
      id: 'collab_types',
      type: 'multi',
      title: 'Which collaboration formats?',
      options: COLLAB_TYPES,
    },
    {
      id: 'restricted_categories',
      type: 'multi',
      required: false,
      title: 'Is your product in any of these categories?',
      help: 'Optional. Helps us avoid creators who don’t promote them.',
      options: SENSITIVE_CATEGORIES,
    },
  ],
};

export const businessRole: RoleDefinition = {
  id: 'business',
  label: 'Business',
  pluralLabel: 'Businesses',
  tagline: 'Brands and companies looking for creators to partner with.',
  aiDescription: 'A brand or company looking to run campaigns with content creators.',
  questionnaire: businessQuestionnaire,
  displayNameQuestionId: 'display_name',
  matchesWith: ['creator'],
  storage: {
    table: 'business_profiles',
    toColumns: (a) => ({
      industry: answerText(a, 'industry'),
      platforms: answerList(a, 'preferred_platforms'),
      budget_min: answerRange(a, 'budget_range')?.min ?? null,
      budget_max: answerRange(a, 'budget_range')?.max ?? null,
    }),
  },
};
