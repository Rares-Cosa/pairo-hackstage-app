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

export const creatorQuestionnaire: Questionnaire = {
  version: 1,
  title: 'Tell brands about your audience',
  intro: 'A few quick taps so we can find brands that genuinely fit you.',
  questions: [
    {
      id: 'display_name',
      type: 'text',
      title: 'What should brands call you?',
      placeholder: 'Your name or handle',
      maxLength: 60,
    },
    {
      id: 'audience_size',
      type: 'single',
      display: 'cards',
      title: 'How big is your audience (all platforms)?',
      options: AUDIENCE_TIERS,
    },
    {
      id: 'content_types',
      type: 'multi',
      title: 'What do you create?',
      help: 'Pick up to 5.',
      options: CONTENT_TYPES,
      max: 5,
    },
    {
      id: 'platforms',
      type: 'multi',
      title: 'Where are you active?',
      options: PLATFORMS,
    },
    {
      id: 'audience_regions',
      type: 'multi',
      title: 'Where is your audience?',
      options: REGIONS,
    },
    {
      id: 'audience_languages',
      type: 'multi',
      title: 'Which languages do you create in?',
      options: LANGUAGES,
    },
    {
      id: 'audience_age',
      type: 'multi',
      title: 'How old is most of your audience?',
      options: AGE_GROUPS,
    },
    {
      id: 'collab_types',
      type: 'multi',
      title: 'Which collaborations are you open to?',
      options: COLLAB_TYPES,
    },
    {
      id: 'rate_range',
      type: 'range',
      title: 'Typical fee per collaboration',
      help: 'A rough range is fine.',
      min: 0,
      max: 25000,
      step: 250,
      unit: 'USD',
      defaultValue: { min: 500, max: 2500 },
    },
    {
      id: 'excluded_categories',
      type: 'multi',
      required: false,
      title: 'Anything you won’t promote?',
      help: 'Optional.',
      options: SENSITIVE_CATEGORIES,
    },
  ],
};

export const creatorRole: RoleDefinition = {
  id: 'creator',
  label: 'Creator',
  pluralLabel: 'Creators',
  tagline: 'Influencers, artists, streamers — anyone with an online audience.',
  aiDescription:
    'A content creator with an online audience who offers sponsored content and brand collaborations.',
  questionnaire: creatorQuestionnaire,
  displayNameQuestionId: 'display_name',
  matchesWith: ['business'],
  storage: {
    table: 'creator_profiles',
    toColumns: (a) => ({
      audience_tier: answerText(a, 'audience_size'),
      content_types: answerList(a, 'content_types'),
      platforms: answerList(a, 'platforms'),
      rate_min: answerRange(a, 'rate_range')?.min ?? null,
      rate_max: answerRange(a, 'rate_range')?.max ?? null,
    }),
  },
};
