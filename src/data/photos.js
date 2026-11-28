// `src` is a web-sized copy for fast display; `full` is the original,
// only fetched when someone asks for a copy.
import web1 from '../assets/images/web/IMG_2939.jpeg';
import web2 from '../assets/images/web/IMG_2989.jpeg';
import web3 from '../assets/images/web/IMG_3165.jpeg';
import web4 from '../assets/images/web/IMG_3551.jpeg';
import web5 from '../assets/images/web/IMG_3691.jpeg';
import web6 from '../assets/images/web/IMG_4012.jpeg';
import web7 from '../assets/images/web/IMG_4793.jpeg';
import full1 from '../assets/images/IMG_2939.jpeg';
import full2 from '../assets/images/IMG_2989.jpeg';
import full3 from '../assets/images/IMG_3165.jpeg';
import full4 from '../assets/images/IMG_3551.jpeg';
import full5 from '../assets/images/IMG_3691.jpeg';
import full6 from '../assets/images/IMG_4012.jpeg';
import full7 from '../assets/images/IMG_4793.jpeg';

const photos = [
  { id: 1, src: web1, full: full1, title: 'thailand', emoji: '🇹🇭' },
  { id: 2, src: web2, full: full2, title: 'waterfall', emoji: '💦' },
  { id: 3, src: web3, full: full3, title: 'vietnam', emoji: '🇻🇳' },
  { id: 4, src: web4, full: full4, title: 'korea', emoji: '🇰🇷' },
  { id: 5, src: web5, full: full5, title: 'botanical', emoji: '🌿' },
  { id: 6, src: web6, full: full6, title: 'osaka', emoji: '🇯🇵' },
  { id: 7, src: web7, full: full7, title: 'nyc', emoji: '🗽' },
];

export default photos;
