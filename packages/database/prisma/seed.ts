import { PrismaClient, FabricType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Garment templates
  const garments = [
    {
      name: 'Agbada',
      slug: 'agbada',
      description: 'The iconic three-piece regal flowing robe of West Africa.',
      basePrice: 65000,
      imageUrl: '/garments/agbada.jpg',
      svgTemplate: '<svg><!-- agbada outline --></svg>',
      options: {
        necklines: ['round', 'v-neck', 'mandarin'],
        sleeves: ['long', 'bell', 'short'],
        lengths: ['ankle', 'floor'],
      },
    },
    {
      name: 'Kaftan',
      slug: 'kaftan',
      description: 'A refined long tunic — clean lines, timeless elegance.',
      basePrice: 35000,
      imageUrl: '/garments/kaftan.jpg',
      svgTemplate: '<svg><!-- kaftan outline --></svg>',
      options: {
        necklines: ['round', 'v-neck', 'mandarin', 'kaftan-split'],
        sleeves: ['long', 'short', 'sleeveless'],
        lengths: ['knee', 'ankle', 'floor'],
      },
    },
    {
      name: 'Jallabiya',
      slug: 'jallabiya',
      description: 'A flowing North African robe with a sculptural silhouette.',
      basePrice: 40000,
      imageUrl: '/garments/jallabiya.jpg',
      svgTemplate: '<svg><!-- jallabiya outline --></svg>',
      options: {
        necklines: ['round', 'v-neck'],
        sleeves: ['long', 'bell'],
        lengths: ['ankle', 'floor'],
      },
    },
    {
      name: 'Senator',
      slug: 'senator',
      description: 'A fitted two-piece suit for the modern African professional.',
      basePrice: 45000,
      imageUrl: '/garments/senator.jpg',
      svgTemplate: '<svg><!-- senator outline --></svg>',
      options: {
        necklines: ['round', 'mandarin'],
        sleeves: ['long', 'short'],
        lengths: ['knee', 'ankle'],
      },
    },
    {
      name: 'Dashiki',
      slug: 'dashiki',
      description: 'A boldly patterned West African top, vivid and expressive.',
      basePrice: 20000,
      imageUrl: '/garments/dashiki.jpg',
      svgTemplate: '<svg><!-- dashiki outline --></svg>',
      options: {
        necklines: ['round', 'v-neck'],
        sleeves: ['long', 'short', 'sleeveless'],
        lengths: ['knee', 'ankle'],
      },
    },
    {
      name: 'Babariga',
      slug: 'babariga',
      description: 'A wide-sleeved ceremonial Hausa robe of imperial presence.',
      basePrice: 55000,
      imageUrl: '/garments/babariga.jpg',
      svgTemplate: '<svg><!-- babariga outline --></svg>',
      options: {
        necklines: ['round', 'mandarin'],
        sleeves: ['bell', 'long'],
        lengths: ['ankle', 'floor'],
      },
    },
  ];

  for (const garment of garments) {
    await prisma.garmentTemplate.upsert({
      where: { slug: garment.slug },
      update: {},
      create: garment,
    });
  }

  // Fabric library
  const fabrics = [
    { slug: 'ankara', name: 'Classic Ankara', type: FabricType.ANKARA, textureUrl: '/fabrics/ankara.jpg', pricePerYard: 3500 },
    { slug: 'aso-oke', name: 'Royal Aso-Oke', type: FabricType.ASO_OKE, textureUrl: '/fabrics/aso-oke.jpg', pricePerYard: 12000 },
    { slug: 'swiss-voile', name: 'Swiss Voile', type: FabricType.SWISS_VOILE, textureUrl: '/fabrics/swiss-voile.jpg', pricePerYard: 8000 },
    { slug: 'french-lace', name: 'French Lace', type: FabricType.LACE, textureUrl: '/fabrics/lace.jpg', pricePerYard: 15000 },
    { slug: 'adire', name: 'Adire (Tie-Dye)', type: FabricType.ADIRE, textureUrl: '/fabrics/adire.jpg', pricePerYard: 4500 },
    { slug: 'italian-brocade', name: 'Italian Brocade', type: FabricType.BROCADE, textureUrl: '/fabrics/brocade.jpg', pricePerYard: 18000 },
  ];

  for (const fabric of fabrics) {
    await prisma.fabric.upsert({
      where: { slug: fabric.slug },
      update: {},
      create: fabric,
    });
  }

  // Demo tailor
  await prisma.tailor.upsert({
    where: { email: 'demo@jazet.ng' },
    update: {},
    create: {
      name: 'Jazet Demo Tailor',
      email: 'demo@jazet.ng',
      phone: '+2348000000000',
      location: 'Lagos, Nigeria',
      certified: true,
      rating: 4.9,
      capacity: 10,
      specialties: ['agbada', 'kaftan', 'senator'],
    },
  });

  console.log('✅ Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
