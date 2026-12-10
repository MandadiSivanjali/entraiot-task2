/* =========================================================
   Saree Elegance — products.js
   EDIT THIS FILE to change categories, sarees, prices, coupons.
   Photos: save images as images/<id>.jpg (e.g. images/1.jpg).
   ========================================================= */

const CATEGORIES = [
    { id: 'silk',      name: 'Silk Sarees',     tag: 'Rich weaves with timeless zari',   c1: '#7a1230', c2: '#c2185b', c3: '#f5d98b' },
    { id: 'cotton',    name: 'Cotton Sarees',   tag: 'Light, soft, everyday elegance',   c1: '#0f5c4d', c2: '#35b59a', c3: '#fff3c4' },
    { id: 'banarasi',  name: 'Banarasi Sarees', tag: 'Royal brocades for special days',  c1: '#5b2a86', c2: '#b25fd1', c3: '#f5d98b' },
    { id: 'designer',  name: 'Designer Sarees', tag: 'Modern styles, traditional soul',  c1: '#c2410c', c2: '#f59e0b', c3: '#ffffff' },
    { id: 'bridal',    name: 'Bridal Sarees',   tag: 'Heirloom drapes for your big day', c1: '#8b0a1a', c2: '#e11d48', c3: '#fde68a' }
];



const FREE_SHIP_AT = 3000;
const SHIPPING_FEE = 99;
const COUPONS = { SAREE10: 0.10, FESTIVE5: 0.05 };