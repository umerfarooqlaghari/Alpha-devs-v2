import prisma from './src/lib/prisma';

async function main() {
    console.log('Clearing existing testimonials...');
    await prisma.testimonial.deleteMany({});

    console.log('Seeding testimonials...');
    await prisma.testimonial.createMany({
        data: [
            {
                author: 'Mudassir',
                role: 'Product Manager',
                company: 'Ascend Development',
                quote: `We had a very positive experience working with the team on the development of our 360-degree feedback platform. From the beginning, they took the time to understand our requirements, the overall objective of the product, and how we wanted the platform to work from both an administrator and end-user perspective.

What stood out most was their ability to translate our ideas and requirements into a functional product. The platform involved multiple components, including survey creation, participant management, different feedback relationships, user flows, and the collection and presentation of feedback. The team was able to work through these requirements and build the core functionality in a structured manner.

Communication throughout the project was also good. The team was responsive to feedback and willing to make changes and iterations as the product evolved. Whenever we identified areas that needed improvement or refinement, they were open to discussing the requirements and implementing the necessary changes.

We also appreciated their technical approach and willingness to work through challenges rather than simply providing a surface-level solution. Building a product like this requires attention to both functionality and user experience, and the team demonstrated a good understanding of the technical requirements involved.

Overall, we are happy with the work delivered and the professionalism of the team. They were cooperative, responsive, and committed to bringing our product vision to life. We would be happy to recommend them to businesses looking for a capable and reliable software development partner, particularly for custom web applications and business platforms.`,
                image: null
            },
            {
                author: 'Ben Keville',
                role: 'Owner',
                company: 'Momentum Accounting',
                quote: 'Umer and his team have been fantastic on my project from start to finish. 10/10 I will be using them again.',
                image: null
            },
            {
                author: 'Warren Lever',
                role: 'Owner',
                company: 'Construction Scenery',
                quote: 'An incredible experience. We used Alpha Devs for a large CMS for our construction business with many complex overlapping modules. Umer and his team delivered within budget and quicker than estimated. I have no hesitation in recommending this team for software projects. We are in the process of designing round 2 of our module and will be looking to use them again. Very happy.',
                image: null
            },
            {
                author: 'Rustam Ali',
                role: 'Founding Partner',
                company: 'Cenrjy Pharmaceuticals',
                quote: `Working with Alpha Devs to build our internal medicine tracking and compliance auditing platform has been an exceptional experience. Operating in the pharmaceutical space requires uncompromising data integrity, stringent audit trails, and strict regulatory compliance — and the Alpha Devs team delivered on every front.

From architecture design to production rollout, their technical depth stood out. They engineered a high-performance, secure system capable of tracking batch lifecycles in real time while maintaining tamper-proof audit logs across our entire supply and distribution chain. Complex workflows — like multi-tiered verification, batch reconciliation, and automated discrepancy alerts — were translated into an intuitive, responsive interface that our compliance officers and warehouse teams adopted with zero friction.

Their engineering standards are top-tier: clean code, rock-solid API design, robust role-based access control, and proactive communication across every sprint. They consistently met critical milestones ahead of schedule and adapted swiftly to our evolving compliance requirements.

Alpha Devs didn't just write software; they acted as genuine technical partners who understood our operational stakes. We highly recommend them to any enterprise looking for serious engineering craftsmanship and reliable execution.`,
                image: null
            },
            {
                author: 'Austin',
                role: 'Owner',
                company: 'Art Prints & Apparel',
                quote: 'Muhammad was very professional and responsive during the entire project. He took time to comb through all specific details and professionally followed up and completed all requested tasks. Would refer him for any development work.',
                image: null
            },
            {
                author: 'Mir Humayn',
                role: 'Owner',
                company: 'Zippy Spares',
                quote: 'I am pleased to recommend Umer Farooq Laghari for his exceptional work as a developer for our Shopify website, Zippy Spares. From the start of our collaboration, Umer demonstrated deep expertise, strong communication, and a commitment to quality that made him an outstanding partner throughout the project.',
                image: null
            }
        ]
    });

    console.log('✅ Testimonials seeded successfully!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
