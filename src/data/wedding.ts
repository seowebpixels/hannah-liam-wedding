// src/data/wedding.ts
export interface MenuDish {
  name: string;
  description: string;
  dietaryTag?: string;
}

export interface StoryChapter {
  chapter: string;
  year: string;
  title: string;
  description: string;
  body: string;
  fullStory: string;
}

export type LoveStoryMilestone = StoryChapter;

export interface TimelineEvent {
  time: string;
  title: string;
  location: string;
  description: string;
}

export interface CombinedStory {
  eyebrow: string;
  heading: string;
  subtitle: string;
  paragraphs: string[];
}

export interface RegistryStore {
  name: string;
  description: string;
  url: string;
  ctaLabel: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const weddingConfig = {
  weddingId: "wed_hannah_liam_2027",
  weddingSlug: "hannah-liam-2027",
  couple: {
    first: "Hannah",
    second: "Liam",
  },
  coupleNames: "Hannah & Liam",
  weddingDateDisplay: "11 APRIL 2027",
  weddingDateISO: "2027-04-11T15:30:00+02:00",
  rsvpDeadline: "15 February 2027",
  brevoEndpoint: "",
  venueName: "Laurent Estate & Gardens",
  venueShortLocation: "Winelands & Garden Pavilion",
  venueAddress: "48 Vineyard Ridge Road, Stellenbosch / Estate Grounds",
  venueGoogleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=48+Vineyard+Ridge+Road+Stellenbosch",
  venueMapEmbedUrl:
    "https://www.google.com/maps?q=48+Vineyard+Ridge+Road+Stellenbosch&output=embed",
  icsTitle: "Hannah & Liam's Wedding — Laurent Estate & Gardens",
  icsLocation: "Laurent Estate & Gardens, 48 Vineyard Ridge Road",
  icsDescription:
    "Join us to celebrate Hannah & Liam at Laurent Estate & Gardens on 11 April 2027.",
};

export const registryConfig = {
  eyebrow: "GIFT REGISTRY",
  heading: "Gifts & Wishing Well",
  subtitle:
    "Your presence at Laurent Estate & Gardens is the greatest gift. For those who have asked about gifts, here are a few ways to contribute.",
  stores: [
    {
      name: "Yuppiechef",
      description: "Kitchen essentials, cookware, and entertaining pieces for our home.",
      url: "https://www.yuppiechef.com",
      ctaLabel: "View Yuppiechef Registry",
    },
    {
      name: "Mr Price Home",
      description: "Everyday homeware, linen, and living space favorites.",
      url: "https://www.mrpricehome.com",
      ctaLabel: "View Mr Price Home",
    },
  ] as RegistryStore[],
  wishingWell: {
    enabled: true,
    title: "Honeymoon & Future Home Fund (EFT)",
    description:
      "If you prefer to contribute toward our honeymoon or first home together, you can use the EFT details below.",
    bankName: "FNB (First National Bank)",
    accountHolder: "H & L Wedding Fund",
    accountNumber: "6200 1234 567",
    branchCode: "250655",
    referenceHint: "GIFT - [Your Surname]",
  },
};

export const weddingFaqs: FaqItem[] = [
  {
    question: "Are children invited?",
    answer:
      "While we love your little ones, our wedding ceremony and reception will be an adults-only celebration (with the exception of immediate family in the bridal party). Thank you for understanding!",
  },
  {
    question: "Can I bring a plus-one?",
    answer:
      "Due to venue capacity, we can only accommodate guests formally named on your invitation. If a plus-one has been allocated to you, you will be able to add their details when completing your RSVP.",
  },
  {
    question: "Will there be a cash bar or open bar?",
    answer:
      "Welcome drinks and table wine during dinner are on us! A bar will be open throughout the evening for additional drinks—please check with our team or planner for card/tab details on the day.",
  },
  {
    question: "Is there nearby accommodation for out-of-town guests?",
    answer:
      "Yes—preferred guest rates are available at nearby Vineyard Manor & Estate Suites when quoting 'HL2027' before 15 February 2027, along with several guesthouses a short drive away.",
  },
  {
    question: "Can we take photos and videos during the ceremony?",
    answer:
      "We kindly ask for an unplugged ceremony so everyone can be fully present and our photographer can capture the moment cleanly. Once cocktail hour begins, take plenty of photos and share them on our Gallery page!",
  },
];

export const songConfig = {
  badge: "OUR SONG",
  title: '"Halo" — Beyoncé',
  subtitle: "Our special wedding song — tap play to listen.",
  src: "/audio/halo.mp3",
};

export const loveStoryMilestones: LoveStoryMilestone[] = [
  {
    chapter: "CHAPTER 01 • FIRST MEETING",
    year: "2019",
    title: "Coffee Turns Into Four Hours",
    description:
      "What started as a quick Sunday morning espresso near the botanical gardens stretched past lunch as stories turned into plans for the next weekend.",
    body:
      "What started as a quick Sunday morning espresso near the botanical gardens stretched past lunch as stories turned into plans for the next weekend.",
    fullStory:
      "Neither of us expected a casual Sunday morning coffee near the botanical gardens to last until late afternoon. Between shared playlists, travel stories, and easy laughter over a second pot of coffee, the hours slipped away without either of us checking the clock. By the time we finally stepped out into the late-day sun, we had already made plans to meet again the following Friday.",
  },
  {
    chapter: "CHAPTER 02 • THE PROPOSAL",
    year: "2025",
    title: "Golden Hour Over the Ridge",
    description:
      "Surrounded by late-afternoon vineyard light and a quiet overlook, Liam asked the easiest question of both of our lives.",
    body:
      "Surrounded by late-afternoon vineyard light and a quiet overlook, Liam asked the easiest question of both of our lives.",
    fullStory:
      "After years of building a life across cities and seasons, Liam planned a quiet late-afternoon walk overlooking the Stellenbosch vineyards. Just as the sun dipped low and bathed the hills in warm amber and soft lilac light, he stopped at our favorite viewpoint and asked me to spend forever with him. Surrounded by the calm of the valley and a moment that felt completely ours, saying yes took no hesitation at all.",
  },
  {
    chapter: "CHAPTER 03 • FOREVER",
    year: "2027",
    title: "Celebrating With Our Favorite People",
    description:
      "Now we cannot wait to gather family and friends under the lavender twilight to begin our next chapter together.",
    body:
      "Now we cannot wait to gather family and friends under the lavender twilight to begin our next chapter together.",
    fullStory:
      "Every road trip, Sunday morning routine, and quiet milestone has led us to Laurent Estate & Gardens on 11 April 2027. Having the people we love most gathered together in one place—sharing good food, music, stories, and celebration—is the best way we can imagine stepping into marriage.",
  },
];

export const storyChapters: StoryChapter[] = loveStoryMilestones;

export const combinedFullStory: CombinedStory = {
  eyebrow: "THE COMPLETE STORY",
  heading: "From Sunday Coffee to Forever",
  subtitle:
    "Seven years of shared mornings, quiet adventures, and big moments leading up to 11 April 2027.",
  paragraphs: [
    "Our story began in 2019 over a Sunday morning coffee near the botanical gardens that somehow turned into a four-hour conversation. What felt effortless from the very first afternoon quickly became the rhythm we looked forward to every week—long walks, late-night talks, and discovering new corners of every city we called home.",
    "Over the years, we learned how to turn ordinary days into favorite memories. Whether we were cooking together after long weeks, exploring new trails, or cheering each other through big transitions, we always felt most at home when we were side by side.",
    "In 2025, at golden hour high above the ridge overlooking the vineyards, Liam asked the question that tied all of those years together. Standing in the quiet evening light, we felt grateful not just for the moment ahead, but for every step that brought us there.",
    "Now we are counting down the days until 11 April 2027 at Laurent Estate & Gardens, where we get to celebrate this next chapter surrounded by family and friends.",
  ],
};

export const timelineEvents: TimelineEvent[] = [
  {
    time: "14:45",
    title: "Guest Arrival & Welcome Refreshments",
    location: "Estate Courtyard",
    description: "Arrive, settle in, and enjoy chilled sparkling botanicals before the ceremony.",
  },
  {
    time: "15:30",
    title: "Wedding Ceremony",
    location: "Rose Courtyard",
    description: "Exchange of vows overlooking the gardens and vineyard hills.",
  },
  {
    time: "16:30",
    title: "Canapés, Cocktails & Portraits",
    location: "Lavender Terrace",
    description: "Lawn games, acoustic music, and snapshots while we take couple portraits.",
  },
  {
    time: "18:30",
    title: "Three-Course Dinner & Speeches",
    location: "Garden Pavilion",
    description: "Seated evening feast, toasts, and candlelight celebration.",
  },
  {
    time: "21:00",
    title: "First Dance & Evening Party",
    location: "Main Hall & Patio",
    description: "Music, dancing, and late-night treats to close out the night.",
  },
];

export const menuCourses: {
  starters: MenuDish[];
  mains: MenuDish[];
  desserts: MenuDish[];
} = {
  starters: [
    {
      name: "Burrata & Heirloom Tomato",
      description: "Creamy burrata, ripe heirloom tomatoes, basil oil, and toasted sourdough.",
      dietaryTag: "V",
    },
    {
      name: "Roasted Beet & Citrus Salad",
      description: "Ruby and golden beets, blood orange segments, fennel, and candied seeds.",
      dietaryTag: "V / GF",
    },
  ],
  mains: [
    {
      name: "Herb-Crusted Rack of Lamb",
      description: "Served with roasted garlic jus, pomme purée, and charred broccolini.",
    },
    {
      name: "Pan-Seared Linefish",
      description: "Lemon butter emulsion, herb crushed potatoes, and wilted greens.",
      dietaryTag: "GF",
    },
    {
      name: "Wild Mushroom Risotto",
      description: "Arborio rice, roasted woodland mushrooms, aged parmesan, and thyme.",
      dietaryTag: "V / GF",
    },
  ],
  desserts: [
    {
      name: "Lavender Honey Panna Cotta",
      description: "Delicate infused cream, wildflower honey drizzle, and macerated berries.",
    },
    {
      name: "Dark Chocolate Torte",
      description: "Rich 70% dark chocolate torte with espresso cream and berry compote.",
      dietaryTag: "GF",
    },
    {
      name: "Lemon Verbena Tart",
      description: "Crisp pastry shell, zesty lemon curd, and lightly torched meringue.",
      dietaryTag: "V",
    },
  ],
};

export const guestLogistics = [
  {
    title: "Dress Code",
    detail:
      "Garden Formal / Cocktail Attire — soft pastels, lilac, sage, or classic evening suits. Block heels or wedges recommended on garden lawns.",
  },
  {
    title: "Parking & Arrival",
    detail:
      "Complimentary on-site parking and valet drop-off open from 14:45. Ceremony begins promptly at 15:30 in the Rose Courtyard.",
  },
  {
    title: "Accommodation",
    detail:
      "Preferred guest rates are available at nearby Vineyard Manor & Estate Suites when quoting 'HL2027' before 15 February 2027.",
  },
];

export interface SampleRsvpEntry {
  guestName: string;
  email: string;
  guestsCount: number;
  attending: "yes" | "no";
  starter: string;
  mainCourse: string;
  dessert: string;
  dietary: string;
  notes: string;
}

export const sampleDemoRsvps: SampleRsvpEntry[] = [
  {
    guestName: "Claire & David Vance",
    email: "claire.vance@example.com",
    guestsCount: 2,
    attending: "yes",
    starter: "Burrata & Heirloom Tomato",
    mainCourse: "Herb-Crusted Rack of Lamb",
    dessert: "Lavender Honey Panna Cotta",
    dietary: "No nuts",
    notes: "Can't wait to celebrate on the lawn!",
  },
  {
    guestName: "Priya Nair",
    email: "priya.nair@example.com",
    guestsCount: 1,
    attending: "yes",
    starter: "Roasted Beet & Citrus Salad",
    mainCourse: "Wild Mushroom Risotto",
    dessert: "Dark Chocolate Torte",
    dietary: "Vegetarian & Gluten-Free",
    notes: "Arriving early for the courtyard drinks.",
  },
  {
    guestName: "Marcus Thorne",
    email: "marcus.thorne@example.com",
    guestsCount: 2,
    attending: "no",
    starter: "Burrata & Heirloom Tomato",
    mainCourse: "Pan-Seared Linefish",
    dessert: "Lemon Verbena Tart",
    dietary: "",
    notes: "Sending love from out of town—raising a glass from afar!",
  },
];

export const galleryPhotos = [
  {
    src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
    alt: "Couple holding hands outdoors in warm golden light",
    caption: "Golden Hour in the Vineyards",
  },
  {
    src: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
    alt: "Romantic portrait of couple smiling together",
    caption: "Afternoon Stroll & Laughs",
  },
  {
    src: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
    alt: "Elegant floral wedding table setting and candlelight",
    caption: "Garden Reception Inspiration",
  },
];