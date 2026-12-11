export interface Sponsor {
  name: string;
  category: string;
  image: string;
  link: string;
  filter?: string;
}

export const platinum = [
  {
    name: "IMC",
    category: "Market Maker",
    image: "/sponsors/logos/imc.svg",
    link: "https://www.imc.com/ap",
  },
  // {
  //   name: 'Melbourne Centre for Data Science',
  //   category: 'Education',
  //   image: '/sponsors/logos/mcds.png',
  //   link: 'https://science.unimelb.edu.au/mcds',
  // },
];

export const gold = [
  {
    name: "Jane Street",
    category: "Quantitative Trading",
    image: "/sponsors/logos/jane-street.png",
    link: "https://www.janestreet.com/",
  },
  {
    name: "Accenture",
    category: "Consulting & Technology",
    image: "/sponsors/logos/accenture.png",
    link: "https://www.accenture.com/au-en",
  },
];

export const silver: Sponsor[] = [
  {
    name: "Sportsbet",
    category: "Sports & Racing Betting",
    image: "/sponsors/logos/sportsbet-logo.png",
    link: "https://www.sportsbet.com.au/",
  },
];

export const partners: Sponsor[] = [
  {
    name: "KBOX",
    category: "Karaoke",
    image: "/sponsors/logos/kbox.svg",
    link: "https://kbox.com.au/",
  },
  {
    name: "Tradermath",
    category: "Trading Education",
    image: "/sponsors/logos/tradermath.svg",
    link: "https://www.tradermath.org/",
  },
  {
    name: "Sulbing",
    category: "Korean Dessert Café",
    image: "/sponsors/logos/sulbing-logo.png",
    link: "https://sulbingcafe.com.au/",
  },
];

export const past = [
  {
    name: "Ernst & Young",
    category: "Professional Services",
    image: "/sponsors/logos/ey.svg",
    link: "https://www.ey.com/",
  },
  {
    name: "Citadel",
    category: "Financial Services",
    image: "/sponsors/logos/citadel.svg",
    link: "https://www.citadel.com/",
  },
  {
    name: "Macquarie",
    category: "Financial Services",
    image: "/sponsors/logos/macquarie.svg",
    link: "https://www.macquarie.com/",
  },

  {
    name: "IBM",
    category: "Information Technology",
    image: "/sponsors/logos/ibm.svg",
    link: "https://www.ibm.com/",
  },
  {
    name: "Nasdaq",
    category: "Financial Services",
    image: "/sponsors/logos/nasdaq.svg",
    link: "https://www.nasdaq.com/",
  },
  {
    name: "Nomura",
    category: "Financial Services",
    image: "/sponsors/logos/nomura.svg",
    link: "https://www.nomura.com/",
  },
  {
    name: "WhyHive",
    category: "Software",
    image: "/sponsors/logos/whyhive.png",
    link: "https://www.whyhive.com/",
  },
];
