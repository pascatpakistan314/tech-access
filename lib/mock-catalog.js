import img1 from '@/assets/product_img1.png'
import img2 from '@/assets/product_img2.png'
import img3 from '@/assets/product_img3.png'
import img4 from '@/assets/product_img4.png'
import img5 from '@/assets/product_img5.png'
import img6 from '@/assets/product_img6.png'
import img7 from '@/assets/product_img7.png'
import img8 from '@/assets/product_img8.png'
import img9 from '@/assets/product_img9.png'
import img10 from '@/assets/product_img10.png'
import img11 from '@/assets/product_img11.png'
import img12 from '@/assets/product_img12.png'

const photos = [img1, img2, img3, img4, img5, img6, img7, img8, img9, img10, img11, img12]

const categories = [
    ['gadgets', 'Gadgets', 'Small electronics for desks, travel, and everyday carry.'],
    ['home-safety', 'Home safety', 'Alarms, sensors, and cameras for the home.'],
    ['car-accessories', 'Car accessories', 'Chargers, mounts, and cabin gear for the car.'],
    ['power-charging', 'Power and charging', 'Cables, bricks, and power banks.'],
    ['health-devices', 'Health devices', 'Home health tools for everyday checks.'],
    ['fans', 'Fans', 'Desk fans and portable cooling.'],
    ['lighting', 'Lighting', 'Lamps and lights for rooms and workbenches.'],
    ['audio', 'Audio', 'Speakers, earbuds, and headphones.'],
    ['tools', 'Tools', 'Compact tools for home repairs.'],
    ['smart-home', 'Smart home', 'Plugs, sensors, and small smart-home devices.'],
]

// name, price, regular price. Several items sit under Rs 1,000 for the deals row.
const items = {
    gadgets: [
        ['Pocket label maker', 2450, 2990],
        ['Travel cable pouch', 890, 890],
        ['Desk phone stand', 750, 1100],
        ['Mini keyboard', 3490, 4200],
        ['USB card reader', 650, 650],
    ],
    'home-safety': [
        ['Door contact sensor', 1450, 1800],
        ['Indoor siren', 2200, 2600],
        ['Window alarm', 980, 980],
        ['Smoke alarm', 1890, 2300],
        ['Motion night light', 1290, 1590],
    ],
    'car-accessories': [
        ['Vent phone mount', 850, 1200],
        ['Seat-gap organizer', 1150, 1150],
        ['Trunk cargo net', 1650, 1990],
        ['12V socket splitter', 790, 790],
        ['Steering sun shade', 990, 1400],
    ],
    'power-charging': [
        ['20W wall charger', 1490, 1890],
        ['10,000 mAh power bank', 3990, 4590],
        ['Braided USB-C cable', 690, 690],
        ['3-port charging station', 2750, 3200],
        ['Car USB charger', 950, 1250],
    ],
    'health-devices': [
        ['Digital thermometer', 890, 1100],
        ['Pulse oximeter', 2450, 2990],
        ['Blood pressure monitor', 5490, 6490],
        ['Heating pad', 2190, 2590],
        ['Pill organizer', 450, 450],
    ],
    fans: [
        ['USB desk fan', 1750, 2100],
        ['Clip-on stroller fan', 1550, 1550],
        ['Rechargeable handheld fan', 1290, 1690],
        ['Quiet bedside fan', 4890, 5600],
        ['Neck fan', 2350, 2800],
    ],
    lighting: [
        ['LED desk lamp', 2890, 3400],
        ['Rechargeable work light', 1990, 2400],
        ['Motion closet light', 780, 780],
        ['Reading clip light', 1100, 1450],
        ['Warm night lamp', 1350, 1350],
    ],
    audio: [
        ['Compact Bluetooth speaker', 3290, 3990],
        ['Wired earphones', 750, 990],
        ['Over-ear headphones', 6990, 7990],
        ['Soundbar mini', 8750, 9990],
        ['Lavalier microphone', 1890, 2200],
    ],
    tools: [
        ['Precision screwdriver set', 990, 1400],
        ['Digital measuring tape', 1850, 2200],
        ['Hot glue gun', 1450, 1450],
        ['LED headlamp', 1250, 1600],
        ['Utility knife', 550, 550],
    ],
    'smart-home': [
        ['Smart plug', 1690, 2100],
        ['Temperature sensor', 1450, 1450],
        ['Wi-Fi door sensor', 2100, 2600],
        ['IR remote blaster', 2550, 2990],
        ['Smart button', 1190, 1490],
    ],
}

function htmlFor(name, categoryName) {
    return `<p>${name} is part of the ${categoryName} range at Tech Accessories.</p><ul><li>Priced in Pakistani rupees</li><li>Stock and photos come from the catalog</li><li>Payment is completed on the store payment page</li></ul>`
}

export function getMockCatalog() {
    const categoryRecords = categories.map(([slug, name, description], index) => ({
        id: String(index + 1),
        name,
        slug,
        description,
        descriptionHtml: `<p>${description}</p>`,
        count: items[slug].length,
        image: { src: photos[index % photos.length], alt: name },
    }))
    const products = []
    categories.forEach(([slug, name], categoryIndex) => {
        items[slug].forEach(([title, price, regular], itemIndex) => {
            const idNumber = categoryIndex * 10 + itemIndex + 1
            const photo = photos[(categoryIndex + itemIndex) % photos.length]
            const photo2 = photos[(categoryIndex + itemIndex + 3) % photos.length]
            products.push({
                id: String(1000 + idNumber),
                slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
                name: title,
                description: `${title} for everyday use. Part of ${name} at Tech Accessories.`,
                descriptionHtml: htmlFor(title, name),
                shortHtml: `<p>${title}. ${name}.</p>`,
                price,
                mrp: regular,
                currency: 'PKR',
                images: [
                    { src: photo, alt: title },
                    { src: photo2, alt: `${title}, alternate view` },
                ],
                category: { id: String(categoryIndex + 1), name, slug },
                categoryName: name,
                categorySlug: slug,
                tags: [{ id: slug, name, slug }],
                inStock: itemIndex !== 4,
                rating: [],
                averageRating: 0,
                reviewCount: 0,
                metaTitle: `${title} | Tech Accessories`,
                metaDescription: `Buy the ${title} from Tech Accessories. ${name} with pricing in Pakistani rupees.`,
                createdAt: new Date(Date.UTC(2026, 0, 50 - products.length)).toISOString(),
                type: 'simple',
                featured: itemIndex === 0,
            })
        })
    })
    categoryRecords.forEach((category) => {
        const first = products.find((product) => product.categorySlug === category.slug)
        if (first) category.image = first.images[0]
    })
    return { products, categories: categoryRecords }
}
