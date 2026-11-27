export const errorSectionMap: Record<string, any[]> = {
  sections: [
    {
      section: 'Main',
      fields: [
        'last_name',
        'first_name',
        'middle_name',
        'photo_main',
        'category',
        'birth_date',
        'email',
        'phone',
        'education',
        'specialty',
        'job',
        'getting_started',
        'personal_data_consent'
      ]
    },
    {
      section: 'Professional',
      fields: ['professional_description', 'competitions_description', 'video_link']
    },
    {
      section: 'Motivation',
      fields: ['target', 'justification', 'hobbies']
    }
  ]
};
