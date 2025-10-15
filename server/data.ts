
import { DataSource } from 'typeorm';
import { Blog } from './src/blog/blog.entity';

const dataSource = new DataSource({
  type: 'mysql',
  host: 'localhost',
  port: 3306,
  username: 'root',
  password: '123456789',
  database: 'blogapp',
  entities: [Blog],
  synchronize: false,
});

const realisticBlogs = [
  {
    title: "The Rise of AI in Everyday Life",
    description: "Artificial intelligence is transforming industries and reshaping how we live and work. From smart assistants to autonomous vehicles, AI is everywhere.",
    category: "Technology",
    stage: "published",
    created_at: new Date(),
    scheduled_at: new Date(),
    image: undefined,
  },
  {
    title: "Top 10 Business Trends for 2025",
    description: "Discover the emerging business trends that will dominate in 2025, from remote work innovations to sustainable entrepreneurship.",
    category: "Business",
    stage: "published",
    created_at: new Date(),
    scheduled_at: new Date(),
    image: undefined,
  },
  {
    title: "How to Maintain a Healthy Lifestyle",
    description: "Tips and tricks for staying physically and mentally healthy in a fast-paced world. Nutrition, exercise, and mindfulness matter more than ever.",
    category: "Health",
    stage: "published",
    created_at: new Date(),
    scheduled_at: new Date(),
    image: undefined,
  },
  {
    title: "The Latest in Entertainment: Movies to Watch",
    description: "A roundup of the most anticipated movies and shows hitting theaters and streaming platforms this year.",
    category: "Entertainment",
    stage: "draft",
    created_at: new Date(),
    scheduled_at: new Date(),
    image: undefined,
  },
  {
    title: "Lifestyle Hacks for Busy People",
    description: "Small changes that can make a big impact on your daily routine, from productivity hacks to time-saving strategies.",
    category: "Lifestyle",
    stage: "draft",
    created_at: new Date(),
    scheduled_at: new Date(),
    image: undefined,
  },
  {
    title: "The Future of Electric Vehicles",
    description: "Electric vehicles are set to revolutionize the automotive industry. Explore the latest models and upcoming technologies.",
    category: "Technology",
    stage: "published",
    created_at: new Date(),
    scheduled_at: new Date(),
    image: undefined,
  },
  {
    title: "Financial Planning Tips for Millennials",
    description: "Learn how to manage your money effectively, invest smartly, and plan for a secure financial future.",
    category: "Business",
    stage: "published",
    created_at: new Date(),
    scheduled_at: new Date(),
    image: undefined,
  },
  {
    title: "Mindfulness Practices for Stress Relief",
    description: "Techniques and exercises to reduce stress and improve mental health through mindfulness and meditation.",
    category: "Health",
    stage: "published",
    created_at: new Date(),
    scheduled_at: new Date(),
    image: undefined,
  },
  {
    title: "Upcoming Music Festivals You Can’t Miss",
    description: "From jazz to EDM, explore the hottest music festivals around the world this year.",
    category: "Entertainment",
    stage: "draft",
    created_at: new Date(),
    scheduled_at: new Date(),
    image: undefined,
  },
  {
    title: "Decor Tips for a Cozy Home",
    description: "Simple and affordable ways to make your home more inviting and comfortable.",
    category: "Lifestyle",
    stage: "draft",
    created_at: new Date(),
    scheduled_at: new Date(),
    image: undefined,
  },
];

while (realisticBlogs.length < 20) {
  const i = realisticBlogs.length;
  const template = realisticBlogs[i % 10];
  realisticBlogs.push({
    ...template,
    title: template.title + ` (${i + 1})`,
    created_at: new Date(),
    scheduled_at: new Date(),
  });
}

async function seedBlogs() {
  try {
    await dataSource.initialize();
    const blogRepo = dataSource.getRepository(Blog);

    for (const blogData of realisticBlogs) {
      const blog = blogRepo.create(blogData);
      await blogRepo.save(blog);
      console.log(`Blog "${blog.title}" saved!`);
    }

    console.log('All 20 realistic blogs seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding blogs:', err);
    process.exit(1);
  }
}

seedBlogs();
