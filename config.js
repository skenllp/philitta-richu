/* ===== ALL COUPLE AND WEDDING DETAILS: edit this file only ===== */
const WEDDING = {
  monogram: 'P & R',
  names: 'Philitta & Richu',
  bride: { full: 'Philitta Philip', parents: 'Daughter of Late Mr. Philip K M\n& Mrs. Molly Philip', address: 'Kachikkalayil (H) Ezhakaranadu\nErnakulam' },
  groom: { full: 'Richu Alex', parents: 'Son of Mr. Alex Nelson P\n& Mrs. Sheena Alex', address: 'Puthukudy (H) Ramavarmapuram\nThrissur' },
  // Parents: each \n starts a new line; a line that is just "and" is shown as a small connector.

  date: {
    countdownTo: '2027-02-01T11:30:00+05:30',
    weekday: 'Monday', month: 'February', day: '01', year: '2027',
    place: 'Thrissur',
    closing: '01 February 2027',
  },

  verse: { text: 'Therefore what God has joined together, let no one separate', ref: 'Mark 10:9' },
  invitation: 'With the blessings of the Almighty and our beloved families, we joyfully invite you to celebrate the wedding ceremony of',

  story: {
    // A string, or an array of paragraphs. A single paragraph is revealed phrase by phrase.
    text: 'Two hearts, two families, one beautiful beginning, and a lifetime of love waiting to unfold.',
    photos: [], // e.g. ['assets/story/01.jpg', 'assets/story/02.jpg']. Section stays hidden while empty.
  },

  // kicker / weekday / date / time are optional. calendarTitle is the name used when a guest adds it to their calendar.
  events: [
    {
      id: 'matrimony', title: 'The Sacred Wedding Ceremony', calendarTitle: 'Wedding Ceremony',
      date: 'February 1, 2027', weekday: 'Monday', time: '11:30 AM',
      start: '2027-02-01T11:30:00+05:30', minutes: 90,
      venue: ['CSI St. Stephen’s Church', 'Cheroor, Thrissur'],
      map: "CSI St. Stephen's Church, Cheroor, Thrissur, Kerala",
    },
    {
      id: 'reception', kicker: 'And thereafter Lunch at', title: 'Jubilee Hall', calendarTitle: 'Wedding Lunch',
      start: '2027-02-01T13:00:00+05:30', minutes: 180, // used for "Add to calendar" only; not shown on the page
      venue: ['St. Francis Xavier’s Church Near Government Engineering College Pallimoola', 'Ramavarmapuram', 'Thrissur'],
      map: "Jubilee Hall, St. Francis Xavier's Church, Near Government Engineering College, Pallimoola, Ramavarmapuram, Thrissur, Kerala",
    },
  ],

  contacts: [
    { name: 'Alex Nelson P', phone: '+91 75618 51967', tel: '+917561851967', whatsapp: '917561851967' },
    { name: 'Siril Thomas', phone: '+91 88919 39108', tel: '+918891939108', whatsapp: '918891939108' },
  ],
  contactMessage: 'Hello, I would like to know more about Philitta & Richu’s wedding.',

  closing: [
    'United in faith, bound by love, and blessed by our families, we begin our forever with grateful hearts.',
    'Your presence and prayers will make our special day even more beautiful.',
  ],
  signOff: 'With Love,',
  familyLabel: 'With best Compliments from',
  family: ['Reega Alex', 'Siril Thomas', 'Aaron Siril'],

  music: 'assets/music.mp3', // Empty plays a soft built-in melody.
};
