import { collection } from './collection.js'
export const dayNumber = (d = new Date(), reset = 0) =>
  Date.UTC(
    d.getFullYear(),
    d.getMonth(),
    d.getDate() - (d.getHours() < reset ? 1 : 0),
  ) / 86400000
export const cupIndex = (date, friend = false) =>
  (dayNumber(date, 7) + (friend ? 31 : 0)) % 60
const signs =
  'Road|Bird|Heart|Fish|Key|Star|Moon|Tree|Door|Bridge|Flower|Cat|Ship|Lantern|Peacock|Horse|Ring|Stairs|Cloud|Sun'.split(
    '|',
  )
const hints =
  `A short and lovely journey lies ahead. There is good news at the other end.|That message is on its way. Your phone deserves a break too.|A little heart rests at the bottom of your cup. Someone owes you a kind word this week.|The fish promises abundance, but asks for patience first. Take your time today.|You have the key to a stubborn door. Remember to try it.|A star shines on the rim. Someone will notice a small thing you did.|The moon is full and so is your heart. Treat yourself this evening.|Your roots are strong and new branches are growing. What you start today will last.|A door stands ajar. Think twice before turning down an invitation.|A bridge is forming between two people. Today looks good for making peace.|A flower has opened in your cup. Your hard work is finally blooming.|A cat says you can afford to be a little fussy. You need not be everywhere at once.|A ship is approaching. An unexpected offer may be on board.|A lantern lights the path. Tonight a puzzle may solve itself.|The peacock has spread its feathers. Let someone see your hidden talent today.|A horse is galloping. You may surprise yourself with how quickly you finish.|A ring marks a bond. One message can bring an old friend closer.|One step at a time. Today’s little step will look bigger tomorrow.|Clouds pass. The grey sky in your head will clear this afternoon.|The sun rises from the bottom of your cup. Open the door to a little energy.|Two roads await, a short one and a scenic one. Choose the view today.|Two birds sit side by side. You and a friend will laugh at the same thought.|Little dots circle a heart. Count today’s small acts of love.|A fish swims upstream. The current is finally in your favour.|A small key opens a memory. You will be glad you remembered.|A shooting star! Make a small wish.|A crescent marks a new beginning. Today’s first try could become a habit.|Someone is resting under a tree. You can offer shade today.|A parcel sits at your door. A surprise is coming, possibly by courier.|Much water has passed under the bridge. An old hurt feels lighter today.|A seedling peeks out of the pot. Your patience is paying off.|A cat is asleep. You owe yourself a nap.|A ship has reached port. You have earned a little rest.|A lantern shines far away. Your words will reach further than you think.|There are colours everywhere. Something you wear will brighten someone’s day.|The horse is resting. Slow down and let the road open up.|A shining circle marks a finish. Crossing one thing off your list will feel wonderful.|You are near the top. Rest when you need to and keep going.|A heart-shaped cloud drifts by. Love might arrive from an unexpected direction.|The sun is overhead. A decision at noon will make you smile.|A fountain stands beside the road. Have some water and take a break.|A bird carries a branch. Peace and good news are close.|Two hearts touch. Tell someone you are glad they are here.|A school of fish gathers. There is room at a lively table for you.|The key fits. The answer may be simpler than you thought.|Stars line up. Today will run more smoothly than expected.|Moonlight falls across the sea. Someone you miss might be thinking of you too.|Fruit hangs from the branches. Your efforts are starting to pay off.|The door is wide open. Try saying yes today.|Two people meet in the middle of a bridge. A compromise could make you both smile.|A tulip has opened. Buy yourself flowers for no particular reason.|A cat looks out the window. Ask what you are curious about.|The sails are full. Let your idea catch the wind.|A small lantern is enough. That worry is smaller than it looks.|The peacock is dancing. Put on a song and spoil yourself.|A foal follows a horse. Your guidance will make someone’s day.|Two rings meet. A promise or a handshake is near.|The last step is in sight. That long task is almost done.|Rain brings a rainbow. Today’s small mishap has a bright ending.|A bright cup and a lovely reading. Smile and let the day do the rest.`.split(
    '|',
  )
const shades =
  'Turkuaz|Kayısı|Pembe|Ege mavisi|Güneş sarısı|Lavanta|Gümüş|Zeytin yeşili|Mercan|Krem|Turuncu|Lacivert|Kahverengi|Altın|Gök mavisi|Kırmızı|Bakır|Gece mavisi|Yeşil|Beyaz'.split(
    '|',
  )
const english =
  'Turquoise|Apricot|Pink|Aegean blue|Sunshine|Lavender|Silver|Olive|Coral|Cream|Orange|Navy|Brown|Gold|Sky blue|Red|Copper|Midnight blue|Green|White'.split(
    '|',
  )
export function readingFor(date, friend = false, inEnglish = false) {
  const i = cupIndex(date, friend),
    [sign, text, color, time] = collection.cups[i]
  return inEnglish
    ? [signs[i % 20], hints[i], english[shades.indexOf(color)], time]
    : [sign, text, color, time]
}
