/* ===== ALL COUPLE AND WEDDING DETAILS: edit this file only ===== */
const WEDDING = {
  monogram: 'P & R',
  names: 'Philitta & Richu',
  bride: { full: 'Philitta Philip', parents: 'Daughter of Late Philip K. M. and Molly Philip' },
  groom: { full: 'Richu Alex', parents: 'Son of Alex and Sheeba' },

  date: {
    countdownTo: '2027-02-01T11:30:00+05:30',
    month: 'February', day: '01', year: '2027',
    line: 'Monday · 01.02.2027 · Thrissur',
    closing: '01 February 2027',
  },

  verse: { text: 'Therefore what God has joined together, let no one separate.', ref: 'Mark 10:9' },
  invitation: 'With the blessings of the Almighty and our beloved families, we joyfully invite you to celebrate the holy matrimony of',

  story: {
    text: 'Two hearts, two families, one beautiful beginning, and a lifetime of love waiting to unfold.',
    photos: [], // e.g. ['assets/story/01.jpg', 'assets/story/02.jpg']. Section stays hidden while empty.
  },

  events: [
    {
      id: 'matrimony', kicker: 'The Ceremony', title: 'Holy Matrimony',
      date: 'Monday, 1 February 2027', time: '11:30 AM',
      start: '2027-02-01T11:30:00+05:30', minutes: 90,
      venue: ['C.S.I. St. Stephen’s Church', 'Cheroor, Thrissur'],
      map: "C.S.I. St. Stephen's Church, Cheroor, Thrissur, Kerala",
    },
    {
      id: 'reception', kicker: 'The Celebration', title: 'Wedding Reception',
      date: 'Monday, 1 February 2027', time: '1:00 PM',
      start: '2027-02-01T13:00:00+05:30', minutes: 180,
      venue: ['Jubilee Hall', 'St. Francis Xavier’s Catholic Church', 'Near Government Engineering College', 'Pallimoola, Ramavarmapuram, Thrissur'],
      map: "Jubilee Hall, St. Francis Xavier's Catholic Church, Pallimoola, Ramavarmapuram, Thrissur, Kerala",
    },
  ],

  contact: {
    name: 'Siril', phone: '+91 88919 39108', tel: '+918891939108', whatsapp: '918891939108',
    message: 'Hello, I would like to know more about Philitta & Richu’s wedding.',
  },

  closing: [
    'United in faith, bound by love, and blessed by our families, we begin our forever with grateful hearts.',
    'Your presence and prayers will make our special day even more beautiful.',
  ],
  family: ['Reega Alex', 'Siril', 'Aron Siril'],

  music: 'assets/music.mp3', // Empty plays a soft built-in melody.
};
