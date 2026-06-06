import mongoose from 'mongoose';

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/creators_marketplace';

// ─── Usuarios ────────────────────────────────────────────────────────────────
const usuarios = [
  {
    _id: '325d9f77028b6e776ceb4a42',
    email: 'gabriela.nieto@gmail.com',
    password: '$2b$10$zyryL99Qr8b0AiaPunBfyOQVa62kJAgk3NGtZSOyXLcvyuACA9oyK',
    name: 'Gabriela Nieto',
    role: 'creator',
    language: 'es',
    isActive: true,
  },
  {
    _id: '66b387a7f6c0c1cc85e45c27',
    email: 'esteban.mora@gmail.com',
    password: '$2b$10$/ppA.AZKR0iW4uYgJ7KMfuQrvVqt/y2VY9t9WJ9R5AeAltanSsnYG',
    name: 'Esteban Mora',
    role: 'creator',
    language: 'es',
    isActive: true,
  },
  {
    _id: '2b78ee46fd97630fb42b0051',
    email: 'camila.restrepo@gmail.com',
    password: '$2b$10$hKOkC3Kn2OboiJkBEnQ51.3WSYDVV099Dg/Xvxi/OcmDz.H160m3G',
    name: 'Camila Restrepo',
    role: 'creator',
    language: 'es',
    isActive: true,
  },
  {
    _id: '819b5ff3742b3fa900de8712',
    email: 'felipe.rodriguez@gmail.com',
    password: '$2b$10$FbNt4j2Mr2flN04m3H.bBeSUUS3eDYrib.jp3KUHAQ5dtAE3yizEy',
    name: 'Felipe Rodríguez',
    role: 'creator',
    language: 'es',
    isActive: true,
  },
  {
    _id: 'd90377a584f6081b1d946ba4',
    email: 'luisa.castro@gmail.com',
    password: '$2b$10$FkKJUVFWdbVMNuSOZIqG3.5i49DpJpEAp.HWLrQHuJY2rPGlqyCCG',
    name: 'Luisa Fernanda Castro',
    role: 'creator',
    language: 'es',
    isActive: true,
  },
  {
    _id: 'd09b68d5b3d855b2d54626aa',
    email: 'hola@nativastudio.co',
    password: '$2b$10$VSz7wnEa9j4bkB.ZpuCw6eOtl18Reat1RBlq2d/2ndanBliiCr.GS',
    name: 'Nativa Studio',
    role: 'company',
    language: 'es',
    isActive: true,
  },
  {
    _id: 'a1294729558838d3dc3e0b90',
    email: 'contacto@kairolabs.co',
    password: '$2b$10$hPuAJ2irEXbSPJTVgpfGEuDryRo9fdeIqqnhkfbrWzFnWAWGI/va6',
    name: 'Kairo Labs',
    role: 'company',
    language: 'es',
    isActive: true,
  },
  {
    _id: '41a4dd2854f8a3503344a319',
    email: 'alianzas@brumacoffee.com',
    password: '$2b$10$VNU/YB1/ZeUjCjizjkKKYOrWUr1kOonkCBPQw77QGWKFXngF38Rle',
    name: 'Bruma Coffee Co.',
    role: 'company',
    language: 'es',
    isActive: true,
  },
  {
    _id: 'eb03c2fbdf949df8c7c25697',
    email: 'marketing@veloxmobility.co',
    password: '$2b$10$eFGlJTwtZLhU5B/NLtfkPuM98GhM4pXlj1.xJG8EWOh6V8Vh1Uiwu',
    name: 'Velox Mobility',
    role: 'company',
    language: 'es',
    isActive: true,
  },
  {
    _id: 'cd24ec22df84d98faebd156e',
    email: 'partnerships@lumaskinlab.com',
    password: '$2b$10$UW2TxoxowPgSNAnj9dCL2.b7oBaJvjvAV5bBq76GFmcvCEyumGzUS',
    name: 'Luma Skin Lab',
    role: 'company',
    language: 'es',
    isActive: true,
  },
  {
    _id: 'de6d45e472afb1c0b25b8232',
    email: 'valentina.torres@gmail.com',
    password: '$2b$10$FbNt4j2Mr2flN04m3H.bBeSUUS3eDYrib.jp3KUHAQ5dtAE3yizEy',
    name: 'Valentina Torres',
    role: 'creator',
    language: 'es',
    isActive: true,
  },
  {
    _id: '91bf4c0dca7df538b8d47505',
    email: 'seba.morales@gmail.com',
    password: '$2b$10$FbNt4j2Mr2flN04m3H.bBeSUUS3eDYrib.jp3KUHAQ5dtAE3yizEy',
    name: 'Sebastián Morales',
    role: 'creator',
    language: 'es',
    isActive: true,
  },
  {
    _id: '949b87f051cb8c71e78a3989',
    email: 'andres.gomez@gmail.com',
    password: '$2b$10$FbNt4j2Mr2flN04m3H.bBeSUUS3eDYrib.jp3KUHAQ5dtAE3yizEy',
    name: 'Andrés Felipe Gómez',
    role: 'creator',
    language: 'es',
    isActive: true,
  },
  {
    _id: 'b68396c15f073bc62341fd70',
    email: 'daniela.sanchez@gmail.com',
    password: '$2b$10$FbNt4j2Mr2flN04m3H.bBeSUUS3eDYrib.jp3KUHAQ5dtAE3yizEy',
    name: 'Daniela Sánchez',
    role: 'creator',
    language: 'es',
    isActive: true,
  },
  {
    _id: 'b3b1b583c5d412e2ee77e07c',
    email: 'valeria.ospina@gmail.com',
    password: '$2b$10$FbNt4j2Mr2flN04m3H.bBeSUUS3eDYrib.jp3KUHAQ5dtAE3yizEy',
    name: 'Valeria Ospina',
    role: 'creator',
    language: 'es',
    isActive: true,
  },
  {
    _id: 'db05a66d8296bcf2753980ca',
    email: 'marketing@verdimarket.com',
    password: '$2b$10$FbNt4j2Mr2flN04m3H.bBeSUUS3eDYrib.jp3KUHAQ5dtAE3yizEy',
    name: 'Verdi Market',
    role: 'company',
    language: 'es',
    isActive: true,
  },
  {
    _id: 'e9175f5ff1f4f34fa429a820',
    email: 'alianzas@paramofit.co',
    password: '$2b$10$FbNt4j2Mr2flN04m3H.bBeSUUS3eDYrib.jp3KUHAQ5dtAE3yizEy',
    name: 'Páramo Fit',
    role: 'company',
    language: 'es',
    isActive: true,
  },
  {
    _id: '0a201f5110a07899719f3bf0',
    email: 'team@sendahome.co',
    password: '$2b$10$FbNt4j2Mr2flN04m3H.bBeSUUS3eDYrib.jp3KUHAQ5dtAE3yizEy',
    name: 'Senda Home',
    role: 'company',
    language: 'es',
    isActive: true,
  },
  {
    _id: '5b1b9a13a83125129e79f091',
    email: 'brand@nexocapital.co',
    password: '$2b$10$FbNt4j2Mr2flN04m3H.bBeSUUS3eDYrib.jp3KUHAQ5dtAE3yizEy',
    name: 'Nexo Capital',
    role: 'company',
    language: 'es',
    isActive: true,
  },
];

// ─── Creators ─────────────────────────────────────────────────────────────────
const creators = [
  {
    userId: 'de6d45e472afb1c0b25b8232',
    name: 'Valentina Torres',
    email: 'valentina.torres@gmail.com',
    avatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&h=800&q=80',
    publicName: 'Vale Torres',
    bio: 'Creadora de contenido lifestyle y moda desde Bogotá.',
    contentType: ['Lifestyle', 'Fashion', 'Beauty'],
    socialMedia: [
      {
        platform: 'Instagram',
        followers: 128000,
        url: 'https://instagram.com/valetorres',
      },
      {
        platform: 'TikTok',
        followers: 95000,
        url: 'https://tiktok.com/@valetorres',
      },
    ],
    experience: '4 años',
    portfolio: [
      'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600',
    ],
    availability: 'Disponible',
    rating: 4.8,
    reviews: [],
    birthDate: '1998-03-15',
    age: 26,
    city: 'Bogotá',
    education: 'Comunicación Social - Universidad Javeriana',
    pricing: [
      {
        platform: 'Instagram',
        perPost: 850000,
        perStory: 350000,
        perLive: 1200000,
      },
      { platform: 'TikTok', perPost: 700000, perStory: 0, perLive: 950000 },
    ],
  },
  {
    userId: '91bf4c0dca7df538b8d47505',
    name: 'Sebastián Morales',
    email: 'seba.morales@gmail.com',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&h=800&q=80',
    publicName: 'SebaMorales',
    bio: 'Tech reviewer y gamer profesional.',
    contentType: ['Tech', 'Gaming'],
    socialMedia: [
      {
        platform: 'YouTube',
        followers: 312000,
        url: 'https://youtube.com/@sebamorales',
      },
      {
        platform: 'Instagram',
        followers: 47000,
        url: 'https://instagram.com/sebamorales',
      },
    ],
    experience: '6 años',
    portfolio: [
      'https://images.unsplash.com/photo-1593640408182-31c228b4a85c?w=600',
    ],
    availability: 'Disponible',
    rating: 4.9,
    reviews: [],
    birthDate: '1995-07-22',
    age: 29,
    city: 'Medellín',
    education: 'Ingeniería de Sistemas - Universidad EAFIT',
    pricing: [
      { platform: 'YouTube', perPost: 2500000, perStory: 0, perLive: 3000000 },
      {
        platform: 'Instagram',
        perPost: 400000,
        perStory: 150000,
        perLive: 600000,
      },
    ],
  },
  {
    userId: '2b78ee46fd97630fb42b0051',
    name: 'Camila Restrepo',
    email: 'camila.restrepo@gmail.com',
    avatar:
      'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=800&h=800&q=80',
    publicName: 'CamiRest',
    bio: 'Foodie de corazón. Recetas fáciles, restaurantes escondidos.',
    contentType: ['Food', 'Lifestyle'],
    socialMedia: [
      {
        platform: 'Instagram',
        followers: 203000,
        url: 'https://instagram.com/camirest',
      },
      {
        platform: 'TikTok',
        followers: 178000,
        url: 'https://tiktok.com/@camirest',
      },
    ],
    experience: '3 años',
    portfolio: [
      'https://images.unsplash.com/photo-1547592180-85f173990554?w=600',
    ],
    availability: 'Disponible',
    rating: 4.7,
    reviews: [],
    birthDate: '1999-11-08',
    age: 25,
    city: 'Medellín',
    education: 'Gastronomía - Le Cordon Bleu',
    pricing: [
      {
        platform: 'Instagram',
        perPost: 1100000,
        perStory: 450000,
        perLive: 1500000,
      },
      { platform: 'TikTok', perPost: 900000, perStory: 0, perLive: 1200000 },
    ],
  },
  {
    userId: '949b87f051cb8c71e78a3989',
    name: 'Andrés Felipe Gómez',
    email: 'andres.gomez@gmail.com',
    avatar:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&h=800&q=80',
    publicName: 'AndrésFit',
    bio: 'Entrenador personal certificado y creador de contenido fitness.',
    contentType: ['Fitness', 'Lifestyle'],
    socialMedia: [
      {
        platform: 'Instagram',
        followers: 89000,
        url: 'https://instagram.com/andresfit',
      },
      {
        platform: 'TikTok',
        followers: 220000,
        url: 'https://tiktok.com/@andresfit',
      },
    ],
    experience: '5 años',
    portfolio: [
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600',
    ],
    availability: 'Disponible',
    rating: 4.6,
    reviews: [],
    birthDate: '1993-05-30',
    age: 31,
    city: 'Cali',
    education: 'Ciencias del Deporte - Universidad del Valle',
    pricing: [
      {
        platform: 'Instagram',
        perPost: 750000,
        perStory: 300000,
        perLive: 1100000,
      },
      { platform: 'TikTok', perPost: 800000, perStory: 0, perLive: 1000000 },
    ],
  },
  {
    userId: 'b68396c15f073bc62341fd70',
    name: 'Daniela Sánchez',
    email: 'daniela.sanchez@gmail.com',
    avatar:
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&h=800&q=80',
    publicName: 'DaniBeauty',
    bio: 'Maquilladora profesional y beauty influencer.',
    contentType: ['Beauty', 'Fashion'],
    socialMedia: [
      {
        platform: 'Instagram',
        followers: 267000,
        url: 'https://instagram.com/danibeauty',
      },
      {
        platform: 'TikTok',
        followers: 334000,
        url: 'https://tiktok.com/@danibeauty',
      },
    ],
    experience: '5 años',
    portfolio: [
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600',
    ],
    availability: 'Disponible',
    rating: 4.9,
    reviews: [],
    birthDate: '1997-02-14',
    age: 27,
    city: 'Bogotá',
    education: 'Diseño de Modas - Arturo Tejada Cano',
    pricing: [
      {
        platform: 'Instagram',
        perPost: 1500000,
        perStory: 600000,
        perLive: 2000000,
      },
      { platform: 'TikTok', perPost: 1200000, perStory: 0, perLive: 1800000 },
    ],
  },
  {
    userId: 'b3b1b583c5d412e2ee77e07c',
    name: 'Valeria Ospina',
    email: 'valeria.ospina@gmail.com',
    avatar:
      'https://images.unsplash.com/photo-1517365830460-955ce3ccd263?auto=format&fit=crop&w=800&h=800&q=80',
    publicName: 'ValeriaYoga',
    bio: 'Instructora de yoga certificada en India. Bienestar holístico.',
    contentType: ['Fitness', 'Health', 'Lifestyle'],
    socialMedia: [
      {
        platform: 'Instagram',
        followers: 167000,
        url: 'https://instagram.com/valeriayoga',
      },
      {
        platform: 'YouTube',
        followers: 94000,
        url: 'https://youtube.com/@valeriayoga',
      },
    ],
    experience: '5 años',
    portfolio: [
      'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600',
    ],
    availability: 'Disponible',
    rating: 4.9,
    reviews: [],
    birthDate: '1995-05-07',
    age: 29,
    city: 'Bogotá',
    education: 'Psicología - Universidad Javeriana',
    pricing: [
      {
        platform: 'Instagram',
        perPost: 900000,
        perStory: 380000,
        perLive: 1300000,
      },
      { platform: 'YouTube', perPost: 2200000, perStory: 0, perLive: 3000000 },
    ],
  },
  {
    userId: '819b5ff3742b3fa900de8712',
    name: 'Felipe Rodríguez',
    email: 'felipe.rodriguez@gmail.com',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&h=800&q=80',
    publicName: 'FelipeReview',
    bio: 'El reviewer más honesto de Colombia. Autos, motos y gadgets de lujo.',
    contentType: ['Automotive', 'Tech'],
    socialMedia: [
      {
        platform: 'YouTube',
        followers: 687000,
        url: 'https://youtube.com/@felipereview',
      },
      {
        platform: 'Instagram',
        followers: 203000,
        url: 'https://instagram.com/felipereview',
      },
      {
        platform: 'TikTok',
        followers: 445000,
        url: 'https://tiktok.com/@felipereview',
      },
    ],
    experience: '9 años',
    portfolio: [
      'https://images.unsplash.com/photo-1526726538690-5cbf956ae2fd?w=600',
    ],
    availability: 'Disponible',
    rating: 4.8,
    reviews: [],
    birthDate: '1987-11-30',
    age: 37,
    city: 'Bogotá',
    education: 'Ingeniería Mecánica - Universidad de los Andes',
    pricing: [
      { platform: 'YouTube', perPost: 7000000, perStory: 0, perLive: 9500000 },
      {
        platform: 'Instagram',
        perPost: 2500000,
        perStory: 1000000,
        perLive: 3500000,
      },
    ],
  },
  {
    userId: '325d9f77028b6e776ceb4a42',
    name: 'Gabriela Nieto',
    email: 'gabriela.nieto@gmail.com',
    avatar:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&h=800&q=80',
    publicName: 'GabyModa',
    bio: 'Estilista personal y fashion blogger.',
    contentType: ['Fashion', 'Lifestyle'],
    socialMedia: [
      {
        platform: 'Instagram',
        followers: 356000,
        url: 'https://instagram.com/gabymoda',
      },
      {
        platform: 'TikTok',
        followers: 478000,
        url: 'https://tiktok.com/@gabymoda',
      },
    ],
    experience: '6 años',
    portfolio: [
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600',
    ],
    availability: 'Disponible',
    rating: 4.7,
    reviews: [],
    birthDate: '1994-08-22',
    age: 30,
    city: 'Bogotá',
    education: 'Diseño de Moda - Universidad de Palermo',
    pricing: [
      {
        platform: 'Instagram',
        perPost: 2000000,
        perStory: 800000,
        perLive: 2800000,
      },
      { platform: 'TikTok', perPost: 1600000, perStory: 0, perLive: 2200000 },
    ],
  },
  {
    userId: '66b387a7f6c0c1cc85e45c27',
    name: 'Esteban Mora',
    email: 'esteban.mora@gmail.com',
    avatar:
      'https://images.unsplash.com/photo-1504257432389-52343af06ae3?auto=format&fit=crop&w=800&h=800&q=80',
    publicName: 'EstebanTech',
    bio: 'Desarrollador full-stack y divulgador de tecnología.',
    contentType: ['Tech', 'Business'],
    socialMedia: [
      {
        platform: 'YouTube',
        followers: 298000,
        url: 'https://youtube.com/@estebantech',
      },
      {
        platform: 'Instagram',
        followers: 67000,
        url: 'https://instagram.com/estebantech',
      },
      {
        platform: 'TikTok',
        followers: 234000,
        url: 'https://tiktok.com/@estebantech',
      },
    ],
    experience: '7 años',
    portfolio: [
      'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600',
    ],
    availability: 'Disponible',
    rating: 4.8,
    reviews: [],
    birthDate: '1991-04-14',
    age: 33,
    city: 'Medellín',
    education: 'Ingeniería de Software - Universidad EAFIT',
    pricing: [
      { platform: 'YouTube', perPost: 3500000, perStory: 0, perLive: 5000000 },
      {
        platform: 'Instagram',
        perPost: 700000,
        perStory: 280000,
        perLive: 1000000,
      },
    ],
  },
];

// ─── Companies ────────────────────────────────────────────────────────────────
// IMPORTANTE: _id === userId para que las campañas puedan referenciarlo con companyId
const companies = [
  {
    _id: 'd09b68d5b3d855b2d54626aa',
    userId: 'd09b68d5b3d855b2d54626aa',
    name: 'Nativa Studio',
    email: 'hola@nativastudio.co',
    sector: 'Fashion & Lifestyle',
    description:
      'Marca colombiana de moda y accesorios con enfoque en diseño contemporáneo.',
    budget: '$8,000,000 - $18,000,000 COP por campaña',
    objectives: ['Awareness de marca', 'Contenido UGC', 'Ventas en e-commerce'],
    rating: 4.8,
    reviews: [],
    logo: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200',
  },
  {
    _id: 'a1294729558838d3dc3e0b90',
    userId: 'a1294729558838d3dc3e0b90',
    name: 'Kairo Labs',
    email: 'contacto@kairolabs.co',
    sector: 'Tech',
    description:
      'Startup de software enfocada en automatización y analítica para pymes.',
    budget: '$12,000,000 - $25,000,000 COP por campaña',
    objectives: ['Lead generation', 'Brand positioning', 'Demo signups'],
    rating: 4.7,
    reviews: [],
    logo: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=200',
  },
  {
    _id: '41a4dd2854f8a3503344a319',
    userId: '41a4dd2854f8a3503344a319',
    name: 'Bruma Coffee Co.',
    email: 'alianzas@brumacoffee.com',
    sector: 'Food & Beverage',
    description:
      'Empresa de café premium de origen colombiano con presencia en retail.',
    budget: '$6,000,000 - $15,000,000 COP por campaña',
    objectives: [
      'Lanzamiento de producto',
      'Contenido para redes',
      'Tráfico a tienda online',
    ],
    rating: 4.9,
    reviews: [],
    logo: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=200',
  },
  {
    _id: 'eb03c2fbdf949df8c7c25697',
    userId: 'eb03c2fbdf949df8c7c25697',
    name: 'Velox Mobility',
    email: 'marketing@veloxmobility.co',
    sector: 'Automotive',
    description:
      'Compañía de movilidad urbana y accesorios para vehículos eléctricos.',
    budget: '$15,000,000 - $30,000,000 COP por campaña',
    objectives: [
      'Awareness',
      'Pruebas de producto',
      'Contenido de performance',
    ],
    rating: 4.6,
    reviews: [],
    logo: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=200',
  },
  {
    _id: 'cd24ec22df84d98faebd156e',
    userId: 'cd24ec22df84d98faebd156e',
    name: 'Luma Skin Lab',
    email: 'partnerships@lumaskinlab.com',
    sector: 'Beauty & Health',
    description:
      'Laboratorio de cosméticos con fórmulas dermatológicas avanzadas.',
    budget: '$10,000,000 - $22,000,000 COP por campaña',
    objectives: ['Educación de producto', 'Credibilidad', 'Conversión'],
    rating: 4.8,
    reviews: [],
  },
  {
    _id: 'db05a66d8296bcf2753980ca',
    userId: 'db05a66d8296bcf2753980ca',
    name: 'Verdi Market',
    email: 'marketing@verdimarket.com',
    sector: 'Retail',
    description: 'Cadena de productos saludables y consumo consciente.',
    budget: '$7,000,000 - $16,000,000 COP por campaña',
    objectives: ['Awareness local', 'Visitas a tienda', 'Contenido evergreen'],
    rating: 4.5,
    reviews: [],
  },
  {
    _id: 'e9175f5ff1f4f34fa429a820',
    userId: 'e9175f5ff1f4f34fa429a820',
    name: 'Páramo Fit',
    email: 'alianzas@paramofit.co',
    sector: 'Fitness',
    description:
      'Marca de ropa deportiva con enfoque en rendimiento y comunidad.',
    budget: '$9,000,000 - $20,000,000 COP por campaña',
    objectives: ['Embajadores de marca', 'Ventas', 'UGC para ads'],
    rating: 4.7,
    reviews: [],
  },
  {
    _id: '0a201f5110a07899719f3bf0',
    userId: '0a201f5110a07899719f3bf0',
    name: 'Senda Home',
    email: 'team@sendahome.co',
    sector: 'Home & Decor',
    description:
      'Empresa de decoración con productos funcionales y estética minimalista.',
    budget: '$8,500,000 - $19,000,000 COP por campaña',
    objectives: [
      'Inspiración visual',
      'Contenido de producto',
      'Ventas online',
    ],
    rating: 4.6,
    reviews: [],
  },
  {
    _id: '5b1b9a13a83125129e79f091',
    userId: '5b1b9a13a83125129e79f091',
    name: 'Nexo Capital',
    email: 'brand@nexocapital.co',
    sector: 'Finance',
    description:
      'Fintech especializada en educación financiera e inversión para Latinoamérica.',
    budget: '$14,000,000 - $28,000,000 COP por campaña',
    objectives: [
      'Credibilidad de marca',
      'Educación financiera',
      'Captación de usuarios',
    ],
    rating: 4.8,
    reviews: [],
  },
];

// ─── Schemas ──────────────────────────────────────────────────────────────────
const UserSchema = new mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    email: String,
    password: String,
    name: String,
    role: String,
    language: String,
    isActive: Boolean,
  },
  { timestamps: true },
);

const CreatorSchema = new mongoose.Schema(
  {
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
    email: String,
    avatar: String,
    publicName: String,
    bio: String,
    contentType: [String],
    socialMedia: [{ platform: String, followers: Number, url: String }],
    experience: String,
    portfolio: [String],
    availability: String,
    rating: Number,
    reviews: Array,
    birthDate: String,
    age: Number,
    city: String,
    education: String,
    pricing: [
      { platform: String, perPost: Number, perStory: Number, perLive: Number },
    ],
  },
  { timestamps: true },
);

const CompanySchema = new mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
    email: String,
    logo: String,
    sector: String,
    description: String,
    budget: String,
    objectives: [String],
    rating: Number,
    reviews: Array,
  },
  { timestamps: true },
);

const CampaignSchema = new mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    companyId: mongoose.Schema.Types.ObjectId,
    companyName: String,
    name: String,
    description: String,
    objective: String,
    budget: String,
    startDate: String,
    endDate: String,
    creatorType: [String],
    socialPlatform: [String],
    requirements: [String],
    applicants: [mongoose.Schema.Types.ObjectId],
    status: String,
    mainImage: String,
    bannerImage: String,
  },
  { timestamps: true },
);

const ApplicationSchema = new mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    campaignId: mongoose.Schema.Types.ObjectId,
    creatorId: mongoose.Schema.Types.ObjectId,
    creatorName: String,
    status: String,
    appliedDate: String,
  },
  { timestamps: true },
);

// ─── Seed ─────────────────────────────────────────────────────────────────────
async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Conectado a MongoDB');

  const User = mongoose.model('User', UserSchema, 'users');
  const Creator = mongoose.model('Creator', CreatorSchema, 'creators');
  const Company = mongoose.model('Company', CompanySchema, 'companies');
  const Campaign = mongoose.model('Campaign', CampaignSchema, 'campaigns');
  const Application = mongoose.model(
    'Application',
    ApplicationSchema,
    'applications',
  );

  await Promise.all([
    User.deleteMany({}),
    Creator.deleteMany({}),
    Company.deleteMany({}),
    Campaign.deleteMany({}),
    Application.deleteMany({}),
  ]);
  console.log('🗑️  Colecciones limpiadas');

  await User.insertMany(
    usuarios.map((u) => ({ ...u, _id: new mongoose.Types.ObjectId(u._id) })),
  );
  console.log(`👤 ${usuarios.length} usuarios insertados`);

  await Creator.insertMany(
    creators.map((c) => ({
      ...c,
      userId: new mongoose.Types.ObjectId(c.userId),
    })),
  );
  console.log(`🎨 ${creators.length} creators insertados`);

  await Company.insertMany(
    companies.map((c) => ({
      ...c,
      _id: new mongoose.Types.ObjectId(c._id),
      userId: new mongoose.Types.ObjectId(c.userId),
    })),
  );
  console.log(`🏢 ${companies.length} empresas insertadas`);

  // ─── Campaigns ───────────────────────────────────────────────────────────
  // companyId = _id del documento en companies (que es igual al userId de la empresa)
  const campaigns = [
    {
      _id: '6a091100bec303702acdf001',
      companyId: 'd09b68d5b3d855b2d54626aa', // Nativa Studio
      companyName: 'Nativa Studio',
      name: 'Colección Urban Bloom',
      description:
        'Campaña editorial para presentar la nueva colección de moda urbana de Nativa Studio.',
      objective: 'Impulsar reconocimiento de marca y visitas al e-commerce.',
      budget: '$14.000.000 COP',
      startDate: '2026-06-03',
      endDate: '2026-06-30',
      creatorType: ['Fashion', 'Lifestyle'],
      socialPlatform: ['Instagram', 'TikTok'],
      requirements: [
        '1 reel de outfits con mínimo 3 cambios de look',
        '3 historias con enlace directo a la colección',
      ],
      applicants: ['325d9f77028b6e776ceb4a42'],
      status: 'active',
      mainImage:
        'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=85',
      bannerImage:
        'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1800&q=85',
    },
    {
      _id: '6a091100bec303702acdf002',
      companyId: 'a1294729558838d3dc3e0b90', // Kairo Labs
      companyName: 'Kairo Labs',
      name: 'Automatiza Tu Negocio',
      description:
        'Campaña de contenido educativo para explicar cómo Kairo Labs ayuda a pymes a automatizar.',
      objective: 'Generar leads calificados y aumentar solicitudes de demo.',
      budget: '$18.500.000 COP',
      startDate: '2026-06-10',
      endDate: '2026-07-08',
      creatorType: ['Tech', 'Business'],
      socialPlatform: ['YouTube', 'Instagram', 'TikTok'],
      requirements: [
        '1 video explicativo de mínimo 60 segundos',
        'CTA claro hacia agendamiento de demo',
      ],
      applicants: ['66b387a7f6c0c1cc85e45c27'],
      status: 'active',
      mainImage:
        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=85',
      bannerImage:
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1800&q=85',
    },
    {
      // ── Nueva campaña Kairo Labs SIN postulantes ──
      _id: '6a091100bec303702acdf011',
      companyId: 'a1294729558838d3dc3e0b90', // Kairo Labs
      companyName: 'Kairo Labs',
      name: 'IA Para Todos',
      description:
        'Campaña de awareness para mostrar cómo la inteligencia artificial de Kairo Labs simplifica procesos cotidianos en pequeñas empresas colombianas.',
      objective:
        'Ampliar reconocimiento de marca entre emprendedores y generar registros gratuitos a la plataforma.',
      budget: '$21.000.000 COP',
      startDate: '2026-07-15',
      endDate: '2026-08-12',
      creatorType: ['Tech', 'Business'],
      socialPlatform: ['YouTube', 'LinkedIn', 'TikTok'],
      requirements: [
        '1 video mostrando un caso de uso real con la plataforma',
        '2 reels cortos explicando una funcionalidad clave',
        'CTA hacia registro gratuito en cada pieza',
      ],
      applicants: [],
      status: 'active',
      mainImage:
        'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?auto=format&fit=crop&w=1400&q=85',
      bannerImage:
        'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1800&q=85',
    },
    {
      _id: '6a091100bec303702acdf003',
      companyId: '41a4dd2854f8a3503344a319', // Bruma Coffee Co.
      companyName: 'Bruma Coffee Co.',
      name: 'Rituales de Café',
      description:
        'Lanzamiento de una línea de café premium de origen colombiano.',
      objective: 'Aumentar intención de compra y tráfico a la tienda online.',
      budget: '$11.800.000 COP',
      startDate: '2026-06-15',
      endDate: '2026-07-12',
      creatorType: ['Food', 'Lifestyle'],
      socialPlatform: ['Instagram', 'TikTok', 'YouTube'],
      requirements: [
        '1 receta en video usando el producto',
        '2 historias mostrando preparación',
      ],
      applicants: ['2b78ee46fd97630fb42b0051'],
      status: 'active',
      mainImage:
        'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=85',
      bannerImage:
        'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1800&q=85',
    },
    {
      _id: '6a091100bec303702acdf004',
      companyId: 'eb03c2fbdf949df8c7c25697', // Velox Mobility
      companyName: 'Velox Mobility',
      name: 'Movilidad Eléctrica Real',
      description:
        'Campaña de experiencia y review de producto para destacar beneficios de movilidad urbana.',
      objective: 'Construir confianza y aumentar consultas comerciales.',
      budget: '$22.000.000 COP',
      startDate: '2026-07-01',
      endDate: '2026-07-31',
      creatorType: ['Automotive', 'Tech'],
      socialPlatform: ['YouTube', 'Instagram', 'TikTok'],
      requirements: [
        '1 review de producto con enfoque práctico',
        '1 reel de prueba en contexto urbano',
      ],
      applicants: ['819b5ff3742b3fa900de8712'],
      status: 'active',
      mainImage:
        'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1400&q=85',
      bannerImage:
        'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1800&q=85',
    },
    {
      _id: '6a091100bec303702acdf005',
      companyId: 'cd24ec22df84d98faebd156e', // Luma Skin Lab
      companyName: 'Luma Skin Lab',
      name: 'Piel Con Ciencia',
      description:
        'Campaña de educación dermocosmética para presentar una rutina de cuidado facial.',
      objective: 'Mejorar credibilidad de marca y convertir interés en compra.',
      budget: '$16.200.000 COP',
      startDate: '2026-07-05',
      endDate: '2026-08-02',
      creatorType: ['Beauty', 'Health'],
      socialPlatform: ['Instagram', 'TikTok', 'YouTube'],
      requirements: [
        '1 reel educativo sobre rutina de uso',
        '2 historias resolviendo dudas',
      ],
      applicants: ['d90377a584f6081b1d946ba4'],
      status: 'active',
      mainImage:
        'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1400&q=85',
      bannerImage:
        'https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=1800&q=85',
    },
    {
      _id: '6a091100bec303702acdf007',
      companyId: 'db05a66d8296bcf2753980ca', // Verdi Market
      companyName: 'Verdi Market',
      name: 'Canasta Consciente',
      description:
        'Campaña de retail saludable con recetas fáciles y hábitos de compra conscientes.',
      objective: 'Incrementar visitas a tienda y tráfico digital.',
      budget: '$10.600.000 COP',
      startDate: '2026-08-01',
      endDate: '2026-08-28',
      creatorType: ['Food', 'Lifestyle'],
      socialPlatform: ['Instagram', 'TikTok', 'YouTube'],
      requirements: [
        '1 receta principal con productos del market',
        '2 historias en formato recomendación',
      ],
      applicants: ['2b78ee46fd97630fb42b0051'],
      status: 'active',
      mainImage:
        'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1400&q=85',
      bannerImage:
        'https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=1800&q=85',
    },
    {
      _id: '6a091100bec303702acdf008',
      companyId: 'e9175f5ff1f4f34fa429a820', // Páramo Fit
      companyName: 'Páramo Fit',
      name: 'Reto Páramo 21',
      description:
        'Campaña de entrenamiento y ropa deportiva para motivar una rutina de 21 días.',
      objective: 'Posicionar la marca y aumentar ventas del drop fitness.',
      budget: '$15.300.000 COP',
      startDate: '2026-08-08',
      endDate: '2026-09-05',
      creatorType: ['Fitness', 'Lifestyle'],
      socialPlatform: ['Instagram', 'TikTok', 'YouTube'],
      requirements: [
        '1 video de entrenamiento usando la colección',
        '3 historias distribuidas durante el reto',
      ],
      applicants: ['949b87f051cb8c71e78a3989'],
      status: 'active',
      mainImage:
        'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1400&q=85',
      bannerImage:
        'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1800&q=85',
    },
    {
      _id: '6a091100bec303702acdf009',
      companyId: '0a201f5110a07899719f3bf0', // Senda Home
      companyName: 'Senda Home',
      name: 'Hogar Que Abraza',
      description:
        'Campaña de decoración cálida enfocada en espacios familiares y bienestar.',
      objective:
        'Conectar con audiencias de hogar y elevar intención de compra.',
      budget: '$12.400.000 COP',
      startDate: '2026-08-20',
      endDate: '2026-09-18',
      creatorType: ['Lifestyle', 'Home'],
      socialPlatform: ['Instagram', 'TikTok'],
      requirements: [
        '1 reel de transformación de espacio',
        '3 historias mostrando antes, detalle y resultado',
      ],
      applicants: ['de6d45e472afb1c0b25b8232'],
      status: 'active',
      mainImage:
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1400&q=85',
      bannerImage:
        'https://images.unsplash.com/photo-1501045661006-fcebe0257c3f?auto=format&fit=crop&w=1800&q=85',
    },
    {
      _id: '6a091100bec303702acdf010',
      companyId: '5b1b9a13a83125129e79f091', // Nexo Capital
      companyName: 'Nexo Capital',
      name: 'Finanzas Sin Enredos',
      description:
        'Campaña educativa de finanzas personales para explicar ahorro e inversión.',
      objective: 'Fortalecer confianza de marca y aumentar registros.',
      budget: '$20.000.000 COP',
      startDate: '2026-09-01',
      endDate: '2026-09-30',
      creatorType: ['Finance', 'Lifestyle'],
      socialPlatform: ['YouTube', 'Instagram', 'TikTok'],
      requirements: [
        '1 video educativo con enfoque práctico',
        '1 reel resumen con CTA a registro',
      ],
      applicants: ['66b387a7f6c0c1cc85e45c27'],
      status: 'active',
      mainImage:
        'https://images.unsplash.com/photo-1559526324-593bc073d938?auto=format&fit=crop&w=1400&q=85',
      bannerImage:
        'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1800&q=85',
    },
  ];

  await Campaign.insertMany(
    campaigns.map((c) => ({
      ...c,
      _id: new mongoose.Types.ObjectId(c._id),
      companyId: new mongoose.Types.ObjectId(c.companyId),
      applicants: c.applicants.map((a) => new mongoose.Types.ObjectId(a)),
    })),
  );
  console.log(`📢 ${campaigns.length} campañas insertadas`);

  // ─── Applications ─────────────────────────────────────────────────────────
  const applications = [
    {
      _id: '6a091200bec303702acdf001',
      campaignId: '6a091100bec303702acdf001',
      creatorId: '325d9f77028b6e776ceb4a42',
      creatorName: 'Gabriela Nieto',
      status: 'confirmed',
      appliedDate: '2026-05-18',
    },
    {
      _id: '6a091200bec303702acdf002',
      campaignId: '6a091100bec303702acdf002',
      creatorId: '66b387a7f6c0c1cc85e45c27',
      creatorName: 'Esteban Mora',
      status: 'accepted',
      appliedDate: '2026-05-19',
    },
    {
      _id: '6a091200bec303702acdf003',
      campaignId: '6a091100bec303702acdf003',
      creatorId: '2b78ee46fd97630fb42b0051',
      creatorName: 'Camila Restrepo',
      status: 'confirmed',
      appliedDate: '2026-05-20',
    },
    {
      _id: '6a091200bec303702acdf004',
      campaignId: '6a091100bec303702acdf004',
      creatorId: '819b5ff3742b3fa900de8712',
      creatorName: 'Felipe Rodríguez',
      status: 'reviewing',
      appliedDate: '2026-05-21',
    },
    {
      _id: '6a091200bec303702acdf005',
      campaignId: '6a091100bec303702acdf005',
      creatorId: 'd90377a584f6081b1d946ba4',
      creatorName: 'Luisa Fernanda Castro',
      status: 'accepted',
      appliedDate: '2026-05-22',
    },
    {
      _id: '6a091200bec303702acdf007',
      campaignId: '6a091100bec303702acdf007',
      creatorId: '2b78ee46fd97630fb42b0051',
      creatorName: 'Camila Restrepo',
      status: 'accepted',
      appliedDate: '2026-05-24',
    },
    {
      _id: '6a091200bec303702acdf008',
      campaignId: '6a091100bec303702acdf008',
      creatorId: '949b87f051cb8c71e78a3989',
      creatorName: 'Andrés Felipe Gómez',
      status: 'reviewing',
      appliedDate: '2026-05-25',
    },
    {
      _id: '6a091200bec303702acdf009',
      campaignId: '6a091100bec303702acdf009',
      creatorId: 'de6d45e472afb1c0b25b8232',
      creatorName: 'Valentina Torres',
      status: 'sent',
      appliedDate: '2026-05-26',
    },
    {
      _id: '6a091200bec303702acdf010',
      campaignId: '6a091100bec303702acdf010',
      creatorId: '66b387a7f6c0c1cc85e45c27',
      creatorName: 'Esteban Mora',
      status: 'confirmed',
      appliedDate: '2026-05-27',
    },
  ];

  await Application.insertMany(
    applications.map((a) => ({
      ...a,
      _id: new mongoose.Types.ObjectId(a._id),
      campaignId: new mongoose.Types.ObjectId(a.campaignId),
      creatorId: new mongoose.Types.ObjectId(a.creatorId),
    })),
  );
  console.log(`📋 ${applications.length} aplicaciones insertadas`);

  await mongoose.disconnect();
  console.log('✅ Seed completado exitosamente');
}

seed().catch((err) => {
  console.error('❌ Error en seed:', err);
  process.exit(1);
});
