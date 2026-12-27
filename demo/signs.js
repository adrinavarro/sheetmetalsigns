export const examples = [
  ['san-francisco', 'San Francisco', [
    { name: 'Lombard Street', block: 1000, arrow: 'left' },
    { name: 'Leavenworth Street', block: 2300, arrow: 'right' },
    { name: 'Hyde Street', block: 2100, arrow: 'right' },
    { name: '19th Avenue' },
    { name: 'Mason Street' },
    { name: 'Geary Boulevard' },
  ]],
  ['new-york', 'New York', [
    { name: 'West 43rd Street' },
    { name: 'Broadway' },
    { name: 'Lexington Avenue' },
  ]],
  ['los-angeles', 'Los Angeles', [
    { name: 'Hollywood Boulevard', block: 6700, suffixDirection: 'W' },
    { name: 'Sepulveda Boulevard', block: 1100, suffixDirection: 'S', outer: 'right' },
    { name: 'Figueroa Street', block: 800, suffixDirection: 'S' },
  ]],
  ['london', 'London', [
    { name: 'Oxford Street', district: 'W1' },
    { name: 'Pall Mall', district: 'SW1' },
    { name: 'Charing Cross Road', district: 'WC2' },
  ]],
  ['new-orleans', 'New Orleans', [
    { name: 'St Ann Street' },
    { name: 'Chartres Street' },
    { name: 'Bourbon Street' },
  ]],
  ['korea', 'Korea', [
    { name: '풍무로69번길', name2: 'Pungmu-ro 69beon-gil', range: { from: 86, to: 1 } },
    { name: '세종대로', name2: 'Sejong-daero', outer: 'right' },
    { name: '올림픽로35가길', name2: 'Olympic-ro 35ga-gil' },
  ]],
  ['paris', 'Paris', [
    { name: 'Rue de Rivoli', district: 4 },
    { name: 'Rue du Bac' },
    { name: 'Avenue des Champs-Élysées', district: 8 },
  ]],
  ['berlin', 'Berlin', [
    { name: 'Lüderitzstraße' },
    { name: 'Unter den Linden' },
    { name: 'Kurfürstendamm' },
  ]],
  ['tokyo', 'Tokyo', [
    { name: '永代通り', name2: 'Eitai-dori Ave.' },
    { name: '青山通り', name2: 'Aoyama-dori Ave.', outer: 'right' },
    { name: '明治通り', name2: 'Meiji-dori Ave.' },
  ]],
  ['hong-kong', 'Hong Kong', [
    { name: 'Hing Wah Street', name2: '興華街' },
    { name: 'Queen’s Road Central', name2: '皇后大道中', outer: 'right' },
    { name: 'Nathan Road', name2: '彌敦道' },
  ]],
  ['waikiki', 'Waikīkī', [
    { name: 'Kalākaua Avenue', block: 2440, arrow: 'right' },
    { name: 'Kūhiō Avenue', block: 2300, arrow: 'left' },
    { name: 'Ala Wai Boulevard' },
  ]],
  ['chicago', 'Chicago', [
    { name: 'North Michigan Avenue' },
    { name: 'West Lake Street' },
    { name: 'South Lake Shore Drive' },
  ]],
  ['generic', 'Plain street signs', [
    { name: 'Beacon Street', green: true },
    { name: 'شارع الرشيد', name2: 'Al Rasheed Street' },
    { name: 'ถนนสุขุมวิท', name2: 'Sukhumvit Road' },
    { name: 'महात्मा गांधी मार्ग', name2: 'Mahatma Gandhi Marg' },
    { name: 'Хрещатик', name2: 'Khreshchatyk' },
    { name: 'Αθηνάς', name2: 'Athinas' },
  ]],
]
