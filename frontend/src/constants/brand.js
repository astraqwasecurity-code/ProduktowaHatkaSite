// Brand constants for Продуктова Хатка
export const BRAND = {
  name: "Продуктова Хатка",
  tagline: "Свіжі продукти. Домашній затишок.",
  logo: "/assets/brand-logo.png",
  hotline: "+380958670435",
  hotlineDisplay: "+380 95 867 04 35",
  hotlineHours: "8:00-21:00",
  socials: {
    instagram: "https://www.instagram.com/foodhouse_produktovahatka/",
    facebook: "https://www.facebook.com/groups/5347363918646249",
    threads: "https://www.threads.com/@foodhouse_produktovahatka?xmt=AQG0NCgmHk7D_8VBLu8MEJlZ2bnoFqhF0PO891L38xS6FMY",
  },
  viberDeepLink: (text) =>
    `viber://chat?number=%2B380958670435&text=${encodeURIComponent(text)}`,
};
