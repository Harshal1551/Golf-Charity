const Charity = require("../models/Charity");

const charities = [
  {
    name: "Education For All",
    shortDescription: "Providing quality education to underprivileged children",
    description: "Education For All is dedicated to ensuring every child has access to quality education. We build schools, provide learning materials, and train teachers in underserved communities.",
    category: "education",
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=400",
    coverImage: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200",
    totalRaised: 0,
  },
  {
    name: "Ocean Cleanup Initiative",
    shortDescription: "Protecting our oceans for future generations",
    description: "We organize beach cleanups, reduce plastic pollution, and advocate for marine conservation policies worldwide.",
    category: "environment",
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400",
    coverImage: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1200",
    totalRaised: 0,
  },
  {
    name: "Healthcare Heroes",
    shortDescription: "Bringing medical care to remote communities",
    description: "Healthcare Heroes provides mobile clinics, medical supplies, and health education to communities with limited access to healthcare.",
    category: "health",
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400",
    coverImage: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200",
    totalRaised: 0,
  },
  {
    name: "Animal Welfare League",
    shortDescription: "Rescuing and rehabilitating animals in need",
    description: "We rescue abandoned animals, provide veterinary care, and find loving homes for pets in need.",
    category: "animals",
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=400",
    coverImage: "https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=1200",
    totalRaised: 0,
  },
  {
    name: "Food Security Network",
    shortDescription: "Fighting hunger in local communities",
    description: "We operate food banks, community kitchens, and nutrition programs to ensure no one goes to bed hungry.",
    category: "poverty",
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=400",
    coverImage: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1200",
    totalRaised: 0,
  },
  {
    name: "Mental Health Matters",
    shortDescription: "Supporting mental health awareness and resources",
    description: "We provide counseling services, mental health education, and support groups to help individuals struggling with mental health challenges.",
    category: "health",
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1541199249251-f50e4c33c5d2?w=400",
    coverImage: "https://images.unsplash.com/photo-1541199249251-f50e4c33c5d2?w=1200",
    totalRaised: 0,
  },
  {
    name: "Green Earth Foundation",
    shortDescription: "Planting trees for a sustainable future",
    description: "We plant trees, promote reforestation, and educate communities about environmental conservation.",
    category: "environment",
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400",
    coverImage: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=1200",
    totalRaised: 0,
  },
];

const seedCharitiesIfEmpty = async () => {
  try {
    // Check if any charities exist
    const charityCount = await Charity.countDocuments();
    
    if (charityCount === 0) {
      console.log("📦 No charities found. Seeding database...");
      await Charity.insertMany(charities);
      console.log(`✅ Successfully seeded ${charities.length} charities!`);
      console.log("📋 Seeded charities:");
      charities.forEach(charity => {
        console.log(`   - ${charity.name} (${charity.category})${charity.isFeatured ? " ⭐ Featured" : ""}`);
      });
    } else {
      console.log(`✅ Database already has ${charityCount} charities. Skipping seed.`);
    }
  } catch (error) {
    console.error("❌ Error seeding charities:", error.message);
  }
};

module.exports = seedCharitiesIfEmpty;