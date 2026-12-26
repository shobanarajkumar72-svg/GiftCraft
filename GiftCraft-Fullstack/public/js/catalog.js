/* Product catalog — browser and server both read this file (single source of truth). */
const CATEGORIES = [
  {id:'birthday',emoji:'🎂',name:"Birthday Gifts",desc:"Cakes of joy, wrapped as keepsakes"},
  {id:'anniversary',emoji:'💑',name:"Anniversary Gifts",desc:"Celebrate every year, personalized"},
  {id:'valentine',emoji:'💕',name:"Valentine's Gifts",desc:"Say it with something made for two"},
  {id:'mothers',emoji:'👩',name:"Mother's Day",desc:"Thank the one who gave everything"},
  {id:'fathers',emoji:'👨',name:"Father's Day",desc:"Gifts as steady as he is"},
  {id:'graduation',emoji:'🎓',name:"Graduation Gifts",desc:"Mark the milestone in style"},
  {id:'friendship',emoji:'🧑‍🤝‍🧑',name:"Friendship Gifts",desc:"For the ones who just get it"},
  {id:'festival',emoji:'🎄',name:"Festival Gifts",desc:"Season's warmth, hand-delivered"},
  {id:'wedding',emoji:'💍',name:"Wedding Gifts",desc:"Start their story with yours"},
  {id:'corporate',emoji:'🎁',name:"Corporate Gifts",desc:"Thoughtful gifting, at scale"},
];

const PRODUCTS = [
  {id:'p1',name:'Personalized Photo Mug',cat:'Mugs',price:699,was:999,rating:4.8,reviews:412,img:'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80',thumbs:['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80','https://images.unsplash.com/photo-1571167530149-c72f2c449d3b?w=600&q=80'],customizable:true,colors:['#ffffff','#241A2E','#A8233B','#C9A15A'],sizes:['325ml','450ml'],recipients:['mom','partner','friend'],occasion:['birthday','anniversary'],desc:"A ceramic mug that carries your favourite memory into every morning coffee."},
  {id:'p2',name:'Custom Wooden Photo Frame',cat:'Frames',price:899,was:1299,rating:4.9,reviews:288,img:'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&q=80',thumbs:['https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&q=80'],customizable:true,colors:['#7a5230','#241A2E','#ffffff'],sizes:['6x8"','8x10"'],recipients:['mom','dad','partner'],occasion:['anniversary','wedding'],desc:"Solid oak framing for the photo you never want to forget."},
  {id:'p3',name:'Personalized T-Shirt',cat:'Apparel',price:549,was:799,rating:4.6,reviews:190,img:'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80',thumbs:['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80'],customizable:true,colors:['#241A2E','#ffffff','#A8233B','#4F6F52'],sizes:['S','M','L','XL'],recipients:['friend','brother','sister'],occasion:['birthday','friendship'],desc:"Soft cotton tee, printed with a name, date, or dumb inside joke."},
  {id:'p4',name:'Engraved Keychain',cat:'Accessories',price:299,was:399,rating:4.7,reviews:521,img:'https://images.unsplash.com/photo-1622560481156-01d35b3e11a5?w=600&q=80',thumbs:['https://images.unsplash.com/photo-1622560481156-01d35b3e11a5?w=600&q=80'],customizable:true,colors:['#C9A15A','#8a8a8a'],sizes:[],recipients:['friend','partner','colleague'],occasion:['graduation','friendship'],desc:"Brushed metal, hand-engraved with initials or coordinates."},
  {id:'p5',name:'Photo Cushion Cover',cat:'Home',price:649,was:899,rating:4.5,reviews:143,img:'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=600&q=80',thumbs:['https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=600&q=80'],customizable:true,colors:['#ffffff','#F1E4D2','#A8233B'],sizes:['16x16"'],recipients:['mom','partner'],occasion:['anniversary','mothers'],desc:"Velvet-touch cushion printed edge-to-edge with your photo."},
  {id:'p6',name:'Personalized Leather Diary',cat:'Stationery',price:799,was:1099,rating:4.8,reviews:97,img:'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&q=80',thumbs:['https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&q=80'],customizable:true,colors:['#7a5230','#241A2E'],sizes:[],recipients:['friend','colleague'],occasion:['graduation','corporate'],desc:"Full-grain leather journal, embossed with a name on the cover."},
  {id:'p7',name:'Custom Phone Case',cat:'Accessories',price:449,was:599,rating:4.4,reviews:266,img:'https://images.unsplash.com/photo-1601593346740-925612772716?w=600&q=80',thumbs:['https://images.unsplash.com/photo-1601593346740-925612772716?w=600&q=80'],customizable:true,colors:['#241A2E','#ffffff','#4F6F52','#A8233B'],sizes:['iPhone','Android'],recipients:['sister','brother','friend'],occasion:['birthday'],desc:"Shockproof case wrapped in the photo you can't stop looking at."},
  {id:'p8',name:'Photo Night Lamp',cat:'Home',price:999,was:1399,rating:4.9,reviews:334,img:'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80',thumbs:['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80'],customizable:true,colors:['#ffffff'],sizes:[],recipients:['mom','partner','wife'],occasion:['anniversary','valentine'],desc:"A warm acrylic lamp that glows around your favourite photo."},
  {id:'p9',name:'Engraved Bracelet',cat:'Jewellery',price:1199,was:1599,rating:4.7,reviews:176,img:'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600&q=80',thumbs:['https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600&q=80'],customizable:true,colors:['#C9A15A','#8a8a8a','#241A2E'],sizes:['S','M','L'],recipients:['wife','husband','partner'],occasion:['anniversary','valentine'],desc:"Sterling-finish bracelet with a message hidden on the inside."},
  {id:'p10',name:'Personalized Steel Bottle',cat:'Drinkware',price:599,was:849,rating:4.6,reviews:210,img:'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80',thumbs:['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80'],customizable:true,colors:['#241A2E','#A8233B','#4F6F52','#C9A15A'],sizes:['750ml'],recipients:['colleague','friend','brother'],occasion:['corporate','birthday'],desc:"Insulated steel bottle, laser-etched with a name that sticks."},
  {id:'p11',name:'Corporate Gift Hamper',cat:'Hampers',price:1899,was:2499,rating:4.5,reviews:64,img:'https://images.unsplash.com/photo-1607344645866-009c320c5ab0?w=600&q=80',thumbs:['https://images.unsplash.com/photo-1607344645866-009c320c5ab0?w=600&q=80'],customizable:false,colors:[],sizes:[],recipients:['colleague'],occasion:['corporate','festival'],desc:"A curated box of premium essentials, branded on request."},
  {id:'p12',name:'Festive Photo Ornament Set',cat:'Festival',price:499,was:699,rating:4.7,reviews:158,img:'https://images.unsplash.com/photo-1512909006721-3d6018887383?w=600&q=80',thumbs:['https://images.unsplash.com/photo-1512909006721-3d6018887383?w=600&q=80'],customizable:true,colors:['#A8233B','#C9A15A'],sizes:[],recipients:['friend','family'],occasion:['festival'],desc:"Hang your favourite memories on the tree this year."},
];

const FONT_OPTIONS = ["Fraunces","Space Mono","Inter","Georgia","cursive"];
const DESIGN_TEMPLATES = [
  {id:'d1',label:'Classic Frame'},{id:'d2',label:'Heart Border'},{id:'d3',label:'Confetti'},
  {id:'d4',label:'Minimal'},{id:'d5',label:'Floral'},{id:'d6',label:'Polaroid'},
];

if (typeof module !== 'undefined') module.exports = { CATEGORIES, PRODUCTS, FONT_OPTIONS, DESIGN_TEMPLATES };
