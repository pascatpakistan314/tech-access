// Single place for Tech Accessories store facts. Edit here, not in page copy.
const RETURNS_LINE = '7-day returns for defective, damaged or wrong items'
const WARRANTY_LINE = 'Brand warranty if listed, otherwise a 7-day checking warranty'
const SHIPPING_LINE = 'Rs 200 in Multan (1-2 working days), Rs 300 for other cities (2-5 working days), free over Rs 5,000, COD nationwide, Monday to Saturday.'

export function getSite() {
    const url = String(process.env.SITE_URL || 'https://store.agenticside.io').replace(/\/$/, '')
    const phoneDisplay = '0314 0739800'
    const phoneWa = '923140739800'
    return {
        name: 'Tech Accessories',
        tagline: 'Smarter Tech. Easier Life.',
        url,
        description: 'Tech accessories, home and car gear, with cash on delivery across Pakistan and dispatch from Multan.',
        email: 'ibrahim@agenticside.io',
        phoneDisplay,
        phoneWa,
        whatsappUrl: `https://wa.me/${phoneWa}`,
        // Social profiles shown as round icon buttons in the footer. Add facebook / instagram / youtube
        // here (full https URL) once the pages exist; empty values are not rendered.
        social: {
            whatsapp: `https://wa.me/${phoneWa}`,
            facebook: '',
            instagram: '',
            youtube: '',
        },
        address: {
            street: 'Zakriya Town, Street 23',
            city: 'Multan',
            region: 'Punjab',
            country: 'Pakistan',
            line: 'Zakriya Town, Street 23, Multan, Punjab, Pakistan',
        },
        hours: 'Monday to Saturday, 10am to 7pm',
        // Same hours in machine form, for the live open/closed status. Days: 0 = Sunday.
        hoursSpec: { days: [1, 2, 3, 4, 5, 6], open: 10, close: 19, timeZone: 'Asia/Karachi' },
        dealsUnder: 1000,
        announcement: `Delivery all over Pakistan · Cash on delivery · ${RETURNS_LINE}`,
        returnsLine: RETURNS_LINE,
        warrantyLine: WARRANTY_LINE,
        shippingLine: SHIPPING_LINE,
        shipping: {
            multan: 200,
            pakistan: 300,
            freeOver: 5000,
            multanDays: '1-2 working days',
            otherDays: '2-5 working days',
            city: 'Multan',
        },
        cities: ['Multan', 'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Peshawar', 'Quetta', 'Hyderabad', 'Sialkot', 'Gujranwala', 'Bahawalpur', 'Sargodha', 'Abbottabad', 'Other'],
        payment: {
            cod: 'cod',
            cardGateway: process.env.SAFEPAY_GATEWAY_ID || 'safepay_gateway',
            cardTitle: 'Card (Safepay)',
        },
        returns: {
            windowDays: 7,
            refundDays: '5–7 working days',
            methods: 'bank transfer, JazzCash, Easypaisa, or a card reversal when the order was paid by card',
        },
        warranty: {
            fallback: WARRANTY_LINE,
        },
        trust: [
            { title: 'Delivery all over Pakistan' },
            { title: 'Cash on delivery' },
            { title: RETURNS_LINE },
            { title: 'Checked before dispatch' },
        ],
    }
}

// WooCommerce zone "Multan" matches PK postcodes 60000–60999. Other cities stay outside that range.
const CITY_FACTS = {
    Multan: { postcode: '60000', state: 'PB' },
    Lahore: { postcode: '54000', state: 'PB' },
    Karachi: { postcode: '74000', state: 'SD' },
    Islamabad: { postcode: '44000', state: 'IS' },
    Rawalpindi: { postcode: '46000', state: 'PB' },
    Faisalabad: { postcode: '38000', state: 'PB' },
    Peshawar: { postcode: '25000', state: 'KP' },
    Quetta: { postcode: '87300', state: 'BA' },
    Hyderabad: { postcode: '71000', state: 'SD' },
    Sialkot: { postcode: '51310', state: 'PB' },
    Gujranwala: { postcode: '52250', state: 'PB' },
    Bahawalpur: { postcode: '63100', state: 'PB' },
    Sargodha: { postcode: '40100', state: 'PB' },
    Abbottabad: { postcode: '22010', state: 'KP' },
    Other: { postcode: '', state: '' },
}

export function cityFacts(city) {
    return CITY_FACTS[String(city || '').trim()] || { postcode: '', state: '' }
}

export function shippingQuote(city, subtotal) {
    const site = getSite()
    const amount = Number(subtotal) || 0
    const name = String(city || '').trim()
    const local = name.toLowerCase() === site.shipping.city.toLowerCase()
    const facts = cityFacts(name)
    const free = amount >= site.shipping.freeOver
    const title = free ? 'Free delivery' : (local ? 'Delivery in Multan' : 'Delivery across Pakistan')
    return {
        fee: free ? 0 : (local ? site.shipping.multan : site.shipping.pakistan),
        label: title,
        title,
        methodId: free ? 'free_shipping' : 'flat_rate',
        days: cityDays(name, site),
        postcode: facts.postcode,
        state: facts.state,
    }
}

function cityDays(city, site) {
    if (String(city || '').trim().toLowerCase() === site.shipping.city.toLowerCase()) return site.shipping.multanDays
    return site.shipping.otherDays
}

export function isValidPkPhone(value) {
    const digits = String(value || '').replace(/\D/g, '')
    return /^03\d{9}$/.test(digits)
}

export function normalizePkPhone(value) {
    const digits = String(value || '').replace(/\D/g, '')
    if (digits.startsWith('92') && digits.length === 12) return `0${digits.slice(2)}`
    return digits
}
