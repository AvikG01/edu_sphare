const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Course = require('../models/Course');
const Category = require('../models/Category');

const autoSeed = async () => {
  try {
    // 1. Seed Categories
    const categories = [
      {
        name: 'Programming',
        description: 'Computer programming and software development courses',
        slug: 'programming',
        icon: 'code',
        featured: true,
        order: 1
      },
      {
        name: 'Data Science',
        description: 'Data analysis, machine learning, and statistics courses',
        slug: 'data-science',
        icon: 'database',
        featured: true,
        order: 2
      },
      {
        name: 'Quantum Computing',
        description: 'Quantum computing, quantum mechanics, and quantum programming courses',
        slug: 'quantum-computing',
        icon: 'atom',
        featured: true,
        order: 3
      }
    ];

    for (const category of categories) {
      const exists = await Category.findOne({ slug: category.slug });
      if (!exists) {
        await Category.create(category);
      }
    }

    // 2. Seed Admin User
    let admin = await User.findOne({ email: 'admin@eduflow.com' });
    if (!admin) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('Admin@123', salt);

      admin = new User({
        name: 'Admin User',
        email: 'admin@eduflow.com',
        password: hashedPassword,
        role: 'admin',
        authProvider: 'email',
        location: 'Beirut, Lebanon',
        bio: 'System administrator for EduFlow',
        isVerified: true
      });
      await admin.save();
      console.log('✅ Default admin user created (admin@eduflow.com / Admin@123)');
    }

    // 3. Seed Courses
    const courseCount = await Course.countDocuments();
    if (courseCount === 0) {
      const programmingCat = await Category.findOne({ slug: 'programming' });
      const quantumCat = await Category.findOne({ slug: 'quantum-computing' });
      const dataCat = await Category.findOne({ slug: 'data-science' });

      const sampleCourses = [
        {
          title: 'Quantum Programming Fundamentals',
          description: 'Learn the fundamentals of quantum computing and programming with Qiskit and Q#. This course covers quantum mechanics basics, quantum gates, quantum algorithms, and practical quantum programming applications.',
          thumbnail: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
          instructor: admin._id,
          instructorName: admin.name,
          level: 'Intermediate',
          duration: '8 weeks',
          learningPoints: [
            'Quantum mechanics principles for computing',
            'Quantum gates and circuits',
            'Quantum algorithms: Grover\'s, Shor\'s, and quantum teleportation',
            'Quantum programming with Qiskit and Q#'
          ],
          status: 'Published',
          published: true,
          language: 'English',
          categoryId: quantumCat ? quantumCat._id : null,
          studentsCount: 15,
          rating: { avgScore: 4.8, totalReviews: 12 },
          modules: [
            {
              title: 'Introduction to Quantum Computing',
              description: 'Learn the fundamental concepts of quantum computing and how it differs from classical computing.',
              order: 1,
              lessons: [
                {
                  title: 'Quantum vs Classical Computing',
                  type: 'video',
                  content: 'In this lesson, we explore the differences between classical and quantum computing paradigms.',
                  duration: 45,
                  videoUrl: 'https://www.youtube.com/watch?v=JhHMJCUmq28',
                  order: 1
                },
                {
                  title: 'Quantum Bits (Qubits)',
                  type: 'video',
                  content: 'Understanding qubits, superposition, and entanglement.',
                  duration: 60,
                  videoUrl: 'https://www.youtube.com/watch?v=g_IaVepNDT4',
                  order: 2
                }
              ]
            }
          ]
        },
        {
          title: 'Advanced Web Development',
          description: 'Master modern web development techniques including React, Node.js, and cloud deployment. Build scalable, responsive web applications with best practices in security and performance.',
          thumbnail: 'https://images.unsplash.com/photo-1547658719-da2b51169166?ixlib=rb-4.0.3&auto=format&fit=crop&w=1164&q=80',
          instructor: admin._id,
          instructorName: admin.name,
          level: 'Advanced',
          duration: '10 weeks',
          learningPoints: [
            'Modern React with hooks and state management',
            'Node.js and Express backend development',
            'MongoDB database modeling and indexing',
            'Authentication, authorization, and security best practices'
          ],
          status: 'Published',
          published: true,
          language: 'English',
          categoryId: programmingCat ? programmingCat._id : null,
          studentsCount: 32,
          rating: { avgScore: 4.9, totalReviews: 24 },
          modules: [
            {
              title: 'Full Stack Architecture',
              description: 'Structuring modern production-ready full-stack applications.',
              order: 1,
              lessons: [
                {
                  title: 'REST API Design Principles',
                  type: 'video',
                  content: 'Designing reliable and maintainable REST APIs.',
                  duration: 40,
                  videoUrl: 'https://www.youtube.com/watch?v=-MTSQjw5DrM',
                  order: 1
                }
              ]
            }
          ]
        },
        {
          title: 'Python for Data Science & Machine Learning',
          description: 'Comprehensive guide to Python for data analysis, visualization, and building machine learning models with pandas, scikit-learn, and matplotlib.',
          thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
          instructor: admin._id,
          instructorName: admin.name,
          level: 'Beginner',
          duration: '6 weeks',
          learningPoints: [
            'Data structures and algorithms in Python',
            'Data manipulation with Pandas and NumPy',
            'Data visualization with Matplotlib and Seaborn',
            'Supervised and unsupervised learning basics'
          ],
          status: 'Published',
          published: true,
          language: 'English',
          categoryId: dataCat ? dataCat._id : null,
          studentsCount: 54,
          rating: { avgScore: 4.7, totalReviews: 38 },
          modules: [
            {
              title: 'Getting Started with Python Data Stack',
              description: 'Setup Jupyter, NumPy, and Pandas.',
              order: 1,
              lessons: [
                {
                  title: 'Introduction to Data Science Workflow',
                  type: 'video',
                  content: 'Learn how raw data is collected, cleaned, and explored.',
                  duration: 35,
                  videoUrl: 'https://www.youtube.com/watch?v=LHBE6Q9XlzI',
                  order: 1
                }
              ]
            }
          ]
        }
      ];

      for (const course of sampleCourses) {
        await Course.create(course);
      }
      console.log('✅ Sample courses seeded successfully');
    }
  } catch (error) {
    console.error('Auto-seed warning:', error.message);
  }
};

module.exports = autoSeed;
