export interface CardDefinition {
  id: number;
  orderLabel: string;
  name: string;
  role: string;
  roleCode: string;
  hp: number;
  handle: string;
  imageUrl: string;
  isRareHolo: boolean;
  rarityLabel: string;
  accentColor: string;
  particleColors: string[];
  glowColor: string;
}

export const DECK_CARDS: CardDefinition[] = [
  {
    id: 1,
    orderLabel: '01 / 06',
    name: 'Christy basil Anil',
    role: 'Campus Lead',
    roleCode: 'CL',
    hp: 280,
    handle: '@magicianchristy',
    imageUrl: './assets/aistudio/1_7e4548fd.png',
    isRareHolo: false,
    rarityLabel: 'Common',
    accentColor: '#f97316',
    particleColors: ['#fb923c', '#facc15', '#fde68a', '#f97316'],
    glowColor: 'rgba(249, 115, 22, 0.35)',
  },
  {
    id: 2,
    orderLabel: '02 / 06',
    name: 'Sanjeevani O S',
    role: 'Learning Coordinator',
    roleCode: 'LC',
    hp: 250,
    handle: '@sanjeevani.suresh',
    imageUrl: './assets/aistudio/2_d7f476f3.png',
    isRareHolo: false,
    rarityLabel: 'Common',
    accentColor: '#c084fc',
    particleColors: ['#d8b4fe', '#c084fc', '#fde047', '#f5d0fe'],
    glowColor: 'rgba(192, 132, 252, 0.35)',
  },
  {
    id: 3,
    orderLabel: '03 / 06',
    name: 'Harsha M S',
    role: 'Outreach Lead',
    roleCode: 'OL',
    hp: 200,
    handle: '@ha6shasatheesh',
    imageUrl: './assets/aistudio/3_8e42563a.png',
    isRareHolo: false,
    rarityLabel: 'Uncommon',
    accentColor: '#e879f9',
    particleColors: ['#f0abfc', '#93c5fd', '#fde68a', '#c4b5fd'],
    glowColor: 'rgba(232, 121, 249, 0.36)',
  },
  {
    id: 4,
    orderLabel: '04 / 06',
    name: 'Sreelekshmi S',
    role: 'Women in Tech Lead',
    roleCode: 'WIT',
    hp: 180,
    handle: '@sreelekshmi.s__',
    imageUrl: './assets/aistudio/4_d8b01000.png',
    isRareHolo: false,
    rarityLabel: 'Uncommon',
    accentColor: '#f472b6',
    particleColors: ['#f472b6', '#fbcfe8', '#fde047', '#fb7185'],
    glowColor: 'rgba(244, 114, 182, 0.38)',
  },
  {
    id: 5,
    orderLabel: '05 / 06',
    name: 'Albin V Renjith',
    role: 'First Year Coordinator',
    roleCode: 'FYC',
    hp: 200,
    handle: '@magicianchristy',
    imageUrl: './assets/aistudio/5_b6826a60.png',
    isRareHolo: false,
    rarityLabel: 'Rare',
    accentColor: '#a855f7',
    particleColors: ['#a855f7', '#d8b4fe', '#facc15', '#818cf8'],
    glowColor: 'rgba(168, 85, 247, 0.42)',
  },
  {
    id: 6,
    orderLabel: '06 / 06',
    name: 'Bini B Nair',
    role: 'Faculty Coordinator',
    roleCode: 'FC',
    hp: 1000,
    handle: '@binithejus',
    imageUrl: './assets/aistudio/6_24ad5cf7.png',
    isRareHolo: true,
    rarityLabel: 'Rare Holographic',
    accentColor: '#f5c542',
    particleColors: ['#ffe57f', '#f5c542', '#ffffff', '#67e8f9', '#f9a8d4', '#fde047'],
    glowColor: 'rgba(245, 197, 66, 0.62)',
  },
];
