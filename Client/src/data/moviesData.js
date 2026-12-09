/* Cinephilic - Chandigarh & All-India BookMyShow Inspired Catalog */

import { apiRequest } from '../api/httpClient';

const MOVIE_CATALOG = [
  {
    id: 101,
    title: "Ramayana: Part One",
    tagline: "Witness the greatest epic ever told.",
    category: "bollywood",
    genre: ["Action", "Adventure", "Fantasy", "Mythology"],
    language: "Hindi • Tamil • Telugu",
    certificate: "U",
    rating: 9.4,
    votesCount: 142800,
    votesLabel: "142.8K Votes",
    totalReviewsLabel: "18.4K reviews",
    runtime: "3h 15m",
    year: 2026,
    releaseDate: "5 Nov, 2026",
    price: 340,
    status: "now_showing",
    format: "IMAX 3D • 4DX 3D • 3D • 2D",
    overview:
      "Directed by Nitesh Tiwari, this monumental mythological epic follows Prince Rama's exile, unwavering devotion, and legendary battle against the demon king Ravana across grand celestial realms.",
    poster_path: "attributes/posters/ramayana.jpg",
    banner_path: "attributes/banner/hanuman_ansh_banner.jpg",
    backdrop_path: "assets/images/luxury_red_cinema_seats_1789711598902.jpg",
    director: "Nitesh Tiwari",
    trailer_key: "5vMWZhHPlaw",
    cast: [
      {
        name: "Ranbir Kapoor",
        character: "Lord Ram",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Ranbir_Kapoor_at_Ramayana_special_event_in_Sep_26_%28cropped%29.jpg/330px-Ranbir_Kapoor_at_Ramayana_special_event_in_Sep_26_%28cropped%29.jpg"
      },
      {
        name: "Sai Pallavi",
        character: "Sita",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Sai_Pallavi_attending_the_world_premiere_of_Ramayana_Part_1_in_Los_Angeles.jpg/330px-Sai_Pallavi_attending_the_world_premiere_of_Ramayana_Part_1_in_Los_Angeles.jpg"
      },
      {
        name: "Yash",
        character: "Ravana",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Yash_at_the_%E2%80%98KGF%E2%80%99_Press_Meet_In_Chennai_%28cropped%29.jpg/330px-Yash_at_the_%E2%80%98KGF%E2%80%99_Press_Meet_In_Chennai_%28cropped%29.jpg"
      },
      {
        name: "Sunny Deol",
        character: "Lord Hanuman",
        photo: "https://upload.wikimedia.org/wikipedia/commons/d/d9/Sunny_Paaji_2024.jpg"
      },
      {
        name: "Ravi Dubey",
        character: "Lakshmana",
        photo: ""
      }
    ],
    crew: [
      { name: "Nitesh Tiwari", role: "Director", photo: "" },
      { name: "Namit Malhotra", role: "Producer", photo: "" },
      { name: "A.R. Rahman", role: "Music Composer", photo: "" },
      { name: "Hans Zimmer", role: "Background Score", photo: "" }
    ],
    reviewTags: [
      { tag: "#Blockbuster", count: 6420 },
      { tag: "#VisualMasterpiece", count: 5890 },
      { tag: "#SuperDirection", count: 4710 },
      { tag: "#WowMusic", count: 3940 }
    ],
    reviews: [
      { author: "Aarav Sharma", rating: "10/10", headline: "#Blockbuster #VisualMasterpiece #WowMusic", comment: "Goosebumps from the opening frame to the climax! Hans Zimmer and A.R. Rahman elevate every single scene in IMAX 3D.", likes: 412, date: "1 Day ago" },
      { author: "Meera Nair", rating: "9/10", headline: "#GreatActing #SuperDirection", comment: "Ranbir Kapoor's poise as Lord Ram and Sai Pallavi's grace as Sita carry tremendous emotional weight.", likes: 289, date: "2 Days ago" },
      { author: "Rohan Verma", rating: "10/10", headline: "#GrandScale #MustWatch", comment: "A true landmark for Indian cinema. Yash commands every moment on screen.", likes: 194, date: "3 Days ago" }
    ]
  },
  {
    id: 102,
    title: "Drishyam: The Conclusion",
    tagline: "The final chapter of truth and deception.",
    category: "bollywood",
    genre: ["Crime", "Drama", "Thriller"],
    language: "Hindi",
    certificate: "UA13+",
    rating: 9.1,
    votesCount: 118400,
    votesLabel: "118.4K Votes",
    totalReviewsLabel: "11.2K reviews",
    runtime: "2h 35m",
    year: 2026,
    releaseDate: "2 Oct, 2026",
    price: 300,
    status: "now_showing",
    format: "IMAX 2D • 2D",
    overview:
      "Seven years after hiding every trace, Vijay Salgaonkar faces his sharpest adversary yet as a relentless special investigator reopens the case and pushes the family to the brink.",
    poster_path: "attributes/posters/drishyam_3.jpg",
    banner_path: "attributes/banner/daayra_banner.jpg",
    backdrop_path: "assets/images/luxury_red_cinema_seats_1789711598902.jpg",
    director: "Abhishek Pathak",
    trailer_key: "AKe_XtFvqYA",
    cast: [
      {
        name: "Ajay Devgn",
        character: "Vijay Salgaonkar",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Ajay_Devgn_at_the_trailer_launch_of_Raid_2.jpg/330px-Ajay_Devgn_at_the_trailer_launch_of_Raid_2.jpg"
      },
      {
        name: "Tabu",
        character: "Meera Deshmukh",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Tabu_in_2024.jpg/330px-Tabu_in_2024.jpg"
      },
      {
        name: "Jaideep Ahlawat",
        character: "Rajveer Singh Tomar",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Jaideep_Ahlawat.jpg"
      },
      {
        name: "Shriya Saran",
        character: "Nandini Salgaonkar",
        photo: "https://upload.wikimedia.org/wikipedia/commons/7/7d/Shriya_Saran_at_walk_the_ramp_for_Lakshmi_Manchu%E2%80%99s_Teach_for_Change_9th_Annual_Fundraiser_Fashion_Show_2_%28cropped%29.jpg"
      }
    ],
    crew: [
      { name: "Abhishek Pathak", role: "Director", photo: "" },
      { name: "Jeethu Joseph", role: "Original Story", photo: "" },
      { name: "Devi Sri Prasad", role: "Music", photo: "" }
    ],
    reviewTags: [
      { tag: "#EdgeOfTheSeat", count: 4820 },
      { tag: "#AwesomeStory", count: 4190 },
      { tag: "#GreatActing", count: 3560 },
      { tag: "#UnpredictableClimax", count: 2910 }
    ],
    reviews: [
      { author: "Siddharth Kulkarni", rating: "10/10", headline: "#AwesomeStory #UnpredictableClimax", comment: "Every time you think Vijay is cornered, the screenplay flips the board completely. Worth every rupee!", likes: 318, date: "2 Days ago" },
      { author: "Neha Bhatia", rating: "9/10", headline: "#GreatActing #Thriller", comment: "Ajay Devgn vs Jaideep Ahlawat is pure chess on the big screen. Theatre erupted in the final 20 minutes.", likes: 210, date: "4 Days ago" },
      { author: "Kabir Gill", rating: "9/10", headline: "#SuperDirection", comment: "Tight pacing with zero wasted scenes. A fitting finale to the trilogy.", likes: 145, date: "5 Days ago" }
    ]
  },
  {
    id: 103,
    title: "The Hunger Games: Sunrise on the Reaping",
    tagline: "Fifty years of the Capitol's deadliest game.",
    category: "hollywood",
    genre: ["Action", "Adventure", "Sci-Fi", "Thriller"],
    language: "English • Hindi",
    certificate: "UA16+",
    rating: 9.0,
    votesCount: 64200,
    votesLabel: "64.2K Votes",
    totalReviewsLabel: "7.8K reviews",
    runtime: "2h 40m",
    year: 2026,
    releaseDate: "20 Nov, 2026",
    price: 320,
    status: "now_showing",
    format: "IMAX 2D • 2D",
    overview:
      "Set 24 years before Katniss Everdeen volunteered, a young Haymitch Abernathy from District 12 is reaped for the brutal 50th Hunger Games where twice as many tributes enter the arena.",
    poster_path: "attributes/posters/sunrise_reaping.jpg",
    banner_path: "attributes/banner/fall_2_banner.jpg",
    backdrop_path: "assets/images/cinema_friends_group_1789711657649.jpg",
    director: "Francis Lawrence",
    trailer_key: "j7jPnwE3GjA",
    cast: [
      { name: "Joseph Zada", character: "Haymitch Abernathy", photo: "" },
      {
        name: "Ralph Fiennes",
        character: "President Coriolanus Snow",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/ConclaveBFILFF101024_%2816_of_44%29_%2854062064271%29_%28cropped%29.jpg/330px-ConclaveBFILFF101024_%2816_of_44%29_%2854062064271%29_%28cropped%29.jpg"
      },
      {
        name: "Mckenna Grace",
        character: "Maysilee Donner",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/McKenna_Grace_at_WWD_Style_Awards_2026.jpg"
      },
      { name: "Whitney Peak", character: "Lenore Dove Baird", photo: "" }
    ],
    crew: [
      { name: "Francis Lawrence", role: "Director", photo: "" },
      { name: "Nina Jacobson", role: "Producer", photo: "" },
      { name: "Billy Ray", role: "Screenplay", photo: "" }
    ],
    reviewTags: [
      { tag: "#IntenseDrama", count: 2940 },
      { tag: "#GreatActing", count: 2410 },
      { tag: "#AwesomeStory", count: 2150 },
      { tag: "#IMAXExperience", count: 1680 }
    ],
    reviews: [
      { author: "Ananya Sen", rating: "9/10", headline: "#AwesomeStory #GreatActing", comment: "Heartbreaking backstory for Haymitch! Joseph Zada and Mckenna Grace nail every single emotional beat.", likes: 241, date: "1 Day ago" },
      { author: "Devansh Garg", rating: "9/10", headline: "#IMAXExperience #SuperDirection", comment: "The Second Quarter Quell arena looks stunning and menacing on IMAX. Ralph Fiennes is chilling as Snow.", likes: 167, date: "3 Days ago" },
      { author: "Priya Kapoor", rating: "8/10", headline: "#Gripping", comment: "Darker and sharper than the earlier entries. Keeps you hooked for all 160 minutes.", likes: 98, date: "4 Days ago" }
    ]
  },
  {
    id: 104,
    title: "Yeh Prem Mol Liya",
    tagline: "Some bonds are written in music and family.",
    category: "bollywood",
    genre: ["Drama", "Family", "Musical", "Romantic"],
    language: "Hindi",
    certificate: "UA13+",
    rating: 9.2,
    ratingScale: 10,
    ratingKind: "demo",
    votesCount: 48600,
    votesLabel: "48.6K Votes",
    totalReviewsLabel: "3.6K reviews",
    runtime: "2h 53m",
    year: 2026,
    releaseDate: "27 Nov, 2026",
    price: 280,
    status: "now_showing",
    format: "2D • DOLBY CINEMA 2D • ICE",
    overview:
      "They are ready to pay the price of love! From Sooraj R. Barjatya comes a heartwarming family-musical romance starring Ayushmann Khurrana as Prem and Sharvari as Purva.",
    poster_path: "attributes/posters/yeh_prem_mol_liya.jpg",
    banner_path: "attributes/banner/jeevan_bheema_yojana_banner.jpg",
    backdrop_path: "assets/images/hero_cinema_girl_1789711763078.jpg",
    director: "Sooraj R. Barjatya",
    trailer_key: "kQDd1AhGIHk",
    cast: [
      {
        name: "Ayushmann Khurrana",
        character: "Prem",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Ayushmann_Khurrana_promoting_Andhadhun.jpg"
      },
      {
        name: "Sharvari Wagh",
        character: "Purva",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Sharvari_Wagh_IMDb.png/330px-Sharvari_Wagh_IMDb.png"
      },
      { name: "Anupam Kher", character: "Raghuveer", photo: "" },
      { name: "Seema Pahwa", character: "Bua Ji", photo: "" },
      { name: "Saumya Tandon", character: "Jia", photo: "" }
    ],
    crew: [
      { name: "Sooraj R. Barjatya", role: "Director", photo: "" },
      { name: "Kamal Kumar Barjatya", role: "Producer", photo: "" },
      { name: "Himesh Reshammiya", role: "Musician, Singer", photo: "" }
    ],
    reviewTags: [
      { tag: "#GreatActing", count: 1551 },
      { tag: "#AwesomeStory", count: 1366 },
      { tag: "#SuperDirection", count: 1356 },
      { tag: "#Blockbuster", count: 1311 },
      { tag: "#WowMusic", count: 1094 }
    ],
    reviews: [
      { author: "Aayush", rating: "10/10", headline: "#SuperDirection #GreatActing #WowMusic", comment: "Very heart touching and emotional movie. Pure Rajshri warmth brought back to theatres with soulful songs.", likes: 93, date: "2 Days ago" },
      { author: "Himadri Tanaya", rating: "10/10", headline: "#SuperDirection #GreatActing #WowMusic", comment: "A beautiful celebration of simplicity, honesty, purity, goodness and the warmth of family traditions.", likes: 63, date: "3 Days ago" },
      { author: "Nikhil Bansal", rating: "9/10", headline: "#FamilyEntertainer #Blockbuster", comment: "Ayushmann and Sharvari share wonderful chemistry. Great weekend watch with parents.", likes: 48, date: "2 Days ago" }
    ]
  },
  {
    id: 105,
    title: "Carry On Jatta 4",
    tagline: "Double confusion, four times the laughter.",
    category: "regional",
    genre: ["Comedy", "Family"],
    language: "Punjabi",
    certificate: "UA13+",
    rating: 8.9,
    votesCount: 53200,
    votesLabel: "53.2K Votes",
    totalReviewsLabel: "6.4K reviews",
    runtime: "2h 25m",
    year: 2026,
    releaseDate: "16 Oct, 2026",
    price: 260,
    status: "now_showing",
    format: "2D",
    overview:
      "The Dhillon household returns in full comedic mayhem when Jass and Goldie spin an outrageous web of white lies to win over an eccentric future father-in-law in Chandigarh.",
    poster_path: "attributes/posters/carry_on_jatta_4.jpg",
    banner_path: "attributes/banner/singh_vs_kaur_2_banner.jpg",
    backdrop_path: "assets/images/cinema_friends_group_1789711657649.jpg",
    director: "Smeep Kang",
    trailer_key: "jW_nK65n8Wk",
    cast: [
      {
        name: "Gippy Grewal",
        character: "Jass Dhillon",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Gippy_Grewal_grace_the_premiere_of_Jatt_Nuu_Chudail_Takri_%28Cropped%29.jpg/330px-Gippy_Grewal_grace_the_premiere_of_Jatt_Nuu_Chudail_Takri_%28Cropped%29.jpg"
      },
      {
        name: "Sargun Mehta",
        character: "Meet",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Sargun_Mehta_at_Ravi_Dubey%27s_birthday%2C_2017_%28cropped%29.jpg/330px-Sargun_Mehta_at_Ravi_Dubey%27s_birthday%2C_2017_%28cropped%29.jpg"
      },
      { name: "Binnu Dhillon", character: "Goldie Dhillon", photo: "" },
      { name: "Gurpreet Ghuggi", character: "Advocate Dhillon", photo: "" }
    ],
    crew: [
      { name: "Smeep Kang", role: "Director", photo: "" },
      { name: "Gippy Grewal", role: "Producer", photo: "" },
      { name: "Naresh Kathooria", role: "Dialogues", photo: "" }
    ],
    reviewTags: [
      { tag: "#LaughRiot", count: 2450 },
      { tag: "#FamilyComedy", count: 1890 },
      { tag: "#FullPaisaVasool", count: 1620 },
      { tag: "#GreatActing", count: 1210 }
    ],
    reviews: [
      { author: "Harpreet Singh", rating: "9/10", headline: "#LaughRiot #FullPaisaVasool", comment: "Chandigarh theatre was roaring with laughter nonstop! Binnu Dhillon and Gippy's timing is unmatched.", likes: 174, date: "2 Days ago" },
      { author: "Simran Kaur", rating: "9/10", headline: "#FamilyComedy", comment: "Classic Carry On madness with even funnier punchlines from Advocate Dhillon.", likes: 112, date: "4 Days ago" }
    ]
  },
  {
    id: 106,
    title: "Godzilla Minus Zero",
    tagline: "When survival itself is tested.",
    category: "hollywood",
    genre: ["Action", "Sci-Fi", "Thriller"],
    language: "Japanese • English • Hindi",
    certificate: "UA13+",
    rating: 9.0,
    votesCount: 41800,
    votesLabel: "41.8K Votes",
    totalReviewsLabel: "4.9K reviews",
    runtime: "2h 18m",
    year: 2026,
    releaseDate: "20 Nov, 2026",
    price: 310,
    status: "now_showing",
    format: "IMAX 2D • 4DX • 2D",
    overview:
      "Set in 1949 postwar Japan, Koichi Shikishima and biologist Kanji Murakami confront an unprecedented oceanic threat as Godzilla resurfaces stronger and deadlier than before.",
    poster_path: "attributes/posters/godzilla_minus_zero.jpg",
    banner_path: "attributes/banner/resident_evil_banner.jpg",
    backdrop_path: "assets/images/luxury_red_cinema_seats_1789711598902.jpg",
    director: "Takashi Yamazaki",
    trailer_key: "mNd1gb19A-c",
    cast: [
      {
        name: "Ryunosuke Kamiki",
        character: "Koichi Shikishima",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Ryunosuke_Kamiki_at_Tokyo_FilmEx_2020_(cropped).jpg"
      },
      {
        name: "Minami Hamabe",
        character: "Noriko Shikishima",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Minami_Hamabe_at_NYFF_2026_04_%28cropped%29.jpg/330px-Minami_Hamabe_at_NYFF_2026_04_%28cropped%29.jpg"
      },
      { name: "Hidetaka Yoshioka", character: "Kenji Noda", photo: "" },
      { name: "Sakura Ando", character: "Sumiko Ota", photo: "" }
    ],
    crew: [
      { name: "Takashi Yamazaki", role: "Director & VFX", photo: "" },
      { name: "Naoki Sato", role: "Music Composer", photo: "" }
    ],
    reviewTags: [
      { tag: "#MonsterMasterpiece", count: 1840 },
      { tag: "#IMAXExperience", count: 1620 },
      { tag: "#TerrifyingScale", count: 1290 }
    ],
    reviews: [
      { author: "Vikramaditya", rating: "10/10", headline: "#IMAXExperience #MonsterMasterpiece", comment: "The sound design when Godzilla charges its atomic breath shakes the entire auditorium!", likes: 158, date: "1 Day ago" },
      { author: "Tanya Joshi", rating: "9/10", headline: "#EmotionalStory", comment: "Both deeply human and genuinely terrifying. Takashi Yamazaki tops Minus One.", likes: 91, date: "3 Days ago" }
    ]
  },
  {
    id: 107,
    title: "The Cat in the Hat",
    tagline: "Mischief has never worn a taller hat.",
    category: "hollywood",
    genre: ["Animation", "Comedy", "Family", "Fantasy"],
    language: "English • Hindi",
    certificate: "U",
    rating: 8.4,
    votesCount: 34100,
    votesLabel: "34.1K Votes",
    totalReviewsLabel: "2.9K reviews",
    runtime: "1h 36m",
    year: 2026,
    releaseDate: "6 Nov, 2026",
    price: 250,
    status: "now_showing",
    format: "3D • 2D",
    overview:
      "Assigned by the Institute for the Institution of Imagination and Inspiration to cheer up two kids struggling with a move, the chaotic Cat goes wildly off-script in dazzling animated colour.",
    poster_path: "attributes/posters/cat_in_the_hat.png",
    banner_path: "attributes/banner/paw_patrol_banner.jpg",
    backdrop_path: "assets/images/hero_cinema_girl_1789711763078.jpg",
    director: "Alessandro Carloni & Erica Rivinoja",
    trailer_key: "j7jPnwE3GjA",
    cast: [
      {
        name: "Bill Hader",
        character: "The Cat in the Hat (Voice)",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Bill_Hader_%2829419489470%29_%28cropped%29.jpg/330px-Bill_Hader_%2829419489470%29_%28cropped%29.jpg"
      },
      {
        name: "Xochitl Gomez",
        character: "Gabby (Voice)",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Xochitl_Gomez_(2022).jpg"
      },
      { name: "Quinta Brunson", character: "Sherrie (Voice)", photo: "" },
      { name: "Giancarlo Esposito", character: "Mr. Hoogeboom (Voice)", photo: "" }
    ],
    crew: [
      { name: "Alessandro Carloni", role: "Co-Director", photo: "" },
      { name: "Erica Rivinoja", role: "Co-Director", photo: "" }
    ],
    reviewTags: [
      { tag: "#KidsFavorite", count: 1410 },
      { tag: "#ColorfulAnimation", count: 1120 },
      { tag: "#FunForFamily", count: 980 }
    ],
    reviews: [
      { author: "Ritu Malhotra", rating: "9/10", headline: "#FunForFamily #KidsFavorite", comment: "Took my nieces to PVR Elante and everyone laughed the entire 96 minutes. Vibrant animation!", likes: 74, date: "3 Days ago" },
      { author: "Karan Ahuja", rating: "8/10", headline: "#Hilarious", comment: "Bill Hader's voice acting brings the Cat to life effortlessly.", likes: 52, date: "6 Days ago" }
    ]
  },
  {
    id: 108,
    title: "Hexed",
    tagline: "Magic runs in the family.",
    category: "hollywood",
    genre: ["Adventure", "Animation", "Comedy", "Family", "Fantasy"],
    language: "English • Hindi",
    certificate: "UA13+",
    rating: 8.8,
    votesCount: 31400,
    votesLabel: "31.4K Votes",
    totalReviewsLabel: "3.1K reviews",
    runtime: "1h 43m",
    year: 2026,
    releaseDate: "25 Nov, 2026",
    price: 280,
    status: "now_showing",
    format: "3D • 4DX 3D • 2D",
    overview:
      "Disney Animation's enchanting tale of Billie Doe and her mother Alice, whose awkward lives turn upside down when hidden magical abilities propel them into an unseen supernatural realm.",
    poster_path: "attributes/posters/hexed.jpg",
    banner_path: "attributes/banner/practical_magic_2_banner.jpg",
    backdrop_path: "assets/images/hero_cinema_girl_1789711763078.jpg",
    director: "Jason Hand & Fawn Veerasunthorn",
    trailer_key: "VobMTUWe-0s",
    cast: [
      {
        name: "Hailee Steinfeld",
        character: "Billie Doe (Voice)",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Hailee_Steinfeld_by_Gage_Skidmore.jpg/330px-Hailee_Steinfeld_by_Gage_Skidmore.jpg"
      },
      {
        name: "Rashida Jones",
        character: "Alice Doe (Voice)",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Rashida_Jones_2017_%28cropped%29.jpg/330px-Rashida_Jones_2017_%28cropped%29.jpg"
      },
      {
        name: "Jodie Foster",
        character: "Queen Celeste (Voice)",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Jodie_Foster_Taxi_Driver_Tribeca_Festival_2026-20_%28cropped%29.jpg/330px-Jodie_Foster_Taxi_Driver_Tribeca_Festival_2026-20_%28cropped%29.jpg"
      },
      { name: "Walton Goggins", character: "Beef Roger Crummchuk (Voice)", photo: "" }
    ],
    crew: [
      { name: "Jason Hand", role: "Co-Director", photo: "" },
      { name: "Fawn Veerasunthorn", role: "Co-Director", photo: "" }
    ],
    reviewTags: [
      { tag: "#Magical", count: 1320 },
      { tag: "#AwesomeStory", count: 1180 },
      { tag: "#4DXFun", count: 840 }
    ],
    reviews: [
      { author: "Shruti Mehta", rating: "9/10", headline: "#Magical #AwesomeStory", comment: "Hailee Steinfeld and Rashida Jones's mother-daughter banter makes Hexed sparkle with heart.", likes: 89, date: "1 Day ago" },
      { author: "Arjun Oberoi", rating: "9/10", headline: "#4DXFun", comment: "Gorgeous spell-casting sequences in 3D. Kids and adults both loved it!", likes: 61, date: "2 Days ago" }
    ]
  },
  {
    id: 109,
    title: "Ebenezer: A Christmas Carol",
    tagline: "Three spirits. One night to save a soul.",
    category: "hollywood",
    genre: ["Drama", "Fantasy", "Horror"],
    language: "English • Hindi",
    certificate: "UA16+",
    rating: 8.5,
    votesCount: 27900,
    votesLabel: "27.9K Votes",
    totalReviewsLabel: "2.4K reviews",
    runtime: "2h 04m",
    year: 2026,
    releaseDate: "20 Nov, 2026",
    price: 290,
    status: "now_showing",
    format: "IMAX 2D • 2D",
    overview:
      "Ti West delivers a chilling gothic reimagining of Charles Dickens' classic as cold-hearted London moneylender Ebenezer Scrooge confronts haunting visions of his past, present, and impending doom.",
    poster_path: "attributes/posters/ebenezer.jpg",
    banner_path: "attributes/banner/last_man_in_tower_banner.jpg",
    backdrop_path: "assets/images/luxury_red_cinema_seats_1789711598902.jpg",
    director: "Ti West",
    trailer_key: "q_rQBuliB9E",
    cast: [
      {
        name: "Johnny Depp",
        character: "Ebenezer Scrooge",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Johnny_Depp_2020.jpg/330px-Johnny_Depp_2020.jpg"
      },
      {
        name: "Rupert Grint",
        character: "Bob Cratchit",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Rupert_Grint_at_Berlin_Film_Festival_2026%2C_%28P1230675%29_%28cropped2%29.jpg/330px-Rupert_Grint_at_Berlin_Film_Festival_2026%2C_%28P1230675%29_%28cropped2%29.jpg"
      },
      {
        name: "Ian McKellen",
        character: "Jacob Marley",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Sir_Ian_McKellen_by_Gage_Skidmore.jpg"
      },
      { name: "Sam Claflin", character: "Fred", photo: "" }
    ],
    crew: [
      { name: "Ti West", role: "Director", photo: "" },
      { name: "Nathaniel Halpern", role: "Writer", photo: "" }
    ],
    reviewTags: [
      { tag: "#GothicVisuals", count: 1090 },
      { tag: "#GreatActing", count: 950 },
      { tag: "#Haunting", count: 710 }
    ],
    reviews: [
      { author: "Ishaan Gill", rating: "9/10", headline: "#GothicVisuals #GreatActing", comment: "Johnny Depp disappears completely into Scrooge, and Ian McKellen's Marley is unforgettable.", likes: 67, date: "2 Days ago" },
      { author: "Divya Sood", rating: "8/10", headline: "#Atmospheric", comment: "Victorian London looks moody and eerie in the best possible way.", likes: 41, date: "5 Days ago" }
    ]
  },
  {
    id: 110,
    title: "Gunmaaster G9",
    tagline: "One rogue agent against a ruthless cartel.",
    category: "bollywood",
    genre: ["Action", "Crime", "Thriller"],
    language: "Hindi",
    certificate: "UA16+",
    rating: 8.3,
    ratingScale: 10,
    ratingKind: "demo",
    votesCount: 22700,
    votesLabel: "22.7K Votes",
    totalReviewsLabel: "2.1K reviews",
    runtime: "2h 22m",
    year: 2026,
    releaseDate: "27 Nov, 2026",
    price: 270,
    status: "now_showing",
    format: "4DX • 2D",
    overview:
      "Undercover operative Agent Eshwar goes off the grid to rescue his family from gangster Desu Rathi while outrunning an unforgiving task force.",
    poster_path: "attributes/posters/gunmaaster_g9.jpg",
    banner_path: "attributes/banner/haiwaan_banner.jpg",
    backdrop_path: "assets/images/cinema_friends_group_1789711657649.jpg",
    director: "Aditya Datt",
    trailer_key: "Bm5S7ZKk6K8",
    cast: [
      {
        name: "Emraan Hashmi",
        character: "Agent Eshwar (G9)",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Emraan_Filmfare_Magazine_Launch.jpg/330px-Emraan_Filmfare_Magazine_Launch.jpg"
      },
      {
        name: "Genelia Deshmukh",
        character: "Aarti",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Genelia_at_HDIL_India_Couture_Week.jpg/330px-Genelia_at_HDIL_India_Couture_Week.jpg"
      },
      {
        name: "Aparshakti Khurana",
        character: "Desu Rathi",
        photo: "https://upload.wikimedia.org/wikipedia/commons/7/7f/Aparshakti_Khurana_at_Zee_Cine_Awards_2024.jpg"
      },
      { name: "Abhishek Singh", character: "IPS Satyajeet Rana", photo: "" }
    ],
    crew: [
      { name: "Aditya Datt", role: "Director", photo: "" },
      { name: "Deepak Mukut", role: "Producer", photo: "" }
    ],
    reviewTags: [
      { tag: "#HighOctaneAction", count: 890 },
      { tag: "#MassEntertainer", count: 740 },
      { tag: "#WowMusic", count: 610 }
    ],
    reviews: [
      { author: "Sahil Sharma", rating: "8/10", headline: "#HighOctaneAction", comment: "Emraan Hashmi in rugged action avatar and Aparshakti as a menacing villain stole the show.", likes: 55, date: "1 Day ago" },
      { author: "Raghav Tandon", rating: "8/10", headline: "#MassEntertainer", comment: "Fast-paced chases and punchy dialogue — fun evening theatre watch.", likes: 38, date: "2 Days ago" }
    ]
  },
  {
    id: 111,
    title: "Sanjog",
    tagline: "One secret wedding. Total family chaos.",
    category: "regional",
    genre: ["Comedy", "Family", "Romantic"],
    language: "Punjabi",
    certificate: "UA13+",
    rating: 8.6,
    votesCount: 19300,
    votesLabel: "19.3K Votes",
    totalReviewsLabel: "1.8K reviews",
    runtime: "2h 06m",
    year: 2026,
    releaseDate: "20 Nov, 2026",
    price: 240,
    status: "now_showing",
    format: "2D",
    overview:
      "To dodge endless matchmaking pressure in Chandigarh, carefree Harman fakes a secret marriage — setting off a hilarious collision of Punjabi relatives and unexpected romance with Seerat.",
    poster_path: "attributes/posters/sanjog.jpg",
    banner_path: "attributes/banner/mitti_de_putt_banner.jpg",
    backdrop_path: "assets/images/cinema_friends_group_1789711657649.jpg",
    director: "Harish Gargi",
    trailer_key: "f2R_8gB40nU",
    cast: [
      {
        name: "Jassie Gill",
        character: "Harman",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Jassie_Gill.jpg/330px-Jassie_Gill.jpg"
      },
      {
        name: "Neha Sharma",
        character: "Seerat",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Neha_Sharma_snapped_in_Bandra_%28cropped%29.jpg/330px-Neha_Sharma_snapped_in_Bandra_%28cropped%29.jpg"
      },
      { name: "Karamjit Anmol", character: "Chacha Ji", photo: "" },
      { name: "Nirmal Rishi", character: "Bebe", photo: "" }
    ],
    crew: [
      { name: "Harish Gargi", role: "Director", photo: "" },
      { name: "Happy Raikoti", role: "Lyrics", photo: "" }
    ],
    reviewTags: [
      { tag: "#CuteRomCom", count: 780 },
      { tag: "#PunjabiHit", count: 690 },
      { tag: "#WowMusic", count: 540 }
    ],
    reviews: [
      { author: "Jasleen Kaur", rating: "9/10", headline: "#CuteRomCom #WowMusic", comment: "Jassie Gill and Neha Sharma look adorable together! Songs stay in your head long after leaving Sector 17.", likes: 62, date: "2 Days ago" },
      { author: "Maninder Brar", rating: "8/10", headline: "#FamilyWatch", comment: "Clean humor with Karamjit Anmol & Nirmal Rishi bringing genuine Punjabi warmth.", likes: 44, date: "5 Days ago" }
    ]
  },
  {
    id: 112,
    title: "Party Animals",
    tagline: "One night in Mumbai. Everything goes off-plan.",
    category: "bollywood",
    genre: ["Comedy", "Drama"],
    language: "Hindi",
    certificate: "UA16+",
    rating: 8.2,
    votesCount: 16500,
    votesLabel: "16.5K Votes",
    totalReviewsLabel: "1.4K reviews",
    runtime: "2h 13m",
    year: 2026,
    releaseDate: "20 Nov, 2026",
    price: 250,
    status: "now_showing",
    format: "2D",
    overview:
      "Childhood friends reunite on New Year's Eve in Mumbai for one unforgettable night, only for wild misunderstandings and chaotic side quests to put their bond to the test.",
    poster_path: "attributes/posters/party_animals.jpg",
    banner_path: "attributes/banner/vibe_banner.jpg",
    backdrop_path: "assets/images/hero_cinema_girl_1789711763078.jpg",
    director: "Ravi Chhabriya",
    trailer_key: "meknZizkusk",
    cast: [
      { name: "Viraj Ghelani", character: "Mann Patel", photo: "" },
      { name: "Arjun Tanwar", character: "Armaan", photo: "" },
      { name: "Pragati Nagpal", character: "Rhea", photo: "" },
      { name: "Jaanyaa Joshi", character: "Tara", photo: "" }
    ],
    crew: [
      { name: "Ravi Chhabriya", role: "Director", photo: "" }
    ],
    reviewTags: [
      { tag: "#YouthComedy", count: 630 },
      { tag: "#FriendshipGoals", count: 520 }
    ],
    reviews: [
      { author: "Kabir Malhotra", rating: "8/10", headline: "#YouthComedy #FriendshipGoals", comment: "Relatable chaotic friend-group vibe. Viraj Ghelani is effortlessly hilarious as Mann.", likes: 39, date: "3 Days ago" },
      { author: "Zoya Khan", rating: "8/10", headline: "#FunWatch", comment: "Lighthearted Mumbai buddy comedy — perfect with college friends.", likes: 28, date: "6 Days ago" }
    ]
  },
  {
    id: 113,
    title: "Avengers Endgame: Encore",
    tagline: "Part of the journey is the end. Relive the epic.",
    category: "hollywood",
    genre: ["Action", "Sci-Fi", "Adventure"],
    language: "English • Hindi • Tamil • Telugu",
    certificate: "UA13+",
    rating: 9.3,
    votesCount: 95400,
    votesLabel: "95.4K Votes",
    totalReviewsLabel: "24.6K reviews",
    runtime: "3h 05m",
    year: 2026,
    releaseDate: "Special Screening",
    price: 350,
    status: "now_showing",
    format: "IMAX 3D • 4DX 3D",
    overview:
      "Special Laser IMAX & 4DX re-release featuring remastered visuals, expanded IMAX aspect ratio, and exclusive bonus post-credit footage.",
    poster_path: "attributes/posters/avengers_endgame_encore.jpg",
    banner_path: "attributes/banner/avengers_endgame_encore_banner.jpg",
    backdrop_path: "assets/images/luxury_red_cinema_seats_1789711598902.jpg",
    director: "Anthony & Joe Russo",
    trailer_key: "TcMBFSGVi1c",
    cast: [
      {
        name: "Robert Downey Jr.",
        character: "Tony Stark / Iron Man",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/RobertDowneyJr-byPhilipRomano7_%28cropped%29.jpg/500px-RobertDowneyJr-byPhilipRomano7_%28cropped%29.jpg"
      },
      {
        name: "Chris Evans",
        character: "Steve Rogers / Captain America",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Chris_evans.jpg"
      },
      {
        name: "Chris Hemsworth",
        character: "Thor",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Chris_Hemsworth_-_Crime_101.jpg/500px-Chris_Hemsworth_-_Crime_101.jpg"
      },
      {
        name: "Mark Ruffalo",
        character: "Bruce Banner / Hulk",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Mark_Ruffalo_%2836201774756%29_%28cropped%29.jpg/500px-Mark_Ruffalo_%2836201774756%29_%28cropped%29.jpg"
      }
    ],
    crew: [
      { name: "Anthony Russo", role: "Co-Director", photo: "" },
      { name: "Joe Russo", role: "Co-Director", photo: "" },
      { name: "Alan Silvestri", role: "Music", photo: "" }
    ],
    reviewTags: [
      { tag: "#AvengersAssemble", count: 8420 },
      { tag: "#IMAX3D", count: 6150 },
      { tag: "#TimelessClassic", count: 5230 }
    ],
    reviews: [
      { author: "Pranav Verma", rating: "10/10", headline: "#AvengersAssemble #IMAX3D", comment: "Still triggers stadium-level cheers during the Portals scene! Pure nostalgia in Laser IMAX.", likes: 512, date: "1 Day ago" },
      { author: "Riya Dogra", rating: "10/10", headline: "#LoveYou3000", comment: "Seeing Endgame back on the biggest screen in town reminded us why cinema is magic.", likes: 304, date: "3 Days ago" }
    ]
  },
  {
    id: 114,
    title: "Mirzapur: The Movie",
    tagline: "The battle for the throne reaches the big screen.",
    category: "bollywood",
    genre: ["Crime", "Action", "Drama"],
    language: "Hindi",
    certificate: "A",
    rating: 8.9,
    votesCount: 84200,
    votesLabel: "84.2K Likes",
    totalReviewsLabel: "Expected Release",
    runtime: "3h 17m",
    year: 2026,
    releaseDate: "Dec 2026",
    price: 320,
    status: "coming_soon",
    format: "IMAX 2D • 2D",
    overview:
      "Akhandanand Tripathi 'Kaleen Bhaiya' collides with Guddu Pandit and Munna Bhaiya in a theatrical battle for supremacy.",
    poster_path: "attributes/posters/mirzapur.jpg",
    banner_path: "attributes/banner/mirzapur_banner.jpg",
    backdrop_path: "assets/images/luxury_red_cinema_seats_1789711598902.jpg",
    director: "Gurmmeet Singh",
    trailer_key: "Zk-OqRnfaOM",
    cast: [
      {
        name: "Pankaj Tripathi",
        character: "Akhandanand Tripathi (Kaleen Bhaiya)",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Pankaj_Tripathi.jpg"
      },
      {
        name: "Ali Fazal",
        character: "Govind 'Guddu' Pandit",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Ali_Fazal.jpg"
      },
      {
        name: "Divyenndu",
        character: "Phoolchand 'Munna' Tripathi",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Divyendu_Sharma_at_the_premiere_of_Kill_cropped.jpg"
      },
      {
        name: "Rasika Dugal",
        character: "Beena Tripathi",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Rasika_Dugal_at_Grazia_Young_Fashion_Awards_2024.jpg/500px-Rasika_Dugal_at_Grazia_Young_Fashion_Awards_2024.jpg"
      }
    ],
    crew: [
      { name: "Gurmmeet Singh", role: "Director", photo: "" },
      { name: "Puneet Krishna", role: "Writer", photo: "" }
    ],
    reviewTags: [
      { tag: "#MostAwaited", count: 3820 },
      { tag: "#Bhaukaal", count: 2910 }
    ],
    reviews: [
      { author: "Yuvraj Thakur", rating: "9/10", headline: "#MostAwaited #Bhaukaal", comment: "Cannot wait to watch Kaleen Bhaiya and Munna Bhaiya back together in theatres!", likes: 184, date: "2 Days ago" }
    ]
  },
  {
    id: 115,
    title: "Spider-Man: Brand New Day",
    tagline: "A new era begins for the web-slinger.",
    category: "hollywood",
    genre: ["Action", "Sci-Fi", "Adventure"],
    language: "English • Hindi • Tamil • Telugu",
    certificate: "UA13+",
    rating: 8.9,
    votesCount: 112000,
    votesLabel: "112.0K Likes",
    totalReviewsLabel: "Expected Release",
    runtime: "2h 30m",
    year: 2026,
    releaseDate: "Dec 2026",
    price: 320,
    status: "coming_soon",
    format: "IMAX 3D • 4DX 3D",
    overview:
      "Peter Parker builds a brand new life in New York while confronting dangerous street cartels and a mysterious vigilante force.",
    poster_path: "attributes/posters/spiderman.jpg",
    banner_path: "attributes/banner/spiderman_banner.jpg",
    backdrop_path: "assets/images/cinema_friends_group_1789711657649.jpg",
    director: "Destin Daniel Cretton",
    trailer_key: "Way9Dexny3w",
    cast: [
      {
        name: "Tom Holland",
        character: "Peter Parker / Spider-Man",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/TomHolland-byPhilipRomano.jpg"
      },
      {
        name: "Zendaya",
        character: "MJ",
        photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Zendaya-byPhilipRomano.jpg/500px-Zendaya-byPhilipRomano.jpg"
      },
      {
        name: "Sadie Sink",
        character: "Felicia Hardy / Black Cat",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Sadie_Sink_(35409065363).jpg"
      },
      {
        name: "Jon Bernthal",
        character: "Frank Castle / Punisher",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Jon_Bernthal.jpg"
      }
    ],
    crew: [
      { name: "Destin Daniel Cretton", role: "Director", photo: "" },
      { name: "Amy Pascal", role: "Producer", photo: "" }
    ],
    reviewTags: [
      { tag: "#MarvelHype", count: 4410 },
      { tag: "#IMAX3D", count: 3120 }
    ],
    reviews: [
      { author: "Aditya Rana", rating: "10/10", headline: "#MarvelHype", comment: "Spider-Man + Punisher in NYC street-level action is everything fans have been asking for!", likes: 220, date: "1 Day ago" }
    ]
  },
  {
    id: 116,
    title: "Sardar 2",
    tagline: "The master spy returns.",
    category: "regional",
    genre: ["Action", "Thriller", "Spy"],
    language: "Tamil • Hindi • Telugu",
    certificate: "UA16+",
    rating: 8.7,
    votesCount: 58300,
    votesLabel: "58.3K Likes",
    totalReviewsLabel: "Expected Release",
    runtime: "2h 32m",
    year: 2026,
    releaseDate: "Jan 2027",
    price: 290,
    status: "coming_soon",
    format: "IMAX 2D • 2D",
    overview:
      "Veteran intelligence legend Chandra Bose (Sardar) emerges from deep cover to dismantle an international bio-threat network.",
    poster_path: "attributes/posters/sardar_2.jpg",
    banner_path: "attributes/banner/sardar_2_banner.jpg",
    backdrop_path: "assets/images/cinema_friends_group_1789711657649.jpg",
    director: "P. S. Mithran",
    trailer_key: "kv138wN1h4A",
    cast: [
      {
        name: "Karthi",
        character: "Chandra Bose (Sardar) / Inspector Vijay",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Karthi.jpg"
      },
      { name: "SJ Suryah", character: "Agent Devaraj", photo: "" },
      {
        name: "Malavika Mohanan",
        character: "Anitha",
        photo: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Malavika_Mohanan.jpg"
      }
    ],
    crew: [
      { name: "P. S. Mithran", role: "Director", photo: "" },
      { name: "Yuvan Shankar Raja", role: "Music", photo: "" }
    ],
    reviewTags: [
      { tag: "#SpyThriller", count: 1620 },
      { tag: "#KarthiInAction", count: 1410 }
    ],
    reviews: [
      { author: "Karthik Subramanian", rating: "9/10", headline: "#SpyThriller", comment: "Sardar 1 was a gripping espionage hit — excited to watch Karthi vs SJ Suryah!", likes: 132, date: "4 Days ago" }
    ]
  }
];

const BOOKABLE_SHOW_STATUSES = new Set(['AVAILABLE', 'FILLING_FAST']);
const MOVIE_RATING_FALLBACKS = {
  101: 9.4,
  106: 9.0,
};
const DEMO_RATINGS = {
  104: {
    value: 9.2,
    scale: 10,
  },
  110: {
    value: 8.3,
    scale: 10,
  },
};
const EXCLUDED_MOVIE_IDS = new Set([102, 112, 113, 117]);
const COMING_SOON_MOVIE_IDS = new Set([114, 115]);
const NOW_SHOWING_MOVIE_IDS = new Set([116, 118, 119]);
const VERIFIED_MOVIE_ARTWORK = {
  105: {
    poster_path: 'https://image.tmdb.org/t/p/w500/bKa9qAg71Kkjz0tOT1gxSAX9Nfv.jpg',
    backdrop_path: 'https://img.youtube.com/vi/fsDBAr42UUg/maxresdefault.jpg',
  },
  108: {
    poster_path: 'https://image.tmdb.org/t/p/w500/yykeYKbDBM9eUMJUucaaDo2mi1p.jpg',
    backdrop_path: 'https://image.tmdb.org/t/p/w1280/wdjW11Tp4w9EfDBxbjyBJvDVHDA.jpg',
  },
  111: {
    poster_path: 'https://image.tmdb.org/t/p/w500/fUO6A4uthiSDNgsG1OK2MF3Rn90.jpg',
    backdrop_path: 'https://img.youtube.com/vi/Xzn_71fpTS8/maxresdefault.jpg',
  },
};
const VERIFIED_MOVIE_METADATA = {};
const VERIFIED_MOVIE_TRAILERS = {
  105: 'fsDBAr42UUg',
  108: 'KXO21xZdUaM',
  111: 'Xzn_71fpTS8',
  116: 'fA8-gXDoAk8',
  118: 'R3AzRsIqxb0',
  119: 'RpjvbsqyUUQ',
};

function getDateKey(value) {
  if (!value) return null;

  const isoDate = String(value).match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoDate) return isoDate[1];

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return null;

  return [
    parsedDate.getFullYear(),
    String(parsedDate.getMonth() + 1).padStart(2, '0'),
    String(parsedDate.getDate()).padStart(2, '0'),
  ].join('-');
}

function getTodayKey() {
  const today = new Date();
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');
}

export function formatMovieReleaseDate(value) {
  const dateKey = getDateKey(value);
  if (!dateKey) return value || '';

  const [year, month, day] = dateKey.split('-').map(Number);
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

export function formatMovieRating(movie) {
  if (movie?.rating === null || movie?.rating === undefined || movie.rating === '') {
    return '';
  }

  const rating = Number(movie.rating);
  const scale = Number(movie.ratingScale) || 10;
  if (!Number.isFinite(rating)) return '';

  return `${scale === 5 ? rating.toFixed(1) : movie.rating}/${scale}`;
}

export function getMovieRatingSortValue(movie) {
  const rating = Number(movie?.rating);
  const scale = Number(movie?.ratingScale) || 10;
  return Number.isFinite(rating) && scale > 0 ? (rating * 10) / scale : 0;
}

export function getMovieBannerPath(movie) {
  if (movie?.backdrop_path) return movie.backdrop_path;

  const poster = movie?.poster_path?.trim();
  return /^https?:\/\//i.test(poster) ? poster : '';
}

function getDuplicateBackdropPaths(movies) {
  const counts = new Map();
  movies.forEach((movie) => {
    const path = movie.backdrop_path?.trim();
    if (path) counts.set(path, (counts.get(path) || 0) + 1);
  });

  return new Set(
    [...counts.entries()]
      .filter(([, count]) => count > 1)
      .map(([path]) => path)
  );
}

function normalizeMovie(movie, shows, today, duplicateBackdropPaths) {
  const movieId = Number(movie.id);
  const verifiedArtwork = VERIFIED_MOVIE_ARTWORK[movieId];
  const verifiedMetadata = VERIFIED_MOVIE_METADATA[movieId];
  const existingMovie = MOVIE_CATALOG.find((item) => Number(item.id) === movieId);
  const sourceMovie = verifiedMetadata
    ? { ...existingMovie, ...movie, ...verifiedMetadata }
    : existingMovie
      ? { ...existingMovie, ...movie }
      : movie;
  const hasVerifiedTrailer = Object.prototype.hasOwnProperty.call(
    VERIFIED_MOVIE_TRAILERS,
    movieId
  );
  const releaseDate = getDateKey(sourceMovie.releaseDate);
  const movieStatus = String(sourceMovie.status || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  const hasBookableShow = shows.some(
    (show) =>
      Number(show.movieId) === movieId &&
      getDateKey(show.showDate) >= today &&
      BOOKABLE_SHOW_STATUSES.has(String(show.status || '').toUpperCase())
  );

  const status =
    COMING_SOON_MOVIE_IDS.has(movieId)
      ? 'coming_soon'
      : NOW_SHOWING_MOVIE_IDS.has(movieId)
        ? 'now_showing'
        : movieStatus === 'now_showing' ||
          String(existingMovie?.status || '').toLowerCase() === 'now_showing' ||
          hasBookableShow
        ? 'now_showing'
        : 'unavailable';
  const isNowShowingPresentation = status === 'now_showing';
  const hasMovieRating =
    sourceMovie.rating !== null &&
    sourceMovie.rating !== undefined &&
    sourceMovie.rating !== '';
  const demoRating = DEMO_RATINGS[movieId];
  const fallbackRating =
    isNowShowingPresentation && !hasMovieRating
      ? MOVIE_RATING_FALLBACKS[movieId]
      : undefined;
  const backdrop = (
    verifiedArtwork?.backdrop_path || sourceMovie.backdrop_path
  )?.trim();
  const hasMovieSpecificBackdrop =
    backdrop &&
    (/^https?:\/\//i.test(backdrop) || backdrop.startsWith('/uploads/')) &&
    !duplicateBackdropPaths.has(backdrop);

  return {
    ...sourceMovie,
    poster_path: verifiedArtwork?.poster_path || sourceMovie.poster_path,
    rating: hasMovieRating
      ? sourceMovie.rating
      : demoRating?.value ?? fallbackRating,
    ratingScale: hasMovieRating
      ? sourceMovie.ratingScale || 10
      : demoRating?.scale || 10,
    ratingKind: hasMovieRating ? sourceMovie.ratingKind : demoRating ? 'demo' : undefined,
    trailer_key: hasVerifiedTrailer
      ? VERIFIED_MOVIE_TRAILERS[movieId]
      : sourceMovie.trailer_key,
    status,
    bookingUnavailable: false,
    backdrop_path: hasMovieSpecificBackdrop ? backdrop : null,
  };
}

function normalizeCatalog(movies, shows, today = getTodayKey()) {
  const duplicateBackdropPaths = getDuplicateBackdropPaths(movies);
  const normalizedMovies = movies.map((movie) =>
    normalizeMovie(movie, shows, today, duplicateBackdropPaths)
  );
  return normalizedMovies.filter(
    (movie) =>
      !EXCLUDED_MOVIE_IDS.has(Number(movie.id)) &&
      (movie.status === 'now_showing' || movie.status === 'coming_soon')
  );
}

function requireMovieList(movies) {
  if (!Array.isArray(movies)) {
    throw new Error('The movie catalogue response is invalid.');
  }
  return movies;
}

function requireShowList(shows) {
  if (!Array.isArray(shows)) {
    throw new Error('The show availability response is invalid.');
  }
  return shows;
}

class MovieService {
  static async getAllMovies() {
    const [movies, shows] = await Promise.all([
      apiRequest('/api/v1/movies?sort=rating-desc'),
      apiRequest('/api/v1/shows'),
    ]);

    return normalizeCatalog(
      requireMovieList(movies),
      requireShowList(shows)
    );
  }

  static getPopularMovies() {
    return this.getAllMovies();
  }

  static async getNowShowing() {
    return (await this.getAllMovies()).filter((movie) => movie.status === 'now_showing');
  }

  static async getComingSoon() {
    return (await this.getAllMovies()).filter((movie) => movie.status === 'coming_soon');
  }

  static async getMoviesByCategory(category) {
    const movies = await this.getAllMovies();
    if (!category || category === 'all') return movies;
    return movies.filter((movie) => movie.category === category);
  }

  static async getMoviePageData(id) {
    const movieId = String(id || '').trim();
    if (!/^\d+$/.test(movieId)) {
      throw new Error('A valid movie ID is required.');
    }

    const [catalogMovies, shows, movie] = await Promise.all([
      apiRequest('/api/v1/movies?sort=rating-desc'),
      apiRequest('/api/v1/shows'),
      apiRequest(`/api/v1/movies/${encodeURIComponent(movieId)}`),
    ]);
    const movies = requireMovieList(catalogMovies);
    const availableShows = requireShowList(shows);
    const today = getTodayKey();
    const duplicateBackdropPaths = getDuplicateBackdropPaths(movies);

    return {
      movie: normalizeMovie(movie, availableShows, today, duplicateBackdropPaths),
      movies: normalizeCatalog(movies, availableShows, today),
    };
  }

  static async getMovieById(id) {
    return (await this.getMoviePageData(id)).movie;
  }
}

window.MOVIE_CATALOG = MOVIE_CATALOG;
window.MovieService = MovieService;

export const MOVIES_DATA = MOVIE_CATALOG.filter(
  (movie) => !EXCLUDED_MOVIE_IDS.has(Number(movie.id))
);
export { MOVIE_CATALOG, MovieService };
export default MOVIES_DATA;
