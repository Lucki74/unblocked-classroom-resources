export const branding = {
  /** Site name as it shows in the top bar and on the page. */
  name: 'Unblocked Classroom Resources',
  /** Name shown in the head, manifest, OG tags and JSON-LD. */
  siteTitle: 'Classroom Resources',
  shortName: 'Classroom',
  description: 'Classroom resources and study tools.',
  themeColor: '#e8f2fb',
  backgroundColor: '#e8f2fb',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: 'Classroom Resources',
    description: 'Classroom resources and study tools.',
  },
} as const;