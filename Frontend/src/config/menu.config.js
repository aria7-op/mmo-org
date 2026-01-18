// Shared menu configuration. Build with i18n translator passed in.
export function getMenuConfig(t) {
  return [
    {
      label: t('navigation.about'),
      path: '/about',
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQE7U6wRG44ggphkUBKSCv9FW33JOAe15R1rw&s',
      description: 'Learn about our organization, mission, and dedicated team behind our work.',
      children: [
        {
          label: 'About Us',
          path: null, 
          isCategory: true,
          children: [
            { label: 'Our Story', path: '/about/our-story' },
            { label: 'Mission & Vision', path: '/about/mission-vision' },
            { label: 'Goals & Objectives', path: '/about/goals-objectives' },
            { label: 'Departments', path: '/about/departments' },
          ]
        },
        { 
          label: 'Leadership',
          path: null, 
          isCategory: true,
          children: [
            { label: 'Board Of Directors', path: '/about/board-directors' },
            { label: 'Executive Team', path: '/about/executive-team' },
            { label: 'Organization Structure', path: '/about/organizational-structure' },
          ]
        },
        { 
          label: 'Operations',
          path: null, 
          isCategory: true,
          children: [
            { label: 'Strategic Partnerships', path: '/about/strategic-partnerships' },
            { label: 'Coverage Area', path: '/about/coverage-area' },
          ]
        },
      ],
    },
    {
      label: t('navigation.whatWeDo'),
      path: '/what-we-do',
      image: 'https://www.unicefusa.org/sites/default/files/styles/large/public/UN0694154_0.jpg.webp?itok=jE416piJ',
      description: 'Discover our focus areas and geographic reach across Afghanistan\'s provinces.',
      children: [
        {
          label: 'What We Do',
          path: null, 
          isCategory: true,
          children: [
            { label: 'Education Programs', path: '/what-we-do/education-programs' },
            { label: 'Healthcare Services', path: '/what-we-do/healthcare-services' },
            { label: 'WASH Programs', path: '/what-we-do/wash-programs' },
            { label: 'Food Security', path: '/what-we-do/food-security' },
            { label: 'Livelihood Support', path: '/what-we-do/livelihood-support' },
          ]
        },
        {
          label: 'Monitoring and Evaluation',
          path: null, 
          isCategory: true,
          children: [
            { label: 'Monitoring and Evaluation', path: '/what-we-do/monitoring-evaluation' },
          ]
        },
      ],
    },
    {
      label: t('navigation.programs'),
      path: '/programs/sitc',
      image: 'https://en.radiozamaneh.com/wp-content/uploads/2025/09/shutterstock_1779012608-1000x570.jpg',
      description: 'Explore our key programs supporting communities and emergency response efforts.',
      children: [
        { label: t('navigation.submenu.stayInAfghanistan'), path: '/programs/stay-in-afghanistan' },
        { label: t('navigation.submenu.emergencyResponse'), path: '/programs/emergency-response' },
      ],
    },
    {
      label: t('navigation.projects'),
      path: '/projects',
           image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQE7U6wRG44ggphkUBKSCv9FW33JOAe15R1rw&s',
      description: 'View our ongoing and completed projects making impact across communities.',
      children: [
        { label: t('navigation.submenu.ongoingProjects'), path: '/projects/ongoing' },
        { label: t('navigation.submenu.completedProjects'), path: '/projects/completed' },
      ],
    },
    {
      label: t('navigation.resources'),
      path: '/resources',
      image: 'https://en.radiozamaneh.com/wp-content/uploads/2025/09/shutterstock_1779012608-1000x570.jpg',
      description: 'Access reports, news, opportunities, and success stories from our work.',
      children: [
        {
          label: 'Documents',
          path: null, 
          isCategory: true,
          children: [
            { label: 'Reports and Publications', path: '/resources/reports' },
            { label: 'Policies', path: '/resources/policies' },
            { label: 'RFP', path: '/resources/rfp' },
            { label: 'RFQ', path: '/resources/rfq' },
            { label: 'Vacancies', path: '/resources/jobs' },
            { label: 'Gallery', path: '/gallery-full' },
          ]
        },
        { 
          label: 'SITC Trainings',
          path: null, 
          isCategory: true,
          children: [
            { label: 'Training Programs', path: '/resources/trainings/programs' },
          ]
        },
        { 
          label: 'Impact',
          path: null, 
          isCategory: true,
          children: [
            { label: 'Success Stories', path: '/resources/success-stories' },
            { label: 'Our Impacts', path: '/resources/our-impacts' },
            { label: 'Case studies', path: '/resources/case-studies' },
            { label: 'Speeches', path: '/resources/speeches' },
          ]
        },
      ],
    },
    {
      label: t('navigation.contact'),
      path: '/contact',
      description: 'Get in touch with us and share your feedback or inquiries.',
    },
  ];
}
