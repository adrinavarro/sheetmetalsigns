const cities = [
  ['yokohama', 'Yokohama · 横浜', [
    { name: '日本大通り', name2: 'Nihon-ōdōri' },
    { name: '馬車道', name2: 'Bashamichi' },
  ]],
  ['osaka', 'Osaka · 大阪', [
    { name: '御堂筋', name2: 'Midōsuji' },
    { name: '中央大通', name2: 'Chūō-ōdōri' },
  ]],
  ['nagoya', 'Nagoya · 名古屋', [
    { name: '空港線', name2: 'Kūkō-sen' },
    { name: '瓦通', name2: 'Kawara-dōri' },
  ]],
  ['sapporo', 'Sapporo · 札幌', [
    { name: '手稲駅西通', name2: 'Teine-eki-nishi-dōri' },
    { name: '樽川通', name2: 'Tarukawa-dōri' },
  ]],
  ['fukuoka', 'Fukuoka · 福岡', [
    { name: '国体道路', name2: 'Kokutai Dōro' },
    { name: '明治通り', name2: 'Meiji-dōri' },
  ]],
]

export const japanExamples = [
  ['japan', 'Japan · 日本 (119-B)', cities.flatMap(([slug, city, signs]) =>
    signs.map((sign, i) => ({ ...sign, city, slug: i ? `${slug}-${i+1}` : slug })))],
]
