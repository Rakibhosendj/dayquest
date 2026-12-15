const $=id=>document.getElementById(id), today=()=>new Date().toISOString().slice(0,10);
function isMoneyAmountInput(input){
 if(!(input instanceof HTMLInputElement)||input.type!=='number'||input.readOnly||input.disabled)return false;
 const identity=[input.id,input.name,input.className,input.getAttribute('aria-label')||'',input.dataset.field||''].join(' ');
 return /(amount|cost|discount|rate|price|paid|payment|settlement|balance)/i.test(identity);
}
document.addEventListener('focusin',event=>{
 const input=event.target;
 if(!isMoneyAmountInput(input)||input.value.trim()===''||!Number.isFinite(Number(input.value))||Number(input.value)!==0)return;
 input.dataset.zeroEntryDefault=input.value;
 input.dataset.zeroEntryCleared='true';
 input.value='';
});
document.addEventListener('focusout',event=>{
 const input=event.target;
 if(!(input instanceof HTMLInputElement)||input.dataset.zeroEntryCleared!=='true')return;
 if(input.value.trim()==='')input.value=input.dataset.zeroEntryDefault||'0';
 delete input.dataset.zeroEntryDefault;
 delete input.dataset.zeroEntryCleared;
});

const appPageHistory=[];
let accountSettlementReturn=null;
let adminCloudUnlocked=false;
const ADMIN_PASSWORD_ITERATIONS=310000;
const SIDE_MENU_DEFAULT_ORDER=['overview','transactions','setup','operations','reports','accounts','family'];
const SIDE_MENU_PREVIOUS_DEFAULT_ORDER=['overview','transactions','operations','accounts','family','reports','setup'];
const SIDE_MENU_LEGACY_SECTION_MAP={home:'overview',expenses:'transactions',income:'transactions',sales:'transactions',inventory:'operations',production:'operations',budget:'operations',supplierAccounts:'accounts',accounts:'accounts',loans:'accounts',meals:'family',quests:'family',reports:'reports',profile:'setup',settings:'setup'};
function normalizeSideMenuOrder(value){
 const valid=new Set(SIDE_MENU_DEFAULT_ORDER);
 const picked=Array.isArray(value)?value.map(key=>SIDE_MENU_LEGACY_SECTION_MAP[key]||key).filter(key=>valid.has(key)):[];
 if(picked.length===SIDE_MENU_PREVIOUS_DEFAULT_ORDER.length&&picked.every((key,index)=>key===SIDE_MENU_PREVIOUS_DEFAULT_ORDER[index]))return [...SIDE_MENU_DEFAULT_ORDER];
 return [...new Set([...picked,...SIDE_MENU_DEFAULT_ORDER])];
}
const DEFAULT_PRODUCT_DICTIONARY=[{"english":"Rice","bangla":"চাল"},{"english":"Miniket Rice","bangla":"মিনিকেট চাল"},{"english":"Nazirshail Rice","bangla":"নাজিরশাইল চাল"},{"english":"Basmati Rice","bangla":"বাসমতী চাল"},{"english":"Brown Rice","bangla":"লাল চাল"},{"english":"Flattened Rice (Chira)","bangla":"চিড়া"},{"english":"Puffed Rice (Muri)","bangla":"মুড়ি"},{"english":"Wheat Flour (Atta)","bangla":"আটা"},{"english":"All-purpose Flour (Maida)","bangla":"ময়দা"},{"english":"Semolina (Suji)","bangla":"সুজি"},{"english":"Vermicelli (Shemai)","bangla":"সেমাই"},{"english":"Lentils (Dal)","bangla":"ডাল"},{"english":"Red Lentils (Masoor Dal)","bangla":"মসুর ডাল"},{"english":"Yellow Split Peas (Moong Dal)","bangla":"মুগ ডাল"},{"english":"Chickpeas (Chhola)","bangla":"ছোলা"},{"english":"Black Gram (Mashkalai Dal)","bangla":"মাষকলাই ডাল"},{"english":"Peas","bangla":"মটরশুঁটি"},{"english":"Soybean Oil","bangla":"সয়াবিন তেল"},{"english":"Mustard Oil","bangla":"সরিষার তেল"},{"english":"Palm Oil","bangla":"পাম তেল"},{"english":"Ghee","bangla":"ঘি"},{"english":"Salt","bangla":"লবণ"},{"english":"Sugar","bangla":"চিনি"},{"english":"Jaggery","bangla":"গুড়"},{"english":"Tea","bangla":"চা"},{"english":"Coffee","bangla":"কফি"},{"english":"Milk","bangla":"দুধ"},{"english":"Powdered Milk","bangla":"গুঁড়া দুধ"},{"english":"Yogurt","bangla":"দই"},{"english":"Butter","bangla":"মাখন"},{"english":"Cheese","bangla":"পনির"},{"english":"Eggs","bangla":"ডিম"},{"english":"Chicken","bangla":"মুরগি"},{"english":"Beef","bangla":"গরুর মাংস"},{"english":"Mutton","bangla":"খাসির মাংস"},{"english":"Fish","bangla":"মাছ"},{"english":"Hilsa Fish","bangla":"ইলিশ মাছ"},{"english":"Rohu Fish","bangla":"রুই মাছ"},{"english":"Tilapia Fish","bangla":"তেলাপিয়া মাছ"},{"english":"Prawns","bangla":"চিংড়ি"},{"english":"Dried Fish","bangla":"শুঁটকি"},{"english":"Potato","bangla":"আলু"},{"english":"Onion","bangla":"পেঁয়াজ"},{"english":"Garlic","bangla":"রসুন"},{"english":"Ginger","bangla":"আদা"},{"english":"Tomato","bangla":"টমেটো"},{"english":"Green Chilli","bangla":"কাঁচা মরিচ"},{"english":"Red Chilli Powder","bangla":"মরিচ গুঁড়া"},{"english":"Turmeric Powder","bangla":"হলুদ গুঁড়া"},{"english":"Cumin","bangla":"জিরা"},{"english":"Coriander","bangla":"ধনিয়া"},{"english":"Cinnamon","bangla":"দারুচিনি"},{"english":"Cardamom","bangla":"এলাচ"},{"english":"Cloves","bangla":"লবঙ্গ"},{"english":"Bay Leaf","bangla":"তেজপাতা"},{"english":"Black Pepper","bangla":"গোলমরিচ"},{"english":"Brinjal (Eggplant)","bangla":"বেগুন"},{"english":"Cucumber","bangla":"শসা"},{"english":"Carrot","bangla":"গাজর"},{"english":"Cauliflower","bangla":"ফুলকপি"},{"english":"Cabbage","bangla":"বাঁধাকপি"},{"english":"Pumpkin","bangla":"মিষ্টি কুমড়া"},{"english":"Bottle Gourd","bangla":"লাউ"},{"english":"Spinach","bangla":"পালং শাক"},{"english":"Red Amaranth","bangla":"লাল শাক"},{"english":"Coriander Leaves","bangla":"ধনেপাতা"},{"english":"Lemon","bangla":"লেবু"},{"english":"Green Banana","bangla":"কাঁচা কলা"},{"english":"Banana","bangla":"কলা"},{"english":"Mango","bangla":"আম"},{"english":"Jackfruit","bangla":"কাঁঠাল"},{"english":"Apple","bangla":"আপেল"},{"english":"Orange","bangla":"কমলা"},{"english":"Papaya","bangla":"পেঁপে"},{"english":"Bread","bangla":"পাউরুটি"},{"english":"Biscuits","bangla":"বিস্কুট"},{"english":"Noodles","bangla":"নুডলস"},{"english":"Pasta","bangla":"পাস্তা"},{"english":"Tomato Sauce","bangla":"টমেটো সস"},{"english":"Chips","bangla":"চিপস"},{"english":"Dates","bangla":"খেজুর"},{"english":"Peanuts","bangla":"চিনাবাদাম"},{"english":"Bathing Soap","bangla":"গোসলের সাবান"},{"english":"Laundry Detergent","bangla":"কাপড় কাচার ডিটারজেন্ট"},{"english":"Dishwashing Liquid","bangla":"বাসন ধোয়ার তরল"},{"english":"Dishwashing Bar","bangla":"বাসন ধোয়ার সাবান"},{"english":"Shampoo","bangla":"শ্যাম্পু"},{"english":"Toothpaste","bangla":"টুথপেস্ট"},{"english":"Toothbrush","bangla":"টুথব্রাশ"},{"english":"Tissue Paper","bangla":"টিস্যু পেপার"},{"english":"Toilet Cleaner","bangla":"টয়লেট ক্লিনার"},{"english":"Floor Cleaner","bangla":"মেঝে পরিষ্কারের তরল"},{"english":"Phenyl","bangla":"ফিনাইল"},{"english":"Drinking Water","bangla":"পানীয় জল"},{"english":"LPG Gas","bangla":"এলপিজি গ্যাস"},{"english":"Matchbox","bangla":"দেশলাই"},{"english":"Mosquito Coil","bangla":"মশার কয়েল"},{"english":"Light Bulb","bangla":"বৈদ্যুতিক বাল্ব"},{"english":"Battery","bangla":"ব্যাটারি"},{"english":"Candle","bangla":"মোমবাতি"},{"english":"Baby Diaper","bangla":"শিশুর ডায়াপার"},{"english":"Sanitary Napkin","bangla":"স্যানিটারি ন্যাপকিন"},{"english":"Garbage Bag","bangla":"ময়লার ব্যাগ"}];
function normalizeProductIdentity(value){return String(value??'').normalize('NFC').replace(/\s+/g,' ').trim()}
const DEFAULT_PRODUCT_CATEGORIES=['Staples','Vegetables','Fruits','Fish & Meat','Dairy & Bakery','Beverages','Spices & Condiments','Household','Personal Care','Health & Medicine','Baby Care','Education & Stationery','Clothing','Utilities','Assets','Fixed Ex.','Other','Uncategorised'];
const DEFAULT_PRODUCT_TYPES=['Grains & Flour','Pulses & Legumes','Cooking Oils & Fats','Spices & Seasonings','Vegetables','Fruits','Fish & Seafood','Meat & Eggs','Dairy','Bakery & Snacks','Beverages','Cleaning Supplies','Personal Care','Health & Medicine','Baby Care','Sanitary Care','Fuel & Utilities','Household Supplies','Stationery','Clothing','Assets','Other'];
function defaultProductClassification(english,bangla=''){
 const name=(normalizeProductIdentity(english)+' '+normalizeProductIdentity(bangla)).toLocaleLowerCase();
 const has=pattern=>pattern.test(name);
 if(has(/\b(diaper|baby wipe|baby formula)\b|ডায়াপার|ডায়াপার|শিশুর/))return {category:'Baby Care',productType:'Baby Care',meal:false};
 if(has(/\b(sanitary napkin|sanitary pad|menstrual|period pad)\b|স্যানিটারি ন্যাপকিন/))return {category:'Personal Care',productType:'Sanitary Care',meal:false};
 if(has(/\b(paracetamol|medicine|tablet|capsule|syrup|antacid|bandage|antiseptic)\b|ওষুধ|ঔষধ/))return {category:'Health & Medicine',productType:'Health & Medicine',meal:false};
 if(has(/\b(fridge|refrigerator|air conditioner|washing machine|computer|laptop|furniture|table|chair|bed|almirah|wardrobe|ceiling fan|television)\b|ফ্রিজ|আলমারি|আসবাব/))return {category:'Assets',productType:'Assets',meal:false};
 if(has(/\b(lpg gas|cooking gas|gas cylinder|electricity|water bill|utility)\b|এলপিজি|গ্যাস/))return {category:'Utilities',productType:'Fuel & Utilities',meal:false};
 if(has(/\b(laundry detergent|dishwashing|toilet cleaner|floor cleaner|phenyl|bleach|detergent|cleaner|cleaning liquid)\b|ডিটারজেন্ট|ক্লিনার|ফিনাইল/))return {category:'Household',productType:'Cleaning Supplies',meal:false};
 if(has(/\b(bathing soap|shampoo|toothpaste|toothbrush|tissue paper|face wash|lotion|deodorant)\b|শ্যাম্পু|টুথপেস্ট|টুথব্রাশ|সাবান|টিস্যু/))return {category:'Personal Care',productType:'Personal Care',meal:false};
 if(has(/\b(matchbox|mosquito coil|light bulb|battery|candle|garbage bag|dustbin|plastic bucket)\b|দেশলাই|কয়েল|কয়েল|বাল্ব|ব্যাটারি|মোমবাতি|ময়লার ব্যাগ/))return {category:'Household',productType:'Household Supplies',meal:false};
 if(has(/\b(notebook|exercise book|pen|pencil|eraser|school bag|stationery|paper)\b|খাতা|কলম|পেন্সিল/))return {category:'Education & Stationery',productType:'Stationery',meal:false};
 if(has(/\b(shirt|trouser|pants|clothing|dress|saree|lungi|shoe|sandal|sock)\b|শার্ট|পোশাক|জুতা|স্যান্ডেল/))return {category:'Clothing',productType:'Clothing',meal:false};
 if(has(/\b(rice|chira|muri|wheat flour|atta|maida|semolina|suji|vermicelli|shemai)\b|চাল|চিড়া|মুড়ি|আটা|ময়দা|সুজি|সেমাই/))return {category:'Staples',productType:'Grains & Flour',meal:true};
 if(has(/\b(lentil|dal|chickpea|chhola|black gram|mashkalai|moong|split pea|peas)\b|ডাল|ছোলা|মটরশুঁটি/))return {category:'Staples',productType:'Pulses & Legumes',meal:true};
 if(has(/\b(soybean oil|mustard oil|palm oil|cooking oil|ghee)\b|সয়াবিন তেল|সরিষার তেল|পাম তেল|ঘি/))return {category:'Staples',productType:'Cooking Oils & Fats',meal:true};
 if(has(/\b(coriander leaves)\b|ধনেপাতা/))return {category:'Vegetables',productType:'Vegetables',meal:true};
 if(has(/\b(salt|sugar|jaggery|red chilli powder|turmeric powder|cumin|coriander|cinnamon|cardamom|cloves|bay leaf|black pepper)\b|লবণ|চিনি|গুড়|মরিচ গুঁড়া|হলুদ গুঁড়া|জিরা|ধনিয়া|দারুচিনি|এলাচ|লবঙ্গ|তেজপাতা|গোলমরিচ/))return {category:'Spices & Condiments',productType:'Spices & Seasonings',meal:true};
 if(has(/\b(tea|coffee|drinking water|soft drink|juice)\b|চা|কফি|পানীয় জল/))return {category:'Beverages',productType:'Beverages',meal:true};
 if(has(/\b(milk|powdered milk|yogurt|butter|cheese)\b|দুধ|দই|মাখন|পনির/))return {category:'Dairy & Bakery',productType:'Dairy',meal:true};
 if(has(/\b(chicken|beef|mutton|egg|eggs)\b|মুরগি|গরুর মাংস|খাসির মাংস|ডিম/))return {category:'Fish & Meat',productType:'Meat & Eggs',meal:true};
 if(has(/\b(fish|hilsa|rohu|tilapia|prawn|shrimp|dried fish)\b|মাছ|ইলিশ|রুই|তেলাপিয়া|চিংড়ি|শুঁটকি/))return {category:'Fish & Meat',productType:'Fish & Seafood',meal:true};
 if(has(/\b(potato|onion|garlic|ginger|tomato|green chilli|brinjal|eggplant|cucumber|carrot|cauliflower|cabbage|pumpkin|bottle gourd|spinach|amaranth|coriander leaves|lemon|green banana)\b|আলু|পেঁয়াজ|রসুন|আদা|টমেটো|মরিচ|বেগুন|শসা|গাজর|ফুলকপি|বাঁধাকপি|কুমড়া|লাউ|শাক|ধনেপাতা|লেবু|কাঁচা কলা/))return {category:'Vegetables',productType:'Vegetables',meal:true};
 if(has(/\b(banana|mango|jackfruit|apple|orange|papaya|dates|grapes|guava|watermelon)\b|কলা|আম|কাঁঠাল|আপেল|কমলা|পেঁপে|খেজুর/))return {category:'Fruits',productType:'Fruits',meal:true};
 if(has(/\b(bread|biscuits|noodles|pasta|tomato sauce|chips|peanuts)\b|পাউরুটি|বিস্কুট|নুডলস|পাস্তা|সস|চিপস|চিনাবাদাম/))return {category:'Dairy & Bakery',productType:'Bakery & Snacks',meal:true};
 return {category:'Other',productType:'Other',meal:false};
}
function normalizeProductDictionary(entries){
 const source=Array.isArray(entries)?entries:DEFAULT_PRODUCT_DICTIONARY;
 const seen=new Set();
 return source.map(item=>{
  const english=normalizeProductIdentity(item?.english??item?.en??''),bangla=normalizeProductIdentity(item?.bangla??item?.bn??'');
  const aliases=Array.isArray(item?.aliases)?item.aliases.map(normalizeProductIdentity).filter(Boolean):[];
  const defaults=defaultProductClassification(english,bangla);
  if(english.toLocaleLowerCase()==='coriander leaves')aliases.push('ধনিয়া পাতা','ধনিয়া পাতা');
  return {english,bangla,aliases:[...new Map(aliases.map(alias=>[productMasterKey(alias),alias])).values()],meal:typeof item?.meal==='boolean'?item.meal:defaults.meal,category:normalizeProductIdentity(item?.category||defaults.category),productType:normalizeProductIdentity(item?.productType||item?.type||defaults.productType)};
 }).filter(item=>{
  if(!item.english)return false;
  const key=productMasterKey(item.english);if(seen.has(key))return false;seen.add(key);return true;
 });
}
const load=()=>{try{return JSON.parse(localStorage.getItem('dayquest_v1'))||{expenses:[],quests:[],checks:{}}}catch{return{expenses:[],quests:[],checks:{}}}};
let settlingOpeningBalance=null,db=load(),deferredInstall=null,editingExpenseId=null,editingIncomeId=null,collectingIncomeId=null,settlingExpenseId=null,activeSupplierName=null,payingSupplierName=null,editingPaymentHistoryTarget=null,purchaseLines=[],editingPurchaseBillId=null,purchaseBillOriginalDate='',salesMemoLines=[],editingSalesMemoId=null,editingQuickActionId=null,editingLoanId=null,settlingLoanId=null;
let expenseSelectionMode=false;const selectedExpenseIds=new Set();let visibleExpenseRows=[];
db.sideMenuOrder=normalizeSideMenuOrder(db.sideMenuOrder);
let quickActionMode='add',activeBazarListId=null,activeGeneralBudgetId=null;
db.expenses=Array.isArray(db.expenses)?db.expenses:[];
db.expenses.forEach(x=>{if(!['family','member','unassigned','members'].includes(x.costType))x.costType=x.costMember?'member':'unassigned';x.costMember=String(x.costMember||'').trim();if(x.costType==='member'&&!x.costMember)x.costType='unassigned'});
db.expenseNames=db.expenseNames||['Groceries','Meal','Transport','Fuel','Rent','Electricity','Internet','Medicine','Shopping','Other'];
db.quickActions=Array.isArray(db.quickActions)?db.quickActions:[];
db.purchaseCategories=Array.isArray(db.purchaseCategories)&&db.purchaseCategories.length?db.purchaseCategories:['Assets','Staples','Fixed Ex.'];
db.productTypes=Array.isArray(db.productTypes)&&db.productTypes.length?db.productTypes:['Food & Grocery','Medicine','Household','Personal Care','Clothing','Education','Utilities','Other'];
db.productTypes=[...new Map(db.productTypes.map(n=>[String(n||'').trim().toLocaleLowerCase(),String(n||'').trim()]).filter(([key,value])=>key&&value))].map(([key,value])=>value);
DEFAULT_PRODUCT_CATEGORIES.forEach(name=>{if(!db.purchaseCategories.some(value=>productMasterKey(value)===productMasterKey(name)))db.purchaseCategories.push(name)});
DEFAULT_PRODUCT_TYPES.forEach(name=>{if(!db.productTypes.some(value=>productMasterKey(value)===productMasterKey(name)))db.productTypes.push(name)});
db.settings=db.settings&&typeof db.settings==='object'?db.settings:{};
db.settings.notificationPreferences={dailyQuest:true,expenseDue:true,incomeDue:true,loanGiven:true,loanTaken:true,enabled:false,...(db.settings.notificationPreferences&&typeof db.settings.notificationPreferences==='object'?db.settings.notificationPreferences:{})};
if(!/^#[0-9a-f]{6}$/i.test(String(db.settings.themeColor||'')))db.settings.themeColor='#263b5c';if(!/^#[0-9a-f]{6}$/i.test(String(db.settings.backgroundColor||'')))db.settings.backgroundColor='#f3f5f9';if(!/^#[0-9a-f]{6}$/i.test(String(db.settings.sideMenuColor||'')))db.settings.sideMenuColor='#111d30';if(!/^#[0-9a-f]{6}$/i.test(String(db.settings.topBarColor||'')))db.settings.topBarColor='#101827';if(!/^#[0-9a-f]{6}$/i.test(String(db.settings.quickButtonColor||'')))db.settings.quickButtonColor='#ee7d2f';
if(!/^#[0-9a-f]{6}$/i.test(String(db.settings.quickButtonColor||'')))db.settings.quickButtonColor='#ee7d2f';
if(typeof db.settings.quickButtonVibration!=='boolean')db.settings.quickButtonVibration=true;
db.productDictionary=normalizeProductDictionary(db.productDictionary);db.settings.mealDictionaryDefaultsApplied=true;
if(typeof db.settings.requireSupplierForDuePurchase!=='boolean')db.settings.requireSupplierForDuePurchase=true;if(typeof db.settings.allowPurchaseBillEdits!=='boolean')db.settings.allowPurchaseBillEdits=true;if(typeof db.settings.bankCreditOption!=='boolean')db.settings.bankCreditOption=false;
db.units=Array.isArray(db.units)&&db.units.length?db.units:['pcs','kg','g','litre','ml','hour','day','packet','box','trip','month'];
db.units=[...new Map(db.units.map(n=>[String(n||'').trim().toLocaleLowerCase(),String(n||'').trim()]).filter(([key,value])=>key&&value))].map(([key,value])=>value);
db.incomes=Array.isArray(db.incomes)?db.incomes:[];
db.loans=Array.isArray(db.loans)?db.loans:[];
db.loans.forEach(loan=>{loan.id=String(loan.id||crypto.randomUUID());loan.type=loan.type==='taken'?'taken':'given';loan.party=String(loan.party||'').trim();loan.amount=Math.max(0,Number(loan.amount)||0);loan.method=loan.method==='Bank'?'Bank':'Cash';loan.date=String(loan.date||'');loan.dueDate=String(loan.dueDate||'');loan.note=String(loan.note||'');loan.settlements=Array.isArray(loan.settlements)?loan.settlements:[];loan.installmentFrequency=['weekly','fortnightly','monthly'].includes(loan.installmentFrequency)?loan.installmentFrequency:'monthly';loan.installments=Array.isArray(loan.installments)?loan.installments:[];if(!loan.installments.length&&loan.dueDate)loan.installments=[{id:'legacy-'+loan.id,dueDate:loan.dueDate,amount:loan.amount}];loan.installments=loan.installments.map((item,index)=>({id:String(item.id||('installment-'+(index+1)+'-'+loan.id)),dueDate:String(item.dueDate||''),amount:Math.max(0,Number(item.amount)||0)})).filter(item=>item.dueDate&&item.amount>0);if(loan.installments.length)loan.dueDate=loan.installments[loan.installments.length-1].dueDate;loan.installmentCount=Math.max(1,Math.floor(Number(loan.installmentCount)||loan.installments.length||1))});
db.incomeHeads=Array.isArray(db.incomeHeads)?db.incomeHeads:['Salary','Business','Sales','Freelance','Rent','Gift','Other'];
db.incomes.forEach(x=>{if(x.source&&!db.incomeHeads.includes(x.source))db.incomeHeads.push(x.source)});
db.profile=db.profile&&typeof db.profile==='object'?db.profile:{name:'',phone:'',address:'',openingCash:0,openingBank:0};
db.profile.address=String(db.profile.address||'');
['openingCashEntries','openingBankEntries'].forEach(key=>{db.profile[key]=Array.isArray(db.profile[key])?db.profile[key].filter(x=>x&&Number(x.amount)>0).map(x=>({id:String(x.id||crypto.randomUUID()),amount:Math.max(0,Number(x.amount)||0),member:String(x.member||''),date:String(x.date||today())})):[]});
if(!db.profile.openingCashEntries.length&&Number(db.profile.openingCash)>0)db.profile.openingCashEntries=[{id:crypto.randomUUID(),amount:Number(db.profile.openingCash),member:'',date:today()}];
if(!db.profile.openingBankEntries.length&&Number(db.profile.openingBank)>0)db.profile.openingBankEntries=[{id:crypto.randomUUID(),amount:Number(db.profile.openingBank),member:'',date:today()}];
db.profile.openingCash=0;db.profile.openingBank=0;
db.profile.openingLoans=Array.isArray(db.profile.openingLoans)?db.profile.openingLoans.filter(item=>item&&String(item.party||'').trim()&&Number(item.amount)>0).map(item=>({id:String(item.id||crypto.randomUUID()),party:String(item.party||'').trim(),type:item.type==='taken'?'taken':'given',amount:Math.max(0,Number(item.amount)||0),member:String(item.member||''),date:String(item.date||today())})):[];
['openingDebtors','openingCreditors'].forEach(key=>{db.profile[key]=Array.isArray(db.profile[key])?db.profile[key].filter(item=>item&&String(item.party||item.name||item.supplier||item.creditor||'').trim()&&Number(item.amount)>0).map(item=>({...item,id:String(item.id||crypto.randomUUID()),party:String(item.party||item.name||item.supplier||item.creditor||'').trim(),amount:Math.max(0,Number(item.amount)||0),date:String(item.date||item.entryDate||today()),settlements:Array.isArray(item.settlements)?item.settlements:Array.isArray(item.payments)?item.payments:[]})):[]});
db.profile.phone=String(db.profile.phone||'');db.profile.phone2=String(db.profile.phone2||'');
db.profile.familyName=String(db.profile.familyName||'');
db.profile.photoData=typeof db.profile.photoData==='string'&&db.profile.photoData.startsWith('data:image/')?db.profile.photoData:'';
['country','division','district','subDistrict','village','road','religion','gender','birthDate'].forEach(field=>db.profile[field]=String(db.profile[field]||''));
db.familyMembers=Array.isArray(db.familyMembers)?db.familyMembers.map(n=>String(n||'').trim()).filter(Boolean):[];
db.familyMembers=[...new Map(db.familyMembers.map(n=>[n.toLocaleLowerCase(),n])).values()];
db.guestPeople=Array.isArray(db.guestPeople)?db.guestPeople.map(n=>String(n||'').trim()).filter(Boolean):[];
db.guestPeople=[...new Map(db.guestPeople.map(n=>[n.toLocaleLowerCase(),n])).values()];
db.guestRelations=db.guestRelations&&typeof db.guestRelations==='object'&&!Array.isArray(db.guestRelations)?db.guestRelations:{};
db.guests=Array.isArray(db.guests)?db.guests.filter(g=>g&&Array.isArray(g.members)&&g.members.length&&/^\d{4}-\d{2}-\d{2}$/.test(String(g.entryDate||''))):[];db.guests.forEach(g=>{g.relation=String(g.relation||'')});
db.guests.forEach(g=>{g.id=g.id||crypto.randomUUID();g.members=uniquePeople(g.members);g.outDate=String(g.outDate||'');if(g.outDate&&g.outDate<g.entryDate)g.outDate='';g.purpose=String(g.purpose||'');g.relation=String(g.relation||'');g.members.forEach(n=>{if(!db.guestPeople.some(x=>x.toLocaleLowerCase()===n.toLocaleLowerCase())&&!db.familyMembers.some(x=>x.toLocaleLowerCase()===n.toLocaleLowerCase()))db.guestPeople.push(n)})});
function uniquePeople(names){return [...new Map((names||[]).map(n=>String(n||'').trim()).filter(Boolean).map(n=>[n.toLocaleLowerCase(),n])).values()]}
function assignablePeople(){return uniquePeople([...db.familyMembers,...db.guestPeople])}
function memberProfileKey(name){return String(name||'').trim().toLocaleLowerCase()}
function composeMemberAddress(p){return [p?.road,p?.village,p?.subDistrict,p?.district,p?.division,p?.country].map(v=>String(v||'').trim()).filter(Boolean).join(', ')}

const BD_LOCATION_DATA_URL='https://iqbalhasandev.github.io/bangladesh-geo-json/bangladesh-geo.json';
let bdLocationTree=null;
function locationName(item){const value=item?.name;return String(typeof value==='object'?(value.en||value.local||''):(value||item?.name_en||'')).trim()}
function locationChildren(list){return Array.isArray(list)?list:[]}
async function loadBangladeshLocations(){
 if(bdLocationTree)return bdLocationTree;
 try{
  const cached=localStorage.getItem('dayquest-bd-location-tree-v1');
  if(cached){const parsed=JSON.parse(cached);if(Array.isArray(parsed)&&parsed.length){bdLocationTree=parsed;return parsed}}
 }catch{}
 try{
  const response=await fetch(BD_LOCATION_DATA_URL,{cache:'force-cache'});
  if(!response.ok)throw new Error('Location data unavailable');
  const data=await response.json();
  const tree=Array.isArray(data)?data:(Array.isArray(data.divisions)?data.divisions:[]);
  if(tree.length){bdLocationTree=tree;try{localStorage.setItem('dayquest-bd-location-tree-v1',JSON.stringify(tree))}catch{}}
 }catch(error){console.warn('Bangladesh location list could not be loaded; manual address entry remains available.',error)}
 return bdLocationTree||[];
}
function setLocationOptions(inputId,values){
 const input=$(inputId);if(!input)return;
 const listId=input.getAttribute('list'),list=listId?$(listId):null;if(!list)return;
 list.innerHTML=[...new Set(values.map(v=>String(v||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b)).map(v=>`<option value="${esc(v)}"></option>`).join('');
}
function attachAddressCascade(prefix){
 const country=$(prefix+'Country'),division=$(prefix+'Division'),district=$(prefix+'District'),subDistrict=$(prefix+'SubDistrict');
 if(!country||!division||!district||!subDistrict)return;
 const update=async()=>{
  const tree=await loadBangladeshLocations();
  const isBangladesh=/^bangladesh$/i.test(country.value.trim());
  if(!isBangladesh){setLocationOptions(division.id,[]);setLocationOptions(district.id,[]);setLocationOptions(subDistrict.id,[]);return}
  const divisions=tree.map(locationName).filter(Boolean);
  setLocationOptions(division.id,divisions);
  const selectedDivision=tree.find(x=>locationName(x).toLocaleLowerCase()===division.value.trim().toLocaleLowerCase());
  const districts=locationChildren(selectedDivision?.districts);
  setLocationOptions(district.id,districts.map(locationName));
  const selectedDistrict=districts.find(x=>locationName(x).toLocaleLowerCase()===district.value.trim().toLocaleLowerCase());
  setLocationOptions(subDistrict.id,locationChildren(selectedDistrict?.upazilas).map(locationName));
 };
 country.addEventListener('change',update);country.addEventListener('input',update);
 division.addEventListener('change',()=>{district.value='';subDistrict.value='';update()});
 division.addEventListener('input',()=>{district.value='';subDistrict.value='';update()});
 district.addEventListener('change',()=>{subDistrict.value='';update()});
 district.addEventListener('input',()=>{subDistrict.value='';update()});
 update();
}
function initializeAddressCascades(){
 ['signup','profile','memberProfile','salesMemo'].forEach(attachAddressCascade);
}
function ensureMemberProfile(name){
 const key=memberProfileKey(name);if(!key)return null;
 db.memberProfiles=db.memberProfiles&&typeof db.memberProfiles==='object'&&!Array.isArray(db.memberProfiles)?db.memberProfiles:{};
 const p=db.memberProfiles[key]&&typeof db.memberProfiles[key]==='object'?db.memberProfiles[key]:{};
 db.memberProfiles[key]={fullName:String(name).trim(),phone:'',phone2:'',email:'',gender:'',religion:'',birthDate:'',relation:'',occupation:'',country:'',division:'',district:'',subDistrict:'',village:'',road:'',notes:'',photoData:'',...p};
 db.memberProfiles[key].photoData=typeof db.memberProfiles[key].photoData==='string'&&db.memberProfiles[key].photoData.startsWith('data:image/')?db.memberProfiles[key].photoData:'';
 return db.memberProfiles[key];
}
function ensureAccountHolderMember(){
 const name=String(db.profile?.name||'').trim();if(!name)return;
 db.familyMembers=uniquePeople([name,...(db.familyMembers||[])]);
 db.incomePeople=uniquePeople([name,...(db.incomePeople||[])]);
 const p=ensureMemberProfile(name);Object.assign(p,{phone:p.phone||db.profile.phone||'',phone2:p.phone2||db.profile.phone2||'',gender:p.gender||db.profile.gender||'',religion:p.religion||db.profile.religion||'',birthDate:p.birthDate||db.profile.birthDate||'',country:p.country||db.profile.country||'',division:p.division||db.profile.division||'',district:p.district||db.profile.district||'',subDistrict:p.subDistrict||db.profile.subDistrict||'',village:p.village||db.profile.village||'',road:p.road||db.profile.road||'',photoData:p.photoData||db.profile.photoData||''});
}
function assignedMembers(item){
 if(Array.isArray(item?.costMembers))return uniquePeople(item.costMembers);
 if(item?.costType==='family')return db.familyMembers.slice();
 if(item?.costType==='member'&&String(item.costMember||'').trim())return [String(item.costMember).trim()];
 return [];
}
function setAssignedMembers(item,names){
 const clean=uniquePeople(names);item.costMembers=clean;item.costType=clean.length?'members':'unassigned';item.costMember=clean.length===1?clean[0]:'';
}
function normalizeMemberAssignments(){
 db.expenses.forEach(x=>{if(!Array.isArray(x.costMembers))setAssignedMembers(x,assignedMembers(x));else setAssignedMembers(x,x.costMembers)});
 db.purchaseBills.forEach(b=>(b.lines||[]).forEach(l=>{if(!Array.isArray(l.costMembers))setAssignedMembers(l,assignedMembers(l));else setAssignedMembers(l,l.costMembers)}));
}
db.incomePeople=Array.isArray(db.incomePeople)?db.incomePeople:[];
db.purchaseBills=Array.isArray(db.purchaseBills)?db.purchaseBills:[];
if(Array.isArray(db.budgetPlans)){
 const legacyBudgetArray=db.budgetPlans,convertedBudgetPlans={};
 legacyBudgetArray.forEach((plan,index)=>{
  if(!plan||typeof plan!=='object'||Array.isArray(plan))return;
  const id=String(plan.id||'legacy-array-'+index);
  convertedBudgetPlans[budgetPlanKey(id)]={...plan,id,rows:Array.isArray(plan.rows)?plan.rows:(Array.isArray(plan.products)?plan.products:(Array.isArray(plan.items)?plan.items:[]))};
 });
 db.budgetPlans=convertedBudgetPlans;
}else db.budgetPlans=db.budgetPlans&&typeof db.budgetPlans==='object'?db.budgetPlans:{ };
db.generalBudgets=Array.isArray(db.generalBudgets)?db.generalBudgets:[];
db.bazarLists=Array.isArray(db.bazarLists)?db.bazarLists:[];
normalizeBudgetPlanningCollections();
// Normalize the new planning data before it is rendered or synchronized.
function normalizeBudgetPlanningCollections(){
 const nonNegative=value=>{const number=Number(value);return Number.isFinite(number)?Math.max(0,number):0};
 db.generalBudgets=(Array.isArray(db.generalBudgets)?db.generalBudgets:[])
  .filter(plan=>plan&&typeof plan==='object'&&!Array.isArray(plan))
  .map(plan=>({...plan,id:String(plan.id||crypto.randomUUID()),name:String(plan.name||'').trim(),from:String(plan.from||''),to:String(plan.to||''),category:String(plan.category||''),plannedAmount:nonNegative(plan.plannedAmount),note:String(plan.note||'')}));
 db.bazarLists=(Array.isArray(db.bazarLists)?db.bazarLists:[])
  .filter(list=>list&&typeof list==='object'&&!Array.isArray(list))
  .map(list=>({...list,id:String(list.id||crypto.randomUUID()),name:String(list.name||'').trim(),date:String(list.date||''),generalBudgetId:String(list.generalBudgetId||''),currentShop:String(list.currentShop||'').trim(),items:(Array.isArray(list.items)?list.items:[])
   .filter(item=>item&&typeof item==='object'&&!Array.isArray(item))
   .map(item=>({...item,id:String(item.id||crypto.randomUUID()),product:String(item.product||'').trim(),plannedQty:nonNegative(item.plannedQty),purchasedQty:nonNegative(item.purchasedQty),actualQty:nonNegative(item.actualQty),unit:String(item.unit||'kg').trim()||'kg',rate:nonNegative(item.rate),shop:String(item.shop||'').trim(),cashPaid:nonNegative(item.cashPaid),bankPaid:nonNegative(item.bankPaid),status:item.status==='purchased'?'purchased':'pending'})),
   checkoutHistory:Array.isArray(list.checkoutHistory)?list.checkoutHistory:[]}));
}
// Purchase bill numbers use MM-YYYY-N and remain unique across the entire bill register.
function purchaseBillPrefix(date){
 const match=/^(\d{4})-(\d{2})-\d{2}$/.exec(String(date||''));
 if(!match)return purchaseBillPrefix(today());
 return `${match[2]}-${match[1]}`;
}
function nextPurchaseBillNo(date,excludingId=null,reserved=new Set()){
 const prefix=purchaseBillPrefix(date),used=new Set([...reserved].map(value=>String(value||'').trim().toLocaleLowerCase()));
 let highest=0;
 db.purchaseBills.forEach(b=>{
  if(excludingId&&b.id===excludingId)return;
  const value=String(b.billNo||'').trim();if(!value)return;
  used.add(value.toLocaleLowerCase());
  const match=new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}-(\\d+)$`,'i').exec(value);
  if(match)highest=Math.max(highest,Number(match[1])||0);
 });
 let sequence=highest+1,candidate=`${prefix}-${sequence}`;
 while(used.has(candidate.toLocaleLowerCase())){sequence++;candidate=`${prefix}-${sequence}`}
 return candidate;
}
function normalizePurchaseBillNumbers(){
 let changed=false;const used=new Set();
 const ordered=db.purchaseBills.slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.id||'').localeCompare(String(b.id||'')));
 ordered.forEach(b=>{
  const existing=String(b.billNo||'').trim(),key=existing.toLocaleLowerCase();
  if(existing&&!used.has(key)){if(b.billNo!==existing){b.billNo=existing;changed=true}used.add(key);return}
  b.billNo=nextPurchaseBillNo(b.date,null,used);used.add(b.billNo.toLocaleLowerCase());changed=true;
 });
 return changed;
}
const purchaseBillNumbersMigrated=normalizePurchaseBillNumbers();
if(purchaseBillNumbersMigrated)localStorage.setItem('dayquest_v1',JSON.stringify(db));
db.supplierPayments=Array.isArray(db.supplierPayments)?db.supplierPayments:[];
db.suppliers=Array.isArray(db.suppliers)?[...new Set(db.suppliers)]:[];
db.supplierDetails=db.supplierDetails&&typeof db.supplierDetails==='object'&&!Array.isArray(db.supplierDetails)?db.supplierDetails:{};
db.quickSuppliers=Array.isArray(db.quickSuppliers)?[...new Set(db.quickSuppliers.filter(name=>db.suppliers.includes(name)))]:[];
db.mealPlan=db.mealPlan&&typeof db.mealPlan==='object'?db.mealPlan:{};db.mealPlan.defaultCount=Math.max(0,Math.floor(Number(db.mealPlan.defaultCount??3)||0));db.mealPlan.dateCounts=db.mealPlan.dateCounts&&typeof db.mealPlan.dateCounts==='object'?db.mealPlan.dateCounts:{};db.mealPlan.memberStatus=db.mealPlan.memberStatus&&typeof db.mealPlan.memberStatus==='object'?db.mealPlan.memberStatus:{};db.mealPlan.memberCounts=db.mealPlan.memberCounts&&typeof db.mealPlan.memberCounts==='object'?db.mealPlan.memberCounts:{};db.mealPlan.memberChecks=db.mealPlan.memberChecks&&typeof db.mealPlan.memberChecks==='object'?db.mealPlan.memberChecks:{};db.mealPlan.personDates=db.mealPlan.personDates&&typeof db.mealPlan.personDates==='object'?db.mealPlan.personDates:{};db.mealPlan.guestStatus=db.mealPlan.guestStatus&&typeof db.mealPlan.guestStatus==='object'?db.mealPlan.guestStatus:{};db.mealPlan.guestAssignments=db.mealPlan.guestAssignments&&typeof db.mealPlan.guestAssignments==='object'?db.mealPlan.guestAssignments:{};db.mealPlan.guestChecks=db.mealPlan.guestChecks&&typeof db.mealPlan.guestChecks==='object'?db.mealPlan.guestChecks:{};db.mealPlan.costPerMeal=Math.max(0,Number(db.mealPlan.costPerMeal)||0);
db.productNames=Array.isArray(db.productNames)?db.productNames:[];
db.productNames=[...new Map(db.productNames.map(n=>{const value=normalizeProductIdentity(n);return [value.toLocaleLowerCase(),value]}).filter(([key,value])=>key&&value))].map(([,value])=>value);
db.consumptions=Array.isArray(db.consumptions)?db.consumptions:[];
db.productions=Array.isArray(db.productions)?db.productions:[];
function normalizePurchaseInventory(){
 db.purchaseBills.forEach(b=>{
  if(b.supplier&&!db.suppliers.includes(b.supplier))db.suppliers.push(b.supplier);
  (b.lines||[]).forEach(l=>{
   if(l.product){const product=resolvePurchaseProductName(l.product);if(!db.productNames.some(name=>productMasterKey(name)===productMasterKey(product)))db.productNames.push(product);}
   l.category=String(l.category||b.category||'Staples').trim()||'Staples';
   if(!db.purchaseCategories.some(name=>name.toLocaleLowerCase()===l.category.toLocaleLowerCase()))db.purchaseCategories.push(l.category);
   l.productType=String(l.productType||'Other').trim()||'Other';
   if(!db.productTypes.some(name=>name.toLocaleLowerCase()===l.productType.toLocaleLowerCase()))db.productTypes.push(l.productType);
   if(!l.id)l.id=crypto.randomUUID();
   if(!['family','member','unassigned','members'].includes(l.costType))l.costType='unassigned';
   l.costMember=String(l.costMember||'').trim();
   if(l.costType==='member'&&!l.costMember)l.costType='unassigned';
  });
 });
 db.consumptions=db.consumptions.filter(x=>x&&x.billId&&x.lineId&&Number(x.quantity)>0);
}
normalizePurchaseInventory();
db.productDefaults=db.productDefaults&&typeof db.productDefaults==='object'&&!Array.isArray(db.productDefaults)?db.productDefaults:{};
function productMasterKey(value){return normalizeProductIdentity(value).toLocaleLowerCase()}
function resolvePurchaseProductName(value){
 const raw=normalizeProductIdentity(value);if(!raw)return '';
 const dictionary=productDictionaryMatch(raw);if(dictionary)return dictionary.english;
 const existing=db.productNames.find(name=>productMasterKey(name)===productMasterKey(raw));
 return existing||raw;
}
function productMasterDefaults(value){
 const key=productMasterKey(resolvePurchaseProductName(value));if(!key)return null;
 const dictionary=productDictionaryMatch(value),legacy=db.productDefaults[key]||{};
 return {product:dictionary?.english||legacy.product||resolvePurchaseProductName(value),category:String(dictionary?.category||legacy.category||'Other'),productType:String(dictionary?.productType||legacy.productType||'Other'),meal:dictionary?.meal!==false,bangla:String(dictionary?.bangla||'')};
}
function syncProductCatalogEntry(entry){
 if(!entry?.english)return null;
 const product=normalizeProductIdentity(entry.english),key=productMasterKey(product);if(!key)return null;
 entry.english=product;entry.bangla=normalizeProductIdentity(entry.bangla||'');
 entry.category=String(entry.category||'Other');entry.productType=String(entry.productType||'Other');entry.meal=entry.meal!==false;
 if(!Array.isArray(entry.aliases))entry.aliases=[];
 if(!db.productNames.some(name=>productMasterKey(name)===key))db.productNames.push(product);
 else db.productNames=db.productNames.map(name=>productMasterKey(name)===key?product:name);
 db.productDefaults[key]={...(db.productDefaults[key]||{}),product,category:entry.category,productType:entry.productType,updatedAt:today()};
 return db.productDefaults[key];
}
function ensureProductCatalogEntry(value,category='',productType=''){
 const product=resolvePurchaseProductName(value),key=productMasterKey(product);if(!key)return null;
 let entry=db.productDictionary.find(item=>productMasterKey(item.english)===key);
 if(!entry){
  const defaults=defaultProductClassification(product);
  entry={english:product,bangla:'',aliases:[],meal:defaults.meal,category:category||defaults.category,productType:productType||defaults.productType};
  db.productDictionary.push(entry);
 }
 if(category)entry.category=String(category);
 if(productType)entry.productType=String(productType);
 return syncProductCatalogEntry(entry);
}
function latestPurchaseRateForProduct(value,unit){
 const key=productMasterKey(resolvePurchaseProductName(value));if(!key)return null;
 let latest=null,latestBillIndex=-1,latestLineIndex=-1;
 db.purchaseBills.forEach((bill,billIndex)=>{
  if(editingPurchaseBillId&&bill.id===editingPurchaseBillId)return;
  (bill.lines||[]).forEach((line,lineIndex)=>{
   if(productMasterKey(resolvePurchaseProductName(line.product))!==key)return;
   const rate=Number(line.rate??(Number(line.quantity)>0?Number(line.amount||0)/Number(line.quantity):NaN));if(!Number.isFinite(rate)||rate<0)return;
   const previousUnit=String(line.unit||'pcs'),currentUnit=String(unit||'pcs');
   const ratio=unitConversionRatio(previousUnit,currentUnit),converted=ratio!==null&&ratio>0;
   const date=String(bill.date||'');
   if(!latest||date>latest.date||(date===latest.date&&(billIndex>latestBillIndex||(billIndex===latest.billIndex&&lineIndex>latestLineIndex)))){
    latest={date,rate:converted?Number((rate/ratio).toFixed(6)):rate,unit:converted?currentUnit:previousUnit,converted,supplier:String(bill.supplier||''),billNo:String(bill.billNo||''),billIndex};latestBillIndex=billIndex;latestLineIndex=lineIndex;
   }
  });
 });
 return latest;
}
function bazarPreviousPurchaseRateLabel(product,unit){
 const previous=latestPurchaseRateForProduct(product,unit);if(!previous)return '';
 const details=[previous.date?fmt(previous.date):'',previous.supplier].filter(Boolean).join(' · ');
 return 'Last '+formatLastPurchaseRate(previous.rate)+'/'+shortPurchaseUnitLabel(previous.unit)+(details?' · '+details:'');
}
function shortPurchaseUnitLabel(unit){
 const value=normalizeProductIdentity(unit),key=value.toLocaleLowerCase();
 const abbreviations={pc:'pcs',pcs:'pcs',piece:'pcs',pieces:'pcs',kilogram:'kg',kilograms:'kg',gram:'g',grams:'g',millilitre:'ml',millilitres:'ml',milliliter:'ml',milliliters:'ml',litre:'L',litres:'L',liter:'L',liters:'L',packet:'pkt',packets:'pkt',bottle:'btl',bottles:'btl',dozen:'doz',hour:'hr',hours:'hr',month:'mo',months:'mo'};
 return abbreviations[key]||value;
}
function formatLastPurchaseRate(value){
 return '৳'+Number(value||0).toLocaleString('en-BD',{minimumFractionDigits:2,maximumFractionDigits:6});
}
function updateProductLastRatePopup(input,index){
 const node=input?.closest('.purchase-line'),popup=node?.querySelector('.pl-last-rate-popup'),line=purchaseLines[index];
 if(!popup)return;
 const active=document.activeElement===input,product=String(input?.value||'').trim();
 const last=active&&product?latestPurchaseRateForProduct(product,line?.unit):null;
 popup.textContent=last?formatLastPurchaseRate(last.rate)+'/'+shortPurchaseUnitLabel(last.unit):'';
 popup.title=last&&!last.converted?'Previous purchase unit: '+last.unit:'';
 popup.hidden=!last;
 popup.setAttribute('aria-hidden',last?'false':'true');
}
function rememberPurchaseProductDefaults(lines){
 lines.forEach(line=>{
  const product=resolvePurchaseProductName(line.product),key=productMasterKey(product);if(!key)return;
  let entry=db.productDictionary.find(item=>productMasterKey(item.english)===key);
  if(!entry){const defaults=defaultProductClassification(product);entry={english:product,bangla:'',aliases:[],meal:defaults.meal,category:defaults.category,productType:defaults.productType};db.productDictionary.push(entry)}
  const category=String(line.category||''),productType=String(line.productType||'');
  if(category&&category!=='Uncategorised')entry.category=category;
  if(productType&&productType!=='Other')entry.productType=productType;
  syncProductCatalogEntry(entry);
 });
 db.productNames=[...new Map(db.productDictionary.map(item=>[productMasterKey(item.english),String(item.english||'').trim()]).filter(([key,name])=>key&&name))].map(([,name])=>name);
}
(function seedProductMasterDefaults(){
 const bills=[...db.purchaseBills].sort((x,y)=>String(y.date||'').localeCompare(String(x.date||'')));
 bills.forEach(bill=>(bill.lines||[]).forEach(line=>{
  const product=resolvePurchaseProductName(line.product),key=productMasterKey(product);
  if(!key||db.productDefaults[key])return;
  db.productDefaults[key]={product,category:String(line.category||bill.category||db.purchaseCategories[0]||'Staples'),productType:String(line.productType||'Other'),updatedAt:String(bill.date||'')};
 }));
})();
function normalizeUnifiedProductCatalog(){
 const firstUnifiedMigration=db.settings.productCatalogueUnifiedV1!==true;
 DEFAULT_PRODUCT_CATEGORIES.forEach(name=>{if(!db.purchaseCategories.some(value=>productMasterKey(value)===productMasterKey(name)))db.purchaseCategories.push(name)});
 DEFAULT_PRODUCT_TYPES.forEach(name=>{if(!db.productTypes.some(value=>productMasterKey(value)===productMasterKey(name)))db.productTypes.push(name)});
 const names=[...(Array.isArray(db.productNames)?db.productNames:[])];
 db.purchaseBills.forEach(bill=>(bill.lines||[]).forEach(line=>{if(line?.product)names.push(line.product)}));
 db.bazarLists.forEach(list=>(list.items||[]).forEach(item=>{if(item?.product)names.push(item.product)}));
 db.productions.forEach(item=>{if(item?.product)names.push(item.product);(item?.inputs||[]).forEach(line=>{if(line?.product)names.push(line.product)})});
 db.incomes.forEach(item=>(item.salesMemo?.items||[]).forEach(line=>{if(line?.product)names.push(line.product)}));
 const merged=new Map();
 db.productDictionary.forEach(item=>merged.set(productMasterKey(item.english),{...item}));
 names.forEach(raw=>{
  const match=productDictionaryMatch(raw),product=match?.english||resolvePurchaseProductName(raw),key=productMasterKey(product);if(!key)return;
  if(!merged.has(key)){
   const guessed=defaultProductClassification(product,match?.bangla||''),legacy=db.productDefaults[key]||{};
   const legacyCategory=String(legacy.category||'').trim(),legacyType=String(legacy.productType||'').trim();
   const category=legacyCategory&&(!firstUnifiedMigration||productMasterKey(legacyCategory)!=='uncategorised')?legacyCategory:guessed.category;
   const productType=legacyType&&(!firstUnifiedMigration||productMasterKey(legacyType)!=='other')?legacyType:guessed.productType;
   merged.set(key,{english:product,bangla:'',aliases:[],meal:guessed.meal,category,productType});
  }
 });
 const historyFor=product=>{
  let category='',productType='';
  const bills=[...db.purchaseBills].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  for(const bill of bills){
   for(const line of (bill.lines||[])){
    if(productMasterKey(resolvePurchaseProductName(line.product))!==productMasterKey(product))continue;
    const candidateCategory=String(line.category||bill.category||'').trim(),candidateType=String(line.productType||'').trim();
    if(!category&&candidateCategory&&productMasterKey(candidateCategory)!=='uncategorised')category=candidateCategory;
    if(!productType&&candidateType&&productMasterKey(candidateType)!=='other')productType=candidateType;
    if(category&&productType)break;
   }
   if(category&&productType)break;
  }
  return {category,productType};
 };
 db.productDictionary=[...merged.values()].map(item=>{
  const key=productMasterKey(item.english),legacy=db.productDefaults[key]||{},history=historyFor(item.english),guessed=defaultProductClassification(item.english,item.bangla);
  const legacyCategory=String(legacy.category||'').trim(),legacyType=String(legacy.productType||'').trim();
  const savedCategory=legacyCategory&&(!firstUnifiedMigration||productMasterKey(legacyCategory)!=='uncategorised')?legacyCategory:'';
  const savedType=legacyType&&(!firstUnifiedMigration||productMasterKey(legacyType)!=='other')?legacyType:'';
  const category=String(savedCategory||history.category||item.category||guessed.category||'Other');
  const productType=String(savedType||history.productType||item.productType||guessed.productType||'Other');
  const storedMeal=typeof item.meal==='boolean'?item.meal:guessed.meal;
  // Older versions defaulted every dictionary item to Meals. On first unified migration,
  // correct obvious non-food items to their classifier default while preserving explicit false.
  const meal=firstUnifiedMigration&&db.settings.mealDictionaryDefaultsApplied===true&&storedMeal===true&&guessed.meal===false?false:storedMeal;
  const entry={...item,category,productType,meal};
  if(!db.purchaseCategories.some(value=>productMasterKey(value)===productMasterKey(category)))db.purchaseCategories.push(category);
  if(!db.productTypes.some(value=>productMasterKey(value)===productMasterKey(productType)))db.productTypes.push(productType);
  db.productDefaults[key]={...legacy,product:entry.english,category,productType,updatedAt:String(legacy.updatedAt||'')};
  return entry;
 }).sort((x,y)=>x.english.localeCompare(y.english,undefined,{sensitivity:'base'}));
 db.productNames=db.productDictionary.map(item=>item.english);
 db.settings.productCatalogueUnifiedV1=true;
}
normalizeUnifiedProductCatalog();
db.supplierPayments.forEach(p=>{if(p.supplier&&!db.suppliers.includes(p.supplier))db.suppliers.push(p.supplier)});
if(db.profile.name&&!db.familyMembers.some(n=>n.toLocaleLowerCase()===db.profile.name.toLocaleLowerCase()))db.familyMembers.unshift(db.profile.name);
db.memberProfiles=db.memberProfiles&&typeof db.memberProfiles==='object'&&!Array.isArray(db.memberProfiles)?db.memberProfiles:{};
ensureAccountHolderMember();
normalizeMemberAssignments();
db.familyMembers.forEach(name=>{if(!db.incomePeople.includes(name))db.incomePeople.push(name)});
if(db.profile.name&&!db.incomePeople.includes(db.profile.name))db.incomePeople.unshift(db.profile.name);
db.incomes.forEach(x=>{x.incomeBy=String(x.incomeBy||'Unassigned').trim()||'Unassigned';if(!db.incomePeople.includes(x.incomeBy))db.incomePeople.push(x.incomeBy)});
if(!db.incomePeople.includes('Unassigned'))db.incomePeople.push('Unassigned');
db.quickActions=db.quickActions.filter(action=>action&&typeof action==='object'&&String(action.name||'').trim()&&Number(action.rate)>0);
db.quickActions.forEach(action=>{
 action.id=String(action.id||crypto.randomUUID());action.name=String(action.name||'').trim();action.type=action.type==='income'?'income':'expense';action.rate=Number(action.rate||0);action.paymentType=action.paymentType==='Bank'?'Bank':'Cash';
 if(action.type==='income'){
  action.incomeType=String(action.incomeType||'Other');action.incomeBy=String(action.incomeBy||'Unassigned');
  if(!db.incomeHeads.includes(action.incomeType))db.incomeHeads.push(action.incomeType);if(!db.incomePeople.includes(action.incomeBy))db.incomePeople.push(action.incomeBy);
 }else{
  action.category=String(action.category||'Other');action.costMembers=uniquePeople(action.costMembers||[]);
  if(!db.expenseNames.some(name=>name.toLocaleLowerCase()===action.name.toLocaleLowerCase()))db.expenseNames.push(action.name);
 }
});
let pendingSaveAction=null;
function successMessageForAction(action){
 const label=String(action?.label||'').toLocaleLowerCase();
 if(/\b(update|edit|change)\b/.test(label))return 'Updated Successfully.';
 if(/\b(delete|remove)\b/.test(label))return 'Deleted Successfully.';
 if(/\b(add|create)\b/.test(label))return 'Added Successfully.';
 if(/\btransfer\b/.test(label))return 'Transfer completed successfully.';
 if(/\b(pay|payment|repay|collect)\b/.test(label))return 'Payment recorded successfully.';
 return 'Saved Successfully.';
}
function notifySaveButtonSuccess(){
 const action=pendingSaveAction;
 if(!action||action.saved||Date.now()-action.time>30000)return;
 action.saved=true;
 queueMicrotask(()=>{
  if(pendingSaveAction!==action||action.noticeShown)return;
  action.noticeShown=true;pendingSaveAction=null;
  showDayQuestSuccess(successMessageForAction(action));
 });
}
function refreshDayQuestAfterSave(){
 // Update the persistent top bar before any page rendering or cloud work.
 // A page-specific rendering error must never leave account balances stale.
 try{showBalances()}catch(error){console.error('DayQuest immediate balance refresh failed:',error)}
 const tasks=[
  ['cloud save queue',()=>queueCloudSave()],
  ['app branding',()=>updateAppBrand()],
  ['page refresh',()=>render()],
  ['report refresh',()=>renderReport()]
 ];
 tasks.forEach(([label,run])=>{try{const result=run();if(result&&typeof result.catch==='function')result.catch(error=>console.error('DayQuest '+label+' failed after local save:',error))}catch(error){console.error('DayQuest '+label+' failed after local save:',error)}});
}
const save=()=>{localStorage.setItem('dayquest_v1',JSON.stringify(db));refreshDayQuestAfterSave();notifySaveButtonSuccess();return true;};
const money=n=>'৳'+Number(n||0).toLocaleString('en-BD',{minimumFractionDigits:2,maximumFractionDigits:2});
const dateObj=s=>new Date(s+'T12:00:00');
const fmt=s=>{if(!s)return '';const d=dateObj(s);if(Number.isNaN(d.getTime()))return String(s);const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];return String(d.getDate()).padStart(2,'0')+'-'+months[d.getMonth()]+'-'+d.getFullYear()};
const dateValueDescriptor=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
function parseDQTypedDate(raw){
 const value=String(raw||'').trim();if(!value)return '';
 let day=0,month=0,year=0,match;
 if((match=value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))){year=Number(match[1]);month=Number(match[2]);day=Number(match[3])}
 else if((match=value.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/))){day=Number(match[1]);month=Number(match[2]);year=Number(match[3])}
 else if((match=value.match(/^(\d{1,2})[\s/-]([a-z]{3,9})[\s,-]+(\d{4})$/i))){
  day=Number(match[1]);year=Number(match[3]);
  const months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  month=months.indexOf(match[2].slice(0,3).toLowerCase())+1;
 }else return null;
 const date=new Date(Date.UTC(year,month-1,day));
 if(year<1000||year>9999||date.getUTCFullYear()!==year||date.getUTCMonth()!==month-1||date.getUTCDate()!==day)return null;
 return String(year).padStart(4,'0')+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0');
}
function syncDQDateDisplay(input){
 const entry=input.parentElement?.querySelector(':scope > .dq-date-entry');if(!entry)return;
 const value=dateValueDescriptor?.get?dateValueDescriptor.get.call(input):input.value;
 entry.value=value?fmt(value):'';
 entry.setCustomValidity('');
 entry.classList.remove('is-invalid');
}
function commitDQTypedDate(input,entry){
 const raw=entry.value.trim();
 if(!raw){
  if(input.required){entry.setCustomValidity('Enter a date or choose one from the calendar.');entry.classList.add('is-invalid');return false}
  if(dateValueDescriptor?.set)dateValueDescriptor.set.call(input,'');else input.value='';
  input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));return true;
 }
 const parsed=parseDQTypedDate(raw);
 if(!parsed){entry.setCustomValidity('Enter a valid date such as 22-Nov-2026, or choose from the calendar.');entry.classList.add('is-invalid');return false}
 if(input.min&&parsed<input.min){entry.setCustomValidity('Date is earlier than the allowed range.');entry.classList.add('is-invalid');return false}
 if(input.max&&parsed>input.max){entry.setCustomValidity('Date is later than the allowed range.');entry.classList.add('is-invalid');return false}
 if(dateValueDescriptor?.set)dateValueDescriptor.set.call(input,parsed);else input.value=parsed;
 entry.setCustomValidity('');entry.classList.remove('is-invalid');
 input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));
 syncDQDateDisplay(input);return true;
}
function enhanceDQDateInput(input){
 if(!(input instanceof HTMLInputElement)||input.type!=='date'||input.dataset.dqDateEnhanced==='1')return;
 input.dataset.dqDateEnhanced='1';
 const wrap=document.createElement('span');wrap.className='dq-date-wrap';
 input.parentNode.insertBefore(wrap,input);
 const entry=document.createElement('input');entry.type='text';entry.className='dq-date-entry';
 entry.placeholder='DD-MMM-YYYY';entry.autocomplete='off';entry.spellcheck=false;entry.inputMode='text';
 entry.setAttribute('aria-label',input.getAttribute('aria-label')||'Enter date in DD-MMM-YYYY format, or select from calendar');
 entry.required=input.required;input.required=false;
 entry.disabled=input.disabled;entry.readOnly=input.readOnly;
 const icon=document.createElement('span');icon.className='dq-date-icon';icon.textContent='▦';icon.setAttribute('aria-hidden','true');
 wrap.append(entry,icon,input);input.classList.add('dq-native-date-control');
 input.setAttribute('title','Select a date from the calendar');
 if(dateValueDescriptor?.get&&dateValueDescriptor?.set){
  Object.defineProperty(input,'value',{configurable:true,get(){return dateValueDescriptor.get.call(this)},set(value){dateValueDescriptor.set.call(this,value);syncDQDateDisplay(this)}});
 }
 entry.addEventListener('input',()=>{entry.setCustomValidity('');entry.classList.remove('is-invalid')});
 entry.addEventListener('change',()=>commitDQTypedDate(input,entry));
 entry.addEventListener('blur',()=>{if(entry.value.trim()!==''||input.value)commitDQTypedDate(input,entry)});
 entry.addEventListener('keydown',event=>{
  if(event.key==='Enter'){event.preventDefault();if(!commitDQTypedDate(input,entry))entry.reportValidity()}
 });
 input.addEventListener('input',()=>syncDQDateDisplay(input));input.addEventListener('change',()=>syncDQDateDisplay(input));syncDQDateDisplay(input);
}
function setupDQDateDisplays(){
 document.querySelectorAll('input[type="date"]').forEach(enhanceDQDateInput);
 if(document.documentElement.dataset.dqDateObserver)return;
 document.documentElement.dataset.dqDateObserver='1';
 new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{
  if(node.nodeType!==1)return;if(node.matches?.('input[type="date"]'))enhanceDQDateInput(node);node.querySelectorAll?.('input[type="date"]').forEach(enhanceDQDateInput);
 }))).observe(document.body,{childList:true,subtree:true});
}
document.addEventListener('reset',event=>{const form=event.target;if(form instanceof HTMLFormElement)queueMicrotask(()=>form.querySelectorAll('input[type="date"]').forEach(syncDQDateDisplay))},true);

const sum=arr=>arr.reduce((a,x)=>a+Number(x.amount),0);
const expenseSettlements=x=>Array.isArray(x.settlements)?x.settlements:[];
const expenseSettledAmount=x=>x.paymentType==='Due'?sum(expenseSettlements(x)):0;
const expenseOutstanding=x=>x.paymentType==='Due'?Math.max(0,Number(x.amount||0)-expenseSettledAmount(x)):0;
const incomeCollections=x=>Array.isArray(x.collections)?x.collections:[];
const collectedAmount=x=>x.paymentType==='Due'?sum(incomeCollections(x)):0;
const incomeOutstanding=x=>x.paymentType==='Due'?Math.max(0,Number(x.amount||0)-collectedAmount(x)):0;
const expenseOutstandingAt=(x,asOf)=>x.paymentType==='Due'?Math.max(0,Number(x.amount||0)-expenseSettlements(x).filter(s=>!s.date||String(s.date)<=asOf).reduce((t,s)=>t+Number(s.amount||0),0)):0;
const incomeOutstandingAt=(x,asOf)=>x.paymentType==='Due'?Math.max(0,Number(x.amount||0)-incomeCollections(x).filter(c=>!c.date||String(c.date)<=asOf).reduce((t,c)=>t+Number(c.amount||0),0)):0;
const incomeReceivedOn=(x,d)=>{let direct=x.paymentType!=='Due'&&x.date===d?Number(x.amount||0):0;let collections=incomeCollections(x).filter(c=>c.date===d).reduce((a,c)=>a+Number(c.amount||0),0);return direct+collections};
const incomeReceivedBetween=(a,b)=>db.incomes.reduce((t,x)=>t+incomeCollections(x).filter(c=>c.date>=a&&c.date<=b).reduce((v,c)=>v+Number(c.amount||0),0)+(x.paymentType!=='Due'&&x.date>=a&&x.date<=b?Number(x.amount||0):0),0);
function billCredit(b){
 const calculated=Math.max(0,billTotal(b)-Number(b.cashPaid||0)-Number(b.bankPaid||0));
 const stored=Number(b.credit);
 // Old bills stored transit in their total/credit; transit is now kept outside the bill.
 if(Number(b.transitCost||0)>0)return calculated;
 return b.credit!==undefined&&b.credit!==null&&Number.isFinite(stored)?Math.max(0,stored):calculated;
}
const supplierOutstanding=(name,excludePayment=null)=>supplierBillBalances(name,excludePayment).reduce((t,row)=>t+row.remaining,0);
function purchaseLineBaseAmount(line){return Math.max(0,Number(line.amount??(Number(line.quantity||0)*Number(line.rate||0)))||0)}
function billLineSubtotal(bill){return (bill.lines||[]).reduce((total,line)=>total+purchaseLineBaseAmount(line),0)}
function billTotal(bill){
 const calculated=Math.max(0,billLineSubtotal(bill)-Number(bill.discount||0));
 const stored=Number(bill.total);
 // Older bills stored transit inside the bill total. Recalculate those bills without transit.
 if(Number(bill.transitCost||0)>0)return calculated;
 // Older imported bills can contain a zero placeholder even when their line values are present.
 if(bill.total!==undefined&&bill.total!==null&&Number.isFinite(stored)&&(stored>0||calculated===0))return Math.max(0,stored);
 return calculated;
}
function allocatePurchaseBillLines(bill,totalAmount){
 const lines=bill.lines||[],weights=lines.map(line=>purchaseLineBaseAmount(line));
 const weightTotal=weights.reduce((a,b)=>a+b,0),fallback=weightTotal>0?weights:lines.map(line=>Math.max(0,Number(line.quantity||0)));
 const denominator=fallback.reduce((a,b)=>a+b,0);let allocated=0;const map=new Map();
 lines.forEach((line,index)=>{
  let amount=0;
  if(index===lines.length-1)amount=roundPurchaseAmount(totalAmount-allocated);
  else if(denominator>0)amount=roundPurchaseAmount(totalAmount*fallback[index]/denominator);
  allocated+=amount;map.set(line.id||String(index),Math.max(0,amount));
 });
 return map;
}
function purchaseBillLineBillAmount(bill,line){
 const index=(bill.lines||[]).indexOf(line);
 return allocatePurchaseBillLines(bill,billTotal(bill)).get(line.id||String(index))??purchaseLineBaseAmount(line);
}
function purchaseBillLineCosts(bill){
 const landedTotal=roundPurchaseAmount(billTotal(bill)+Math.max(0,Number(bill.transitCost||0)));
 return allocatePurchaseBillLines(bill,landedTotal);
}
function purchaseLineCost(bill,line){const index=(bill.lines||[]).indexOf(line);return purchaseBillLineCosts(bill).get(line.id||String(index))??purchaseLineBaseAmount(line)}
function calculateBalances(){
 let cash=Number(db.profile?.openingCash||0)+(db.profile?.openingCashEntries||[]).reduce((t,x)=>t+Math.max(0,Number(x.amount)||0),0),bank=Number(db.profile?.openingBank||0)+(db.profile?.openingBankEntries||[]).reduce((t,x)=>t+Math.max(0,Number(x.amount)||0),0);
 const add=(method,amount)=>{if(method==='Bank')bank+=amount;else if(method==='Cash')cash+=amount};
 db.incomes.forEach(x=>{if(x.paymentType==='Due')incomeCollections(x).forEach(c=>add(c.method||'Cash',Number(c.amount||0)));else add(x.paymentType||'Cash',Number(x.amount||0))});
 db.expenses.forEach(x=>{
  if(x.paymentType==='Due'){
   if(x.dueDirection==='owed_to_me')add(x.duePaidFrom||'Cash',-Number(x.amount||0));
   expenseSettlements(x).forEach(t=>{if(x.dueDirection==='i_owe')add(t.method||'Cash',-Number(t.amount||0));else if(x.dueDirection==='owed_to_me')add(t.method||'Cash',Number(t.amount||0))});
  }else add(x.paymentType||'Cash',-Number(x.amount||0));
 });
 // Purchase bills reduce only the portions actually paid from cash or bank.
 db.purchaseBills.forEach(b=>{add('Cash',-Number(b.cashPaid||0));add('Bank',-Number(b.bankPaid||0));add(b.transitPaidFrom==='Bank'?'Bank':'Cash',-Number(b.transitCost||0))});
 // Repayments of opening creditors reduce the account used; collections of opening debtors increase it.
 (Array.isArray(db.profile?.openingCreditors)?db.profile.openingCreditors:[]).forEach(item=>{
  (Array.isArray(item.settlements)?item.settlements:[]).forEach(settlement=>add(settlement.method==='Bank'?'Bank':'Cash',-Math.max(0,Number(settlement.amount)||0)));
 });
 (Array.isArray(db.profile?.openingDebtors)?db.profile.openingDebtors:[]).forEach(item=>{
  (Array.isArray(item.settlements)?item.settlements:[]).forEach(settlement=>add(settlement.method==='Bank'?'Bank':'Cash',Math.max(0,Number(settlement.amount)||0)));
 });
 // Supplier credit reduces balances only when a later payment is recorded.
 db.supplierPayments.forEach(p=>add(p.method==='Bank'?'Bank':'Cash',-Math.max(0,Number(p.amount)||0)));
 // Loan advances change cash/bank when issued or received; settlements reverse that movement.
 db.loans.forEach(loan=>{
  const given=loan.type!=='taken';if(!loan.openingBalance)add(loan.method||'Cash',given?-Number(loan.amount||0):Number(loan.amount||0));
  (loan.settlements||[]).forEach(item=>add(item.method||'Cash',given?Number(item.amount||0):-Number(item.amount||0)));
 });
 (db.moneyTransfers||[]).forEach(transfer=>{
  const amount=Math.max(0,Number(transfer.amount)||0),cost=Math.max(0,Number(transfer.cost)||0);
  // Transfer cost is paid by the source account; the destination receives the transfer amount only.
  if(transfer.from==='Cash'&&transfer.to==='Bank'){cash-=amount+cost;bank+=amount}
  else if(transfer.from==='Bank'&&transfer.to==='Cash'){bank-=amount+cost;cash+=amount}
 });
 return {cash,bank,total:cash+bank};
}
function showBalances(){
 const b=calculateBalances();
 [['earnedBalance',b.total],['cashBalance',b.cash],['bankBalance',b.bank],['reportEarnedBalance',b.total],['reportCashBalance',b.cash],['reportBankBalance',b.bank],['profileEarnedBalance',b.total],['profileCashBalance',b.cash],['profileBankBalance',b.bank],['pageTotalBalance',b.total],['pageCashBalance',b.cash],['pageBankBalance',b.bank]].forEach(([id,v])=>{if($(id))$(id).textContent=money(v)});
}
function paymentBalanceError(method,amount,addBack=0){
 const account=method==='Bank'?'Bank':'Cash';
 const value=Number(amount||0);
 if(!Number.isFinite(value)||value<0)return 'Enter a valid payment amount.';
 if(account==='Bank'&&db.settings.bankCreditOption===true)return '';
 const balances=calculateBalances(),available=Math.max(0,Number(balances[account.toLowerCase()]||0)+(Number(addBack)||0));
 return value>available+0.000001?`Insufficient ${account} balance. Available balance: ${money(available)}.`:'';
}
function paymentHistoryBalanceChangeError(oldMethod,oldAmount,effectSign,newMethod,newAmount){
 const delta={Cash:0,Bank:0};
 const oldAccount=oldMethod==='Bank'?'Bank':'Cash',newAccount=newMethod==='Bank'?'Bank':'Cash';
 delta[oldAccount]-=(Number(oldAmount)||0)*effectSign;
 delta[newAccount]+=(Number(newAmount)||0)*effectSign;
 const current=calculateBalances();
 for(const account of ['Cash','Bank']){
  if(delta[account]>=-0.000001)continue;
  if(account==='Bank'&&db.settings.bankCreditOption===true)continue;
  const projected=Number(current[account.toLowerCase()]||0)+delta[account];
  if(projected< -0.000001)return `This change would make ${account} negative. Available balance: ${money(Math.max(0,Number(current[account.toLowerCase()]||0)))}.`;
 }
 return '';
}

function paymentHistoryActionMarkup(kind,parentId,index){
 return `<span class="payment-history-actions">${recentIconButton('edit','Edit transaction',`data-payment-edit="${esc(kind)}" data-payment-parent="${esc(parentId||'')}" data-payment-index="${Number(index)}"`)}${recentIconButton('delete','Delete transaction',`data-payment-delete="${esc(kind)}" data-payment-parent="${esc(parentId||'')}" data-payment-index="${Number(index)}" data-tone="danger"`)}</span>`;
}
function resolvePaymentHistoryRecord(target){
 if(!target||!Number.isInteger(Number(target.index)))return null;
 const index=Number(target.index);
 switch(target.kind){
  case 'loanSettlement':{
   const parent=db.loans.find(item=>String(item.id)===String(target.parentId));const record=parent?.settlements?.[index];if(!parent||!record)return null;
   const oldAmount=Math.max(0,Number(record.amount)||0),installment=parent.installments?.find(item=>String(item.id)===String(record.installmentId));
   const generalLimit=loanOutstanding(parent)+oldAmount,installmentLimit=installment?loanInstallmentOutstanding(parent,installment)+oldAmount:generalLimit;
   return {kind:target.kind,parent,record,index,container:parent.settlements,effectSign:parent.type==='taken'?-1:1,label:parent.type==='taken'?'Loan repayment':'Loan collection',limit:Math.max(0,Math.min(generalLimit,installmentLimit)),discountEnabled:false};
  }
  case 'supplierPayment':{
   const record=db.supplierPayments[index];if(!record)return null;
   const currentSettlement=Math.max(0,Number(record.amount)||0)+Math.max(0,Number(record.discount)||0);
   const dueWithoutRecord=supplierOutstanding(record.supplier,record);
   return {kind:target.kind,parent:null,record,index,container:db.supplierPayments,effectSign:-1,label:'Supplier repayment',limit:Math.max(dueWithoutRecord,currentSettlement),discountEnabled:true};
  }
  case 'openingCreditor':
  case 'openingDebtor':{
   const key=target.kind==='openingCreditor'?'openingCreditors':'openingDebtors';
   const parent=(db.profile?.[key]||[]).find(item=>String(item.id)===String(target.parentId));const record=parent?.settlements?.[index];if(!parent||!record)return null;
   const outstandingWithoutRecord=Math.max(0,Number(parent.amount||0)-(parent.settlements||[]).reduce((total,item,i)=>total+(i===index?0:Math.max(0,Number(item.amount)||0)),0));
   return {kind:target.kind,parent,record,index,container:parent.settlements,effectSign:target.kind==='openingCreditor'?-1:1,label:target.kind==='openingCreditor'?'Opening creditor repayment':'Opening debtor collection',limit:outstandingWithoutRecord,discountEnabled:false};
  }
  case 'expenseSettlement':{
   const parent=db.expenses.find(item=>String(item.id)===String(target.parentId));const record=parent?.settlements?.[index];if(!parent||!record)return null;
   return {kind:target.kind,parent,record,index,container:parent.settlements,effectSign:parent.dueDirection==='i_owe'?-1:1,label:parent.dueDirection==='i_owe'?'Expense creditor repayment':'Expense debtor collection',limit:expenseOutstanding(parent)+Math.max(0,Number(record.amount)||0),discountEnabled:false};
  }
  case 'incomeCollection':{
   const parent=db.incomes.find(item=>String(item.id)===String(target.parentId));const record=parent?.collections?.[index];if(!parent||!record)return null;
   return {kind:target.kind,parent,record,index,container:parent.collections,effectSign:1,label:'Income due collection',limit:incomeOutstanding(parent)+Math.max(0,Number(record.amount)||0),discountEnabled:false};
  }
  default:return null;
 }
}
function openPaymentHistoryEditor(target){
 const info=resolvePaymentHistoryRecord(target);if(!info){alert('This payment record could not be found. Refresh the history and try again.');return}
 editingPaymentHistoryTarget={...target};
 $('paymentHistoryEditTitle').textContent='Edit '+info.label;
 $('paymentHistoryEditCaption').textContent=info.kind==='supplierPayment'?'Cash/Bank paid and discount are edited separately.':info.label+' · update the saved amount and account.';
 $('paymentHistoryEditAmount').value=Number(info.record.amount||0).toFixed(2);
 $('paymentHistoryEditAmount').max=info.limit.toFixed(2);
 $('paymentHistoryEditDiscountWrap').hidden=!info.discountEnabled;
 $('paymentHistoryEditDiscount').value=Number(info.record.discount||0).toFixed(2);
 $('paymentHistoryEditDate').value=String(info.record.date||today());
 $('paymentHistoryEditMethod').value=info.record.method==='Bank'?'Bank':'Cash';
 $('paymentHistoryEditNote').value=String(info.record.note||'');
 $('paymentHistoryEditDialog').showModal();
}
function closePaymentHistoryEditor(){
 editingPaymentHistoryTarget=null;
 const dialog=$('paymentHistoryEditDialog');if(dialog?.open)dialog.close();
}
$('paymentHistoryEditCancel').onclick=closePaymentHistoryEditor;
$('paymentHistoryEditForm').onsubmit=event=>{
 event.preventDefault();
 const info=resolvePaymentHistoryRecord(editingPaymentHistoryTarget);if(!info){alert('This payment record no longer exists. Refresh the history and try again.');closePaymentHistoryEditor();return}
 const amount=Number($('paymentHistoryEditAmount').value),discount=info.discountEnabled?Number($('paymentHistoryEditDiscount').value||0):0;
 const settlement=amount+discount,date=$('paymentHistoryEditDate').value,method=$('paymentHistoryEditMethod').value==='Bank'?'Bank':'Cash',note=$('paymentHistoryEditNote').value.trim();
 if(!date||!Number.isFinite(amount)||!Number.isFinite(discount)||amount<0||discount<0||settlement<=0.000001||(info.discountEnabled?settlement:amount)>info.limit+0.000001){
  alert('Enter a valid payment amount within the remaining balance of '+money(info.limit)+'.');return;
 }
 if(!info.discountEnabled&&amount<=0){alert('Payment amount must be greater than zero.');return}
 const balanceError=paymentHistoryBalanceChangeError(info.record.method==='Bank'?'Bank':'Cash',Number(info.record.amount||0),info.effectSign,method,amount);
 if(balanceError){alert(balanceError);return}
 info.record.amount=amount;info.record.date=date;info.record.method=method;info.record.note=note;
 if(info.kind==='supplierPayment'&&Array.isArray(info.record.allocations)){
  const allocation=supplierBillAllocationsForPayment(info.record.supplier,date,settlement,info.record);
  if(allocation.unallocated>0.000001){alert('This amount cannot be allocated to purchase bills available on '+fmt(date)+'.');return}
  info.record.allocations=allocation.allocations;
 }
 if(info.discountEnabled)info.record.discount=discount;
 const supplierName=info.kind==='supplierPayment'?String(info.record.supplier||''):'';
 closePaymentHistoryEditor();save();
 if(supplierName&&activeSupplierName===supplierName)openSupplierAccount(supplierName);
};
async function deletePaymentHistoryRecord(target){
 const info=resolvePaymentHistoryRecord(target);if(!info){alert('This payment record could not be found. Refresh the history and try again.');return}
 if(!await window.dayQuestConfirm('Delete this '+info.label.toLowerCase()+'? The related outstanding balance and Cash/Bank/Total will be recalculated.'))return;
 const amount=Math.max(0,Number(info.record.amount)||0),balanceError=paymentHistoryBalanceChangeError(info.record.method==='Bank'?'Bank':'Cash',amount,info.effectSign,'Cash',0);
 if(balanceError){alert(balanceError+' Record was not deleted.');return}
 const supplierName=info.kind==='supplierPayment'?String(info.record.supplier||''):'';
 info.container.splice(info.index,1);save();
 if(supplierName&&activeSupplierName===supplierName)openSupplierAccount(supplierName);
}
document.addEventListener('click',event=>{
 const edit=event.target?.closest?.('[data-payment-edit]');
 if(edit){event.preventDefault();openPaymentHistoryEditor({kind:edit.dataset.paymentEdit,parentId:edit.dataset.paymentParent||'',index:Number(edit.dataset.paymentIndex)});return}
 const del=event.target?.closest?.('[data-payment-delete]');
 if(del){event.preventDefault();deletePaymentHistoryRecord({kind:del.dataset.paymentDelete,parentId:del.dataset.paymentParent||'',index:Number(del.dataset.paymentIndex)});}
});
let activeReportSectionKey='members';
let latestCreditorOutstandingTotal=0;
function updatePageBalanceTitle(tab){
 const activePage=document.querySelector('.panel.active')?.id||'';
 const budgetPages=new Set(['budget','otherBudget','budgetCreatePage','budgetViewPage','budgetSharePage','otherBudgetHub','generalBudgetPage','bazar','bazarCreatePage','bazarShoppingPage','bazarCheckoutPage']);
 const isBudgetPage=budgetPages.has(String(tab||''))||budgetPages.has(activePage);
 const budgetTitles={budget:'Budget',otherBudget:'Product Budget',budgetCreatePage:'Product Budget',budgetViewPage:'Product Budget',budgetSharePage:'Product Budget',otherBudgetHub:'Other Budget',generalBudgetPage:'General Budget',bazar:'Bazar List',bazarCreatePage:'Bazar List',bazarShoppingPage:'Shopping',bazarCheckoutPage:'Checkout'};
 const resolvedTab=isBudgetPage?(budgetTitles[activePage]?'__budget_child__':'budget'):(activePage||tab);
 const titles={home:'Overview',purchaseBills:'Purchase',inventory:'Inventory',budget:'Budget',budgetCreatePage:'Budget',budgetViewPage:'Budget',budgetSharePage:'Budget',production:'Production',supplierAccounts:'Supplier Accounts',supplierEntry:'Supplier Entry',creditors:'Creditors',debitors:'Debtors',accountDueSettlement:'Due Settlement',loans:'Loans',income:'Income',meals:'Meals',quests:'Daily Quest',questSetup:'Daily Quest',profile:'Profile',memberProfilePage:selectedMemberProfileName||'Member Profile',settings:'Settings',costChartPage:'Cost Chart',quickExpenses:'Quick Expenses',expenseEntries:'Expenses',recentTransactionsPage:'Recent Transactions'};
 let title=budgetTitles[activePage]||budgetTitles[String(tab||'')]||titles[resolvedTab]||String(resolvedTab||'DayQuest').replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase());
 if(resolvedTab==='reports'){
  const selected=activeReportSectionKey||document.querySelector('[data-report-go].active')?.dataset.reportGo||document.querySelector('[data-report-pane]:not([hidden])')?.dataset.reportPane||'members';
  title=selected==='all'?'All Reports':(REPORT_TITLES[selected]||'Reports');
 }
 const pageIcon=$('pageContextIcon');
 if(pageIcon){
  pageIcon.src=isBudgetPage?'icons/budget.svg?v=20261126-budget-icon':'icons/icon-192.png?v=20261121-coin-check';
  pageIcon.alt=isBudgetPage?'Budget':'';
  pageIcon.hidden=false;
 }
 const element=$('pageContextTitle');if(element)element.textContent=title;
 showBalances();
}
const startWeek=d=>{let x=dateObj(d);x.setDate(x.getDate()-((x.getDay()+6)%7));return x.toISOString().slice(0,10)};
function questLocalDate(date=new Date()){
 const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,'0'),d=String(date.getDate()).padStart(2,'0');
 return `${y}-${m}-${d}`;
}
function addQuestDays(date,days){const d=new Date(`${date}T12:00:00`);d.setDate(d.getDate()+days);return questLocalDate(d)}
function questIsScheduled(q,d){
 const start=String(q.startDate||q.date||''),end=String(q.endDate||'9999-12-31');
 if(start&&d<start||d>end)return false;
 const day=String(new Date(`${d}T12:00:00`).getDay());
 if(Array.isArray(q.repeatDays)&&q.repeatDays.length)return q.repeatDays.map(String).includes(day);
 return q.repeat==='daily'||q.date===d;
}
function dayQuests(d){return db.quests.filter(q=>questIsScheduled(q,d))}
function dayQuestsForNow(d){
 const now=new Date(),previous=addQuestDays(d,-1),carry=[];
 db.quests.forEach(q=>{
  if(!questIsScheduled(q,previous)||!questRanges(q).some(r=>String(r.end)<=String(r.start)))return;
  const status=questActiveRange(q,previous,now);
  if(status.status==='active'&&String(questRanges(q)[status.index].end)<=String(questRanges(q)[status.index].start))carry.push({...q,_occurrenceDate:previous});
 });
 const carryIds=new Set(carry.map(q=>q.id));
 return [...carry,...dayQuests(d).filter(q=>!carryIds.has(q.id)).map(q=>({...q,_occurrenceDate:d}))];
}
function completed(q,d){return !!(db.checks[d]||{})[q.id]}
const SIDEBAR_PREF_KEY='dayquest_sidebar_hidden_v1';
if(localStorage.getItem(SIDEBAR_PREF_KEY)==='1')$('appLayout')?.classList.add('sidebar-collapsed');
function syncMenuToggle(){
 const side=$('sidebar'),toggle=$('menuToggle');if(!side||!toggle)return;
 if(window.innerWidth>=760){
  const hidden=$('appLayout')?.classList.contains('sidebar-collapsed');
  toggle.setAttribute('aria-label',hidden?'Show side menu':'Hide side menu');
  toggle.setAttribute('title',hidden?'Show side menu':'Hide side menu');
  toggle.setAttribute('aria-expanded',String(!hidden));
 }else{
  const open=side.classList.contains('open');
  toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  toggle.setAttribute('title',open?'Close navigation':'Open navigation');
  toggle.setAttribute('aria-expanded',String(open));
 }
}
function closeSidebar(){const side=$('sidebar'),backdrop=$('sidebarBackdrop');side?.classList.remove('open');backdrop?.setAttribute('hidden','');syncMenuToggle()}

function setSideMenuSectionOpen(section,open){
 const nav=$('sideNav');if(!nav)return;
 const sections=[...nav.querySelectorAll(':scope > [data-menu-section]')];
 sections.forEach(item=>{
  const isOpen=item.dataset.menuSection==='overview'||(!!open&&item===section);
  const content=item.querySelector('.side-menu-section-items');
  const toggle=item.querySelector('[data-section-toggle]');
  item.classList.toggle('is-open',isOpen);
  if(content)content.hidden=!isOpen;
  if(toggle)toggle.setAttribute('aria-expanded',String(isOpen));
 });
}
function setupSideMenuSectionToggles(){
 const nav=$('sideNav');if(!nav)return;
 nav.querySelectorAll('[data-section-toggle]').forEach(toggle=>{
  toggle.addEventListener('click',()=>{
   const section=toggle.closest('[data-menu-section]');
   setSideMenuSectionOpen(section,!section?.classList.contains('is-open'));
  });
 });
 setSideMenuSectionOpen(null,false);
}
function applySideMenuOrder(){
 const nav=$('sideNav');if(!nav)return;
 const items=[...nav.children].filter(node=>node.dataset.menuSection),byKey=new Map(items.map(node=>[node.dataset.menuSection,node]));
 const order=normalizeSideMenuOrder(db.sideMenuOrder);
 order.forEach(key=>{const node=byKey.get(key);if(node)nav.appendChild(node)});
 db.sideMenuOrder=order.filter(key=>byKey.has(key));
 [...nav.children].filter(node=>node.dataset.menuSection).forEach((node,index)=>{
  const handle=node.querySelector('[data-section-drag-handle]');
  const label=node.querySelector('.side-menu-section-label')?.textContent?.trim()||node.dataset.menuSection;
  if(handle){handle.setAttribute('aria-label',`Reorder ${label}. Hold and drag, or use Alt plus an arrow key.`);handle.title='Hold and drag to move this whole section'}
 });
 db.sideMenuOrder=order;
}
function setupSideMenuReordering(){
 const nav=$('sideNav');if(!nav)return;
 let active=null,holdTimer=null,suppressClickUntil=0;
 const clearTimer=()=>{if(holdTimer!==null){clearTimeout(holdTimer);holdTimer=null}};
 const begin=(item,x,y,pointerId,kind)=>{
  if(!item||item.parentElement!==nav)return;
  clearTimer();active={item,x,y,pointerId,kind,dragging:false};
  holdTimer=setTimeout(()=>{
   if(!active)return;
   active.dragging=true;item.classList.add('side-menu-section-dragging');nav.classList.add('side-menu-reordering');item.setAttribute('aria-grabbed','true');
   if(kind==='pointer'&&nav.setPointerCapture){try{nav.setPointerCapture(pointerId)}catch{}}
   if(kind==='touch'&&navigator.vibrate)navigator.vibrate(20);
  },380);
 };
 const move=(x,y,event)=>{
  if(!active)return;
  if(!active.dragging){if(Math.hypot(x-active.x,y-active.y)>9){clearTimer();active=null}return}
  event?.preventDefault?.();
  const under=document.elementFromPoint(x,y)?.closest('[data-menu-section]');
  if(!under||under.parentElement!==nav||under===active.item)return;
  const rect=under.getBoundingClientRect();nav.insertBefore(active.item,y<rect.top+rect.height/2?under:under.nextElementSibling);
 };
 const finish=(persist=true)=>{
  clearTimer();if(!active)return;
  const dragged=active.dragging;active.item.classList.remove('side-menu-section-dragging');active.item.setAttribute('aria-grabbed','false');nav.classList.remove('side-menu-reordering');
  if(dragged){
   db.sideMenuOrder=normalizeSideMenuOrder([...nav.children].filter(node=>node.dataset.menuSection).map(node=>node.dataset.menuSection));
   suppressClickUntil=Date.now()+450;applySideMenuOrder();if(persist)save();
  }
  active=null;
 };
 nav.addEventListener('pointerdown',event=>{
  if(event.pointerType==='touch'||event.button!==0)return;
  const handle=event.target.closest('[data-section-drag-handle]'),item=handle?.closest('[data-menu-section]');
  if(!item||item.parentElement!==nav)return;begin(item,event.clientX,event.clientY,event.pointerId,'pointer');
 });
 nav.addEventListener('pointermove',event=>{if(active?.kind==='pointer'&&event.pointerId===active.pointerId)move(event.clientX,event.clientY,event)});
 nav.addEventListener('pointerup',event=>{if(active?.kind==='pointer'&&event.pointerId===active.pointerId)finish(true)});
 nav.addEventListener('pointercancel',event=>{if(active?.kind==='pointer'&&event.pointerId===active.pointerId)finish(true)});
 nav.addEventListener('touchstart',event=>{
  if(event.touches.length!==1)return;
  const handle=event.target.closest('[data-section-drag-handle]'),item=handle?.closest('[data-menu-section]');
  if(!item||item.parentElement!==nav)return;
  const touch=event.touches[0];begin(item,touch.clientX,touch.clientY,touch.identifier,'touch');
 },{passive:true});
 nav.addEventListener('touchmove',event=>{
  if(!active||active.kind!=='touch')return;
  const touch=[...event.changedTouches].find(item=>item.identifier===active.pointerId);if(touch)move(touch.clientX,touch.clientY,event);
 },{passive:false});
 nav.addEventListener('touchend',event=>{if(active?.kind==='touch'&&[...event.changedTouches].some(t=>t.identifier===active.pointerId))finish(true)},{passive:true});
 nav.addEventListener('touchcancel',()=>{if(active?.kind==='touch')finish(true)},{passive:true});
 nav.addEventListener('keydown',event=>{
  const handle=event.target.closest('[data-section-drag-handle]'),section=handle?.closest('[data-menu-section]');
  if(!section||!event.altKey||!['ArrowUp','ArrowDown'].includes(event.key))return;
  const sibling=event.key==='ArrowUp'?section.previousElementSibling:section.nextElementSibling;
  if(!sibling||!sibling.matches('[data-menu-section]'))return;
  if(event.key==='ArrowUp')nav.insertBefore(section,sibling);else nav.insertBefore(sibling,section);
  db.sideMenuOrder=normalizeSideMenuOrder([...nav.children].filter(node=>node.dataset.menuSection).map(node=>node.dataset.menuSection));
  applySideMenuOrder();save();section.querySelector('[data-section-drag-handle]')?.focus();event.preventDefault();
 });
 nav.addEventListener('click',event=>{if(Date.now()<suppressClickUntil&&event.target.closest('[data-menu-section]')){event.preventDefault();event.stopImmediatePropagation()}},true);
 nav.addEventListener('contextmenu',event=>{if(nav.classList.contains('side-menu-reordering'))event.preventDefault()});
}
const OVERVIEW_SECTION_KEYS=['quickExpenses','accountTotals','incomeTotals','quickSuppliers','todayActivity','quickActions','recentExpenses','todayQuests'];
function normalizeOverviewSectionOrder(order){
 const requested=Array.isArray(order)?order.map(String):[];
 const normalized=requested.filter((key,index)=>OVERVIEW_SECTION_KEYS.includes(key)&&requested.indexOf(key)===index);
 OVERVIEW_SECTION_KEYS.forEach(key=>{if(!normalized.includes(key))normalized.push(key)});
 return normalized;
}
function applyOverviewSectionOrder(){
 const home=$('home');if(!home)return;
 db.settings=db.settings&&typeof db.settings==='object'?db.settings:{};
 const order=normalizeOverviewSectionOrder(db.settings.overviewSectionOrder);
 const byKey=new Map([...home.children].filter(node=>node.dataset.overviewSection).map(node=>[node.dataset.overviewSection,node]));
 order.forEach(key=>{const node=byKey.get(key);if(node)home.appendChild(node)});
 db.settings.overviewSectionOrder=order;
}
const DASHBOARD_LAYOUT_SECTIONS=[
 {key:'quickExpenses',label:'Quick Expenses',elementId:'overviewSectionQuickExpenses'},
 {key:'accountTotals',label:'Accounts Summary',elementId:'overviewSectionAccountTotals'},
 {key:'incomeTotals',label:'Income',elementId:'overviewSectionIncomeTotals'},
 {key:'quickSuppliers',label:'Quick Suppliers',elementId:'overviewQuickSuppliersPanel'},
 {key:'todayActivity',label:"Today's Activity",elementId:'overviewSectionActivity'},
 {key:'quickActions',label:'Quick Actions',elementId:'overviewSectionQuickActions'},
 {key:'recentExpenses',label:'Recent Expenses',elementId:'overviewSectionRecentExpenses'},
 {key:'todayQuests',label:"Today's Quests",elementId:'overviewSectionTodayQuests'}
];
function dashboardLayoutStorageKey(){
 const userId=String(cloudUser?.id||'').trim();
 return 'dayquest_dashboard_layout_v1'+(userId?':'+userId:':local');
}
function dashboardLayoutDefaults(){
 return Object.fromEntries(DASHBOARD_LAYOUT_SECTIONS.map(section=>[section.key,true]));
}
function dashboardLayoutVisibility(){
 const defaults=dashboardLayoutDefaults();
 try{
  const saved=JSON.parse(localStorage.getItem(dashboardLayoutStorageKey())||'null');
  if(saved&&typeof saved==='object')return Object.fromEntries(DASHBOARD_LAYOUT_SECTIONS.map(section=>[section.key,saved[section.key]!==false]));
 }catch(error){console.warn('Could not read Dashboard Layout preferences:',error)}
 return defaults;
}
function applyDashboardSectionVisibility(prefs=dashboardLayoutVisibility()){
 DASHBOARD_LAYOUT_SECTIONS.forEach(section=>{
  const node=$(section.elementId);if(!node)return;
  const visible=prefs[section.key]!==false;
  node.hidden=!visible;
  node.setAttribute('aria-hidden',String(!visible));
 });
}
function layoutEyeButton(visible,attributes='',disabled=false){
 const icon=visible?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1.2 0 2.3-.3 3.3-.7"/></svg>';
 const customLabel=attributes.match(/aria-label="([^"]+)"/)?.[1];
 return `<button type="button" class="layout-eye-toggle ${visible?'is-visible':'is-hidden'}" ${attributes} aria-pressed="${visible}" aria-label="${customLabel||(visible?'Hide':'Show')}" title="${visible?'Hide':'Show'}" ${disabled?'disabled':''}>${icon}</button>`;
}
function renderDashboardLayoutSettings(prefs=dashboardLayoutVisibility()){
 const host=$('dashboardLayoutSettingsList');if(!host)return;
 host.innerHTML=`<div class="layout-parent-row"><strong>Dashboard</strong>${layoutEyeButton(DASHBOARD_LAYOUT_SECTIONS.some(section=>prefs[section.key]!==false),'data-dashboard-parent-toggle')}</div>`+DASHBOARD_LAYOUT_SECTIONS.map(section=>{
  const visible=prefs[section.key]!==false;
  return `<div class="settings-toggle-row dashboard-layout-toggle"><span>${esc(section.label)}</span>${layoutEyeButton(visible,`data-dashboard-section-toggle="${section.key}"`)}</div>`;
 }).join('');
}
const EXPENSE_FORM_LAYOUT_FIELDS=[
 {key:'expenseName',label:'Expense Name',required:true,defaultVisible:true},
 {key:'rate',label:'Rate',defaultVisible:true},
 {key:'quantity',label:'Quantity',defaultVisible:true},
 {key:'unit',label:'Unit',defaultVisible:true},
 {key:'expenseAmount',label:'Amount',required:true,defaultVisible:true},
 {key:'paymentType',label:'Payment Method',required:true,defaultVisible:true},
 {key:'moreDetails',label:'More Details',defaultVisible:false,section:true},
 {key:'costOwner',label:'Assign cost to members',defaultVisible:true,moreDetailsField:true},
 {key:'generalBudget',label:'General Budget',defaultVisible:false,moreDetailsField:true},
 {key:'category',label:'Category',defaultVisible:false,moreDetailsField:true},
 {key:'date',label:'Date',defaultVisible:false,moreDetailsField:true},
 {key:'note',label:'Note',defaultVisible:false,moreDetailsField:true}
];
function normalizeExpenseFormLayout(prefs=db.settings?.expenseFormLayout){
 if(db.settings.expenseFormLayoutVersion!==2){
  if(db.settings.expenseFormLayout&&Object.prototype.hasOwnProperty.call(db.settings.expenseFormLayout,'unit'))db.settings.expenseFormLayout.unit=true;
  db.settings.expenseFormLayoutVersion=2;
 }
 const source=prefs&&typeof prefs==='object'&&!Array.isArray(prefs)?prefs:{};
 return Object.fromEntries(EXPENSE_FORM_LAYOUT_FIELDS.map(field=>[field.key,field.required?true:(Object.prototype.hasOwnProperty.call(source,field.key)?source[field.key]!==false:field.defaultVisible)]));
}
function expenseFormLayoutVisibility(){return normalizeExpenseFormLayout()}
function renderExpenseFormLayoutSettings(prefs=expenseFormLayoutVisibility()){
 const host=$('expenseFormLayoutSettingsList');if(!host)return;
 const normalized=normalizeExpenseFormLayout(prefs);
 host.innerHTML=`<div class="layout-parent-row"><strong>Expense Form</strong>${layoutEyeButton(EXPENSE_FORM_LAYOUT_FIELDS.filter(field=>!field.required).every(field=>normalized[field.key]!==false),'data-expense-parent-toggle')}</div>`+EXPENSE_FORM_LAYOUT_FIELDS.map(field=>{
  const visible=normalized[field.key]!==false;
  const rowClasses=['settings-toggle-row','expense-form-layout-toggle',field.section?'expense-form-layout-section-toggle':'',field.moreDetailsField?'expense-form-layout-subtoggle':''].filter(Boolean).join(' ');
  return `<div class="${rowClasses}"><span>${esc(field.label)}${field.required?' <small>(Required)</small>':''}</span>${layoutEyeButton(visible,`data-expense-layout-toggle="${field.key}"`,!!field.required)}</div>`;
 }).join('');
}
function applyExpenseFormLayout(prefs=expenseFormLayoutVisibility()){
 const normalized=normalizeExpenseFormLayout(prefs);
 document.querySelectorAll('#expenseForm [data-expense-layout-field]').forEach(node=>{node.hidden=normalized[node.dataset.expenseLayoutField]===false});
 const details=$('expenseMoreDetails');
 if(details){
  const hasVisibleField=[...details.querySelectorAll('[data-expense-layout-field]')].some(node=>!node.hidden);
  const sectionVisible=normalized.moreDetails!==false;
  details.hidden=!sectionVisible||!hasVisibleField;
  if(details.hidden)details.open=false;
 }
}
function saveExpenseFormLayout(prefs){
 const normalized=normalizeExpenseFormLayout(prefs);db.settings.expenseFormLayout=normalized;save();applyExpenseFormLayout(normalized);renderExpenseFormLayoutSettings(normalized);
}
function setupExpenseFormLayoutSettings(){
 const host=$('expenseFormLayoutSettingsList');if(!host||host.dataset.expenseFormLayoutBound==='true')return;
 host.dataset.expenseFormLayoutBound='true';
 host.addEventListener('click',event=>{
  const toggle=event.target.closest('[data-expense-layout-toggle],[data-expense-parent-toggle]');
  if(!toggle||!host.contains(toggle)||toggle.disabled)return;
  const prefs=expenseFormLayoutVisibility();
  if(toggle.hasAttribute('data-expense-parent-toggle')){
   const next=EXPENSE_FORM_LAYOUT_FIELDS.filter(field=>!field.required).some(field=>prefs[field.key]===false);
   EXPENSE_FORM_LAYOUT_FIELDS.filter(field=>!field.required).forEach(field=>prefs[field.key]=next);
  }else prefs[toggle.dataset.expenseLayoutToggle]=prefs[toggle.dataset.expenseLayoutToggle]===false;
  saveExpenseFormLayout(prefs);
 });
 $('expenseFormLayoutReset')?.addEventListener('click',()=>saveExpenseFormLayout({}));
}

const PURCHASE_FORM_LAYOUT_FIELDS=[
 {key:'bazarList',label:'Bazar List',defaultVisible:true},
 {key:'supplier',label:'Supplier',defaultVisible:true},
 {key:'billNo',label:'Bill No. (Auto-generated)',defaultVisible:false},
 {key:'date',label:'Purchase Date',required:true,defaultVisible:true},
 {key:'generalBudget',label:'General Budget',defaultVisible:false},
 {key:'product',label:'Product',required:true,defaultVisible:true},
 {key:'quantity',label:'Quantity',required:true,defaultVisible:true},
 {key:'unit',label:'Unit',required:true,defaultVisible:true},
 {key:'rate',label:'Rate per unit',required:true,defaultVisible:true},
 {key:'amount',label:'Line amount',required:true,defaultVisible:true},
 {key:'amountMode',label:'Calculate mode',defaultVisible:true},
 {key:'discount',label:'Discount',defaultVisible:true},
 {key:'transitCost',label:'Transit Cost',defaultVisible:true},
 {key:'transitPaidFrom',label:'Transit paid from',defaultVisible:true},
 {key:'cashPaid',label:'Cash paid now',defaultVisible:true},
 {key:'bankPaid',label:'Bank paid now',defaultVisible:true}
];
function normalizePurchaseFormLayout(prefs=db.settings?.purchaseFormLayout){
 const source=prefs&&typeof prefs==='object'&&!Array.isArray(prefs)?prefs:{};
 return Object.fromEntries(PURCHASE_FORM_LAYOUT_FIELDS.map(field=>[field.key,field.required?true:(Object.prototype.hasOwnProperty.call(source,field.key)?source[field.key]!==false:field.defaultVisible)]));
}
function purchaseFormLayoutVisibility(){return normalizePurchaseFormLayout()}
function renderPurchaseFormLayoutSettings(prefs=purchaseFormLayoutVisibility()){
 const host=$('purchaseFormLayoutSettingsList');if(!host)return;
 const normalized=normalizePurchaseFormLayout(prefs);
 host.innerHTML=`<div class="layout-parent-row"><strong>Purchase Form</strong>${layoutEyeButton(PURCHASE_FORM_LAYOUT_FIELDS.filter(field=>!field.required).every(field=>normalized[field.key]!==false),'data-purchase-parent-toggle')}</div>`+PURCHASE_FORM_LAYOUT_FIELDS.filter(field=>!['amountMode','discount','transitCost','transitPaidFrom','cashPaid','bankPaid'].includes(field.key)).map(field=>{
  const visible=normalized[field.key]!==false;
  return `<div class="settings-toggle-row purchase-form-layout-toggle"><span>${esc(field.label)}${field.required?' <small>(Required)</small>':''}</span>${layoutEyeButton(visible,`data-purchase-layout-toggle="${field.key}"`,!!field.required)}</div>`;
 }).join('')+`<div class="layout-parent-row layout-nested-parent"><strong>Payment Details</strong>${layoutEyeButton(['amountMode','discount','transitCost','transitPaidFrom','cashPaid','bankPaid'].every(key=>normalized[key]!==false),'data-purchase-payment-parent-toggle')}</div>`+PURCHASE_FORM_LAYOUT_FIELDS.filter(field=>['amountMode','discount','transitCost','transitPaidFrom','cashPaid','bankPaid'].includes(field.key)).map(field=>{
  const visible=normalized[field.key]!==false;
  return `<div class="settings-toggle-row purchase-form-layout-toggle layout-nested-child"><span>${esc(field.label)}</span>${layoutEyeButton(visible,`data-purchase-layout-toggle="${field.key}"`)}</div>`;
 }).join('');
}
function applyPurchaseFormLayout(prefs=purchaseFormLayoutVisibility()){
 const normalized=normalizePurchaseFormLayout(prefs),form=$('purchaseBillForm');
 if(!form)return;
 form.querySelectorAll('[data-purchase-layout-field]').forEach(node=>{const key=node.dataset.purchaseLayoutField;const visible=normalized[key]!==false&&!(key==='transitPaidFrom'&&normalized.transitCost===false);node.hidden=!visible});
 if(normalized.bazarList===false){
  const picker=$('bazarPurchasePicker');if(picker)picker.hidden=true;
  const menu=$('purchaseBazarListMenu');if(menu)menu.hidden=true;
  const toggle=$('purchaseBazarDropdownToggle');if(toggle)toggle.setAttribute('aria-expanded','false');
 }
}
function savePurchaseFormLayout(prefs){
 const normalized=normalizePurchaseFormLayout(prefs);db.settings.purchaseFormLayout=normalized;save();applyPurchaseFormLayout(normalized);renderPurchaseFormLayoutSettings(normalized);
}
function setupPurchaseFormLayoutSettings(){
 const host=$('purchaseFormLayoutSettingsList');if(!host||host.dataset.purchaseFormLayoutBound==='true')return;
 host.dataset.purchaseFormLayoutBound='true';
 host.addEventListener('click',event=>{
  const toggle=event.target.closest('[data-purchase-layout-toggle],[data-purchase-parent-toggle],[data-purchase-payment-parent-toggle]');
  if(!toggle||!host.contains(toggle)||toggle.disabled)return;
  const prefs=purchaseFormLayoutVisibility();
  if(toggle.hasAttribute('data-purchase-parent-toggle')){
   const keys=PURCHASE_FORM_LAYOUT_FIELDS.filter(field=>!field.required).map(field=>field.key),next=keys.some(key=>prefs[key]===false);
   keys.forEach(key=>prefs[key]=next);
  }else if(toggle.hasAttribute('data-purchase-payment-parent-toggle')){
   const keys=['amountMode','discount','transitCost','transitPaidFrom','cashPaid','bankPaid'],next=keys.some(key=>prefs[key]===false);
   keys.forEach(key=>prefs[key]=next);
  }else prefs[toggle.dataset.purchaseLayoutToggle]=prefs[toggle.dataset.purchaseLayoutToggle]===false;
  savePurchaseFormLayout(prefs);
 });
 $('purchaseFormLayoutReset')?.addEventListener('click',()=>savePurchaseFormLayout({}));
}

function saveDashboardLayoutVisibility(prefs){
 const normalized=Object.fromEntries(DASHBOARD_LAYOUT_SECTIONS.map(section=>[section.key,prefs?.[section.key]!==false]));
 try{localStorage.setItem(dashboardLayoutStorageKey(),JSON.stringify(normalized))}
 catch(error){console.warn('Could not save Dashboard Layout preferences:',error)}
 applyDashboardSectionVisibility(normalized);
 renderDashboardLayoutSettings(normalized);
}
function setupDashboardLayoutSettings(){
 const host=$('dashboardLayoutSettingsList');if(!host||host.dataset.dashboardLayoutBound==='true')return;
 host.dataset.dashboardLayoutBound='true';
 host.addEventListener('click',event=>{
  const toggle=event.target.closest('[data-dashboard-section-toggle],[data-dashboard-parent-toggle]');
  if(!toggle||!host.contains(toggle))return;
  const prefs=dashboardLayoutVisibility();
  if(toggle.hasAttribute('data-dashboard-parent-toggle')){
   const next=DASHBOARD_LAYOUT_SECTIONS.some(section=>prefs[section.key]===false);
   DASHBOARD_LAYOUT_SECTIONS.forEach(section=>prefs[section.key]=next);
  }else prefs[toggle.dataset.dashboardSectionToggle]=prefs[toggle.dataset.dashboardSectionToggle]===false;
  saveDashboardLayoutVisibility(prefs);
 });
 $('dashboardLayoutShowAll')?.addEventListener('click',()=>saveDashboardLayoutVisibility(dashboardLayoutDefaults()));
 $('dashboardLayoutReset')?.addEventListener('click',()=>saveDashboardLayoutVisibility(dashboardLayoutDefaults()));
}

const MENU_LAYOUT_SECTIONS=[
 {key:'overview',label:'Overview',items:[{key:'overview-dashboard',label:'Dashboard'}]},
 {key:'transactions',label:'Transactions',items:[{key:'transactions-purchase',label:'Purchase'},{key:'transactions-expenses',label:'Expenses'},{key:'transactions-quick-expenses',label:'Quick Expenses'},{key:'transactions-income',label:'Income'},{key:'transactions-sales',label:'Sales'}]},
 {key:'setup',label:'Profile & Setting',items:[{key:'setup-profile',label:'Profile'},{key:'setup-settings',label:'Settings'}]},
 {key:'operations',label:'Operations',items:[{key:'operations-inventory',label:'Inventory'},{key:'operations-production',label:'Production'},{key:'operations-budget',label:'Budget'}]},
 {key:'reports',label:'Reports',items:[{key:'reports-members',label:'Members Report'},{key:'reports-production',label:'Production Report'},{key:'reports-cost',label:'Cost Report'},{key:'reports-income',label:'Income Report'},{key:'reports-sales',label:'Sales Report'},{key:'reports-creditors',label:'Creditors Report'},{key:'reports-debitors',label:'Debtors Report'},{key:'reports-assets',label:'Assets'},{key:'reports-purchase',label:'Purchase Reports'},{key:'reports-all',label:'All Reports'}]},
 {key:'accounts',label:'Accounts',items:[{key:'accounts-supplier-accounts',label:'Supplier Accounts'},{key:'accounts-creditors',label:'Creditors'},{key:'accounts-debitors',label:'Debtors'},{key:'accounts-loans',label:'Loans'}]},
 {key:'family',label:'Family',items:[{key:'family-meals',label:'Meals'},{key:'family-daily-quest',label:'Daily Quest'}]}
];
function menuLayoutStorageKey(){
 const userId=String(cloudUser?.id||'').trim();
 return 'dayquest_menu_layout_v1'+(userId?':'+userId:':local');
}
function menuLayoutDefaults(){
 const groups={overview:true,transactions:true,setup:true,operations:true,reports:true,accounts:false,family:false};
 const items=Object.fromEntries(MENU_LAYOUT_SECTIONS.flatMap(section=>section.items.map(item=>[item.key,true])));
 ['transactions-purchase','transactions-quick-expenses','operations-production','reports-members','reports-production','reports-cost','reports-income','reports-sales','reports-creditors','reports-debitors','reports-assets','reports-purchase'].forEach(key=>{items[key]=false});
 return {groups,items};
}
function menuLayoutAllVisible(){
 const groups=Object.fromEntries(MENU_LAYOUT_SECTIONS.map(section=>[section.key,true]));
 const items=Object.fromEntries(MENU_LAYOUT_SECTIONS.flatMap(section=>section.items.map(item=>[item.key,true])));
 return {groups,items};
}
function normalizeMenuLayoutVisibility(prefs){
 const defaults=menuLayoutDefaults(),source=prefs&&typeof prefs==='object'?prefs:{};
 const groups=Object.fromEntries(MENU_LAYOUT_SECTIONS.map(section=>[section.key,typeof source.groups?.[section.key]==='boolean'?source.groups[section.key]:defaults.groups[section.key]]));
 const items=Object.fromEntries(MENU_LAYOUT_SECTIONS.flatMap(section=>section.items.map(item=>[item.key,typeof source.items?.[item.key]==='boolean'?source.items[item.key]:defaults.items[item.key]])));
 // Keep the Settings route available so a user can always restore hidden menu items.
 groups.setup=true;items['setup-settings']=true;
 return {groups,items};
}
function menuLayoutVisibility(){
 try{return normalizeMenuLayoutVisibility(JSON.parse(localStorage.getItem(menuLayoutStorageKey())||'null'))}
 catch(error){console.warn('Could not read Menu Layout preferences:',error);return menuLayoutDefaults()}
}
function applyMenuLayoutVisibility(prefs=menuLayoutVisibility()){
 MENU_LAYOUT_SECTIONS.forEach(section=>{
  const node=document.querySelector('#sideNav [data-menu-section="'+section.key+'"]');if(!node)return;
  const groupVisible=prefs.groups[section.key]!==false;
  node.hidden=!groupVisible;node.setAttribute('aria-hidden',String(!groupVisible));
  section.items.forEach(item=>{
   const link=node.querySelector('[data-menu-item="'+item.key+'"]');if(!link)return;
   const visible=groupVisible&&prefs.items[item.key]!==false;
   link.hidden=!visible;link.setAttribute('aria-hidden',String(!visible));
  });
 });
}
function renderMenuLayoutSettings(prefs=menuLayoutVisibility()){
 const host=$('menuLayoutSettingsList');if(!host)return;
 const expandedGroups=new Set([...host.querySelectorAll('details[data-menu-layout-group-details][open]')].map(node=>node.dataset.menuLayoutGroupDetails));
 host.innerHTML=MENU_LAYOUT_SECTIONS.map(section=>{
  const groupVisible=prefs.groups[section.key]!==false,expanded=expandedGroups.has(section.key);
  return `<section class="menu-layout-setting-group">
   <div class="menu-layout-group-heading"><strong>${esc(section.label)}</strong>${layoutEyeButton(groupVisible,`data-menu-group-toggle="${section.key}" aria-label="Show ${esc(section.label)} in menu"`,section.key==='setup')}</div>
   <div class="menu-layout-page-list" id="menu-layout-pages-${section.key}">
    ${section.items.map(item=>{
     const visible=prefs.items[item.key]!==false;
     return `<div class="settings-toggle-row menu-layout-item-toggle"><span>${esc(item.label)}</span>${layoutEyeButton(visible,`data-menu-item-toggle="${item.key}"`,item.key==='setup-settings')}</div>`;
    }).join('')}
   </div>
  </section>`;
 }).join('');
}
function saveMenuLayoutVisibility(prefs){
 const normalized=normalizeMenuLayoutVisibility(prefs);
 try{localStorage.setItem(menuLayoutStorageKey(),JSON.stringify(normalized))}
 catch(error){console.warn('Could not save Menu Layout preferences:',error)}
 applyMenuLayoutVisibility(normalized);renderMenuLayoutSettings(normalized);
}
function setupMenuLayoutSettings(){
 const host=$('menuLayoutSettingsList');if(!host||host.dataset.menuLayoutBound==='true')return;
 host.dataset.menuLayoutBound='true';
 host.addEventListener('click',event=>{
  const groupToggle=event.target.closest('[data-menu-group-toggle]');
  const itemToggle=event.target.closest('[data-menu-item-toggle]');
  if(!groupToggle&&!itemToggle)return;
  const prefs=menuLayoutVisibility();
  if(groupToggle&&!groupToggle.disabled)prefs.groups[groupToggle.dataset.menuGroupToggle]=prefs.groups[groupToggle.dataset.menuGroupToggle]===false;
  if(itemToggle&&!itemToggle.disabled)prefs.items[itemToggle.dataset.menuItemToggle]=prefs.items[itemToggle.dataset.menuItemToggle]===false;
  saveMenuLayoutVisibility(prefs);
 });
 $('menuLayoutShowAll')?.addEventListener('click',()=>saveMenuLayoutVisibility(menuLayoutAllVisible()));
 $('menuLayoutReset')?.addEventListener('click',()=>saveMenuLayoutVisibility(menuLayoutDefaults()));
}

function setupOverviewSectionReordering(){
 const home=$('home');if(!home||home.dataset.overviewSortBound==='true')return;
 home.dataset.overviewSortBound='true';
 let active=null,holdTimer=null,suppressClickUntil=0;
 const clearTimer=()=>{if(holdTimer!==null){clearTimeout(holdTimer);holdTimer=null}};
 const begin=(section,x,y,pointerId,kind)=>{
  if(db.settings?.overviewSortingEnabled===false||!section||section.parentElement!==home)return;
  clearTimer();active={section,x,y,pointerId,kind,dragging:false};
  holdTimer=setTimeout(()=>{
   if(!active||db.settings?.overviewSortingEnabled===false)return;
   active.dragging=true;section.classList.add('overview-section-dragging');home.classList.add('overview-sections-reordering');
   section.setAttribute('aria-grabbed','true');
   if(kind==='pointer'&&home.setPointerCapture){try{home.setPointerCapture(pointerId)}catch{}}
   if(kind==='touch'&&navigator.vibrate)navigator.vibrate(20);
  },420);
 };
 const move=(x,y,event)=>{
  if(!active)return;
  if(db.settings?.overviewSortingEnabled===false){clearTimer();active.section.classList.remove('overview-section-dragging');active=null;home.classList.remove('overview-sections-reordering');return}
  if(!active.dragging){
   if(Math.hypot(x-active.x,y-active.y)>9){clearTimer();active=null}
   return;
  }
  event?.preventDefault?.();
  const under=document.elementFromPoint(x,y)?.closest('[data-overview-section]');
  if(!under||under.parentElement!==home||under===active.section)return;
  const rect=under.getBoundingClientRect();
  home.insertBefore(active.section,y<rect.top+rect.height/2?under:under.nextElementSibling);
 };
 const finish=(persist=true)=>{
  clearTimer();if(!active)return;
  const dragged=active.dragging;
  active.section.classList.remove('overview-section-dragging');
  active.section.setAttribute('aria-grabbed','false');
  home.classList.remove('overview-sections-reordering');
  if(dragged){
   db.settings=db.settings&&typeof db.settings==='object'?db.settings:{};
   db.settings.overviewSectionOrder=normalizeOverviewSectionOrder([...home.children].filter(node=>node.dataset.overviewSection).map(node=>node.dataset.overviewSection));
   suppressClickUntil=Date.now()+500;
   applyOverviewSectionOrder();
   if(persist)save();
  }
  active=null;
 };
 home.addEventListener('pointerdown',event=>{
  if(db.settings?.overviewSortingEnabled===false||event.pointerType==='touch'||event.button!==0)return;
  const target=event.target;
   const handle=target.closest('[data-overview-drag-handle]');
   const interactive=target.closest('button,a,input,select,textarea,[contenteditable="true"],[data-overview-button]');
   const section=target.closest('[data-overview-section]');
   if(!section||(interactive&&!handle)||target.closest('[data-overview-button]'))return;
  begin(section,event.clientX,event.clientY,event.pointerId,'pointer');
 });
 home.addEventListener('pointermove',event=>{
  if(!active||active.kind!=='pointer'||event.pointerId!==active.pointerId)return;
  move(event.clientX,event.clientY,event);
 });
 home.addEventListener('pointerup',event=>{if(active?.kind==='pointer'&&event.pointerId===active.pointerId)finish(true)});
 home.addEventListener('pointercancel',event=>{if(active?.kind==='pointer'&&event.pointerId===active.pointerId)finish(true)});
 home.addEventListener('touchstart',event=>{
  if(db.settings?.overviewSortingEnabled===false||event.touches.length!==1)return;
  const touch=event.touches[0],target=event.target;
   const handle=target.closest('[data-overview-drag-handle]');
   const interactive=target.closest('button,a,input,select,textarea,[contenteditable="true"],[data-overview-button]');
   const section=target.closest('[data-overview-section]');
   if(!section||(interactive&&!handle)||target.closest('[data-overview-button]'))return;
  begin(section,touch.clientX,touch.clientY,touch.identifier,'touch');
 },{passive:true});
 home.addEventListener('touchmove',event=>{
  if(!active||active.kind!=='touch')return;
  const touch=[...event.changedTouches].find(item=>item.identifier===active.pointerId);
  if(touch)move(touch.clientX,touch.clientY,event);
 },{passive:false});
 home.addEventListener('touchend',event=>{
  if(active?.kind==='touch'&&[...event.changedTouches].some(item=>item.identifier===active.pointerId))finish(true);
 },{passive:true});
 home.addEventListener('touchcancel',()=>{if(active?.kind==='touch')finish(true)},{passive:true});
 home.addEventListener('click',event=>{
  if(Date.now()>=suppressClickUntil)return;
  if(event.target.closest('[data-overview-drag-handle]')){event.preventDefault();event.stopImmediatePropagation()}
 },true);
 home.addEventListener('contextmenu',event=>{
  if(home.classList.contains('overview-sections-reordering'))event.preventDefault();
 });
}

function applyOverviewButtonOrder(container){
 if(!container)return;
 db.settings=db.settings&&typeof db.settings==='object'?db.settings:{};
 const group=container.dataset.overviewButtonGroup;if(!group)return;
 const saved=db.settings.overviewButtonOrders?.[group];
 if(!Array.isArray(saved))return;
 const nodes=[...container.children].filter(node=>node.hasAttribute('data-overview-button'));
 const byKey=new Map(nodes.map(node=>[node.dataset.overviewButton,node]));
 saved.forEach(key=>{const node=byKey.get(key);if(node)container.appendChild(node)});
}
function setupOverviewButtonSorting(){
 const home=$('home');if(!home||home.dataset.buttonSortBound==='true')return;
 home.dataset.buttonSortBound='true';
 let active=null,timer=null,suppressUntil=0;
 const clear=()=>{if(timer!==null){clearTimeout(timer);timer=null}};
 const begin=(item,x,y,id,kind)=>{
  if(db.settings?.overviewSortingEnabled===false||!item?.hasAttribute('data-overview-button'))return;
  const parent=item.parentElement;if(!parent?.dataset.overviewButtonGroup)return;
  active={item,parent,x,y,id,kind,dragging:false};
  timer=setTimeout(()=>{if(!active||db.settings?.overviewSortingEnabled===false)return;active.dragging=true;item.classList.add('overview-button-dragging');parent.classList.add('overview-buttons-reordering');if(kind==='pointer'&&home.setPointerCapture){try{home.setPointerCapture(id)}catch{}}if(kind==='touch'&&navigator.vibrate)navigator.vibrate(18)},420);
 };
 const move=(x,y,event)=>{
  if(!active)return;
  if(!active.dragging){if(Math.hypot(x-active.x,y-active.y)>9){clear();active=null}return}
  event?.preventDefault?.();
  const under=document.elementFromPoint(x,y)?.closest('[data-overview-button]');
  if(!under||under.parentElement!==active.parent||under===active.item)return;
  const rect=under.getBoundingClientRect();
  const horizontal=active.parent.classList.contains('cards')||getComputedStyle(active.parent).gridTemplateColumns.split(' ').length>1;
  active.parent.insertBefore(active.item,horizontal?(x<rect.left+rect.width/2?under:under.nextElementSibling):(y<rect.top+rect.height/2?under:under.nextElementSibling));
 };
 const finish=()=>{
  clear();if(!active)return;
  const {item,parent,dragging}=active;item.classList.remove('overview-button-dragging');parent.classList.remove('overview-buttons-reordering');
  if(dragging){db.settings=db.settings||{};db.settings.overviewButtonOrders=db.settings.overviewButtonOrders||{};db.settings.overviewButtonOrders[parent.dataset.overviewButtonGroup]=[...parent.children].filter(node=>node.hasAttribute('data-overview-button')).map(node=>node.dataset.overviewButton);suppressUntil=Date.now()+450;save()}
  active=null;
 };
 home.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&e.button===0)begin(e.target.closest('[data-overview-button]'),e.clientX,e.clientY,e.pointerId,'pointer')});
 home.addEventListener('pointermove',e=>{if(active?.kind==='pointer'&&active.id===e.pointerId)move(e.clientX,e.clientY,e)});
 home.addEventListener('pointerup',e=>{if(active?.kind==='pointer'&&active.id===e.pointerId)finish()});
 home.addEventListener('pointercancel',finish);
 home.addEventListener('touchstart',e=>{if(e.touches.length===1){const t=e.touches[0];begin(e.target.closest('[data-overview-button]'),t.clientX,t.clientY,t.identifier,'touch')}},{passive:true});
 home.addEventListener('touchmove',e=>{if(active?.kind==='touch'){const t=[...e.changedTouches].find(x=>x.identifier===active.id);if(t)move(t.clientX,t.clientY,e)}},{passive:false});
 home.addEventListener('touchend',finish,{passive:true});home.addEventListener('touchcancel',finish,{passive:true});
 home.addEventListener('click',e=>{if(Date.now()<suppressUntil&&e.target.closest('[data-overview-button]')){e.preventDefault();e.stopImmediatePropagation()}},true);
}

function updateBackButton(){
 const button=$('backButton');if(!button)return;
 const currentPage=document.querySelector('.panel.active')?.id||'home';
 const canGoBack=appPageHistory.length>0||currentPage!=='home';
 button.hidden=!canGoBack;
 button.disabled=!canGoBack;
}
function goBackToPreviousPage(){
 if(document.querySelector('.panel.active')?.id==='accountDueSettlement'&&accountSettlementReturn){
  const target=accountSettlementReturn;accountSettlementReturn=null;
  if(appPageHistory[appPageHistory.length-1]===target.page)appPageHistory.pop();
  if(target.page==='reports'){
   setTab('reports',{skipHistory:true});
   activateReportSection(target.section||'members');
   return;
  }
  if(target.page&&$(target.page)?.classList.contains('panel')){
   setTab(target.page,{skipHistory:true});
   return;
  }
 }
 let previous='';
 while(appPageHistory.length&&!previous){
  const candidate=appPageHistory.pop();
  if($(candidate)?.classList.contains('panel'))previous=candidate;
 }
 if(previous)setTab(previous,{skipHistory:true});
 else if(document.querySelector('.panel.active')?.id!=='home')setTab('home',{skipHistory:true});
 else updateBackButton();
}
// Handle browser Back/Forward for Overview account-card navigation.
window.addEventListener('popstate',event=>{
 const destination=event.state?.dayquestAccountReport||event.state?.dayquestOverviewAccount;
 if(['creditors','debitors'].includes(destination)){
  openAccountReportPage(destination,{addBrowserHistory:false,skipHistory:true});
  return;
 }
 const currentPage=document.querySelector('.panel.active')?.id;
 if(['creditors','debitors'].includes(currentPage)){
  if(appPageHistory[appPageHistory.length-1]==='home')appPageHistory.pop();
  setTab('home',{skipHistory:true});
  return;
 }
 const currentSection=document.querySelector('[data-report-go].active')?.dataset.reportGo;
 if(document.querySelector('.panel.active')?.id==='reports'&&['creditors','debitors'].includes(currentSection)){
  if(appPageHistory[appPageHistory.length-1]==='home')appPageHistory.pop();
  setTab('home',{skipHistory:true});
 }
});

function resetPageForRepeat(t){
 if(t==='purchaseBills')resetPurchaseForm();
 else if(t==='expenseEntries')resetExpenseForm();
}
function setTabImmediate(t,options={}){
 const currentPage=document.querySelector('.panel.active')?.id;
 if(t==='settings'){renderMenuLayoutSettings();renderExpenseFormLayoutSettings();renderPurchaseFormLayoutSettings()}
 if(t==='accountDueSettlement'&&currentPage&&currentPage!=='accountDueSettlement'){
  accountSettlementReturn=currentPage==='reports'
   ?{page:'reports',section:document.querySelector('[data-report-go].active')?.dataset.reportGo||'members'}
   :{page:currentPage};
 }
 if(options.clearHistory)appPageHistory.length=0;
 if(!options.skipHistory&&currentPage&&currentPage!==t){
  appPageHistory.push(currentPage);
  if(appPageHistory.length>40)appPageHistory.shift();
 }
 if(t!=='settings'&&adminCloudUnlocked)lockAdminCloudSettings();
 const tabs=[...document.querySelectorAll('.tab')];
 const budgetChildPages=['budgetViewPage','budgetCreatePage','budgetSharePage','otherBudget','otherBudgetHub','generalBudgetPage','bazar','bazarCreatePage','bazarShoppingPage','bazarCheckoutPage'];
 const activeMenuTab=budgetChildPages.includes(t)?'budget':t;
 tabs.forEach(b=>b.classList.toggle('active',b.dataset.tab===activeMenuTab));
 document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id===t));
 // Re-selecting the current menu item is an intentional page reset; discard its unsaved form entries.
 if(currentPage===t&&options.resetPage!==false)resetPageForRepeat(t);
 // Refresh recent records and page lists whenever a page is opened, including after cloud/profile/settings changes.
 render();
 if(t==='expenseEntries')applyExpenseFormLayout();
 if(t==='purchaseBills')applyPurchaseFormLayout();
 const activeTab=tabs.find(b=>b.dataset.tab===activeMenuTab);
 const requestedReportSection=options.reportSection;
 const activeReportSection=t==='reports'
  ? (['creditors','debitors','members','production','cost','income','sales','assets','purchase','all'].includes(requestedReportSection)
    ? requestedReportSection
    : (document.querySelector('[data-report-go].active')?.dataset.reportGo||'members'))
  : '';
 let activeSection=t==='reports'
  ? document.querySelector('[data-menu-section="reports"]')
  : activeTab?.closest('[data-menu-section]');
 if(t==='accountDueSettlement'&&accountSettlementReturn){
  const origin=accountSettlementReturn.page;
  const sectionKey=origin==='reports'?'reports':(SIDE_MENU_LEGACY_SECTION_MAP[origin]||'accounts');
  activeSection=document.querySelector('[data-menu-section="'+sectionKey+'"]')||activeSection;
 }
 // Navigating to a page reveals its parent; all other sections collapse.
 setSideMenuSectionOpen(activeSection,!!activeSection);
 if(t!=='reports')document.querySelectorAll('[data-report-go]').forEach(item=>item.classList.remove('active'));
 closeSidebar();
 if(t==='reports'){
  renderReport();
  const requestedReportSection=options.reportSection;
  if(['creditors','debitors','members','production','cost','income','sales','assets','purchase','all'].includes(requestedReportSection)){
   activateReportSection(requestedReportSection);
  }else if(!document.querySelector('[data-report-go].active')){
   activateReportSection('members');
  }
 }
 if(t==='settings'){renderPurchaseCategorySettings();renderMasterLists();renderProductCatalogSettings();renderMealPersonDates();renderNotificationSettings();renderDashboardLayoutSettings();renderExpenseFormLayoutSettings();renderPurchaseFormLayoutSettings();$('quickButtonColorInput').value=db.settings.quickButtonColor||'#ee7d2f';$('quickButtonColorValue').textContent=(db.settings.quickButtonColor||'#ee7d2f').toUpperCase();if($('quickButtonVibration'))$('quickButtonVibration').checked=db.settings.quickButtonVibration!==false;if($('overviewSortingEnabled'))$('overviewSortingEnabled').checked=db.settings.overviewSortingEnabled!==false;$('requireSupplierForDuePurchase').checked=db.settings.requireSupplierForDuePurchase!==false;$('allowPurchaseBillEdits').checked=db.settings.allowPurchaseBillEdits!==false;$('bankCreditOption').checked=db.settings.bankCreditOption===true;fillQuickActionOptions($('quickActionIncomeType')?.value||'', $('quickActionIncomeBy')?.value||'');renderQuickMemberOptions(quickSelectedMembers());updateQuickActionTypeFields();renderQuickActionManager();}
 if(t==='loans'){if(!$('loanDate').value)$('loanDate').value=today();renderLoans();}
 if(t==='quickExpenses'){renderQuickMemberOptions(quickSelectedMembers());fillQuickActionOptions($('quickActionIncomeType')?.value||'', $('quickActionIncomeBy')?.value||'');renderQuickActions();}
 if(t==='questSetup'){if($('questSetupList'))$('questSetupList').innerHTML=questHTML(dayQuests(questLocalDate()),true);}
 if(t==='inventory')renderInventory();
 if(t==='budget'||t==='otherBudget'){primeBudgetShareContext();renderBudget();renderSharedBudgetList()}
 if(t==='bazar')renderBazarList();
 if(t==='bazarShoppingPage')renderBazarShopping();
 if(t==='bazarCheckoutPage')renderBazarCheckout();
 if(t==='generalBudgetPage')renderGeneralBudgets();
 if(t==='budgetCreatePage')renderBudgetCreatePage();
 if(t==='budgetSharePage')renderBudgetSharePage();
 if(t==='production'){fillProductionOptions();renderProductionList();renderProductionInputs()}
 if(t==='supplierAccounts')renderSupplierAccounts();
  if(t==='creditors')renderCreditorsPage();
  if(t==='debitors')renderDebtorsPage();
 if(t==='supplierEntry'){renderSupplierEntryList();resetSupplierEntryForm()}
 if(t==='meals'){if(!$('mealControlDate').value)$('mealControlDate').value=today();if(!$('mealFromDate').value)$('mealFromDate').value=today();if(!$('mealToDate').value)$('mealToDate').value=today();renderMeals()}
 if(t==='purchaseBills'){fillChoices();renderPurchaseLines();renderSupplierAccounts();setPurchaseBazarDropdownOpen(false);if($('bazarPurchasePicker'))$('bazarPurchasePicker').hidden=true;}
 updatePageBalanceTitle(document.querySelector('.panel.active')?.id||t);
 if(t==='creditors'&&$('pageContextTitle'))$('pageContextTitle').textContent='Creditors';
 if(t==='debitors'&&$('pageContextTitle'))$('pageContextTitle').textContent='Debtors';
 // Incoming page animation is started by setTab() after the outgoing page fades.
 updateBackButton();
}

let pageTransitionToken=0;
function setTab(t,options={}){
 const token=++pageTransitionToken;
 const current=document.querySelector('.panel.active');
 const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 if(!current||reducedMotion){setTabImmediate(t,options);return;}
 current.getAnimations().forEach(animation=>animation.cancel());
 const fadeOut=current.animate(
  [{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:'translateY(-8px) scale(.99)'}],
  {duration:130,easing:'cubic-bezier(.4,0,1,1)',fill:'both'}
 );
 fadeOut.finished.then(()=>{
  if(token!==pageTransitionToken)return;
  setTabImmediate(t,options);
  const next=document.querySelector('.panel.active');
  if(!next)return;
  next.getAnimations().forEach(animation=>animation.cancel());
  next.animate(
   [{opacity:0,transform:'translateY(10px) scale(.99)'},{opacity:1,transform:'translateY(0) scale(1)'}],
   {duration:340,easing:'cubic-bezier(.2,.75,.25,1)',fill:'both'}
  );
 }).catch(()=>{});
}

document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
const homeBrand=$('sidebarBrandTitle')?.closest('.sidebar-brand');
if(homeBrand){
 homeBrand.setAttribute('role','button');homeBrand.setAttribute('tabindex','0');
 homeBrand.setAttribute('aria-label','Day Quest home — refresh Dashboard');
 const goHome=()=>{appPageHistory.length=0;setTab('home',{skipHistory:true,clearHistory:true,resetPage:true})};
 homeBrand.addEventListener('click',goHome);
 homeBrand.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();goHome()}});
}
$('backButton').onclick=goBackToPreviousPage;
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>setTab(b.dataset.go));
setupSideMenuSectionToggles();setupSideMenuReordering();applySideMenuOrder();setupOverviewSectionReordering();setupDashboardLayoutSettings();setupExpenseFormLayoutSettings();applyExpenseFormLayout();setupPurchaseFormLayoutSettings();applyPurchaseFormLayout();setupMenuLayoutSettings();applyMenuLayoutVisibility();applyOverviewSectionOrder();setupOverviewButtonSorting();
$('menuToggle').onclick=()=>{
 if(window.innerWidth>=760){
  const hidden=$('appLayout').classList.toggle('sidebar-collapsed');
  try{localStorage.setItem(SIDEBAR_PREF_KEY,hidden?'1':'0')}catch{}
  syncMenuToggle();return;
 }
 const open=!$('sidebar').classList.contains('open');
 $('sidebar').classList.toggle('open',open);$('sidebarBackdrop').hidden=!open;syncMenuToggle();
};
$('sidebarBackdrop').onclick=closeSidebar;

$('costChartBack').onclick=()=>{setTab('reports');activateReportSection('cost')};
window.addEventListener('resize',()=>{closeSidebar();syncMenuToggle()});
syncMenuToggle();
$('todayDate').textContent=fmt(today());
$('expenseDate').value=today();
function renderExpenseMemberOptions(selectedNames=[]){
 const list=$('expenseCostMembers');if(!list)return;
 const selected=new Set(uniquePeople(selectedNames).map(n=>n.toLocaleLowerCase()));
 const names=assignablePeople();
 list.innerHTML=names.map(name=>`<label class="member-check"><input type="checkbox" value="${esc(name)}" ${selected.has(name.toLocaleLowerCase())?'checked':''}><span>${esc(name)}${db.guestPeople.some(n=>n.toLocaleLowerCase()===name.toLocaleLowerCase())?' · Guest':''}</span></label>`).join('')||'';
}
function selectedExpenseMembers(){return [...($('expenseCostMembers')?.querySelectorAll('input[type=checkbox]:checked')||[])].map(input=>input.value)}
function fillGuestMemberOptions(selectedNames=[]){
 const list=$('guestMemberOptions');if(!list)return;
 const selected=new Set(uniquePeople(selectedNames).map(n=>n.toLocaleLowerCase()));
 const names=assignablePeople();
 list.innerHTML=names.map(name=>`<label class="member-check"><input type="checkbox" value="${esc(name)}" ${selected.has(name.toLocaleLowerCase())?'checked':''}><span>${esc(name)}${db.guestPeople.some(n=>n.toLocaleLowerCase()===name.toLocaleLowerCase())?' · Guest':''}</span></label>`).join('')||'<span class="muted">Add a guest name first.</span>';
}
function selectedGuestMembers(){return [...($('guestMemberOptions')?.querySelectorAll('input[type=checkbox]:checked')||[])].map(input=>input.value)}
function normalizeExpenseName(value){return String(value??'').normalize('NFC').replace(/\\s+/g,' ').trim()}
function resolveExpenseName(value){const typed=normalizeExpenseName(value);if(!typed)return '';return db.expenseNames.find(name=>normalizeExpenseName(name).toLocaleLowerCase()===typed.toLocaleLowerCase())||typed}
function renderExpenseNameSuggestions(){const list=$('expenseNameSuggestions');if(!list)return;const seen=new Set();list.innerHTML=db.expenseNames.map(value=>normalizeExpenseName(value)).filter(value=>{const key=value.toLocaleLowerCase();if(!value||seen.has(key))return false;seen.add(key);return true}).map(value=>`<option value="${esc(value)}"></option>`).join('')}
function registerExpenseName(value){const name=resolveExpenseName(value);if(name&&!db.expenseNames.some(existing=>normalizeExpenseName(existing).toLocaleLowerCase()===name.toLocaleLowerCase()))db.expenseNames.push(name);renderExpenseNameSuggestions();return name}
function fillChoices(){
 const currentCostMembers=selectedExpenseMembers();
 renderExpenseNameSuggestions();
 $('unitName').innerHTML=db.units.map(n=>`<option>${esc(n)}</option>`).join('');
 const source=$('incomeSource'),sourceValue=source.value;
 source.innerHTML=db.incomeHeads.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('');
 if(db.incomeHeads.includes(sourceValue))source.value=sourceValue;
 [['incomeHeadFilter','All income types']].forEach(([id,label])=>{
  const select=$(id);if(!select)return;const previous=select.value;
  select.innerHTML=`<option value="all">${label}</option>`+db.incomeHeads.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('');
  select.value=previous==='all'||db.incomeHeads.includes(previous)?previous:'all';
 });
 [['incomeBy','Select person'],['salesMemoBy','Select person'],['incomePersonFilter','All people'],['reportIncomePersonFilter','All people']].forEach(([id,label])=>{
  const select=$(id);if(!select)return;const previous=select.value;
  const personSelect=id==='incomeBy'||id==='salesMemoBy';
  select.innerHTML=(personSelect?'':'<option value="all">'+label+'</option>')+db.incomePeople.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('');
  const preferred=(personSelect?(db.profile.name||db.incomePeople[0]):'all');
  select.value=db.incomePeople.includes(previous)?previous:(personSelect?preferred:'all');
 });
 const supplierSelect=$('purchaseSupplier');if(supplierSelect){const previous=supplierSelect.value;supplierSelect.innerHTML='<option value="">Select supplier (optional unless a due requires it)</option>'+db.suppliers.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('');if(db.suppliers.includes(previous))supplierSelect.value=previous;}
 renderExpenseMemberOptions(currentCostMembers);
 fillGuestMemberOptions(selectedGuestMembers());
 renderProductNameSuggestions();
 refreshPurchaseBazarListChoices();

}
function calcTotal(){
 const layout=expenseFormLayoutVisibility(),quantity=Number($('quantity').value)||1,rate=Number($('rate').value)||0;
 const amountField=$('expenseAmount');
 const total=layout.rate?Number((Math.max(0,quantity)*Math.max(0,rate)).toFixed(2)):Math.max(0,Number(amountField?.value)||0);
 if(layout.rate&&amountField&&document.activeElement!==amountField)amountField.value=total>0?total.toFixed(2):'';
 if($('calculatedTotal'))$('calculatedTotal').textContent=money(total);
}
$('quantity').oninput=calcTotal;$('rate').oninput=calcTotal;
$('expenseAmount').oninput=()=>{
 const amount=Number($('expenseAmount').value),quantity=Number($('quantity').value)||1;
 if(Number.isFinite(amount)&&amount>=0&&quantity>0)$('rate').value=String(amount/quantity);
 if($('calculatedTotal'))$('calculatedTotal').textContent=money(amount);
};
function updateExpenseDueFields(){let show=$('paymentType').value==='Due',owed=$('dueDirection').value==='owed_to_me';$('dueFields').hidden=!show;$('duePerson').required=show;$('expenseDueDate').disabled=!show;$('duePaidFromField').hidden=!(show&&owed)}
$('paymentType').onchange=updateExpenseDueFields;$('dueDirection').onchange=updateExpenseDueFields;
function syncIncomePaymentChecks(){
 const selected=$('incomePaymentType').value||'Cash';
 document.querySelectorAll('[data-income-payment]').forEach(input=>{input.checked=input.dataset.incomePayment===selected});
}
function updateIncomePaymentType(value){
 $('incomePaymentType').value=value;
 syncIncomePaymentChecks();
 const show=value==='Due';
 $('incomeDueFields').hidden=!show;$('incomeDuePerson').required=show;$('incomeDueDate').disabled=!show;
}
document.querySelectorAll('[data-income-payment]').forEach(input=>input.addEventListener('change',()=>{
 if(input.checked)updateIncomePaymentType(input.dataset.incomePayment);
 else syncIncomePaymentChecks();
}));
$('incomePaymentType').onchange=()=>updateIncomePaymentType($('incomePaymentType').value);
$('incomeAmount').oninput=()=>{$('incomeTotalPreview').textContent=money(Number($('incomeAmount').value)||0)};
$('incomeDate').value=today();$('collectDate').value=today();$('expenseDueActionDate').value=today();

async function addUnitName(select,afterAdd){
 let n=await window.dayQuestPrompt('Add a unit name (e.g. bottle, sack, jar, metre):');if(!n||!n.trim())return;
 n=n.trim();const existing=db.units.find(value=>value.toLocaleLowerCase()===n.toLocaleLowerCase());if(existing)n=existing;else db.units.push(n);
 fillChoices();renderMasterLists();if(typeof afterAdd==='function')afterAdd(n);else if(select){if(select.tagName==='SELECT'){select.innerHTML=db.units.map(value=>`<option value="${esc(value)}">${esc(value)}</option>`).join('');select.value=n}else select.value=n}
 localSaveOnly();
}
$('addUnit').onclick=()=>addUnitName($('unitName'),n=>{$('unitName').value=n});
$('addProductionUnit').onclick=()=>addUnitName($('productionUnit'),n=>{fillProductionOptions();$('productionUnit').value=n});
$('addIncomeHead').onclick=()=>{
 const dialog=$('addIncomeHeadDialog'),input=$('newIncomeHeadName');
 if(!dialog||!input){alert('Income type dialog is unavailable.');return}
 input.value='';dialog.showModal();input.focus();
};
$('cancelIncomeHead').onclick=()=>$('addIncomeHeadDialog')?.close();
$('addIncomeHeadForm').onsubmit=e=>{
 e.preventDefault();
 const input=$('newIncomeHeadName'),dialog=$('addIncomeHeadDialog');
 let name=String(input?.value||'').trim();if(!name)return;
 const existing=db.incomeHeads.find(value=>value.toLocaleLowerCase()===name.toLocaleLowerCase());
 if(existing)name=existing;else db.incomeHeads.push(name);
 fillChoices();$('incomeSource').value=name;localSaveOnly();dialog?.close();
};
$('addIncomePerson').onclick=()=>{
 const dialog=$('addIncomePersonDialog'),input=$('newIncomePersonName');
 if(!dialog||!input){alert('Add person dialog is unavailable.');return}
 input.value='';dialog.showModal();input.focus();
};
$('cancelIncomePerson').onclick=()=>$('addIncomePersonDialog')?.close();
$('addIncomePersonForm').onsubmit=e=>{
 e.preventDefault();
 const input=$('newIncomePersonName'),dialog=$('addIncomePersonDialog');
 let name=String(input?.value||'').trim();if(!name)return;
 const existing=db.incomePeople.find(value=>value.toLocaleLowerCase()===name.toLocaleLowerCase());
 if(existing)name=existing;else db.incomePeople.push(name);
 fillChoices();$('incomeBy').value=name;localSaveOnly();dialog?.close();
};
function localSaveOnly(){localStorage.setItem('dayquest_v1',JSON.stringify(db));refreshDayQuestAfterSave();notifySaveButtonSuccess();return true}

function renderProductDictionary(){renderProductCatalogSettings()}
function productDictionaryMatch(value){
 const query=productMasterKey(value);if(!query)return null;
 return db.productDictionary.find(item=>productMasterKey(item.english)===query||productMasterKey(item.bangla)===query||(Array.isArray(item.aliases)&&item.aliases.some(alias=>productMasterKey(alias)===query)))||null;
}
function updateProductDictionaryMatch(input){
 const hint=input?.closest('.purchase-line')?.querySelector('.pl-product-dictionary-match');if(hint){hint.textContent='';hint.hidden=true;}
}
function applyProductMasterToPurchaseLine(input,index){
 const line=purchaseLines[index];if(!line)return;
 const resolved=resolvePurchaseProductName(input.value);if(!resolved)return;
 line.product=resolved;input.value=resolved;
 const defaults=productMasterDefaults(resolved)||defaultProductClassification(resolved);
 line.category=String(defaults?.category||'Other');
 line.productType=String(defaults?.productType||'Other');
 updateProductDictionaryMatch(input);updatePurchaseTotals();
}
function renderProductNameSuggestions(){
 const list=$('productNameSuggestions');if(list){
  const options=new Map();
  db.productNames.forEach(name=>{const key=String(name||'').trim();if(key&&!options.has(key.toLocaleLowerCase()))options.set(key.toLocaleLowerCase(),`<option value="${esc(key)}"></option>`)});
  db.productDictionary.forEach(item=>{
   const english=item.english.trim(),bangla=item.bangla.trim();
   if(english&&!options.has(english.toLocaleLowerCase()))options.set(english.toLocaleLowerCase(),`<option value="${esc(english)}" label="${esc(english+' · '+bangla)}"></option>`);
   if(bangla&&!options.has(bangla.toLocaleLowerCase()))options.set(bangla.toLocaleLowerCase(),`<option value="${esc(bangla)}" label="${esc(english+' · '+bangla)}"></option>`);
   (item.aliases||[]).forEach(alias=>{const key=productMasterKey(alias);if(key&&!options.has(key))options.set(key,`<option value="${esc(alias)}" label="${esc(english+' · '+bangla)}"></option>`)});
  });list.innerHTML=[...options.values()].join('');
 }
 const count=$('productCatalogCount');if(count)count.textContent=`${db.productNames.length} saved product${db.productNames.length===1?'':'s'}`;
}
function defaultPurchaseLine(product=''){
 return {lineId:null,product,category:'Uncategorised',productType:'Other',spec:'',quantity:1,unit:db.units.includes('pcs')?'pcs':db.units[0],rate:0,amount:0,amountMode:'rate',calcError:'',amountPending:false,costType:'unassigned',costMember:''};
}
function addNewPurchaseProduct(index){
 const targetIndex=Number(index);if(!Number.isInteger(targetIndex)||targetIndex<0||!purchaseLines[targetIndex])return;
 const dialog=$('newProductEntryDialog'),form=$('newProductEntryForm');if(!dialog||!form)return;
 $('newProductEntryEnglish').value='';$('newProductEntryBangla').value='';
 const initial=defaultProductClassification('');$('newProductEntryMeal').checked=initial.meal;
 let mealTouched=false;
 $('newProductEntryMeal').onchange=()=>{mealTouched=true};
 const updateMealDefault=()=>{
  if(!mealTouched){
   const english=$('newProductEntryEnglish').value,bangla=$('newProductEntryBangla').value;
   const existing=productDictionaryMatch(english)||productDictionaryMatch(bangla);
   const defaults=existing?{meal:existing.meal!==false}:defaultProductClassification(english,bangla);
   $('newProductEntryMeal').checked=defaults.meal;
  }
 };
 $('newProductEntryEnglish').oninput=updateMealDefault;$('newProductEntryBangla').oninput=updateMealDefault;
 form.onsubmit=event=>{
  event.preventDefault();
  const name=normalizeProductIdentity($('newProductEntryEnglish').value),bangla=normalizeProductIdentity($('newProductEntryBangla').value),meal=$('newProductEntryMeal').checked;
  if(!name){alert('Enter a product name.');return}
  let entry=db.productDictionary.find(item=>productMasterKey(item.english)===productMasterKey(name));
  if(!entry){
   const defaults=defaultProductClassification(name,bangla);
   entry={english:name,bangla,aliases:[],meal,category:defaults.category,productType:defaults.productType};
   db.productDictionary.push(entry);
  }else{
   if(bangla)entry.bangla=bangla;
   entry.meal=meal;
  }
  const product=entry.english;syncProductCatalogEntry(entry);
  purchaseLines[targetIndex].product=product;purchaseLines[targetIndex].category=entry.category;purchaseLines[targetIndex].productType=entry.productType;
  dialog.close();renderProductNameSuggestions();renderProductCatalogSettings();renderPurchaseLines();localSaveOnly();
  const target=$('purchaseLines').querySelector('[data-line-index="'+targetIndex+'"] .pl-product');if(target){target.focus();target.select()}
 };
 $('newProductEntryCancel').onclick=()=>dialog.close();
 dialog.showModal();$('newProductEntryEnglish').focus();
}

async function addProductTypeToPurchaseLine(index){
 const line=purchaseLines[index];if(!line)return;
 const raw=await window.dayQuestPrompt('Enter a product type (for example: Medicine, Grocery, Household):');if(raw===null)return;
 const name=raw.trim();if(!name){alert('Enter a product type.');return}
 const existing=db.productTypes.find(item=>item.toLocaleLowerCase()===name.toLocaleLowerCase());
 if(existing){line.productType=existing;alert('That product type already exists, so it has been selected for this line.')}
 else{db.productTypes.push(name);line.productType=name}
 renderPurchaseLines();renderMasterLists();localSaveOnly();
 const target=$('purchaseLines').querySelector(`[data-line-index="${index}"] .pl-product-type`);
 if(target)target.focus();
}

// Purchase bills, supplier creditor accounts and product purchase reporting
function unitInfo(unit){
 let u=String(unit||'pcs').trim().toLowerCase();
 const aliases=db.settings?.unitAliases||{};let guard=0;while(aliases[u]&&guard++<12)u=String(aliases[u]).trim().toLowerCase();
 if(['g','gram','grams'].includes(u))return {family:'mass',factor:1};
 if(['kg','kilogram','kilograms'].includes(u))return {family:'mass',factor:1000};
 if(['mg','milligram','milligrams'].includes(u))return {family:'mass',factor:0.001};
 if(['ml','millilitre','milliliter','millilitres','milliliters'].includes(u))return {family:'volume',factor:1};
 if(['l','litre','liter','litres','liters'].includes(u))return {family:'volume',factor:1000};
 if(['pc','pcs','piece','pieces'].includes(u))return {family:'count:pcs',factor:1};
 return {family:'unit:'+u,factor:1};
}
function unitConversionRatio(fromUnit,toUnit){
 const from=unitInfo(fromUnit),to=unitInfo(toUnit);
 if(!from||!to||from.family!==to.family||!Number.isFinite(from.factor)||!Number.isFinite(to.factor)||to.factor<=0)return null;
 return from.factor/to.factor;
}
function productKey(product,spec,unit){const info=unitInfo(unit);return [String(product||'').trim().toLowerCase(),String(spec||'').trim().toLowerCase(),info.family].join('::')}
function productCatalog(){
 const map=new Map();
 db.purchaseBills.forEach(b=>(b.lines||[]).forEach(l=>{
  const product=String(l.product||'').trim(),spec=String(l.spec||'').trim(),unit=String(l.unit||'pcs'),info=unitInfo(unit);if(!product)return;
  const key=productKey(product,spec,unit);let r=map.get(key);
  if(!r){r={key,product,spec,family:info.family,unit,units:[],purchasedNorm:0,purchaseSpend:0};map.set(key,r)}
  if(!r.units.includes(unit))r.units.push(unit);
  r.purchasedNorm+=Number(l.quantity||0)*info.factor;r.purchaseSpend+=purchaseLineCost(b,l);
 }));
 map.forEach(r=>{r.avgUnitCost=r.purchasedNorm>0?r.purchaseSpend/r.purchasedNorm:0;r.preferredUnit=r.unit});
 return [...map.values()].sort((a,b)=>a.product.localeCompare(b.product)||a.spec.localeCompare(b.spec));
}
function roundPurchaseAmount(value){return Math.round((Number(value||0)+Number.EPSILON)*100)/100}

function budgetRangeKey(from,to){return String(from||'')+'__'+String(to||'')}
let activeBudgetKey='';
let showAllBudgetEntries=false;
let activeSharedBudgetContext=null;
function budgetShareContextStorageKey(){return cloudUser?.id?'dayquest_budget_share_context_v1:'+cloudUser.id:''}
function setActiveSharedBudgetContext(context){
 activeSharedBudgetContext=context?{...context}:null;
 const storageKey=budgetShareContextStorageKey();if(!storageKey)return;
 try{
  if(activeSharedBudgetContext)localStorage.setItem(storageKey,JSON.stringify({id:activeSharedBudgetContext.id||null,budget_key:String(activeSharedBudgetContext.budget_key||''),is_owner:!!activeSharedBudgetContext.is_owner,permission:activeSharedBudgetContext.is_owner?'owner':(activeSharedBudgetContext.permission==='edit'?'edit':'view')}));
  else localStorage.removeItem(storageKey);
 }catch(error){console.warn('Could not save Budget sharing context:',error)}
}
function primeBudgetShareContext(){
 const storageKey=budgetShareContextStorageKey();if(!storageKey)return;
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
  if(!saved?.budget_key)return;
  activeBudgetKey=String(saved.budget_key);
  activeSharedBudgetContext={id:saved.id||null,budget_key:activeBudgetKey,permission:saved.is_owner?'owner':(saved.permission==='edit'?'edit':'view'),is_owner:!!saved.is_owner};
 }catch(error){console.warn('Could not restore Budget sharing context:',error)}
}
function syncKnownSharedBudgetCopies(items){
 const storageKey=cloudUser?.id?'dayquest_shared_budget_keys_v1:'+cloudUser.id:'';if(!storageKey)return false;
 let previous=[];try{previous=JSON.parse(localStorage.getItem(storageKey)||'[]')}catch{}
 if(!Array.isArray(previous))previous=[];
 const incoming=(Array.isArray(items)?items:[]).filter(item=>!item.is_owner);
 const activeIds=new Set(incoming.map(item=>String(item.id||'')));
 let changed=false;
 previous.forEach(saved=>{
  if(!saved?.id||activeIds.has(String(saved.id))||!saved.budget_key)return;
  delete db.budgetPlans[saved.budget_key];changed=true;
  if(activeBudgetKey===saved.budget_key){activeBudgetKey='';setActiveSharedBudgetContext(null)}
 });
 try{localStorage.setItem(storageKey,JSON.stringify(incoming.map(item=>({id:String(item.id||''),budget_key:String(item.budget_key||'')})).filter(item=>item.id&&item.budget_key)))}catch(error){console.warn('Could not update shared Budget cache index:',error)}
 if(changed){localSaveOnly();renderBudget()}
 return changed;
}
function restoreBudgetShareContextFromList(items){
 const storageKey=budgetShareContextStorageKey();if(!storageKey)return false;
 let saved=null;try{saved=JSON.parse(localStorage.getItem(storageKey)||'null')}catch{}
 if(!saved?.budget_key)return false;
 const record=(Array.isArray(items)?items:[]).find(item=>String(item.budget_key)===String(saved.budget_key)&&(!saved.id||String(item.id)===String(saved.id))&&!!item.is_owner===!!saved.is_owner);
 if(!record){
  setActiveSharedBudgetContext(null);
  if(!saved.is_owner){
   delete db.budgetPlans[saved.budget_key];
   if(activeBudgetKey===saved.budget_key)activeBudgetKey='';
   localSaveOnly();
  }else if(activeBudgetKey===saved.budget_key)activeBudgetKey='';
  renderBudget();return false;
 }
 const localPlan=db.budgetPlans[saved.budget_key],remoteTime=Date.parse(record.updated_at||''),localTime=Date.parse(localPlan?.updatedAt||localPlan?.createdAt||'');
 if(!localPlan||(Number.isFinite(remoteTime)&&remoteTime>0&&(!Number.isFinite(localTime)||remoteTime>localTime))){
  db.budgetPlans[saved.budget_key]=JSON.parse(JSON.stringify(record.budget||{}));
  localSaveOnly();
 }
 activeBudgetKey=saved.budget_key;
 setActiveSharedBudgetContext({id:record.id,budget_key:record.budget_key,permission:record.permission,is_owner:!!record.is_owner});
 renderBudget();return true;
}
function budgetPlanKey(id){return 'budget:'+String(id||'')}
function budgetPlanEntries(){return Object.entries(db.budgetPlans||{}).filter(([key,plan])=>key.startsWith('budget:')&&plan&&typeof plan==='object'&&!Array.isArray(plan))}
function ensureLegacyBudgetPlans(){
 let changed=false;
 Object.entries(db.budgetPlans||{}).forEach(([key,plan])=>{
  if(key.startsWith('budget:')||!plan||typeof plan!=='object'||Array.isArray(plan))return;
  const keyRange=/^(\d{4}-\d{2}-\d{2})__(\d{4}-\d{2}-\d{2})$/.exec(key);
  const from=normalizeBudgetPurchaseDate(plan.from||keyRange?.[1]||''),to=normalizeBudgetPurchaseDate(plan.to||keyRange?.[2]||'');
  const sourceRows=Array.isArray(plan.rows)?plan.rows:(Array.isArray(plan.products)?plan.products:(Array.isArray(plan.items)?plan.items:[]));
  const looksLikeBudget=!!keyRange||(!!from&&!!to&&!!(plan.name||sourceRows.length||plan.type==='budget'||plan.kind==='budget'));
  if(!looksLikeBudget)return;
  const id=String(plan.id||('legacy-'+key.replace(/[^a-z0-9]/gi,'').slice(0,48)));
  let newKey=budgetPlanKey(id);
  if(db.budgetPlans[newKey])return;
  const rows=sourceRows.filter(row=>row&&typeof row==='object').map((row,index)=>({...row,id:row.id||'legacy-'+index,date:normalizeBudgetPurchaseDate(row.date)||from||today()}));
  if(!rows.length)rows.push(blankBudgetRow(from||today()));
  db.budgetPlans[newKey]={...plan,id,name:String(plan.name||('Previous Budget · '+(from||'')+' to '+(to||''))),from,to,rows,createdAt:plan.createdAt||plan.builtAt||new Date().toISOString(),legacy:true};
  changed=true;
 });
 if(changed){
  try{localStorage.setItem('dayquest_v1',JSON.stringify(db));queueCloudSave()}
  catch(error){console.warn('Could not persist migrated Budget records:',error)}
 }
}
function budgetPlanMatchingCurrentHeader(entries=budgetPlanEntries()){
 const name=String($('budgetName')?.value||'').trim().toLocaleLowerCase(),from=String($('budgetHeaderFrom')?.value||''),to=String($('budgetHeaderTo')?.value||'');
 if(!from||!to)return null;
 const matches=entries.filter(([,plan])=>String(plan.from||'')===from&&String(plan.to||'')===to);
 const named=matches.find(([,plan])=>String(plan.name||'').trim().toLocaleLowerCase()===name);
 if(named)return named;
 return matches.length===1?matches[0]:null;
}
function budgetPlanIsReadOnly(key){
 const context=activeSharedBudgetContext;
 return !!(context&&context.budget_key===key&&!context.is_owner&&context.permission!=='edit');
}
function budgetPlanForEditor(key=activeBudgetKey){
 const plan=key&&db.budgetPlans?.[key];
 if(!plan||typeof plan!=='object'||Array.isArray(plan))return null;
 if(!Array.isArray(plan.rows))plan.rows=[];
 return plan;
}
function persistBudgetEditorState(syncShared=false){
 const plan=budgetPlanForEditor(activeBudgetKey);if(!plan)return false;
 plan.updatedAt=new Date().toISOString();
 try{localStorage.setItem('dayquest_v1',JSON.stringify(db))}
 catch(error){const status=$('budgetEditorStatus');if(status){status.textContent='Could not save this Budget on the device: '+String(error.message||error).slice(0,100);status.classList.add('is-error')}return false}
 queueCloudSave();
 if(syncShared&&activeSharedBudgetContext?.budget_key===activeBudgetKey)syncActiveSharedBudget();
 return true;
}
function currentBudgetPlan(){
 const select=$('budgetPlanSelect'),entries=budgetPlanEntries(),candidates=[activeBudgetKey,select?.value].filter(Boolean);
 const key=candidates.find(candidate=>db.budgetPlans?.[candidate]&&candidate.startsWith('budget:'))||budgetPlanMatchingCurrentHeader(entries)?.[0]||'';
 if(!key){activeBudgetKey='';return null}
 const plan=db.budgetPlans[key];if(!Array.isArray(plan.rows))plan.rows=[];
 activeBudgetKey=key;if(select&&select.value!==key)select.value=key;
 return plan;
}
function budgetRowAmount(row){return budgetAmount(row.rate,row.quantity)}
function budgetProductIdentity(value){return productMasterKey(resolvePurchaseProductName(value||''))}
function budgetSpecIdentity(value){return productMasterKey(String(value||''))}
function budgetSpecsCompatible(left,right){const a=budgetSpecIdentity(left.spec),b=budgetSpecIdentity(right.spec);return !a||!b||a===b}
function budgetRowMatchKey(row){return [budgetProductIdentity(row.product),budgetSpecIdentity(row.spec),String(row.unit||'pcs').trim().toLocaleLowerCase()].join('|')}
function findBudgetActualGroup(groups,row){
 const identity=budgetProductIdentity(row.product),exact=groups.get(budgetRowMatchKey(row));if(exact)return {group:exact,ratio:1};
 for(const group of groups.values()){
  if(budgetProductIdentity(group.product)!==identity||!budgetSpecsCompatible(group,row))continue;
  const ratio=unitConversionRatio(row.unit||'pcs',group.unit||'pcs');if(ratio!==null)return {group,ratio};
 }
 return null;
}
function budgetActualGroups(plan){
 const groups=new Map(),range=budgetDateRange(plan);
 (plan?.rows||[]).filter(row=>String(row.product||'').trim()).forEach(row=>{
  const key=budgetRowMatchKey(row);let g=groups.get(key);
  if(!g){g={key,date:row.date||range.from||'',product:row.product||'',spec:row.spec||'',unit:row.unit||'pcs',plannedQty:0,plannedAmount:0,actualQty:0,actualAmount:0};groups.set(key,g)}
  g.plannedQty+=Math.max(0,Number(row.quantity||0));g.plannedAmount+=budgetRowAmount(row);
 });
 (db.purchaseBills||[]).forEach(bill=>{
  const date=String(bill.date||'');if((range.from&&date<range.from)||(range.to&&date>range.to))return;
  (bill.lines||[]).forEach(line=>{
   const row={product:String(line.product||''),spec:String(line.spec||''),unit:String(line.unit||'pcs')},match=findBudgetActualGroup(groups,row);
   if(match){match.group.actualQty+=Math.max(0,Number(line.quantity||0))*match.ratio;match.group.actualAmount+=purchaseLineCost(bill,line)}
  });
 });
 return [...groups.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.product.localeCompare(b.product));
}
function budgetUnplannedPurchases(plan){
 const range=budgetDateRange(plan);if(!range.from||!range.to)return [];
 const planned=(plan?.rows||[]).filter(row=>String(row.product||'').trim()),rows=[];
 (db.purchaseBills||[]).forEach(bill=>(bill.lines||[]).forEach(line=>{
  const row={date:String(bill.date||''),product:String(line.product||''),spec:String(line.spec||''),unit:String(line.unit||'pcs')};
  const isPlanned=planned.some(item=>budgetProductIdentity(item.product)===budgetProductIdentity(row.product)&&budgetSpecsCompatible(item,row)&&unitConversionRatio(row.unit||'pcs',item.unit||'pcs')!==null);
  if(row.date<range.from||row.date>range.to||isPlanned)return;
  const qty=Math.max(0,Number(line.quantity||0));if(qty)rows.push({...row,quantity:qty,amount:purchaseLineCost(bill,line)});
 }));
 return rows;
}
function budgetActualTotal(plan){
 const matched=budgetActualGroups(plan).reduce((sum,row)=>sum+row.actualAmount,0);
 const unplanned=budgetUnplannedPurchases(plan).reduce((sum,row)=>sum+row.amount,0);
 return matched+unplanned;
}
function updateBudgetTotals(){
 const root=$('budgetList');if(!root)return;let total=0;
 root.querySelectorAll('[data-budget-row]').forEach(row=>{
  const q=row.querySelector('[data-field="quantity"]'),r=row.querySelector('[data-field="rate"]'),t=row.querySelector('[data-field="total"]');
  const qty=Math.max(0,Number(q?.value||0)),rate=Math.max(0,Number(r?.value||0)),amount=budgetAmount(rate,qty);
  if(t&&document.activeElement!==t)t.value=amount?amount.toFixed(2):'';
  if(row.querySelector('[data-budget-line-total]'))row.querySelector('[data-budget-line-total]').textContent=money(amount);
  if(String(row.querySelector('[data-field="product"]')?.value||'').trim())total+=amount;
 });
 if($('budgetGrandTotalCreate'))$('budgetGrandTotalCreate').textContent=money(total);
 if($('budgetGrandTotal'))$('budgetGrandTotal').textContent=money(total);
 if($('budgetCreateProductCount'))$('budgetCreateProductCount').textContent=[...root.querySelectorAll('[data-budget-row]')].filter(row=>String(row.querySelector('[data-field="product"]')?.value||'').trim()).length+' items';
}
function budgetEditorRow(row,index){
 const qty=Number(row.quantity||0),rate=Number(row.rate||0),total=budgetAmount(rate,qty),selectedUnit=String(row.unit||'pcs');
 const units=[...new Set([selectedUnit,...(Array.isArray(db.units)?db.units:[])].map(value=>String(value||'').trim()).filter(Boolean))];
 const unitOptions=units.map(unit=>'<option value="'+esc(unit)+'"'+(unit===selectedUnit?' selected':'')+'>'+esc(shortPurchaseUnitLabel(unit))+'</option>').join('');
 return '<div class="budget-edit-row" role="row" data-budget-row="'+index+'">'+
  '<div class="budget-product-cell" role="cell"><input data-field="product" list="productNameSuggestions" maxlength="100" value="'+esc(row.product||'')+'" placeholder="Product name" aria-label="Product name"><div class="budget-product-controls"><select data-field="unit" aria-label="Unit for '+esc(row.product||'product')+'">'+unitOptions+'</select><small class="budget-product-meta">'+esc([row.spec||'',row.date?fmt(row.date):''].filter(Boolean).join(' · '))+'</small></div><small class="budget-row-error" data-row-error="'+index+'" role="status" hidden></small></div>'+
  '<label class="budget-number-cell budget-number-cell-quantity" role="cell"><small>Qty</small><input type="number" min="0" step="any" inputmode="decimal" data-field="quantity" value="'+(qty||'')+'" placeholder="Q" aria-label="Quantity"></label>'+
  '<label class="budget-number-cell budget-number-cell-rate" role="cell"><small>Rate</small><input type="number" min="0" step="0.01" inputmode="decimal" data-field="rate" value="'+(rate||'')+'" placeholder="R" aria-label="Rate"></label>'+
  '<label class="budget-number-cell budget-number-cell-total" role="cell"><small>Total</small><input type="number" min="0" step="0.01" inputmode="decimal" data-field="total" value="'+(total?total.toFixed(2):'')+'" placeholder="T" aria-label="Total"></label>'+
  '<div class="budget-row-remove-cell" role="cell"><button type="button" class="delete budget-row-remove" data-remove-budget-row="'+index+'" aria-label="Remove '+esc(row.product||'product row')+'">×</button></div></div>';
}
function renderBudgetComparison(groups,unplanned){
 const rows=groups.map(g=>{
  const diff=g.plannedAmount-g.actualAmount,qtyDiff=g.plannedQty-g.actualQty,status=g.actualQty===0?'Pending':(diff<0||qtyDiff<0)?'Over budget':qtyDiff<=0?'Completed':'In progress';
  return '<div class="budget-compare-row"><div><strong>'+esc(g.product)+'</strong><small>'+esc(fmt(g.date))+(g.spec?' · '+esc(g.spec):'')+' · '+esc(g.unit)+'</small></div>'+
   '<span><small>Plan · Qty '+numberText(g.plannedQty)+'</small><b>'+money(g.plannedAmount)+'</b></span><span><small>Actual · Qty '+numberText(g.actualQty)+'</small><b>'+money(g.actualAmount)+'</b></span>'+
   '<span><small>Left · Qty '+numberText(qtyDiff)+'</small><b class="'+(diff<0?'negative':'')+'">'+money(diff)+'</b></span><em>'+status+'</em></div>';
 }).join('');
 const extras=unplanned.map(g=>'<div class="budget-compare-row unbudgeted"><div><strong>'+esc(g.product)+'</strong><small>'+esc(fmt(g.date))+' · '+esc(g.unit)+' · Unbudgeted</small></div><span><small>Qty</small><b>'+numberText(g.quantity)+'</b></span><span><small>Actual</small><b>'+money(g.amount)+'</b></span><span><small>Budget</small><b>—</b></span><em>Unbudgeted</em></div>').join('');
 return '<section class="budget-comparison-section"><div class="section-head"><h3>Budget vs Actual</h3><span class="muted">By purchase date</span></div>'+(rows||empty('No planned items yet.'))+(extras?'<h4>Unbudgeted Purchases</h4>'+extras:'')+'</section>';
}
function prefillBudgetPreviousRate(input){
 const row=input?.closest('[data-budget-row]');if(!row)return;
 const product=row.querySelector('[data-field="product"]')?.value||'',unit=row.querySelector('[data-field="unit"]')?.value||'pcs',rateInput=row.querySelector('[data-field="rate"]');
 if(!product||!rateInput||Number(rateInput.value)>0)return;
 const previous=latestPurchaseRateForProduct(product,unit);
 if(previous){rateInput.value=Number(previous.rate).toFixed(2);updateBudgetTotals()}
}
function renderBudget(){
 ensureLegacyBudgetPlans();
 const select=$('budgetPlanSelect'),entries=budgetPlanEntries().sort((a,b)=>String(b[1].updatedAt||b[1].createdAt||'').localeCompare(String(a[1].updatedAt||a[1].createdAt||'')));
 const candidates=[activeBudgetKey,select?.value].filter(Boolean),prior=candidates.find(key=>entries.some(([entryKey])=>entryKey===key))||budgetPlanMatchingCurrentHeader(entries)?.[0]||'';
 if(select){select.innerHTML='<option value="">Select Budget</option>'+entries.map(([key,plan])=>'<option value="'+esc(key)+'">'+esc(plan.name||'Budget')+'</option>').join('');const landingActive=['budget','otherBudget'].includes(document.querySelector('.panel.active')?.id);activeBudgetKey=prior||(landingActive?(entries[0]?.[0]||''):'');select.value=activeBudgetKey}
 const list=$('recentBudgetList');
 if(list){
  const recent=showAllBudgetEntries?entries:entries.slice(0,8);
  const heading=$('budgetListHeading');if(heading)heading.textContent=showAllBudgetEntries?'All Budgets':'Recent Budgets';
  const allButton=$('budgetShowAllBtn');if(allButton){allButton.hidden=entries.length===0;allButton.disabled=entries.length===0;allButton.textContent=showAllBudgetEntries?'Recent only':'View all ('+entries.length+')';}
  list.innerHTML=recent.length?recent.map(([key,plan])=>{
   const range=budgetDateRange(plan),count=(plan.rows||[]).filter(row=>String(row.product||'').trim()).length,total=(plan.rows||[]).reduce((sum,row)=>sum+(String(row.product||'').trim()?budgetRowAmount(row):0),0);
   const dates=range.from&&range.to?fmt(range.from)+' – '+fmt(range.to):'Date range not set';
   const canDelete=canDeleteRecentBudget(key);
   return '<div class="budget-recent-item"><button type="button" class="recent-purchase-row budget-recent-row" data-budget-open="'+esc(key)+'" aria-label="Open Budget '+esc(plan.name||'Budget')+'"><span class="recent-purchase-main"><strong>'+esc(plan.name||'Budget')+'</strong><small>'+esc(dates)+' · '+count+' products</small></span><span class="budget-recent-right"><strong class="recent-purchase-cost">'+money(total)+'</strong><small>Planned</small></span></button>'+(canDelete?'<button type="button" class="delete budget-recent-delete" data-budget-delete="'+esc(key)+'" aria-label="Delete Budget '+esc(plan.name||'Budget')+'">Delete</button>':'')+'</div>';
  }).join(''):empty('No budgets yet. Create your first Budget.');
  list.querySelectorAll('[data-budget-open]').forEach(button=>button.addEventListener('click',()=>openBudgetPlan(button.dataset.budgetOpen)));
  list.querySelectorAll('[data-budget-delete]').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();deleteBudgetByKey(button.dataset.budgetDelete)}));
 }
 if($('recentBudgetCount'))$('recentBudgetCount').textContent=entries.length+' '+(entries.length===1?'budget':'budgets');
 const plan=currentBudgetPlan(),shared=!!(activeSharedBudgetContext&&plan&&activeSharedBudgetContext.budget_key===activeBudgetKey&&!activeSharedBudgetContext.is_owner);
 if($('budgetViewBtn'))$('budgetViewBtn').disabled=!plan;
 if($('budgetShareBtn'))$('budgetShareBtn').disabled=!plan||shared;
 if($('budgetDeleteBtn'))$('budgetDeleteBtn').disabled=!plan||shared;
 const planned=(plan?.rows||[]).reduce((sum,row)=>sum+(String(row.product||'').trim()?budgetRowAmount(row):0),0);
 if($('budgetGrandTotal'))$('budgetGrandTotal').textContent=money(planned);
 if($('budgetActualTotal'))$('budgetActualTotal').textContent=money(plan?budgetActualTotal(plan):0);
 if($('budgetRemainingTotal'))$('budgetRemainingTotal').textContent=money(planned-(plan?budgetActualTotal(plan):0));
}
function createBudget(){
 activeBudgetKey='';if($('budgetPlanSelect'))$('budgetPlanSelect').value='';setActiveSharedBudgetContext(null);
 $('budgetName').value='';$('budgetHeaderFrom').value=today();$('budgetHeaderTo').value=today();
 const initialPurchaseRange=budgetPurchaseDefaultRange($('budgetHeaderFrom').value);
 $('budgetLoadFromDate').value=initialPurchaseRange.from;$('budgetLoadToDate').value=initialPurchaseRange.to;
 syncDQDateDisplay($('budgetLoadFromDate'));syncDQDateDisplay($('budgetLoadToDate'));clearBudgetPurchaseResults();updateBudgetFilterDateHints();
 setTab('budgetCreatePage');renderBudgetCreatePage();$('budgetName').focus();
}
function openBudgetPlan(key){
 if(!db.budgetPlans[key])return;
 if(activeSharedBudgetContext&&activeSharedBudgetContext.budget_key!==key)setActiveSharedBudgetContext(null);
 activeBudgetKey=key;if($('budgetPlanSelect'))$('budgetPlanSelect').value=key;
 const range=budgetDateRange(db.budgetPlans[key]),purchaseRange=budgetPurchaseDefaultRange(range.from);
 $('budgetLoadFromDate').value=purchaseRange.from;$('budgetLoadToDate').value=purchaseRange.to;clearBudgetPurchaseResults();
 setTab('budgetCreatePage');renderBudgetCreatePage();
}
function blankBudgetRow(date=today()){return {id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),date:String(date||today()),product:'',spec:'',unit:'pcs',quantity:1,rate:0}}
function showBudgetPurchaseMessage(message){const node=$('budgetPurchaseMessage');if(node){node.textContent=String(message||'');node.hidden=!message}}
function budgetPurchaseDefaultRange(startDate){
 const start=dateObj(/^\d{4}-\d{2}-\d{2}$/.test(String(startDate||''))?String(startDate):today());
 const end=new Date(start);end.setDate(end.getDate()-1);
 const from=new Date(start);
 if(from.getDate()===1){from.setDate(0);from.setDate(1)}else from.setDate(1);
 const key=date=>String(date.getFullYear()).padStart(4,'0')+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
 return {from:key(from),to:key(end)};
}
function updateBudgetPurchaseRangeFromStartDate(){
 const start=String($('budgetHeaderFrom').value||'');if(!start)return;
 const range=budgetPurchaseDefaultRange(start);
 $('budgetLoadFromDate').value=range.from;$('budgetLoadToDate').value=range.to;
 syncDQDateDisplay($('budgetLoadFromDate'));syncDQDateDisplay($('budgetLoadToDate'));
 updateBudgetFilterDateHints();clearBudgetPurchaseResults();
}
function clearBudgetPurchaseResults(){
 const root=$('budgetPurchaseResults');if(root){root.hidden=true;root.innerHTML=''}
 showBudgetPurchaseMessage('');
}
function normalizeBudgetPurchaseDate(value){
 const raw=String(value||'').trim();if(!raw)return '';
 const iso=raw.match(/^(\d{4}-\d{2}-\d{2})(?:$|[T\s])/);
 if(iso){const parsed=parseDQTypedDate(iso[1]);if(parsed)return parsed}
 return parseDQTypedDate(raw)||'';
}
function collectBudgetPurchaseRows(from,to){
 const rows=[],start=normalizeBudgetPurchaseDate(from),end=normalizeBudgetPurchaseDate(to);
 if(!start||!end||start>end)return rows;
 (Array.isArray(db.purchaseBills)?db.purchaseBills:[]).forEach((bill,billIndex)=>{
  const date=normalizeBudgetPurchaseDate(bill?.date);if(!date||date<start||date>end)return;
  const lines=Array.isArray(bill.lines)?bill.lines:[];
  lines.forEach((line,lineIndex)=>{
   const quantity=Math.max(0,Number(line?.quantity||0)),product=String(line?.product||'').trim();if(!product||!quantity)return;
   let amount=Math.max(0,Number(purchaseLineBaseAmount(line)||0));
   try{const landed=Number(purchaseLineCost(bill,line));if(Number.isFinite(landed)&&landed>=0)amount=landed}catch(error){console.warn('Budget purchase line cost fallback:',error)}
   const billKey=String(bill.id||bill.billNo||bill.number||('purchase-'+date+'-'+billIndex));
   const lineKey=String(line.id||'line-'+lineIndex);
   rows.push({sourceKey:'purchase:'+billKey+'::'+lineKey,date,billNo:String(bill.billNo||bill.number||''),product,spec:String(line.spec||''),unit:String(line.unit||'pcs'),quantity,rate:amount/quantity,amount});
  });
 });
 rows.sort((a,b)=>a.date.localeCompare(b.date)||a.product.localeCompare(b.product));
 return rows;
}
function budgetPurchaseImportPreview(rows,plan){
 const importedKeys=new Set(),existingImported=new Map();
 (plan?.rows||[]).forEach(row=>{
  if(Array.isArray(row.sourcePurchaseKeys))row.sourcePurchaseKeys.forEach(key=>importedKeys.add(String(key)));
  if(row.sourcePurchaseKey)importedKeys.add(String(row.sourcePurchaseKey));
  const hasSource=!!row.sourcePurchaseKey||(Array.isArray(row.sourcePurchaseKeys)&&row.sourcePurchaseKeys.length>0);
  if(hasSource&&String(row.product||'').trim())existingImported.set(budgetRowMatchKey(row),row);
 });
 const pending=(rows||[]).filter(row=>!importedKeys.has(String(row.sourceKey)));
 const grouped=new Map();
 pending.forEach(row=>{
  const key=budgetRowMatchKey(row);let group=grouped.get(key);
  if(!group){group={key,product:row.product,spec:row.spec,unit:row.unit,quantity:0,amount:0,sourcePurchaseKeys:[],sourcePurchaseDates:[]};grouped.set(key,group)}
  group.quantity+=Math.max(0,Number(row.quantity)||0);group.amount+=Math.max(0,Number(row.amount)||0);
  group.sourcePurchaseKeys.push(String(row.sourceKey));group.sourcePurchaseDates.push(String(row.date||''));
 });
 const manualKeys=new Set((plan?.rows||[]).filter(row=>{
  const sourced=!!row.sourcePurchaseKey||(Array.isArray(row.sourcePurchaseKeys)&&row.sourcePurchaseKeys.length>0);
  return String(row.product||'').trim()&&!sourced;
 }).map(budgetRowMatchKey));
 const groups=[];let alreadyPlanned=0;
 grouped.forEach(group=>{
  if(manualKeys.has(group.key)){alreadyPlanned++;return}
  if(group.quantity>0)groups.push({...group,existingImportedRow:existingImported.get(group.key)||null});
 });
 return {groups,alreadyImported:rows.length-pending.length,alreadyPlanned};
}
function renderBudgetPurchaseResults(from,to){
 const root=$('budgetPurchaseResults');if(!root)return {count:0,total:0};
 const rows=collectBudgetPurchaseRows(from,to);
 const total=rows.reduce((sum,row)=>sum+row.amount,0);root.hidden=false;
 if(!rows.length){root.innerHTML='<div class="budget-purchased-heading"><h3>Purchased Products</h3><span>0 rows</span></div>'+empty('No purchased products in the selected date range.');return {count:0,total:0}}
 const plan=currentBudgetPlan(),preview=budgetPurchaseImportPreview(rows,plan);
 const buttonLabel=preview.groups.length?'＋ Add '+preview.groups.length+' products to Planned':'Already in Planned';
 root.innerHTML='<div class="budget-purchased-heading"><h3>Purchased Products</h3><span>'+rows.length+' rows</span></div><div class="budget-purchase-table-wrap"><table class="budget-purchase-table"><thead><tr><th>Date</th><th>Product</th><th>Qty</th><th>Rate</th><th>Total</th></tr></thead><tbody>'+
  rows.map(row=>'<tr><td>'+esc(fmt(row.date))+'</td><td><strong>'+esc(row.product)+'</strong><small>'+esc([row.spec,shortPurchaseUnitLabel(row.unit)].filter(Boolean).join(' · '))+'</small></td><td>'+numberText(row.quantity)+'</td><td>'+money(row.rate)+'</td><td>'+money(row.amount)+'</td></tr>').join('')+
  '</tbody></table></div><div class="budget-purchased-total"><span>Purchase total</span><strong>'+money(total)+'</strong></div><div class="budget-purchase-import-actions"><button type="button" class="secondary budget-import-purchases" id="budgetImportPurchasesBtn" '+(preview.groups.length?'':'disabled')+'>'+buttonLabel+'</button><small>Imported products are planned from '+esc(fmt(plan?.from||today()))+' and do not change purchase records.</small></div>';
 const importButton=$('budgetImportPurchasesBtn');if(importButton)importButton.addEventListener('click',importBudgetPurchasesToPlan);
 return {count:rows.length,total,importable:preview.groups.length};
}
async function importBudgetPurchasesToPlan(options={}){
 const plan=options.planKey&&db.budgetPlans?.[options.planKey]?db.budgetPlans[options.planKey]:currentBudgetPlan();if(!plan){showBudgetPurchaseMessage('Save the Budget date range first.');return}
 if(activeSharedBudgetContext&&activeSharedBudgetContext.budget_key===activeBudgetKey&&!activeSharedBudgetContext.is_owner&&activeSharedBudgetContext.permission!=='edit'){showBudgetPurchaseMessage('This shared Budget is view only.');return}
 const from=String($('budgetLoadFromDate').value||''),to=String($('budgetLoadToDate').value||'');
 if(!from||!to||from>to){showBudgetPurchaseMessage('Choose a valid purchase From and To date range.');return}
 const rows=collectBudgetPurchaseRows(from,to);
 if(!rows.length){showBudgetPurchaseMessage('No purchased products in the selected date range.');return}
 const preview=budgetPurchaseImportPreview(rows,plan);
 if(!preview.groups.length){
  const detail=preview.alreadyPlanned?' Matching products already exist in Planned Products and were left unchanged.':' The selected purchase rows have already been imported.';
  showBudgetPurchaseMessage('Nothing new was added.'+detail);return;
 }
 const targetDate=String(plan.from||today()),createdAt=new Date().toISOString();
 let addedCount=0,updatedCount=0;
 preview.groups.forEach((group,index)=>{
  const rate=Number((group.amount/group.quantity).toFixed(4)),target=group.existingImportedRow;
  if(target){
   const oldQuantity=Math.max(0,Number(target.quantity)||0),oldRate=Math.max(0,Number(target.rate)||0);
   const combinedQuantity=oldQuantity+group.quantity,combinedAmount=oldQuantity*oldRate+group.amount;
   target.quantity=Number(combinedQuantity.toFixed(4));target.rate=Number((combinedAmount/combinedQuantity).toFixed(4));
   target.sourcePurchaseKeys=[...new Set([...(target.sourcePurchaseKeys||[]),...group.sourcePurchaseKeys])];
   target.sourcePurchaseDates=[...new Set([...(target.sourcePurchaseDates||[]),...group.sourcePurchaseDates])];
   target.sourcePurchaseRange={from:target.sourcePurchaseRange?.from&&target.sourcePurchaseRange.from<from?target.sourcePurchaseRange.from:from,to:target.sourcePurchaseRange?.to&&target.sourcePurchaseRange.to>to?target.sourcePurchaseRange.to:to};
   updatedCount++;
  }else{
   plan.rows.push({
    id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)+index,
    date:targetDate,product:group.product,spec:group.spec,unit:group.unit,
    quantity:Number(group.quantity.toFixed(4)),rate,
    sourcePurchaseKeys:[...group.sourcePurchaseKeys],
    sourcePurchaseDates:[...new Set(group.sourcePurchaseDates)],
    sourcePurchaseRange:{from,to}
   });
   addedCount++;
  }
 });
 plan.updatedAt=createdAt;
 localSaveOnly();
 renderBudgetCreatePage(activeBudgetKey);renderBudgetPurchaseResults(from,to);
 const skipped=preview.alreadyPlanned?' '+preview.alreadyPlanned+' matching product group(s) already existed manually and were left unchanged.':'';
 showBudgetPurchaseMessage(addedCount+' new product group(s) added'+(updatedCount?' and '+updatedCount+' existing imported group(s) updated':'')+' to the editable Planned Products table using purchases from '+fmt(from)+' – '+fmt(to)+'. Planned date: '+fmt(targetDate)+'. Original purchase records and actual spending were not changed.'+skipped);
 await syncActiveSharedBudget();
}
function budgetRowError(row){
 if(!String(row.querySelector('[data-field="product"]')?.value||'').trim())return '';
 const quantity=Number(row.querySelector('[data-field="quantity"]')?.value||0),rate=Number(row.querySelector('[data-field="rate"]')?.value||0);
 if(!Number.isFinite(quantity)||quantity<=0)return 'Enter a quantity greater than 0.';
 if(!Number.isFinite(rate)||rate<0)return 'Enter a valid rate.';
 return '';
}
function updateBudgetEditorValidation(){
 const root=$('budgetList'),errors=[];
 root?.querySelectorAll('[data-budget-row]').forEach(row=>{
  const message=budgetRowError(row),errorNode=row.querySelector('[data-row-error]');
  if(errorNode){errorNode.textContent=message;errorNode.hidden=!message}
  if(message)errors.push(message);
 });
 const status=$('budgetEditorStatus');
 if(status){status.textContent=errors.length?'Not saved: '+errors[0]:'Product edits save automatically. Tap Save to update the Budget name and dates.';status.classList.toggle('is-error',errors.length>0)}
 return errors.length===0;
}
function updateBudgetFilterDateHints(){['budgetLoadFromDate','budgetLoadToDate'].forEach(id=>{const input=$(id),label=input?.closest('.budget-filter-date');if(label)label.classList.toggle('is-filled',!!input.value)})}
function renderBudgetCreatePage(savedPlanKey=''){
 let plan=null;
 if(savedPlanKey&&db.budgetPlans?.[savedPlanKey]){
  activeBudgetKey=savedPlanKey;if($('budgetPlanSelect'))$('budgetPlanSelect').value=savedPlanKey;
  plan=db.budgetPlans[savedPlanKey];if(!Array.isArray(plan.rows))plan.rows=[];
 }else plan=currentBudgetPlan();
 const shared=!!(plan&&activeSharedBudgetContext&&activeSharedBudgetContext.budget_key===activeBudgetKey&&!activeSharedBudgetContext.is_owner),readOnly=!!(plan&&budgetPlanIsReadOnly(activeBudgetKey));
 $('budgetName').value=plan?.name||$('budgetName').value||'';
 const range=plan?budgetDateRange(plan):{from:$('budgetHeaderFrom').value||today(),to:$('budgetHeaderTo').value||today()};
 $('budgetHeaderFrom').value=range.from||today();$('budgetHeaderTo').value=range.to||range.from||today();
 if(plan){
  const defaults=budgetPurchaseDefaultRange(range.from);
  if(!String($('budgetLoadFromDate').value||''))$('budgetLoadFromDate').value=defaults.from;
  if(!String($('budgetLoadToDate').value||''))$('budgetLoadToDate').value=defaults.to;
  syncDQDateDisplay($('budgetLoadFromDate'));syncDQDateDisplay($('budgetLoadToDate'));
 }
 updateBudgetFilterDateHints();
 $('budgetName').disabled=readOnly;$('budgetHeaderFrom').disabled=readOnly;$('budgetHeaderTo').disabled=readOnly;$('budgetHeaderSaveBtn').disabled=readOnly;
 $('budgetLoadShowBtn').disabled=!plan||readOnly;$('budgetLoadDeleteBtn').disabled=!plan||shared;$('addBudgetRowBtn').disabled=!plan||readOnly;
 $('budgetShareBtn').disabled=!plan||readOnly||shared;
 $('budgetViewBtn').disabled=!plan;
 if(!plan){$('budgetList').innerHTML=empty('Save the Budget date range to add products.');$('budgetGrandTotalCreate').textContent=money(0);$('budgetCreateProductCount').textContent='0 items';if($('budgetEditorStatus'))$('budgetEditorStatus').textContent='Save the Budget date range first. The product table and other actions activate after saving.';return}
 if(!Array.isArray(plan.rows))plan.rows=[];
 if(!plan.rows.length){
  plan.rows=[blankBudgetRow(plan.from||today())];plan.updatedAt=new Date().toISOString();
  if(!readOnly){try{localStorage.setItem('dayquest_v1',JSON.stringify(db))}catch(error){console.error('Could not persist the blank Budget row:',error)}}
 }
 const rows=plan.rows;
 $('budgetList').innerHTML='<div class="budget-table-wrap"><div class="budget-entry-table" role="table" aria-label="Planned Products"><div class="budget-entry-head" role="row"><span role="columnheader">Name</span><span role="columnheader">Q</span><span role="columnheader">R</span><span role="columnheader">T</span><span role="columnheader" aria-label="Remove"></span></div><div class="budget-entry-body" role="rowgroup">'+rows.map(budgetEditorRow).join('')+'</div></div></div>';updateBudgetTotals();
 $('budgetList').querySelectorAll('input,button').forEach(el=>el.disabled=readOnly);
 const status=$('budgetEditorStatus');if(status){status.textContent=readOnly?'Shared Budget · view only':'Product rows are editable. Changes save as you type.';status.classList.remove('is-error')}
}
function openBudgetProductRowFocus(){const inputs=$('budgetList').querySelectorAll('[data-field="product"]');inputs[inputs.length-1]?.focus()}
async function addBudgetRow(){
 const key=activeBudgetKey,plan=budgetPlanForEditor(key);
 if(!plan){showBudgetPurchaseMessage('Open or save a Budget before adding products.');return}
 if(budgetPlanIsReadOnly(key)){showBudgetPurchaseMessage('This shared Budget is view only.');return}
 plan.rows.push(blankBudgetRow(plan.from||today()));
 if(!persistBudgetEditorState(true))return;
 renderBudgetCreatePage(key);openBudgetProductRowFocus();
}
function updateBudgetRowFromInput(event){
 const input=event.target;if(!input.matches('[data-field]'))return;
 const tr=input.closest('[data-budget-row]');if(!tr)return;
 const plan=budgetPlanForEditor(activeBudgetKey);if(!plan||budgetPlanIsReadOnly(activeBudgetKey))return;
 const index=Number(tr.dataset.budgetRow),field=input.dataset.field,get=name=>tr.querySelector('[data-field="'+name+'"]');
 let row=plan.rows[index];if(!row)row=plan.rows[index]=blankBudgetRow(plan.from||today());
 if(field==='product')row.product=input.value;
 if(field==='unit')row.unit=String(input.value||'pcs');
 if(field==='quantity')row.quantity=Math.max(0,Number(input.value||0));
 if(field==='rate')row.rate=Math.max(0,Number(input.value||0));
 if(field==='total'){
  const total=Math.max(0,Number(input.value||0)),quantity=Math.max(0,Number(get('quantity')?.value||0)),rate=Math.max(0,Number(get('rate')?.value||0));
  if(quantity>0){row.quantity=quantity;row.rate=Number((total/quantity).toFixed(4));if(get('rate'))get('rate').value=row.rate?String(row.rate):''}
  else if(rate>0){row.rate=rate;row.quantity=Number((total/rate).toFixed(4));if(get('quantity'))get('quantity').value=row.quantity?String(row.quantity):''}
  else{row.quantity=1;row.rate=total;if(get('quantity'))get('quantity').value='1';if(get('rate'))get('rate').value=total?String(total):''}
 }
 row.date=row.date||plan.from||today();row.unit=row.unit||'pcs';
 if(field!=='total'){row.rate=Math.max(0,Number(get('rate')?.value||0));row.quantity=Math.max(0,Number(get('quantity')?.value||0))}
 const sum=budgetAmount(row.rate,row.quantity),totalInput=get('total');if(totalInput&&document.activeElement!==totalInput)totalInput.value=sum?sum.toFixed(2):'';
 const meta=tr.querySelector('.budget-product-meta');if(meta)meta.textContent=[row.spec||'',row.date?fmt(row.date):''].filter(Boolean).join(' · ');updateBudgetTotals();updateBudgetEditorValidation();
}
async function saveBudgetHeader(){
 const name=String($('budgetName').value||'').trim(),from=String($('budgetHeaderFrom').value||''),to=String($('budgetHeaderTo').value||'');
 if(!name){alert('Enter a Budget name.');$('budgetName').focus();return}
 if(!from||!to||from>to){alert('Choose a valid From and To date. From must be on or before To.');return}
 let plan=currentBudgetPlan();
 if(plan&&activeSharedBudgetContext&&activeSharedBudgetContext.budget_key===activeBudgetKey&&!activeSharedBudgetContext.is_owner&&activeSharedBudgetContext.permission!=='edit'){alert('This shared Budget is view only.');return}
 if(plan&&!updateBudgetEditorValidation()){alert('Fix the highlighted product quantity or rate before saving the Budget.');return}
 let savedKey=activeBudgetKey;
 if(!plan){
  const id='b'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);savedKey=budgetPlanKey(id);
  plan=db.budgetPlans[savedKey]={id,name,from,to,rows:[blankBudgetRow(from)],createdAt:new Date().toISOString()};
 }else{
  savedKey=activeBudgetKey;plan.name=name;plan.from=from;plan.to=to;
  if(!Array.isArray(plan.rows)||!plan.rows.length)plan.rows=[blankBudgetRow(from)];
  plan.updatedAt=new Date().toISOString();
 }
 activeBudgetKey=savedKey;if($('budgetPlanSelect'))$('budgetPlanSelect').value=savedKey;
 const purchaseDefaults=budgetPurchaseDefaultRange(from);
 if(!$('budgetLoadFromDate').value)$('budgetLoadFromDate').value=purchaseDefaults.from;
 if(!$('budgetLoadToDate').value)$('budgetLoadToDate').value=purchaseDefaults.to;
 syncDQDateDisplay($('budgetLoadFromDate'));syncDQDateDisplay($('budgetLoadToDate'));updateBudgetFilterDateHints();
 try{localSaveOnly()}catch(error){alert('Budget could not be saved on this device: '+String(error.message||error).slice(0,160));return}
 // Refresh the Recent Budgets list, then restore this exact selected plan before rendering its table.
 renderBudget();activeBudgetKey=savedKey;if($('budgetPlanSelect'))$('budgetPlanSelect').value=savedKey;
 renderBudgetCreatePage(savedKey);
 const reopenedPlan=db.budgetPlans?.[savedKey];
 if(!reopenedPlan||!Array.isArray(reopenedPlan.rows)||!reopenedPlan.rows.length){alert('Budget was saved locally, but its editable product row could not be created.');return}
 await syncActiveSharedBudget();
 showBudgetPurchaseMessage('Budget saved. Add products below or show purchases from a date range.');
 alert('Budget saved successfully. Your Budget is now in Recent Budgets.');
}
async function saveBudget(options={}){
 const plan=currentBudgetPlan();if(!plan){if(!options.silent)alert('Save the Budget date range first.');return false}
 if(activeSharedBudgetContext&&activeSharedBudgetContext.budget_key===activeBudgetKey&&!activeSharedBudgetContext.is_owner&&activeSharedBudgetContext.permission!=='edit'){if(!options.silent)alert('This shared Budget is view only.');renderBudgetCreatePage();return false}
 const name=options.productsOnly?plan.name:String($('budgetName').value||plan.name||'').trim();
 const from=options.productsOnly?plan.from:String($('budgetHeaderFrom').value||plan.from||'');
 const to=options.productsOnly?plan.to:String($('budgetHeaderTo').value||plan.to||'');
 if(!options.productsOnly&&(!name||!from||!to||from>to)){if(!options.silent)alert('Enter a Budget name and a valid From / To date range.');return false}
 const rows=[...$('budgetList').querySelectorAll('[data-budget-row]')].map((el,index)=>{
  const get=k=>el.querySelector('[data-field="'+k+'"]')?.value??'',old=plan.rows?.[index]||{};
  return {...old,id:old.id||'r'+Date.now()+index,date:old.date||from||plan.from||today(),product:String(get('product')||'').trim(),spec:String(old.spec||''),unit:String(get('unit')||old.unit||'pcs'),quantity:Math.max(0,Number(get('quantity')||0)),rate:Math.max(0,Number(get('rate')||0))};
 });
 if(!updateBudgetEditorValidation()){if(!options.silent)alert('Each product needs a quantity greater than 0 and a valid rate.');return false}
 if(rows.some(row=>row.product&&(!Number.isFinite(row.quantity)||row.quantity<=0||!Number.isFinite(row.rate)||row.rate<0))){if(!options.silent)alert('Each product needs a valid quantity and rate.');return false}
 if(!options.productsOnly){plan.name=name;plan.from=from;plan.to=to}
 plan.rows=rows.length?rows:[blankBudgetRow(plan.from||today())];plan.updatedAt=new Date().toISOString();
 localSaveOnly();renderBudget();updateBudgetTotals();if(activeSharedBudgetContext&&activeSharedBudgetContext.budget_key===activeBudgetKey)await syncActiveSharedBudget();
 const status=$('budgetEditorStatus');if(status){status.textContent='Saved';status.classList.remove('is-error')}
 if(!options.silent)alert('Budget products saved successfully.');return true;
}
async function showPurchasedProductsInBudget(){
 const plan=currentBudgetPlan();if(!plan){showBudgetPurchaseMessage('Save the Budget name and date range first.');return}
 if(activeSharedBudgetContext&&activeSharedBudgetContext.budget_key===activeBudgetKey&&!activeSharedBudgetContext.is_owner&&activeSharedBudgetContext.permission!=='edit'){showBudgetPurchaseMessage('This shared Budget is view only.');return}
 const from=String($('budgetLoadFromDate').value||''),to=String($('budgetLoadToDate').value||'');
 const normalizedFrom=normalizeBudgetPurchaseDate(from),normalizedTo=normalizeBudgetPurchaseDate(to);
 if(!normalizedFrom||!normalizedTo||normalizedFrom>normalizedTo){showBudgetPurchaseMessage('Choose a valid purchase From and To date range.');return}
 const result=renderBudgetPurchaseResults(normalizedFrom,normalizedTo);
 if(!result.count){
  showBudgetPurchaseMessage('No purchase products were found from '+fmt(normalizedFrom)+' – '+fmt(normalizedTo)+'. Your blank Planned Products row is ready for manual entry.');
  return;
 }
 showBudgetPurchaseMessage(result.count+' purchase line(s) found. Loading them into Planned Products so you can edit quantities and rates.');
 await importBudgetPurchasesToPlan({fromShow:true,planKey:activeBudgetKey});
}
function isRecipientBudgetCopy(key){
 if(activeSharedBudgetContext?.budget_key===key&&!activeSharedBudgetContext.is_owner)return true;
 const storageKey=cloudUser?.id?'dayquest_shared_budget_keys_v1:'+cloudUser.id:'';
 if(!storageKey)return false;
 try{return (JSON.parse(localStorage.getItem(storageKey)||'[]')||[]).some(item=>String(item?.budget_key||'')===String(key))}
 catch{return false}
}
function canDeleteRecentBudget(key){
 const plan=db.budgetPlans?.[key];return !!plan&&!isRecipientBudgetCopy(key);
}
async function deleteBudgetByKey(key){
 const plan=db.budgetPlans?.[key];if(!plan)return false;
 if(isRecipientBudgetCopy(key)){alert('You cannot delete a Budget shared with you.');return false}
 if(!await window.dayQuestConfirm('Delete Budget “'+String(plan.name||'Budget')+'”? Any sharing access for this Budget will also be revoked.'))return false;
 if(cloudUser&&supabaseClient){
  try{
   const {data,error}=await supabaseClient.rpc('dayquest_list_owned_budget_shares');
   if(error)throw error;
   const shares=(Array.isArray(data)?data:[]).filter(item=>item.budget_key===key);
   const sharedIds=[...new Set(shares.map(item=>item.shared_budget_id).filter(Boolean))];
   for(const sharedId of sharedIds){
    const result=await supabaseClient.rpc('dayquest_remove_budget_access',{p_shared_budget_id:sharedId,p_member_id:null});
    if(result.error)throw result.error;
   }
  }catch(error){alert('Budget was not deleted because shared access could not be cleared: '+String(error.message||error).slice(0,140));return false}
 }
 delete db.budgetPlans[key];
 const wasActive=activeBudgetKey===key;
 if(wasActive){activeBudgetKey='';if(activeSharedBudgetContext?.budget_key===key)setActiveSharedBudgetContext(null)}
 localSaveOnly();renderBudget();alert('Budget deleted.');
 if(wasActive&&document.querySelector('.panel.active')?.id==='budgetCreatePage')setTab('budget',{skipHistory:true});
 return true;
}
async function deleteCurrentBudget(){return deleteBudgetByKey(activeBudgetKey||$('budgetPlanSelect')?.value||'')}

function budgetViewRows(plan){
 return (plan?.rows||[]).map((row,index)=>({sl:index+1,date:String(row.date||''),product:String(row.product||''),spec:String(row.spec||''),rate:Number(row.rate||0),quantity:Math.max(0,Number(row.quantity||0)),unit:String(row.unit||''),total:budgetRowAmount(row)}));
}
function budgetDateRange(plan){
 const dates=(plan?.rows||[]).map(row=>String(row.date||'')).filter(value=>/^\d{4}-\d{2}-\d{2}$/.test(value)).sort();
 return {from:String(plan?.from||dates[0]||''),to:String(plan?.to||dates[dates.length-1]||'')};
}
function renderBudgetView(){
 const plan=currentBudgetPlan();
 if(!plan){$('budgetViewTable').innerHTML=empty('No saved Budget is selected.');$('budgetViewTotal').textContent=money(0);$('budgetViewGrandTotal').textContent=money(0);$('budgetViewRange').textContent='No Budget selected';$('budgetViewPeriod').textContent='';return}
 const rows=budgetViewRows(plan),total=rows.reduce((sum,row)=>sum+row.total,0),actual=budgetActualTotal(plan),range=budgetDateRange(plan);
 const period=range.from?(range.from===range.to?fmt(range.from):fmt(range.from)+' – '+fmt(range.to)):'No dates';
 $('budgetViewRange').textContent=plan.name||'Budget';$('budgetViewPeriod').textContent=(plan.name||'Budget')+' · '+period;$('budgetViewTotal').textContent=money(total);$('budgetViewGrandTotal').textContent=money(total);
 $('budgetViewTable').innerHTML='<div class="budget-table-wrap"><table class="budget-table budget-view-readonly"><thead><tr><th>Date</th><th>Product</th><th>Rate</th><th>Qty</th><th>Unit</th><th>Budget</th></tr></thead><tbody>'+
 rows.map(row=>'<tr><td>'+esc(fmt(row.date))+'</td><td><strong>'+esc(row.product)+'</strong>'+(row.spec?'<small>'+esc(row.spec)+'</small>':'')+'</td><td>'+money(row.rate)+'</td><td>'+numberText(row.quantity)+'</td><td>'+esc(row.unit)+'</td><td>'+money(row.total)+'</td></tr>').join('')+
 '</tbody></table></div><div class="budget-view-grand-total"><span>Actual spent</span><strong>'+money(actual)+'</strong></div><div class="budget-view-grand-total"><span>Remaining</span><strong>'+money(total-actual)+'</strong></div>';
}
function budgetAccessKey(){return activeBudgetKey||$('budgetPlanSelect')?.value||''}
async function syncActiveSharedBudget(){
 const context=activeSharedBudgetContext;if(!context||!supabaseClient||!cloudUser)return;
 const plan=db.budgetPlans[context.budget_key];if(!plan)return;
 try{
  const result=context.is_owner
   ?await supabaseClient.rpc('dayquest_update_owned_budget',{p_budget_key:context.budget_key,p_budget:plan})
   :await supabaseClient.rpc('dayquest_update_shared_budget',{p_shared_budget_id:context.id,p_budget:plan});
  if(result.error)throw result.error;
 }catch(error){console.error('Shared Budget sync failed',error);alert('Shared Budget sync failed. Your local copy is saved. '+String(error.message||error).slice(0,120))}
}
function renderBudgetSharePage(){
  const plan=currentBudgetPlan(),name=$('budgetSharePageName');
  if(name)name.textContent=plan?'Selected Budget: '+(plan.name||'Budget'):'Select a Budget on the Budget page first.';
  const select=$('budgetShareMember');if(!select)return;
  const prior=select.value;
  select.innerHTML='<option value="">Select family member</option>'+db.familyMembers.map(member=>'<option value="'+esc(member)+'">'+esc(member)+'</option>').join('')+'<option value="__other__">Other User (Email)</option>';
  select.value=[...select.options].some(option=>option.value===prior)?prior:'';
  const email=$('budgetShareEmail');
  if(select.value&&select.value!=='__other__'&&email&&!email.value){
   const profile=db.memberProfiles?.[memberProfileKey(select.value)]||{};
   if(profile.email)email.value=String(profile.email).trim();
  }
}
async function renderSharedBudgetList(){
 const list=$('sharedBudgetList'),owned=$('ownedBudgetShares');if(!list)return;
 if(!cloudUser||!supabaseClient){list.innerHTML='<div class="empty">Log in to share or receive Budgets.</div>';if(owned)owned.innerHTML='<div class="empty">Log in to manage shared access.</div>';return}
 list.innerHTML='<div class="empty">Loading…</div>';if(owned)owned.innerHTML='<div class="empty">Loading…</div>';
 const {data,error}=await supabaseClient.rpc('dayquest_list_shared_budgets');
 if(error){list.innerHTML='<div class="empty">Shared Budget setup is pending. Apply the Supabase migrations first.</div>';if(owned)owned.innerHTML='<div class="empty">Share management is unavailable.</div>';return}
 syncKnownSharedBudgetCopies(data);
 restoreBudgetShareContextFromList(data);
 const incoming=(Array.isArray(data)?data:[]).filter(item=>!item.is_owner);
 if(!incoming.length)list.innerHTML='<div class="empty">No shared Budgets received yet.</div>';
 else list.innerHTML=incoming.map((item,index)=>'<button type="button" class="shared-budget-item" data-shared-index="'+index+'"><span><strong>'+esc(item.budget?.name||item.budget_key||'Shared Budget')+'</strong><small>'+esc(item.owner_email||'DayQuest User')+' · '+(item.permission==='edit'?'Can edit':'View only')+'</small></span><strong>'+money((item.budget?.rows||[]).reduce((sum,row)=>sum+budgetRowAmount(row),0))+'</strong></button>').join('');
 list.querySelectorAll('[data-shared-index]').forEach(button=>button.addEventListener('click',()=>{
  const item=incoming[Number(button.dataset.sharedIndex)];if(!item)return;
  const key=item.budget_key;db.budgetPlans[key]=JSON.parse(JSON.stringify(item.budget||{}));activeBudgetKey=key;
  setActiveSharedBudgetContext({id:item.id,budget_key:key,permission:item.permission,is_owner:false});localSaveOnly();renderBudget();setTab('budget');
 }));
 if(owned){
  const {data:shares,error:shareError}=await supabaseClient.rpc('dayquest_list_owned_budget_shares');
  if(shareError){owned.innerHTML='<div class="empty">Apply the latest Budget sharing migration to manage access.</div>';return}
  const rows=Array.isArray(shares)?shares:[];
  owned.innerHTML=rows.length?rows.map((item,index)=>'<div class="owned-budget-share-row"><span><strong>'+esc(item.budget_name||'Budget')+'</strong><small>'+esc(item.member_email||'User')+' · '+(item.permission==='edit'?'Can edit':'View only')+'</small></span><button type="button" class="secondary" data-revoke-share="'+index+'">Revoke</button></div>').join():'<div class="empty">No outgoing shares.</div>';
  owned.querySelectorAll('[data-revoke-share]').forEach(button=>button.addEventListener('click',async()=>{
   const item=rows[Number(button.dataset.revokeShare)];if(!item||!confirm('Revoke Budget access for '+item.member_email+'?'))return;
   const result=await supabaseClient.rpc('dayquest_remove_budget_access',{p_shared_budget_id:item.shared_budget_id,p_member_id:item.member_id});
   if(result.error){alert('Could not revoke access: '+String(result.error.message||result.error));return}
   const {data:remaining,error:remainingError}=await supabaseClient.rpc('dayquest_list_owned_budget_shares');
   if(remainingError){alert('Access was revoked, but empty-share cleanup could not be checked: '+String(remainingError.message||remainingError));return}
   if(!(Array.isArray(remaining)?remaining:[]).some(row=>row.shared_budget_id===item.shared_budget_id)){
    const cleanup=await supabaseClient.rpc('dayquest_remove_budget_access',{p_shared_budget_id:item.shared_budget_id,p_member_id:null});
    if(cleanup.error){alert('Access was revoked, but the empty shared Budget could not be cleaned up: '+String(cleanup.error.message||cleanup.error));return}
    if(activeSharedBudgetContext?.id===item.shared_budget_id)setActiveSharedBudgetContext(null);
   }
   alert('Budget access revoked.');renderSharedBudgetList();
  }));
 }
}
async function shareCurrentBudget(){
  const plan=currentBudgetPlan();if(!plan){alert('আগে Budget তৈরি করুন।');return}
  if(!cloudUser||!supabaseClient){alert('Budget Share করতে Family Account-এ Login করুন।');return}
  if(!await saveBudget({silent:true}))return;
  const member=$('budgetShareMember')?.value||'',email=String($('budgetShareEmail')?.value||'').trim().toLowerCase(),permission=$('budgetSharePermission')?.value||'view';
  if(!member){alert('Select a family member or Other User.');$('budgetShareMember')?.focus();return}
  if(!email){$('budgetShareEmail')?.focus();return}
  if(email===String(cloudUser.email||'').toLowerCase()){alert('You cannot share a Budget with your own account.');return}
  plan.name=String($('budgetName').value||plan.name||'Budget').trim();const key=budgetAccessKey();
  const {data:sharedBudgetId,error}=await supabaseClient.rpc('dayquest_share_budget',{p_budget_key:key,p_budget:plan,p_recipient_email:email,p_permission:permission});
  if(error){alert(String(error.message||'Budget Share could not be completed.'));return}
  $('budgetShareEmail').value='';$('budgetShareMember').value='';
  setActiveSharedBudgetContext({id:sharedBudgetId||null,budget_key:key,permission:'owner',is_owner:true});
  alert('Budget Share হয়েছে।');renderSharedBudgetList();
}

function budgetStatementHtml(plan){
 const rows=budgetViewRows(plan),total=rows.reduce((sum,row)=>sum+row.total,0),actual=budgetActualTotal(plan),range=budgetDateRange(plan);
 const period=range.from?(range.from===range.to?fmt(range.from):fmt(range.from)+' – '+fmt(range.to)):'No dates';
 const body=rows.map((row,index)=>'<tr><td>'+(index+1)+'</td><td>'+esc(fmt(row.date))+'</td><td>'+esc(row.product)+(row.spec?' · '+esc(row.spec):'')+'</td><td>'+money(row.rate)+'</td><td>'+esc(numberText(row.quantity))+'</td><td>'+esc(row.unit)+'</td><td>'+money(row.total)+'</td></tr>').join('');
 return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DayQuest Budget Statement</title><style>'+
 'body{font-family:Arial,sans-serif;color:#182337;padding:24px}h1{font-size:21px;margin:0 0 6px}.period{font-size:12px;color:#667085;margin-bottom:18px}.grand{display:flex;justify-content:space-between;font-size:15px;font-weight:bold;margin-top:10px;padding:12px;background:#eef2f7}table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #d8dee8;padding:8px;text-align:left}th{background:#eef2f7}td:first-child{text-align:center;width:34px}td:nth-child(4),td:nth-child(7){white-space:nowrap;text-align:right}td:nth-child(5){text-align:right}@media print{body{padding:0}thead{display:table-header-group}tr{break-inside:avoid}}'+
 '</style></head><body><h1>DayQuest · Budget Statement</h1><div class="period"><strong>'+esc(plan.name||'Budget')+'</strong><br>Period: '+esc(period)+'</div><table><thead><tr><th>SL</th><th>Date</th><th>Product</th><th>Rate</th><th>Qty</th><th>Unit</th><th>Total</th></tr></thead><tbody>'+
 (body||'<tr><td colspan="7">No budget products.</td></tr>')+
 '</tbody></table><div class="grand"><span>Budget Total</span><strong>'+money(total)+'</strong></div><div class="grand"><span>Actual Spent</span><strong>'+money(actual)+'</strong></div><div class="grand"><span>Remaining</span><strong>'+money(total-actual)+'</strong></div></body></html>';
}
function exportBudgetStatement(format){
 const plan=currentBudgetPlan();
 if(!plan){alert('Select a Budget first.');return}
 const range=budgetDateRange(plan),period=(range.from||'no-date')+'-'+(range.to||'no-date'),safeName=String(plan.name||'budget').toLocaleLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'budget';
 const html=budgetStatementHtml(plan);
 if(format==='excel'){
  const blob=new Blob(['\\ufeff',html],{type:'application/vnd.ms-excel;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='dayquest-'+safeName+'-'+period+'.xls';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);return
 }
 const popup=window.open('','_blank');
 if(!popup){alert('Allow pop-ups for DayQuest to print or save this Budget as PDF.');return}
 popup.document.open();popup.document.write(html);popup.document.close();popup.focus();
 setTimeout(()=>{try{popup.print()}catch{}},350);
}
function purchaseLineAmount(line){
 const amount=Number(line.amount);
 return Number.isFinite(amount)?Math.max(0,amount):roundPurchaseAmount(Math.max(0,Number(line.quantity||0))*Math.max(0,Number(line.rate||0)));
}
function purchaseLineTemplate(line,index){
 if(line.bazarAlreadyPurchased){
  return `<div class="purchase-line purchase-bazar-complete" data-line-index="${index}">
   <div class="purchase-line-top"><strong>Product ${index+1}</strong><span class="purchase-bazar-complete-tag">Purchased</span></div>
   <div class="purchase-bazar-complete-name">${esc(line.product||'Product')}</div>
   <small>Planned ${numberText(line.bazarPlannedQty)} ${esc(line.unit||'')} · Purchased ${numberText(line.bazarPurchasedQty)} ${esc(line.unit||'')}</small>
  </div>`;
 }
 const units=db.units.map(u=>`<option value="${esc(u)}" ${line.unit===u?'selected':''}>${esc(u)}</option>`).join('');
 const bazarProgress=line.bazarListId?`<small class="purchase-bazar-progress">Planned ${numberText(line.bazarPlannedQty)} ${esc(line.unit||'')} · Already bought ${numberText(line.bazarPurchasedQty)} · Remaining ${numberText(line.bazarRemainingQty)}</small>`:'';
 return `<div class="purchase-line" data-line-index="${index}">
  <div class="purchase-product-name-row"><label data-purchase-layout-field="product"><strong>Product ${index+1}</strong><span class="pl-product-input-wrap"><input class="pl-product" list="productNameSuggestions" maxlength="80" value="${esc(line.product||'')}" placeholder="Product name" aria-label="Product ${index+1} name" ${line.bazarItemId?'readonly title="Linked to Bazar List"':''} required><span class="pl-last-rate-popup" hidden aria-hidden="true"></span></span></label><button type="button" class="delete remove-purchase-line purchase-remove-icon" data-index="${index}" aria-label="Remove Product ${index+1}" title="Remove product" ${purchaseLines.length===1&&!line.bazarItemId?'disabled':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 5v5m4-5v5"/></svg></button></div>
  ${bazarProgress}
  <div class="purchase-numbers-grid"><div class="form-grid"><label data-purchase-layout-field="quantity">Quantity <input class="pl-quantity" type="number" min="0.001" step="any" value="${Number(line.quantity??1)}" required></label><label data-purchase-layout-field="unit">Unit <span class="select-add"><select class="pl-unit">${units}</select><button type="button" class="mini-add pl-add-unit" data-index="${index}">＋ Add</button></span></label></div>
  <div class="form-grid"><label data-purchase-layout-field="rate">Rate per unit <input class="pl-rate" type="number" min="0" step="any" value="${Number(line.rate||0)}" required></label><label data-purchase-layout-field="amount">Line amount <input class="pl-amount" type="number" min="0" step="any" value="${purchaseLineAmount(line)}" required></label></div></div>
  <p class="pl-calc-message" role="status" aria-live="polite">${esc(line.calcError||'')}</p>
 </div>`;
}
function applyPurchaseLineAmount(index){
 const line=purchaseLines[index];if(!line)return;
 const amount=Math.max(0,Number(line.amount)||0);
 if(line.amountMode==='quantity'){
  const rate=Number(line.rate||0);
  if(rate>0&&Number.isFinite(rate)){
   line.quantity=Number((amount/rate).toFixed(6));line.calcError='';line.amountPending=false;
  }else{
   line.calcError='Enter a rate per unit first; then the quantity will be calculated.';line.amountPending=true;
  }
 }else{
  const quantity=Number(line.quantity||0);
  if(quantity>0&&Number.isFinite(quantity)){
   line.rate=Number((amount/quantity).toFixed(6));line.calcError='';line.amountPending=false;
  }else{
   line.calcError='Enter a quantity greater than zero first; then the rate will be calculated.';line.amountPending=true;
  }
 }
}
function renderPurchaseLines(){
 $('purchaseLines').innerHTML=purchaseLines.map(purchaseLineTemplate).join('');
 applyPurchaseFormLayout();
 $('purchaseLines').querySelectorAll('.purchase-line').forEach((node,index)=>node.querySelectorAll('input,select').forEach(el=>{
  const prop=el.classList.contains('pl-product')?'product':el.classList.contains('pl-product-type')?'productType':el.classList.contains('pl-category')?'category':el.classList.contains('pl-quantity')?'quantity':el.classList.contains('pl-unit')?'unit':el.classList.contains('pl-rate')?'rate':'amount';
  const handle=()=>{
   const line=purchaseLines[index];if(!line)return;
   if(prop==='amount'){
    line.amount=Math.max(0,Number(el.value)||0);applyPurchaseLineAmount(index);
   }else if(prop==='quantity'||prop==='rate'){
    line[prop]=Number(el.value)||0;
    if(line.amountPending)applyPurchaseLineAmount(index);
    else {line.amount=roundPurchaseAmount(Math.max(0,Number(line.quantity||0))*Math.max(0,Number(line.rate||0)));line.calcError=''}
   }else if(prop==='unit'){
    const previousUnit=String(line.unit||'pcs'),nextUnit=String(el.value||'pcs');
    if(previousUnit!==nextUnit&&Number(line.quantity)>0){
     const ratio=unitConversionRatio(previousUnit,nextUnit);
     if(ratio!==null){
      const preservedAmount=purchaseLineAmount(line),convertedQuantity=Number((Number(line.quantity)*ratio).toFixed(6));
      if(convertedQuantity>0){line.quantity=convertedQuantity;line.rate=Number((preservedAmount/convertedQuantity).toFixed(8));line.amount=preservedAmount;}
     }
    }
    line.unit=nextUnit;
   }else line[prop]=el.value;
   if(prop==='unit'){const productInput=node.querySelector('.pl-product');if(productInput)updateProductLastRatePopup(productInput,index)}
   updatePurchaseTotals();
  };
  if(el.tagName==='SELECT')el.addEventListener('change',handle);else el.addEventListener('input',handle);
 }));
 $('purchaseLines').querySelectorAll('.pl-product').forEach((input,index)=>{
  const update=()=>{updateProductDictionaryMatch(input);updateProductLastRatePopup(input,index)};
  input.addEventListener('input',update);
  input.addEventListener('focus',update);
  input.addEventListener('change',()=>{applyProductMasterToPurchaseLine(input,index);updateProductLastRatePopup(input,index)});
  input.addEventListener('blur',()=>{applyProductMasterToPurchaseLine(input,index);const popup=input.closest('.purchase-line')?.querySelector('.pl-last-rate-popup');if(popup){popup.hidden=true;popup.textContent='';popup.setAttribute('aria-hidden','true')}});
  update();
 });
 $('purchaseLines').querySelectorAll('.remove-purchase-line').forEach(btn=>btn.onclick=()=>{if(purchaseLines.length>1||purchaseLines[Number(btn.dataset.index)]?.bazarItemId){closePurchaseBazarPanels();purchaseLines.splice(Number(btn.dataset.index),1);if(!purchaseLines.length)purchaseLines=[defaultPurchaseLine()];renderPurchaseLines();closePurchaseBazarPanels();updatePurchaseTotals()}});
 $('purchaseLines').querySelectorAll('.pl-add-unit').forEach(btn=>btn.onclick=()=>{
  const index=Number(btn.dataset.index),node=btn.closest('.purchase-line');if(!node||!purchaseLines[index])return;
  addUnitName(node.querySelector('.pl-unit'),name=>{purchaseLines[index].unit=name;renderPurchaseLines()});
 });
 updatePurchaseTotals();
 schedulePurchaseDraftSave();
}
function currentPurchaseSubtotal(){return roundPurchaseAmount(purchaseLines.reduce((t,l)=>t+purchaseLineAmount(l),0))}
function currentPurchaseTotal(){return Math.max(0,roundPurchaseAmount(currentPurchaseSubtotal()-Number($('purchaseDiscount')?.value||0)))}
function updatePurchaseTotals(){
 purchaseLines.forEach((l,i)=>{
  const node=$('purchaseLines').querySelector(`[data-line-index="${i}"]`);if(!node)return;
  const amountField=node.querySelector('.pl-amount'),quantityField=node.querySelector('.pl-quantity'),rateField=node.querySelector('.pl-rate'),message=node.querySelector('.pl-calc-message');
  if(amountField&&document.activeElement!==amountField)amountField.value=purchaseLineAmount(l);
  if(quantityField&&document.activeElement!==quantityField)quantityField.value=Number(l.quantity??0);
  if(rateField&&document.activeElement!==rateField)rateField.value=Number(l.rate??0);
  if(message)message.textContent=l.calcError||'';
 });
 const subtotal=currentPurchaseSubtotal(),transit=Math.max(0,Number($('purchaseTransitCost')?.value||0)),discount=Math.max(0,Number($('purchaseDiscount')?.value||0)),total=currentPurchaseTotal(),landedTotal=roundPurchaseAmount(total+transit),cash=Number($('purchaseCashPaid').value||0),bank=Number($('purchaseBankPaid').value||0),credit=Math.max(0,total-cash-bank),balances=calculateBalances();
 const subtotalPreview=$('purchaseSubtotal')?.closest('.purchase-subtotal-inline');if(subtotalPreview)subtotalPreview.hidden=discount<=0;
 if($('purchaseSubtotal'))$('purchaseSubtotal').textContent=money(subtotal);$('purchaseBillTotal').textContent=money(total);$('purchaseLandedCost').textContent=money(landedTotal);$('purchaseCreditTotal').textContent=money(credit);$('purchaseCashBalance').textContent=money(balances.cash);$('purchaseBankBalance').textContent=money(balances.bank);
 const paymentTooHigh=cash+bank>total+0.000001,discountTooHigh=discount>subtotal+0.000001,invalid=paymentTooHigh||discountTooHigh;$('purchaseCreditTotal').classList.toggle('invalid-total',invalid);$('purchaseBillSubmit').disabled=invalid;if(editingPurchaseBillId&&invalid&&$('purchaseEditHint')){$('purchaseEditHint').textContent=paymentTooHigh?'Cash paid plus bank paid is greater than the corrected bill total. Reduce one of the paid amounts before updating.':'The discount cannot exceed the product subtotal.';$('purchaseEditHint').hidden=false}

}

function updatePurchaseBillNo(){
 const date=$('purchaseDate').value,field=$('purchaseBillNo');if(!field||!date)return;
 if(editingPurchaseBillId&&date===purchaseBillOriginalDate){const original=db.purchaseBills.find(b=>b.id===editingPurchaseBillId);if(original&&original.billNo){field.value=original.billNo;return}}
 field.value=nextPurchaseBillNo(date,editingPurchaseBillId);
}
const PURCHASE_DRAFT_KEY='dayquest_purchase_draft_v1';
let purchaseDraftRestoreInProgress=false,purchaseDraftTimer=null;
function purchaseDraftFields(){
 const ids=['purchaseSupplier','purchaseDate','purchaseGeneralBudget','purchaseNote','purchaseCashPaid','purchaseBankPaid','purchaseTransitCost','purchaseTransitPaidFrom','purchaseDiscount','purchaseAmountMode'];
 const fields={};
 ids.forEach(id=>{const el=$(id);if(el)fields[id]=el.value});
 return fields;
}
function savePurchaseDraft(){
 if(purchaseDraftRestoreInProgress||editingPurchaseBillId)return;
 const form=$('purchaseBillForm');if(!form)return;
 const fields=purchaseDraftFields();
 const hasContent=purchaseLines.some(line=>String(line.product||'').trim()||Number(line.quantity||0)!==1||Number(line.rate||0)>0||Number(line.amount||0)>0||line.bazarItemId)
  ||Object.entries(fields).some(([id,value])=>id==='purchaseDate'||id==='purchaseAmountMode'?false:String(value||'').trim()!=='')
  ||String($('purchaseBazarList')?.value||'')!=='';
 if(!hasContent){try{localStorage.removeItem(PURCHASE_DRAFT_KEY)}catch{}return}
 const picker=$('bazarPurchasePickerItems');
 const draft={version:1,savedAt:Date.now(),fields,lines:purchaseLines.map(line=>({...line})),bazarListId:String($('purchaseBazarList')?.value||''),loadedListId:String($('purchaseBazarList')?.dataset.loadedListId||''),selectedBazarItems:[...(picker?.querySelectorAll('[data-bazar-purchase-item]:checked:not(:disabled)')||[])].map(input=>String(input.value))};
 try{localStorage.setItem(PURCHASE_DRAFT_KEY,JSON.stringify(draft))}catch(error){console.warn('DayQuest could not save the purchase draft:',error)}
}
function schedulePurchaseDraftSave(){
 if(purchaseDraftRestoreInProgress||editingPurchaseBillId)return;
 clearTimeout(purchaseDraftTimer);
 purchaseDraftTimer=setTimeout(savePurchaseDraft,180);
}
function clearPurchaseDraft(){
 clearTimeout(purchaseDraftTimer);
 try{localStorage.removeItem(PURCHASE_DRAFT_KEY)}catch{}
}
function restorePurchaseDraft(){
 let draft=null;
 try{draft=JSON.parse(localStorage.getItem(PURCHASE_DRAFT_KEY)||'null')}catch{}
 if(!draft||draft.version!==1||!Array.isArray(draft.lines)||!draft.lines.length)return false;
 purchaseDraftRestoreInProgress=true;
 try{
  refreshPurchaseBazarListChoices(draft.bazarListId||'');
  const fields=draft.fields&&typeof draft.fields==='object'?draft.fields:{};
  Object.entries(fields).forEach(([id,value])=>{const el=$(id);if(el&&typeof value!=='object')el.value=String(value??'')});
  purchaseLines=draft.lines.map(line=>({...defaultPurchaseLine(),...line}));
  const select=$('purchaseBazarList');
  if(select){
   select.value=String(draft.bazarListId||'');
   select.dataset.loadedListId=String(draft.loadedListId||draft.bazarListId||'');
  }
  if($('purchaseDate')?.value)updatePurchaseBillNo();
  renderPurchaseLines();
  updatePurchaseTotals();
  if(draft.bazarListId&&db.bazarLists.some(list=>String(list.id)===String(draft.bazarListId))){
   renderPurchaseBazarPicker(draft.bazarListId,false);
   const selected=new Set((draft.selectedBazarItems||[]).map(String));
   $('bazarPurchasePickerItems')?.querySelectorAll('[data-bazar-purchase-item]').forEach(input=>{if(!input.disabled)input.checked=selected.has(String(input.value))});
   updateBazarPurchasePickerSelection();
  }else if($('bazarPurchasePicker'))$('bazarPurchasePicker').hidden=true;
  return true;
 }catch(error){console.warn('DayQuest could not restore the purchase draft:',error);return false}
 finally{purchaseDraftRestoreInProgress=false}
}
function setPurchaseBazarDropdownOpen(open){
 const button=$('purchaseBazarDropdownToggle'),menu=$('purchaseBazarListMenu');
 if(!button||!menu)return;
 const expanded=!!open&&!button.disabled;
 menu.hidden=!expanded;
 if(expanded)menu.removeAttribute('hidden');else menu.setAttribute('hidden','');
 button.setAttribute('aria-expanded',String(expanded));
}
function closePurchaseBazarPanels(){
 setPurchaseBazarDropdownOpen(false);
 const picker=$('bazarPurchasePicker');if(picker){picker.hidden=true;picker.setAttribute('hidden','')}
 const button=$('purchaseBazarDropdownToggle');if(button)button.setAttribute('aria-expanded','false');
}
function resetPurchaseForm(){editingPurchaseBillId=null;purchaseBillOriginalDate='';if($('purchaseEditHint'))$('purchaseEditHint').hidden=true;if($('purchaseBazarSourceHint'))$('purchaseBazarSourceHint').hidden=true;$('purchaseBillForm').reset();$('purchaseAmountMode').value='rate';$('purchaseDate').value=today();$('purchaseBillNo').value='';updatePurchaseBillNo();$('purchaseCashPaid').value=0;$('purchaseBankPaid').value=0;if($('purchaseTransitCost'))$('purchaseTransitCost').value=0;if($('purchaseTransitPaidFrom'))$('purchaseTransitPaidFrom').value='Cash';if($('purchaseDiscount'))$('purchaseDiscount').value=0;$('purchaseBillSubmit').textContent='Save purchase bill';$('cancelPurchaseEdit').hidden=true;if($('purchaseBazarList')){$('purchaseBazarList').disabled=false;$('purchaseBazarList').dataset.loadedListId='';$('purchaseBazarList').value=''}if($('purchaseBazarDropdownToggle'))$('purchaseBazarDropdownToggle').disabled=false;setPurchaseBazarDropdownOpen(false);if($('bazarPurchasePicker'))$('bazarPurchasePicker').hidden=true;purchaseLines=[defaultPurchaseLine()];renderPurchaseLines();fillChoices()}
function purchaseFormNotice(message){
 if(editingPurchaseBillId&&$('purchaseEditHint')){$('purchaseEditHint').textContent=message;$('purchaseEditHint').hidden=false;return}
 alert(message);
}
function refreshPurchaseBazarListChoices(preferredId){
 const select=$('purchaseBazarList'),options=$('purchaseBazarListOptions');if(!select||!options)return;
 const selected=preferredId!==undefined?String(preferredId||''):String(select.value||'');
 const lists=sortBazarListsByProgress(db.bazarLists.filter(list=>bazarPendingItems(list).length||String(list.id)===selected));
 select.innerHTML='<option value="">Bazar List</option>'+lists.map(list=>'<option value="'+esc(list.id)+'">'+esc(list.name||'Bazar List')+'</option>').join('');
 options.innerHTML=lists.length?lists.map(list=>{
  const progress=bazarListProgress(list),status=progress.statusRank===0?progress.pending.length+' pending':progress.statusLabel;
  return '<button type="button" class="purchase-bazar-list-option" data-purchase-bazar-list="'+esc(list.id)+'"><strong>'+esc(list.name||'Bazar List')+'</strong><small>'+esc(status)+'</small></button>';
 }).join(''):'<div class="purchase-bazar-list-empty">No pending Bazar Lists.</div>';
 select.value=lists.some(list=>String(list.id)===selected)?selected:'';
}
function purchaseFormHasEntries(){
 return purchaseLines.some(line=>String(line.product||'').trim()||Number(line.rate||0)>0||Number(line.amount||0)>0||line.bazarItemId);
}
function updateBazarPurchasePickerSelection(){
 const host=$('bazarPurchasePickerItems'),checked=host?[...host.querySelectorAll('[data-bazar-purchase-item]:checked:not(:disabled)')]:[];
 const count=checked.length;
 $('bazarPurchaseSelectionCount').textContent=count+' selected';
 $('bazarAddSelectedProducts').disabled=!count;
 const available=host?[...host.querySelectorAll('[data-bazar-purchase-item]:not(:disabled)')]:[];
 $('bazarPurchaseSelectAll').checked=available.length>0&&available.every(input=>input.checked);
 $('bazarPurchaseSelectAll').indeterminate=available.some(input=>input.checked)&&!$('bazarPurchaseSelectAll').checked;
 $('bazarPurchaseSelectAll').disabled=!available.length;
}
function bazarListPlannedItemAmount(item){
 if(item?.plannedAmount!==undefined&&item?.plannedAmount!==null&&item?.plannedAmount!=='')return Math.max(0,Number(item.plannedAmount)||0);
 const quantity=Math.max(0,Number(item?.plannedQty)||0),unit=String(item?.unit||'kg');
 const previous=latestPurchaseRateForProduct(item?.product,unit);
 const rate=Number(item?.plannedRate??item?.rate??(previous?.converted?previous.rate:0))||0;
 return bazarPlanAmount(quantity,rate);
}
function bazarListPlannedItemRate(item){
 const quantity=Math.max(0,Number(item?.plannedQty)||0);
 const explicit=Number(item?.plannedRate);
 if(Number.isFinite(explicit)&&item?.plannedRate!==undefined&&item?.plannedRate!==null&&item?.plannedRate!=='')return Math.max(0,explicit);
 if(quantity>0&&item?.plannedAmount!==undefined&&item?.plannedAmount!==null&&item?.plannedAmount!=='')return bazarPlanRateFromAmount(item.plannedAmount,quantity);
 const previous=latestPurchaseRateForProduct(item?.product,String(item?.unit||'kg'));
 return Math.max(0,Number(item?.rate??(previous?.converted?previous.rate:0))||0);
}
function bazarListGrandTotal(list){
 return Number((Array.isArray(list?.items)?list.items:[]).reduce((sum,item)=>{
  if(!item||!String(item.product||'').trim())return sum;
  return sum+bazarListPlannedItemAmount(item);
 },0).toFixed(2));
}
function renderPurchaseBazarPicker(listId,show=true){
 const list=db.bazarLists.find(item=>String(item.id)===String(listId));
 const panel=$('bazarPurchasePicker'),host=$('bazarPurchasePickerItems');
 if(!list||!panel||!host)return false;
 const items=Array.isArray(list.items)?list.items.filter(item=>item&&String(item.product||'').trim()):[];
 const pendingItems=items.filter(item=>Math.max(0,Number(item.plannedQty||0)-Number(item.purchasedQty||0))>0);
 const completedItems=items.filter(item=>Math.max(0,Number(item.plannedQty||0)-Number(item.purchasedQty||0))<=0);
 const added=new Set(purchaseLines.filter(line=>String(line.bazarListId||'')===String(listId)&&line.bazarItemId).map(line=>String(line.bazarItemId)));
 $('bazarPurchasePickerTitle').textContent=list.name||'Bazar List';
 const pendingMarkup=pendingItems.map(item=>{
  const planned=Math.max(0,Number(item.plannedQty||0)),purchased=Math.max(0,Number(item.purchasedQty||0)),remaining=Math.max(0,planned-purchased),unit=String(item.unit||'kg');
  const lineAmount=bazarListPlannedItemAmount(item),lineRate=bazarListPlannedItemRate(item);
  const planText=numberText(planned)+' '+esc(unit)+' × '+money(lineRate),wasAdded=added.has(String(item.id));
  return '<label class="bazar-purchase-option"><input type="checkbox" data-bazar-purchase-item value="'+esc(item.id)+'" '+(wasAdded?'checked disabled':'')+'><span><strong>'+esc(item.product)+'</strong><small>'+planText+' · Remaining '+numberText(remaining)+' '+esc(unit)+'</small></span><strong class="bazar-purchase-option-amount">'+money(lineAmount)+'</strong>'+(wasAdded?'<em>Added</em>':'')+'</label>';
 }).join('');
 const completedMarkup=completedItems.map(item=>{
  const planned=Math.max(0,Number(item.plannedQty||0)),purchased=Math.max(0,Number(item.purchasedQty||0)),unit=String(item.unit||'kg');
  const lineAmount=bazarListPlannedItemAmount(item),lineRate=bazarListPlannedItemRate(item);
  const planText=numberText(planned)+' '+esc(unit)+' × '+money(lineRate);
  return '<div class="bazar-purchase-option is-complete"><span><strong>'+esc(item.product)+'</strong><small>'+planText+' · Purchased '+numberText(purchased)+' '+esc(unit)+'</small></span><strong class="bazar-purchase-option-amount">'+money(lineAmount)+'</strong><em>Complete</em></div>';
 }).join('');
 const sections=[];
 if(pendingItems.length)sections.push('<div class="bazar-purchase-group-title"><strong>Uncompleted Products</strong><span>'+pendingItems.length+' remaining</span></div>'+pendingMarkup);
 if(completedItems.length)sections.push('<div class="bazar-purchase-group-title is-complete"><strong>Completed Products</strong><span>'+completedItems.length+' purchased</span></div>'+completedMarkup);
 host.innerHTML=sections.join('')||empty('No products in this Bazar List.');
 const totalHost=$('bazarPurchaseGrandTotal');if(totalHost)totalHost.textContent=money(bazarListGrandTotal(list));
 panel.hidden=!show;
 updateBazarPurchasePickerSelection();
 return true;
}
function loadPurchaseLinesFromBazarList(listId){
 const list=db.bazarLists.find(item=>String(item.id)===String(listId));if(!list){alert('The selected Bazar List could not be found.');return false}
 const selected=new Set(String($('purchaseBazarList').dataset.selectedBazarItems||'').split('|').filter(Boolean));
 if(!selected.size){alert('Select at least one product.');return false}
 const existing=new Set(purchaseLines.filter(line=>String(line.bazarListId||'')===String(listId)&&line.bazarItemId).map(line=>String(line.bazarItemId)));
 const selectedItems=(Array.isArray(list.items)?list.items:[]).filter(item=>item&&selected.has(String(item.id))&&!existing.has(String(item.id)));
 const pendingLines=[];
 selectedItems.forEach(item=>{
  const planned=Math.max(0,Number(item.plannedQty||0)),purchased=Math.max(0,Number(item.purchasedQty||0)),remaining=Math.max(0,planned-purchased);
  if(remaining<=0)return;
  const unit=String(item.unit||'pcs'),defaults=productMasterDefaults(item.product)||{category:'Uncategorised',productType:'Other'},previous=latestPurchaseRateForProduct(item.product,unit);
  const rate=previous?.converted?Number(previous.rate):0,line=defaultPurchaseLine(resolvePurchaseProductName(item.product));
  if(unit&&!db.units.includes(unit))db.units.push(unit);
  Object.assign(line,{category:String(defaults.category||line.category||db.purchaseCategories[0]||'Staples'),productType:String(defaults.productType||line.productType||'Other'),quantity:remaining,unit,rate,amount:roundPurchaseAmount(remaining*rate),amountMode:'rate',bazarListId:list.id,bazarItemId:item.id,bazarPlannedQty:planned,bazarPurchasedQty:purchased,bazarRemainingQty:remaining});
  pendingLines.push(line);
 });
 if(!pendingLines.length){alert('The selected products have already been added or fully purchased.');return false}
 purchaseLines=purchaseLines.filter(line=>String(line.product||'').trim()||Number(line.rate||0)>0||Number(line.amount||0)>0||line.bazarItemId);
 purchaseLines.push(...pendingLines);
 $('purchaseBazarList').value=list.id;$('purchaseBazarList').dataset.loadedListId=list.id;
 if($('purchaseGeneralBudget'))$('purchaseGeneralBudget').value=list.generalBudgetId||'';
 if($('purchaseNote')&&!String($('purchaseNote').value||'').trim())$('purchaseNote').value='Bazar List: '+String(list.name||'');
 renderPurchaseLines();updatePurchaseTotals();
 // Keep the Bazar List checklist collapsed after importing products into the purchase.
 $('bazarPurchasePicker').hidden=true;
 setPurchaseBazarDropdownOpen(false);
 return true;
}
async function startBazarPurchase(){
 setTab('purchaseBills');resetPurchaseForm();refreshPurchaseBazarListChoices();
 // Keep the product checklist closed until the user chooses a saved list in Purchase Form.
 setPurchaseBazarDropdownOpen(false);
 $('bazarPurchasePicker').hidden=true;
 $('purchaseBillForm').scrollIntoView({behavior:'smooth',block:'start'});
}
async function handlePurchaseBazarListChange(){
 const select=$('purchaseBazarList'),selected=String(select.value||''),previous=String(select.dataset.loadedListId||'');
 if(selected===previous){if(selected)renderPurchaseBazarPicker(selected);return}
 const linkedBazarListIds=new Set(purchaseLines.filter(line=>line.bazarItemId&&line.bazarListId).map(line=>String(line.bazarListId)));
 if(selected&&[...linkedBazarListIds].some(id=>id!==selected)){
  alert('This purchase already contains products from another Bazar List. Save this purchase before selecting a different list.');
  select.value=previous;return;
 }
 select.dataset.loadedListId=selected;
 if(!selected){
  $('bazarPurchasePicker').hidden=true;
  updatePurchaseTotals();return;
 }
 renderPurchaseBazarPicker(selected);
}
async function addSelectedBazarProductsToPurchase(){
 const listId=String($('purchaseBazarList').value||''),ids=[...$('bazarPurchasePickerItems').querySelectorAll('[data-bazar-purchase-item]:checked:not(:disabled)')].map(input=>input.value);
 if(!listId){alert('Select a Bazar List first.');return}
 if(!ids.length){alert('Select at least one product.');return}
 $('purchaseBazarList').dataset.selectedBazarItems=ids.join('|');
 const loaded=loadPurchaseLinesFromBazarList(listId);
 delete $('purchaseBazarList').dataset.selectedBazarItems;
 if(loaded){
  $('bazarPurchasePickerItems').querySelectorAll('[data-bazar-purchase-item]').forEach(input=>{if(ids.includes(input.value)){input.checked=true;input.disabled=true}});
  updateBazarPurchasePickerSelection();
  // Manual purchase is the implicit default: reset the Bazar List selector after importing
  // lines, while retaining each imported line's list/item IDs for purchase-progress updates.
  $('bazarPurchasePicker').hidden=true;
  setPurchaseBazarDropdownOpen(false);
  $('purchaseBazarList').value='';
  $('purchaseBazarList').dataset.loadedListId='';
 }
}
$('purchaseBazarDropdownToggle').addEventListener('click',()=>{
 const picker=$('bazarPurchasePicker');
 if(picker&&!picker.hidden){
  picker.hidden=true;
  setPurchaseBazarDropdownOpen(false);
  return;
 }
 const button=$('purchaseBazarDropdownToggle'),opening=button.getAttribute('aria-expanded')!=='true';
 if(opening)refreshPurchaseBazarListChoices();
 setPurchaseBazarDropdownOpen(opening);
});
document.addEventListener('pointerdown',event=>{
 const dropdown=$('purchaseBazarDropdownToggle')?.closest('.purchase-bazar-dropdown');
 if(dropdown&&!dropdown.contains(event.target))setPurchaseBazarDropdownOpen(false);
});
document.addEventListener('keydown',event=>{
 const button=$('purchaseBazarDropdownToggle');
 if(event.key!=='Escape'||button?.getAttribute('aria-expanded')!=='true')return;
 event.preventDefault();
 setPurchaseBazarDropdownOpen(false);
 button.focus({preventScroll:true});
});
$('purchaseBazarListOptions').addEventListener('click',async event=>{
 const option=event.target.closest('[data-purchase-bazar-list]');if(!option)return;
 const selected=String(option.dataset.purchaseBazarList||''),select=$('purchaseBazarList');
 select.value=selected;
 await handlePurchaseBazarListChange();
 if(String(select.value||'')===selected){
  setPurchaseBazarDropdownOpen(false);
 }
});
$('purchaseBazarList').addEventListener('change',handlePurchaseBazarListChange);
$('bazarPurchasePickerItems').addEventListener('change',updateBazarPurchasePickerSelection);
$('bazarPurchaseSelectAll').addEventListener('change',()=>{
 $('bazarPurchasePickerItems').querySelectorAll('[data-bazar-purchase-item]:not(:disabled)').forEach(input=>input.checked=$('bazarPurchaseSelectAll').checked);
 updateBazarPurchasePickerSelection();
});
$('bazarAddSelectedProducts').addEventListener('click',addSelectedBazarProductsToPurchase);

$('bazarNewBtn').addEventListener('click',createBazarList);
$('bazarCreateForm').addEventListener('submit',saveBazarList);
$('bazarAddPlannedRow').addEventListener('click',()=>{$('bazarCreateItems').insertAdjacentHTML('afterbegin',bazarPlanRow());});
$('bazarCreateItems').addEventListener('click',event=>{const button=event.target.closest('[data-bazar-plan-remove]');if(button){button.closest('.bazar-plan-row')?.remove();}});
['input','change'].forEach(type=>$('bazarCreateItems').addEventListener(type,event=>{
 const target=event.target,field=target.matches('[data-bazar-plan-product]')?'product':target.matches('[data-bazar-plan-unit]')?'unit':target.matches('[data-bazar-plan-qty]')?'quantity':target.matches('[data-bazar-plan-rate]')?'rate':target.matches('[data-bazar-plan-amount]')?'amount':'';
 if(field)updateBazarPlanPreviousRate(target.closest('.bazar-plan-row'),field);
}));
$('bazarRecentList').addEventListener('click',event=>{
 const open=event.target.closest('[data-bazar-open]'),purchase=event.target.closest('[data-bazar-purchase]'),del=event.target.closest('[data-bazar-delete]');
 const reportExcel=event.target.closest('[data-bazar-report-excel]'),reportPdf=event.target.closest('[data-bazar-report-pdf]');
 if(reportExcel){exportBazarListReport('excel',reportExcel.dataset.bazarReportExcel);return}
 if(reportPdf){exportBazarListReport('pdf',reportPdf.dataset.bazarReportPdf);return}
 if(del){bazarDeleteList(del.dataset.bazarDelete);return}
 if(open){openBazarList(open.dataset.bazarOpen,true);return}
 if(purchase){startBazarPurchase(purchase.dataset.bazarPurchase);return}
});
$('bazarApplyCurrentShop').addEventListener('click',()=>{
 const list=db.bazarLists.find(item=>item.id===activeBazarListId);if(!list)return;
 const shop=String($('bazarCurrentShopName').value||'').trim();
 if(!shop){alert('Enter the current shop name first.');return}
 list.currentShop=shop;
 let applied=0;
 $('bazarShoppingItems').querySelectorAll('[data-bazar-shop-row]').forEach(row=>{
  const quantity=Number(row.querySelector('[data-bazar-actual]')?.value||0);
  const shopField=row.querySelector('[data-bazar-shop-name]');
  if(quantity>0&&shopField&&!String(shopField.value||'').trim()){shopField.value=shop;applied++}
 });
 collectBazarShoppingValues();save();
 if(!applied)alert('Enter an Actual Q first, or change the shop field on an individual product.');
});
$('bazarShoppingBack').addEventListener('click',()=>{
 const list=db.bazarLists.find(item=>item.id===activeBazarListId);
 if(list)list.currentShop=String($('bazarCurrentShopName').value||'').trim();
 collectBazarShoppingValues();save();setTab('bazar');
});
$('bazarAddExtraRow').addEventListener('click',()=>{
  const list=db.bazarLists.find(item=>item.id===activeBazarListId);if(!list)return;
  const extra={id:crypto.randomUUID(),product:'',plannedQty:0,purchasedQty:0,actualQty:0,unit:'kg',rate:0,shop:'',cashPaid:0,bankPaid:0,status:'pending',isExtra:true};
  list.items.unshift(extra);
  const host=$('bazarShoppingItems');
  host.querySelector('.empty')?.remove();
  host.insertAdjacentHTML('afterbegin',bazarShoppingRow(extra));
  const row=host.querySelector('[data-bazar-shop-row="'+extra.id+'"]');
  row.querySelector('.bazar-shopping-product').innerHTML='<label>Extra Product<input data-bazar-extra-product list="productNameSuggestions" maxlength="80" placeholder="Product name"><small class="bazar-previous-rate" data-bazar-extra-last-rate hidden></small></label><label>Planned Q<input data-bazar-extra-planned type="number" min="0" step="any" value="0"></label><label>Unit<input data-bazar-extra-unit value="kg" maxlength="15"></label>';
  row.querySelector('[data-bazar-actual]').value='';
  row.querySelector('[data-bazar-shop-name]').value=String($('bazarCurrentShopName')?.value||'').trim();
 });
$('bazarCheckoutBtn').addEventListener('click',()=>{
 const list=db.bazarLists.find(item=>item.id===activeBazarListId);
 if(list)list.currentShop=String($('bazarCurrentShopName').value||'').trim();
 const result=collectBazarShoppingValues();if(!result.ok){alert(result.message);return}
 if(!result.selected.length){alert('Enter an actual quantity for at least one product. Unbought products will remain pending.');return}
 if(result.selected.some(item=>!item.product)){alert('Enter the product name for every purchased line.');return}
 save();setTab('bazarCheckoutPage');
});
$('bazarCheckoutBack').addEventListener('click',()=>setTab('bazarShoppingPage'));
['bazarCashAdjustment','bazarBankAdjustment'].forEach(id=>$(id).addEventListener('input',updateBazarCheckoutTotals));
$('bazarConfirmCheckout').addEventListener('click',confirmBazarCheckout);
$('generalBudgetForm').addEventListener('submit',event=>{
 event.preventDefault();
 const name=String($('generalBudgetName').value||'').trim(),from=$('generalBudgetFrom').value,to=$('generalBudgetTo').value,amount=Number($('generalBudgetAmount').value);
 if(!name||!from||!to||from>to||!(amount>0)||!Number.isFinite(amount)){alert('Enter a name, valid date range and planned amount greater than 0.');return}
 const now=new Date().toISOString(),values={name,from,to,category:String($('generalBudgetCategory').value||'').trim(),plannedAmount:amount,note:String($('generalBudgetNote').value||'').trim(),updatedAt:now};
 let plan=db.generalBudgets.find(item=>item.id===activeGeneralBudgetId);
 if(plan)Object.assign(plan,values);else db.generalBudgets.unshift({id:crypto.randomUUID(),...values,createdAt:now});
 resetGeneralBudgetForm();save();renderGeneralBudgets();
});
$('generalBudgetList').addEventListener('click',async event=>{
 const edit=event.target.closest('[data-general-budget-edit]'),del=event.target.closest('[data-general-budget-delete]');
 if(edit){
  const plan=db.generalBudgets.find(item=>item.id===edit.dataset.generalBudgetEdit);if(!plan)return;
  activeGeneralBudgetId=plan.id;$('generalBudgetName').value=plan.name||'';$('generalBudgetFrom').value=plan.from||today();$('generalBudgetTo').value=plan.to||today();$('generalBudgetCategory').value=plan.category||'';$('generalBudgetAmount').value=plan.plannedAmount||'';$('generalBudgetNote').value=plan.note||'';$('generalBudgetSaveBtn').textContent='Update General Budget';$('generalBudgetForm').scrollIntoView({behavior:'smooth',block:'start'});return;
 }
 if(del){
  const plan=db.generalBudgets.find(item=>item.id===del.dataset.generalBudgetDelete);if(!plan)return;
  const linked=db.expenses.some(item=>item.generalBudgetId===plan.id)||db.purchaseBills.some(item=>item.generalBudgetId===plan.id);
  if(linked){alert('This General Budget has linked expenses or purchases. Keep it so the actual spending history is not disconnected.');return}
  if(!await window.dayQuestConfirm('Delete this General Budget?'))return;
  db.bazarLists.forEach(list=>{if(list.generalBudgetId===plan.id)list.generalBudgetId=''});
  db.generalBudgets=db.generalBudgets.filter(item=>item.id!==plan.id);save();renderGeneralBudgets();
 }
});
$('bazarShoppingItems').addEventListener('input',event=>{
 const row=event.target.closest('[data-bazar-shop-row]');if(!row)return;
 if(event.target.matches('[data-bazar-rate]')){event.target.dataset.userEdited='true';event.target.dataset.previousRate='false'}
 if(event.target.matches('[data-bazar-extra-product]')){const rate=row.querySelector('[data-bazar-rate]');if(rate)delete rate.dataset.userEdited;updateBazarExtraProductReference(row)}
 if(event.target.matches('[data-bazar-extra-unit]'))updateBazarExtraProductReference(row);
 const qty=Number(row.querySelector('[data-bazar-actual]')?.value||0),rate=Number(row.querySelector('[data-bazar-rate]')?.value||0),strong=row.querySelector('.bazar-line-total strong');
 if(strong)strong.textContent=money(qty*rate);
});
$('bazarShoppingItems').addEventListener('change',event=>{
 const row=event.target.closest('[data-bazar-shop-row]');if(!row)return;
 const list=db.bazarLists.find(item=>item.id===activeBazarListId),item=list?.items.find(value=>value.id===row.dataset.bazarShopRow);
 if(!item)return;
 if(event.target.matches('[data-bazar-extra-product]')){item.product=String(event.target.value||'').trim();updateBazarExtraProductReference(row)}
 if(event.target.matches('[data-bazar-extra-planned]'))item.plannedQty=Math.max(0,Number(event.target.value||0));
 if(event.target.matches('[data-bazar-extra-unit]')){item.unit=String(event.target.value||'kg').trim()||'kg';updateBazarExtraProductReference(row)}
 collectBazarShoppingValues();localSaveOnly();
});
$('budgetShareBtn').addEventListener('click',async()=>{
  if(!currentBudgetPlan()){alert('Create or select a Budget first.');return}
  if(!await saveBudget({silent:true}))return;
  setTab('budgetSharePage');
 });
 $('budgetShareForm').addEventListener('submit',event=>{event.preventDefault();shareCurrentBudget()});
 $('budgetShareMember').addEventListener('change',()=>{
  const member=$('budgetShareMember').value,email=$('budgetShareEmail');
  const profile=member&&member!=='__other__'?(db.memberProfiles?.[memberProfileKey(member)]||{}):{};
  email.value=String(profile.email||'').trim();
  email.placeholder=profile.email?'Registered account email':'Enter registered DayQuest email';
 });
 $('refreshSharedBudgets').addEventListener('click',renderSharedBudgetList);
 $('budgetPlanSelect').addEventListener('change',()=>{activeBudgetKey=$('budgetPlanSelect').value;setActiveSharedBudgetContext(null);renderBudget()});
$('newBudgetBtn').addEventListener('click',createBudget);
$('budgetShowAllBtn').addEventListener('click',()=>{showAllBudgetEntries=!showAllBudgetEntries;renderBudget()});
$('budgetHeaderSaveBtn').addEventListener('click',saveBudgetHeader);
$('budgetBackRecentBtn').addEventListener('click',()=>{renderBudget();setTab('otherBudget',{skipHistory:true})});
$('budgetLoadShowBtn').addEventListener('click',showPurchasedProductsInBudget);
$('budgetLoadDeleteBtn').addEventListener('click',deleteCurrentBudget);
$('budgetHeaderFrom').addEventListener('change',updateBudgetPurchaseRangeFromStartDate);
['budgetLoadFromDate','budgetLoadToDate'].forEach(id=>$(id).addEventListener('change',updateBudgetFilterDateHints));
$('budgetDeleteBtn').addEventListener('click',deleteCurrentBudget);
$('addBudgetRowBtn').addEventListener('click',addBudgetRow);
$('saveBudgetBtn').addEventListener('click',saveBudget);
$('budgetViewBtn').addEventListener('click',()=>{
 if(!currentBudgetPlan()){alert('Select a Budget first.');return}
 setTab('budgetViewPage');renderBudgetView();
});

$('budgetViewPrint').addEventListener('click',()=>exportBudgetStatement('print'));
$('budgetViewPdf').addEventListener('click',()=>exportBudgetStatement('pdf'));
$('budgetViewExcel').addEventListener('click',()=>exportBudgetStatement('excel'));
$('budgetList').addEventListener('change',event=>{
 const input=event.target;if(!input.matches('[data-field]'))return;
 if(input.dataset.field==='unit')updateBudgetRowFromInput(event);
 if(['product','unit'].includes(input.dataset.field)){
  prefillBudgetPreviousRate(input);
  const rateInput=input.closest('[data-budget-row]')?.querySelector('[data-field="rate"]');
  if(rateInput)updateBudgetRowFromInput({target:rateInput});
 }
 persistBudgetEditorState(true);
});
$('budgetList').addEventListener('input',event=>{
 const input=event.target;if(!input.matches('[data-field]'))return;
 updateBudgetRowFromInput(event);
 persistBudgetEditorState(false);
});
$('budgetList').addEventListener('click',async event=>{
 const button=event.target.closest('[data-remove-budget-row]');if(!button)return;
 const key=activeBudgetKey,plan=budgetPlanForEditor(key);if(!plan)return;
 if(budgetPlanIsReadOnly(key)){showBudgetPurchaseMessage('This shared Budget is view only.');return}
 const index=Number(button.dataset.removeBudgetRow);if(!Number.isInteger(index)||index<0||index>=plan.rows.length)return;
 plan.rows.splice(index,1);if(!plan.rows.length)plan.rows=[blankBudgetRow(plan.from||today())];
 if(!persistBudgetEditorState(true))return;
 renderBudgetCreatePage(key);
});
$('purchaseDate').addEventListener('change',updatePurchaseBillNo);
$('purchaseBillForm').addEventListener('input',schedulePurchaseDraftSave);
$('purchaseBillForm').addEventListener('change',schedulePurchaseDraftSave);
$('bazarPurchasePickerItems').addEventListener('change',schedulePurchaseDraftSave);
window.addEventListener('pagehide',savePurchaseDraft);
window.addEventListener('beforeunload',savePurchaseDraft);
$('purchaseBazarList').addEventListener('change',async()=>{
 const select=$('purchaseBazarList'),selected=String(select.value||''),previous=String(select.dataset.loadedListId||'');
 if(selected===previous)return;
 if(purchaseFormHasEntries()&&!await window.dayQuestConfirm('Replace the current purchase lines with products from the selected Bazar List?')){select.value=previous;return}
 if(!selected){purchaseLines=[defaultPurchaseLine()];select.dataset.loadedListId='';if($('purchaseBazarSourceHint'))$('purchaseBazarSourceHint').hidden=true;if($('purchaseNote'))$('purchaseNote').value='';renderPurchaseLines();updatePurchaseTotals();return}
 if(!loadPurchaseLinesFromBazarList(selected))select.value=previous;
});
$('purchaseAmountMode').addEventListener('change',()=>{
 const mode=$('purchaseAmountMode').value==='quantity'?'quantity':'rate';
 purchaseLines.forEach((line,index)=>{line.amountMode=mode;if(purchaseLineAmount(line)>0)applyPurchaseLineAmount(index);else{line.calcError='';line.amountPending=false}});
 renderPurchaseLines();
});
$('addPurchaseLine').onclick=()=>{closePurchaseBazarPanels();const line=defaultPurchaseLine();line.amountMode=$('purchaseAmountMode').value==='quantity'?'quantity':'rate';purchaseLines.push(line);renderPurchaseLines();closePurchaseBazarPanels()};
$('purchaseCashPaid').oninput=updatePurchaseTotals;$('purchaseBankPaid').oninput=updatePurchaseTotals;$('purchaseTransitCost').oninput=updatePurchaseTotals;$('purchaseTransitPaidFrom').onchange=updatePurchaseTotals;$('purchaseDiscount').oninput=updatePurchaseTotals;
const purchaseSupplierDialog=$('purchaseSupplierDialog'),purchaseSupplierDialogForm=$('purchaseSupplierDialogForm'),purchaseSupplierDialogName=$('purchaseSupplierDialogName');
$('addSupplier').onclick=()=>{
 purchaseSupplierDialogName.value='';
 purchaseSupplierDialog.showModal();
 purchaseSupplierDialogName.focus();
};
$('purchaseSupplierDialogCancel').onclick=()=>purchaseSupplierDialog.close();
purchaseSupplierDialogForm.onsubmit=event=>{
 event.preventDefault();
 let name=purchaseSupplierDialogName.value.trim();
 if(!name){purchaseSupplierDialogName.focus();return}
 const existing=db.suppliers.find(value=>value.toLocaleLowerCase()===name.toLocaleLowerCase());
 if(existing)name=existing;else db.suppliers.push(name);
 fillChoices();renderMasterLists();$('purchaseSupplier').value=name;localSaveOnly();
 purchaseSupplierDialog.close();
};
$('purchaseBillForm').onsubmit=async e=>{
 e.preventDefault();if(editingPurchaseBillId&&db.settings.allowPurchaseBillEdits===false){if($('purchaseEditHint')){$('purchaseEditHint').textContent='Editing is disabled. Enable “Allow editing saved purchase bills” in Settings, then reopen this bill.';$('purchaseEditHint').hidden=false}return}const old=editingPurchaseBillId?db.purchaseBills.find(b=>b.id===editingPurchaseBillId):null;const supplierInput=$('purchaseSupplier').value.trim(),date=$('purchaseDate').value,cashPaid=Number($('purchaseCashPaid').value||0),bankPaid=Number($('purchaseBankPaid').value||0),subtotal=currentPurchaseSubtotal(),transitCost=Math.max(0,Number($('purchaseTransitCost').value||0)),transitPaidFrom=$('purchaseTransitPaidFrom').value==='Bank'?'Bank':'Cash',discount=Math.max(0,Number($('purchaseDiscount').value||0)),total=currentPurchaseTotal(),unpaid=Math.max(0,total-cashPaid-bankPaid);
 const supplier=supplierInput||(unpaid>0?'Unassigned supplier':'');
 const selectedBazarListId=String($('purchaseBazarList')?.value||''),sourceBazarList=db.bazarLists.find(list=>String(list.id)===selectedBazarListId)||null,newBazarItems=[];
 if(selectedBazarListId&&!sourceBazarList){purchaseFormNotice('The selected Bazar List could not be found. Select it again and retry.');return}
 const lines=purchaseLines.filter(l=>!l.bazarAlreadyPurchased).map(l=>{
  let bazarItemId=String(l.bazarItemId||'');
  if(sourceBazarList&&!bazarItemId&&String(l.product||'').trim()){
   bazarItemId=crypto.randomUUID();
   newBazarItems.push({id:bazarItemId,product:resolvePurchaseProductName(l.product),plannedQty:Number(l.quantity),purchasedQty:0,actualQty:0,unit:String(l.unit||'pcs'),rate:0,shop:'',cashPaid:0,bankPaid:0,status:'pending',isExtra:true});
  }
  const catalog=productMasterDefaults(l.product)||{};
  return {id:l.lineId||crypto.randomUUID(),product:resolvePurchaseProductName(l.product),category:String(catalog.category||l.category||'Uncategorised'),productType:String(catalog.productType||l.productType||'Other'),spec:String(l.spec||'').trim(),quantity:Number(l.quantity),unit:String(l.unit||'pcs'),rate:Number(l.rate),amount:purchaseLineAmount(l),costType:['family','member','unassigned','members'].includes(l.costType)?l.costType:'unassigned',costMember:String(l.costMember||'').trim(),costMembers:Array.isArray(l.costMembers)?uniquePeople(l.costMembers):[],bazarListId:sourceBazarList?.id||String(l.bazarListId||''),bazarItemId};
 });
 if(unpaid>0&&db.settings.requireSupplierForDuePurchase&&!supplierInput){purchaseFormNotice('Select a supplier because this purchase has an unpaid balance. You can change this rule in Settings.');return}
 if(!date){purchaseFormNotice('Select the purchase date.');return}
 if(!lines.length||purchaseLines.some(l=>!l.bazarAlreadyPurchased&&l.calcError)||lines.some(l=>!l.product||!l.productType||!(l.quantity>0)||!(l.rate>=0)||!(l.amount>=0)||!Number.isFinite(l.quantity)||!Number.isFinite(l.rate)||!Number.isFinite(l.amount))){purchaseFormNotice('Enter a product name, product type, valid quantity, rate and line amount for every bill line. For amount-based calculation, enter the required quantity or rate first.');return}
 for(const line of lines){
  if(!line.bazarItemId)continue;
  if(!(line.rate>0)){purchaseFormNotice('Enter a rate greater than 0 for '+line.product+' from the Bazar List.');return}
  const linkedListId=String(line.bazarListId||sourceBazarList?.id||''),linkedList=db.bazarLists.find(list=>String(list.id)===linkedListId);
  if(!linkedList){purchaseFormNotice('The Bazar List linked to '+line.product+' could not be found. Reload the list before saving.');return}
  const item=(linkedList.items||[]).find(value=>String(value.id)===String(line.bazarItemId));
  if(!item){purchaseFormNotice('A selected Bazar List product could not be matched. Reload the list before saving.');return}
  if(unitConversionRatio(line.unit,item.unit)===null){purchaseFormNotice('The purchase unit for '+line.product+' is not compatible with its Bazar List unit ('+item.unit+').');return}
 }
 if(transitCost<0||discount<0||discount>subtotal+0.000001){purchaseFormNotice('Transit cost must be zero or greater, and discount cannot exceed the product subtotal. Transit cost is recorded separately from the bill.');return}
 if(cashPaid<0||bankPaid<0||cashPaid+bankPaid>total+0.000001){purchaseFormNotice('Cash paid plus bank paid cannot exceed the bill total. Adjust the payment amounts or the corrected bill total before updating.');return}
 const oldCashOutflow=old?Number(old.cashPaid||0)+(old.transitPaidFrom==='Bank'?0:Number(old.transitCost||0)):0;
 const oldBankOutflow=old?Number(old.bankPaid||0)+(old.transitPaidFrom==='Bank'?Number(old.transitCost||0):0):0;
 const cashBalanceError=paymentBalanceError('Cash',cashPaid+(transitPaidFrom==='Bank'?0:transitCost),oldCashOutflow);
 if(cashBalanceError){purchaseFormNotice(cashBalanceError);return}
 const bankBalanceError=paymentBalanceError('Bank',bankPaid+(transitPaidFrom==='Bank'?transitCost:0),oldBankOutflow);
 if(bankBalanceError){purchaseFormNotice(bankBalanceError);return}
 const billNo=old&&date===purchaseBillOriginalDate?String(old.billNo||'').trim():nextPurchaseBillNo(date,editingPurchaseBillId);
 if(!billNo){purchaseFormNotice('Could not generate a bill number. Check the purchase date and try again.');return}
 if(db.purchaseBills.some(b=>b.id!==editingPurchaseBillId&&String(b.billNo||'').trim().toLocaleLowerCase()===billNo.toLocaleLowerCase())){purchaseFormNotice('This bill number already exists. A new unique number has been generated; review it and update again.');updatePurchaseBillNo();return}
 const linkedBazarListIds=[...new Set(lines.map(line=>String(line.bazarListId||'').trim()).filter(Boolean))];
 if(linkedBazarListIds.length>1){purchaseFormNotice('A single purchase bill can include products from only one Bazar List. Save separate purchases for different lists.');return}
 const categories=uniquePeople(lines.map(line=>line.category));const values={supplier,category:categories.length===1?categories[0]:'Multiple categories',billNo,date,lines,subtotal,transitCost,transitPaidFrom,discount,total,cashPaid,bankPaid,credit:unpaid,note:$('purchaseNote').value.trim(),generalBudgetId:$('purchaseGeneralBudget')?.value||'',bazarListId:sourceBazarList?.id||linkedBazarListIds[0]||old?.bazarListId||''};
 const previousBazarListId=String(old?.bazarListId||'');
 if(editingPurchaseBillId){
  if(!old){purchaseFormNotice('The original purchase bill could not be found. Refresh the page and reopen the bill.');return}
  const billConsumptions=db.consumptions.filter(c=>c.billId===editingPurchaseBillId);
  // Keep stock chronology valid: a source lot cannot be dated after something already consumed from it.
  if(billConsumptions.length){
   const firstUse=billConsumptions.map(c=>String(c.date||'')).filter(Boolean).sort()[0];
   if(firstUse&&date>firstUse){$('purchaseEditHint').textContent=`This bill has stock movements dated from ${fmt(firstUse)}. Set the purchase date to ${fmt(firstUse)} or earlier so stock history remains chronological.`;$('purchaseEditHint').hidden=false;return}
  }
  const unitConsumptionUpdates=[];
  for(const oldLine of (old.lines||[])){
   const linked=billConsumptions.filter(c=>c.lineId===oldLine.id);
   if(!linked.length)continue;
   const nextLine=lines.find(line=>line.id===oldLine.id);
   if(!nextLine){$('purchaseEditHint').textContent=`${oldLine.product||'A product line'} has already been used or sold. Keep that line in the bill; you can still correct its product name, unit, quantity, rate, amount, category and type.`;$('purchaseEditHint').hidden=false;return}
   const oldQuantity=Number(oldLine.quantity||0),nextQuantity=Number(nextLine.quantity||0);
   // Scale historical consumption by the corrected lot quantity. Compatible unit changes
   // already convert the purchase quantity in the form; custom units keep the entered count.
   const consumptionScale=oldQuantity>0?nextQuantity/oldQuantity:1;
   linked.forEach(record=>unitConsumptionUpdates.push({record,quantity:Number((Number(record.quantity||0)*consumptionScale).toFixed(6))}));
  }
  // Supplier payments are allocated dynamically against current bill balances (oldest bill first).
  // Do not block a correction just because the supplier has a payment history.
  unitConsumptionUpdates.forEach(update=>{update.record.quantity=update.quantity});
  Object.assign(old,values);
  recalculateProductionCostsFromInventory();
 }
 else db.purchaseBills.unshift({id:crypto.randomUUID(),...values,recordedAt:new Date().toISOString()});
 if(sourceBazarList&&newBazarItems.length)sourceBazarList.items.push(...newBazarItems);
 new Set([previousBazarListId,values.bazarListId,...lines.map(line=>String(line.bazarListId||''))].filter(Boolean)).forEach(listId=>syncBazarListPurchaseProgress(listId));
 if(supplier&&!db.suppliers.includes(supplier))db.suppliers.push(supplier);lines.forEach(l=>{if(!db.productNames.some(name=>productMasterKey(name)===productMasterKey(l.product)))db.productNames.push(l.product);if(!db.purchaseCategories.includes(l.category))db.purchaseCategories.push(l.category);if(!db.productTypes.some(type=>type.toLocaleLowerCase()===l.productType.toLocaleLowerCase()))db.productTypes.push(l.productType);if(!db.units.includes(l.unit))db.units.push(l.unit)});rememberPurchaseProductDefaults(lines);
 const wasEditing=!!editingPurchaseBillId;resetPurchaseForm();pendingSaveAction=null;save();clearPurchaseDraft();await showDayQuestSuccess(wasEditing?'Purchase bill updated successfully.':'Purchase bill saved successfully.');
};
function inventoryMemberChecks(line){
 const selected=new Set(assignedMembers(line).map(n=>n.toLocaleLowerCase()));
 return assignablePeople().map(name=>`<label class="member-check"><input type="checkbox" value="${esc(name)}" ${selected.has(name.toLocaleLowerCase())?'checked':''}><span>${esc(name)}${db.guestPeople.some(n=>n.toLocaleLowerCase()===name.toLocaleLowerCase())?' · Guest':''}</span></label>`).join('')||'<span class="muted">Add members or guests first.</span>';
}
function stockRefKey(billId,lineId){return `${billId}::${lineId}`}
function stockSourceRecords(){
 const records=[];
 db.purchaseBills.forEach(bill=>(bill.lines||[]).forEach(line=>records.push({
  billId:bill.id,lineId:line.id,stockRef:stockRefKey(bill.id,line.id),sourceType:'purchase',source:bill,ownerItem:line,bill,line,
  product:String(line.product||''),productType:String(line.productType||'Other'),spec:String(line.spec||''),unit:String(line.unit||'pcs'),quantity:Number(line.quantity||0),date:String(bill.date||''),amount:purchaseLineCost(bill,line),costMembers:assignedMembers(line)
 })));
 db.productions.forEach(production=>records.push({
  billId:`production:${production.id}`,lineId:'output',stockRef:stockRefKey(`production:${production.id}`,'output'),sourceType:'production',source:production,ownerItem:production,
  bill:{id:`production:${production.id}`,date:production.date,supplier:'In-house production',billNo:production.productionNo,category:'Production'},
  line:{id:'output',product:production.product,productType:production.productType||'Other',spec:production.spec||'',quantity:Number(production.quantity||0),unit:production.unit||'pcs',rate:Number(production.unitCost||0),amount:Number(production.totalCost||0),costMembers:production.costMembers||[]},
  product:String(production.product||''),productType:String(production.productType||'Other'),spec:String(production.spec||''),unit:String(production.unit||'pcs'),quantity:Number(production.quantity||0),date:String(production.date||''),amount:Number(production.totalCost||0),costMembers:uniquePeople(production.costMembers||[])
 }));
 return records;
}
function resolveStockSource(billId,lineId){return stockSourceRecords().find(record=>record.billId===billId&&record.lineId===lineId)||null}
// Rebuild production material values from the live inventory ledger after a source bill is corrected.
// DFS recalculation preserves dependencies when a production batch consumes another production batch.
function recalculateProductionCostsFromInventory(){
 const completed=new Set(),visiting=new Set();
 function recalculate(productionId){
  if(completed.has(productionId)||visiting.has(productionId))return;
  const batch=db.productions.find(item=>item.id===productionId);if(!batch)return;
  visiting.add(productionId);
  const entries=db.consumptions.filter(item=>item.productionId===productionId),groups=new Map(),owners=[];let ingredientCost=0;
  entries.forEach(entry=>{
   let source=resolveStockSource(entry.billId,entry.lineId);if(!source)return;
   if(source.sourceType==='production'){recalculate(source.source.id);source=resolveStockSource(entry.billId,entry.lineId)||source}
   const quantity=Math.max(0,Number(entry.quantity||0)),unitCost=source.quantity>0?Number(source.amount||0)/Number(source.quantity):0,cost=quantity*unitCost;
   ingredientCost+=cost;source.costMembers.forEach(name=>owners.push(name));
   const key=[source.product.toLocaleLowerCase(),source.spec.toLocaleLowerCase(),source.unit.toLocaleLowerCase()].join('::');
   const current=groups.get(key)||{product:source.product,unit:source.unit,quantity:0,cost:0};current.quantity+=quantity;current.cost+=cost;groups.set(key,current);
  });
  if(entries.length){
   batch.ingredientCost=roundPurchaseAmount(ingredientCost);
   batch.electricityCost=Math.max(0,Number(batch.electricityCost||0));
   batch.transitCost=Math.max(0,Number(batch.transitCost||0));
   batch.overheadCost=roundPurchaseAmount(batch.electricityCost+batch.transitCost);
   batch.totalCost=roundPurchaseAmount(batch.ingredientCost+batch.overheadCost);
   batch.unitCost=Number(batch.quantity)>0?batch.totalCost/Number(batch.quantity):0;
   batch.inputs=[...groups.values()].map(item=>({product:item.product,unit:item.unit,quantity:Number(item.quantity.toFixed(6)),cost:roundPurchaseAmount(item.cost)}));
   batch.costMembers=uniquePeople(owners);
   batch.overheadMembers=batch.costMembers.slice();
  }
  visiting.delete(productionId);completed.add(productionId);
 }
 db.productions.forEach(batch=>recalculate(batch.id));
}
function usedStockQuantity(record,{excludeMemoId=null,excludeProductionId=null,asOfDate=null}={}){
 return db.consumptions.filter(c=>c.billId===record.billId&&c.lineId===record.lineId&&(!excludeMemoId||c.salesMemoId!==excludeMemoId)&&(!excludeProductionId||c.productionId!==excludeProductionId)&&(!asOfDate||!c.date||String(c.date)<=asOfDate)).reduce((total,c)=>total+Number(c.quantity||0),0);
}
function inventoryEntries(){
 return stockSourceRecords().map(record=>{
  const entries=db.consumptions.filter(c=>c.billId===record.billId&&c.lineId===record.lineId),used=entries.reduce((t,c)=>t+Number(c.quantity||0),0),sold=entries.filter(c=>c.salesMemoId).reduce((t,c)=>t+Number(c.quantity||0),0);
  return {...record,used,sold,otherUsed:Math.max(0,used-sold),remaining:Math.max(0,record.quantity-used)};
 }).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||a.product.localeCompare(b.product));
}
function renderInventory(){
 const list=$('inventoryList');if(!list)return;
 const rows=inventoryEntries(),assigned=rows.filter(record=>record.costMembers.length>0).length;
 $('inventoryCount').textContent=`${rows.length} product lots · ${assigned} assigned`;
 list.innerHTML=rows.length?rows.map(record=>{
  const {bill,line,used,sold,otherUsed,remaining,amount,costMembers,stockRef,sourceType}=record;
  const assignment=costMembers.length?costMembers.join(', '):'Not assigned',domId=encodeURIComponent(stockRef);
  const unitCost=Number(record.quantity)>0?Number(amount)/Number(record.quantity):0;
  const sourceLabel=sourceType==='production'?'In-house production':(bill.supplier||'Cash purchase');
  const sourceNo=bill.billNo?`${sourceType==='production'?'Production':'Bill'} #${bill.billNo}`:'Not numbered';
  return `<article class="inventory-row" id="inventory-record-${domId}" data-inventory-ref="${esc(stockRef)}">
   <div class="inventory-row-head"><div><strong>${esc(record.product)}</strong></div></div>
   <div class="inventory-primary-stats">
    <div class="inventory-primary-stock"><small>In stock</small><strong>${numberText(remaining)} ${esc(record.unit)}</strong></div>
    <div class="inventory-primary-unit-cost"><small>Unit cost</small><strong>${money(unitCost)} / ${esc(record.unit)}</strong></div>
    <div class="inventory-primary-owners"><small>Cost owners</small><strong title="${esc(assignment)}">${esc(assignment)}</strong></div>
    <details class="inventory-row-details"><summary><span>Other details</span><span class="inventory-detail-arrow" aria-hidden="true">▾</span></summary>
     <div class="inventory-details-content">
      <div class="inventory-extra-stats">
       <span>Added<strong>${numberText(record.quantity)} ${esc(record.unit)}</strong></span>
       <span>Sold<strong>${numberText(sold)} ${esc(record.unit)}</strong></span>
       <span>Other used<strong>${numberText(otherUsed)} ${esc(record.unit)}</strong></span>
       <span>Total cost<strong>${money(amount)}</strong></span>
       <span>Product type<strong>${esc(record.productType||'Other')}</strong></span>
       <span>Source<strong>${sourceType==='production'?'Production':'Purchase'}</strong></span>
       <span>Supplier / source<strong>${esc(sourceLabel)}</strong></span>
       <span>Purchase / production date<strong>${esc(fmt(record.date))}</strong></span>
       <span>Bill / production no.<strong>${esc(sourceNo)}</strong></span>
       ${record.spec?`<span>Size / specification<strong>${esc(record.spec)}</strong></span>`:''}
      </div>
      <div class="inventory-row-actions"><div><strong class="assignment-label">Assign product cost (select one or more)</strong><div class="member-check-list" data-inventory-members>${inventoryMemberChecks(line)}</div></div><div class="inventory-buttons">
       ${sourceType==='purchase'&&db.settings.allowPurchaseBillEdits!==false?`<button type="button" class="edit-btn" data-edit-inventory-bill="${esc(bill.id)}">Edit recent bill</button>`:''}
       <button type="button" class="edit-btn" data-save-inventory-assignment>Save assignment</button>
       <button type="button" class="secondary" data-use-inventory ${remaining<=0.000001?'disabled':''}>Use stock</button>
      </div></div>
     </div>
    </details>
   </div>
  </article>`;
 }).join(''):empty('No inventory yet. Save a purchase bill or production batch to add products to your inventory.');
 list.querySelectorAll('[data-edit-inventory-bill]').forEach(button=>button.onclick=()=>editPurchaseBill(button.dataset.editInventoryBill));
 list.querySelectorAll('[data-save-inventory-assignment]').forEach(button=>button.onclick=()=>{
  const row=button.closest('[data-inventory-ref]'),[billId,lineId]=String(row?.dataset.inventoryRef||'').split('::'),record=resolveStockSource(billId,lineId);if(!record)return;
  const members=[...(row?.querySelectorAll('[data-inventory-members] input:checked')||[])].map(input=>input.value);
  setAssignedMembers(record.ownerItem,members);save();
 });
 list.querySelectorAll('[data-use-inventory]').forEach(button=>button.onclick=async()=>{
  const row=button.closest('[data-inventory-ref]'),[billId,lineId]=String(row?.dataset.inventoryRef||'').split('::'),record=resolveStockSource(billId,lineId);if(!record)return;
  const used=usedStockQuantity(record),remaining=Math.max(0,record.quantity-used);if(remaining<=0.000001)return;
  const raw=await window.dayQuestPrompt(`How much ${record.product} stock was used? Available: ${numberText(remaining)} ${record.unit}`);if(raw===null)return;
  const quantity=Number(raw);if(!(quantity>0)||!Number.isFinite(quantity)||quantity>remaining+0.000001){alert(`Enter a quantity greater than 0 and no more than ${numberText(remaining)} ${record.unit}.`);return}
  db.consumptions.push({id:crypto.randomUUID(),billId,lineId,quantity,date:today()});save();
 });
}
function inventoryStatementRows(){
 return inventoryEntries().map(record=>{
  const unitCost=Number(record.quantity)>0?Number(record.amount||0)/Number(record.quantity):0;
  return [record.product,record.productType||'Other',record.spec||'',record.sourceType==='production'?'Production':'Purchase',record.bill.supplier||'In-house production',record.bill.billNo||'',record.date,numberText(record.quantity),record.unit,numberText(record.sold),numberText(record.otherUsed),numberText(record.remaining),money(unitCost),money(record.amount),record.costMembers.length?record.costMembers.join(', '):'Not assigned'];
 });
}
function inventoryStatementHtml(){
 const headers=['Product','Product type','Size / specification','Source','Supplier','Bill / production no.','Date','Added qty','Unit','Sold qty','Other used','In stock','Unit cost','Total cost','Cost owners'];
 const rows=inventoryStatementRows(),totalLots=rows.length,totalStock=inventoryEntries().reduce((t,r)=>t+Number(r.remaining||0),0),totalCost=inventoryEntries().reduce((t,r)=>t+Number(r.amount||0),0);
 const head=headers.map(value=>`<th>${esc(value)}</th>`).join(''),body=rows.map(row=>`<tr>${row.map(value=>`<td>${esc(value)}</td>`).join('')}</tr>`).join('');
 return `<!doctype html><html><head><meta charset="utf-8"><title>DayQuest Inventory Statement</title><style>body{font-family:Arial,sans-serif;color:#182337;padding:22px}h1{font-size:20px;margin:0 0 6px}.meta{color:#667085;font-size:11px;margin-bottom:14px}.summary{display:flex;gap:24px;flex-wrap:wrap;margin:12px 0 18px}.summary strong{display:block;font-size:15px;margin-top:3px}table{border-collapse:collapse;width:100%;font-size:10px}th,td{border:1px solid #d8dee8;padding:6px;text-align:left;vertical-align:top}th{background:#eef2f7}tr:nth-child(even){background:#fafbfd}@media print{body{padding:0}thead{display:table-header-group}tr{break-inside:avoid}}</style></head><body><h1>DayQuest · Inventory Statement</h1><div class="meta">Generated ${esc(fmt(today()))}</div><div class="summary"><div>Product lots<strong>${totalLots}</strong></div><div>Available stock<strong>${esc(numberText(totalStock))}</strong></div><div>Total inventory cost<strong>${esc(money(totalCost))}</strong></div></div><table><thead><tr>${head}</tr></thead><tbody>${body||`<tr><td colspan="${headers.length}">No inventory records</td></tr>`}</tbody></table></body></html>`;
}
function exportInventoryStatement(format){
 const html=inventoryStatementHtml();
 if(format==='excel'){
  const blob=new Blob(['\ufeff',html],{type:'application/vnd.ms-excel;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=`dayquest-inventory-statement-${today()}.xls`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
 }
 const popup=window.open('','_blank');if(!popup){alert('Allow pop-ups for DayQuest to print or save this inventory statement as PDF.');return}
 popup.document.open();popup.document.write(html);popup.document.close();popup.focus();setTimeout(()=>{try{popup.print()}catch{}},350);
}
$('inventoryExcelBtn').onclick=()=>exportInventoryStatement('excel');
$('inventoryPdfBtn').onclick=()=>exportInventoryStatement('pdf');

// Production: consume existing inventory lots by FIFO and create a new finished-goods lot.
let productionInputs=[];
function productionPrefix(date){const m=/^(\d{4})-(\d{2})-\d{2}$/.exec(String(date||''));return m?`PR-${m[2]}-${m[1]}`:`PR-${today().slice(5,7)}-${today().slice(0,4)}`}
function nextProductionNo(date){
 const prefix=productionPrefix(date);let highest=0;
 db.productions.forEach(p=>{const re=new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}-(\\d+)$`,'i'),m=re.exec(String(p.productionNo||''));if(m)highest=Math.max(highest,Number(m[1])||0)});
 let n=highest+1,value=`${prefix}-${n}`,used=new Set(db.productions.map(p=>String(p.productionNo||'').toLowerCase()));while(used.has(value.toLowerCase())){n++;value=`${prefix}-${n}`}return value;
}
function defaultProductionInput(){return {product:'',unit:'',quantity:1}}
function productionBucketOptions(date){return [...buildSalesStockBuckets(null,date).values()].filter(bucket=>bucket.available>0.000001).sort((a,b)=>a.product.localeCompare(b.product)||a.unit.localeCompare(b.unit))}
function productionInputTemplate(input,index,buckets){
 const selected=input.product?salesStockValue(input.product,input.unit):'';
 const options=buckets.map(bucket=>`<option value="${esc(salesStockValue(bucket.product,bucket.unit))}" ${selected===salesStockValue(bucket.product,bucket.unit)?'selected':''}>${esc(bucket.product)} (${esc(bucket.unit)}) · Available ${numberText(bucket.available)}</option>`).join('');
 const available=buckets.find(bucket=>bucket.product.toLocaleLowerCase()===String(input.product||'').toLocaleLowerCase()&&bucket.unit.toLocaleLowerCase()===String(input.unit||'').toLocaleLowerCase())?.available||0;
 return `<div class="production-input-line" data-production-input="${index}">
  <div class="production-input-product-row"><label>Product <select class="production-input-product" required><option value="">${buckets.length?'Select product':'No inventory stock'}</option>${options}${input.product&&!buckets.some(bucket=>bucket.product.toLocaleLowerCase()===input.product.toLocaleLowerCase()&&bucket.unit.toLocaleLowerCase()===input.unit.toLocaleLowerCase())?`<option value="${esc(selected)}" selected>${esc(input.product)} (${esc(input.unit)}) · No stock on production date</option>`:''}</select></label><button type="button" class="mini-add production-add-material-inline" aria-label="Add material" title="Add material">＋</button></div>
  <label>Quantity <input class="production-input-quantity" type="number" min="0.001" step="any" value="${Number(input.quantity||1)}" required></label>
  <label>Unit <input class="production-input-unit" value="${esc(input.unit||'')}" placeholder="—" readonly aria-readonly="true" tabindex="-1"></label>
  ${input.product?`<small class="production-input-stock">Available on ${fmt($('productionDate').value)}: ${numberText(available)} ${esc(input.unit)}</small>`:''}
  <button type="button" class="delete remove-production-input" data-index="${index}" ${productionInputs.length===1?'disabled':''}>Remove</button>
 </div>`;
}
function renderProductionInputs(){
 const buckets=productionBucketOptions($('productionDate').value||today());
 $('productionInputs').innerHTML=productionInputs.map((input,index)=>productionInputTemplate(input,index,buckets)).join('');
 $('productionInputs').querySelectorAll('.production-input-line').forEach((node,index)=>{
  const select=node.querySelector('.production-input-product'),quantity=node.querySelector('.production-input-quantity');
  select.addEventListener('change',()=>{const decoded=decodeSalesStockValue(select.value);productionInputs[index].product=decoded.product;productionInputs[index].unit=decoded.unit;updateProductionPreview();renderProductionInputs()});
  quantity.addEventListener('input',()=>{productionInputs[index].quantity=Number(quantity.value||0);updateProductionPreview()});
 });
 $('productionInputs').querySelectorAll('.remove-production-input').forEach(button=>button.onclick=()=>{if(productionInputs.length>1){productionInputs.splice(Number(button.dataset.index),1);renderProductionInputs();updateProductionPreview()}});
 $('productionInputs').querySelectorAll('.production-add-material-inline').forEach(button=>button.onclick=()=>{
  let index=productionInputs.findIndex(input=>!String(input.product||'').trim());if(index<0){productionInputs.push(defaultProductionInput());index=productionInputs.length-1}
  renderProductionInputs();updateProductionPreview();$('productionInputs').querySelectorAll('.production-input-product')[index]?.focus();
 });
 updateProductionPreview();
}
function allocateProductionMaterials(inputs,date){
 const buckets=buildSalesStockBuckets(null,date),consumptions=[],summaries=[],owners=[];let ingredientCost=0;
 for(const input of inputs){
  if(!input.product||!input.unit||!(Number(input.quantity)>0))return {error:'Choose a product and enter a positive quantity.'};
  const bucket=buckets.get(salesStockKey(input.product,input.unit));if(!bucket)return {error:`${input.product} (${input.unit}) is not available in Inventory on the selected production date.`};
  let remaining=Number(input.quantity),lineCost=0;
  for(const lot of bucket.lots){
   if(remaining<=0.000001)break;if(lot.remaining<=0.000001)continue;
   const take=Math.min(remaining,lot.remaining),cost=take*Number(lot.costPerUnit||0);
   lot.remaining-=take;remaining-=take;lineCost+=cost;ingredientCost+=cost;
   lot.costMembers.forEach(name=>owners.push(name));
   consumptions.push({billId:lot.billId,lineId:lot.lineId,quantity:Number(take.toFixed(6))});
  }
  if(remaining>0.000001)return {error:`Not enough ${input.product} stock. Available: ${numberText(bucket.available)} ${input.unit}; requested: ${numberText(input.quantity)} ${input.unit}.`};
  summaries.push({product:input.product,unit:input.unit,quantity:Number(input.quantity),cost:roundPurchaseAmount(lineCost)});
 }
 return {consumptions,summaries,ingredientCost:roundPurchaseAmount(ingredientCost),costMembers:uniquePeople(owners)};
}
function updateProductionPreview(){
 if(!$('productionForm'))return;
 const date=$('productionDate').value||today(),allocation=allocateProductionMaterials(productionInputs,date),electricity=Math.max(0,Number($('productionElectricityCost').value||0)),transit=Math.max(0,Number($('productionTransitCost').value||0)),quantity=Math.max(0,Number($('productionQuantity').value||0));
 const materials=allocation.error?0:allocation.ingredientCost,total=roundPurchaseAmount(materials+electricity+transit),unitCost=quantity>0?total/quantity:0;
 $('productionMaterialCost').textContent=money(materials);$('productionTotalCost').textContent=money(total);$('productionUnitCost').textContent=money(unitCost);

 $('productionSubmit').disabled=!!allocation.error||!productionInputs.length||!(quantity>0);
}
function fillProductionOptions(){
 const unit=$('productionUnit');if(unit){const prior=unit.value;unit.innerHTML=db.units.map(value=>`<option value="${esc(value)}">${esc(value)}</option>`).join('');if(db.units.includes(prior))unit.value=prior;else if(db.units.includes('pcs'))unit.value='pcs'}
}
function resetProductionForm(){
 $('productionForm').reset();$('productionDate').value=today();$('productionNo').value=nextProductionNo(today());$('productionQuantity').value=1;$('productionElectricityCost').value=0;$('productionTransitCost').value=0;fillProductionOptions();productionInputs=[defaultProductionInput()];renderProductionInputs();
}
function renderProductionList(){
 const list=$('productionList');if(!list)return;
 const stockRows=inventoryEntries();
 const batches=db.productions.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 const count=$('productionCount');if(count)count.textContent=`${batches.length} ${batches.length===1?'batch':'batches'}`;
 list.innerHTML=batches.length?batches.map(batch=>{
  const inputs=(batch.inputs||[]).map(item=>`${esc(item.product)} ${numberText(item.quantity)} ${esc(item.unit)} (${money(item.cost)})`).join(' · ');
  const regular=batch.regularProduct===true||db.productNames.some(name=>String(name).toLocaleLowerCase()===String(batch.product||'').toLocaleLowerCase());
  const stockRecord=stockRows.find(record=>record.billId===`production:${batch.id}`&&record.lineId==='output'),inStock=Number(stockRecord?.remaining??batch.quantity??0);
  return `<article class="production-batch" data-production-id="${esc(batch.id)}"><div class="production-batch-head"><div><strong>${esc(batch.product)}</strong><small>${esc(batch.productionNo||'Production')} · ${fmt(batch.date)} · Produced ${numberText(batch.quantity)} ${esc(batch.unit)} · In stock ${numberText(inStock)} ${esc(batch.unit)}</small></div><strong>${money(batch.totalCost)}</strong></div><div class="production-batch-grid"><span>Materials<strong>${money(batch.ingredientCost)}</strong></span><span>Electricity<strong>${money(batch.electricityCost)}</strong></span><span>Transit<strong>${money(batch.transitCost)}</strong></span><span>Cost per unit<strong>${money(batch.unitCost)}</strong></span></div><small class="production-batch-materials">Used: ${inputs||'No materials recorded'}</small><div class="production-batch-actions"><button type="button" class="edit-btn" data-open-production-stock>Open Inventory</button>${regular?'<span class="production-regular-label">Regular Product</span>':'<button type="button" class="secondary" data-transfer-regular>Transfer to Regular Product</button>'}<button type="button" class="delete" data-delete-production>Delete batch</button></div></article>`;
 }).join(''):empty('No production batches yet. Select inventory materials and save your first finished product batch.');
 list.querySelectorAll('[data-open-production-stock]').forEach(button=>button.onclick=()=>{const batch=button.closest('[data-production-id]');openInventoryLine(stockRefKey(`production:${batch.dataset.productionId}`,'output'))});
 list.querySelectorAll('[data-transfer-regular]').forEach(button=>button.onclick=()=>{
  const batch=db.productions.find(item=>item.id===button.closest('[data-production-id]')?.dataset.productionId);if(!batch)return;
  if(!db.productNames.some(name=>String(name).toLocaleLowerCase()===String(batch.product).toLocaleLowerCase()))db.productNames.push(batch.product);
  batch.regularProduct=true;renderProductNameSuggestions();save();alert(`${batch.product} is now available as a Regular Product. No additional cost has been added.`);
 });
 list.querySelectorAll('[data-delete-production]').forEach(button=>button.onclick=()=>deleteProduction(button.closest('[data-production-id]')?.dataset.productionId));
}
async function deleteProduction(id){
 const batch=db.productions.find(item=>item.id===id);if(!batch)return;
 const outputRef=`production:${id}`;
 if(db.consumptions.some(c=>c.billId===outputRef&&c.lineId==='output')){alert('This produced stock has been used or sold. The batch cannot be deleted because that would break inventory history.');return}
 if(!await window.dayQuestConfirm(`Delete production ${batch.productionNo||''}? Ingredient quantities will be returned to inventory.`))return;
 db.consumptions=db.consumptions.filter(c=>c.productionId!==id);db.productions=db.productions.filter(item=>item.id!==id);save();
}
$('productionDate').addEventListener('change',()=>{$('productionNo').value=nextProductionNo($('productionDate').value);renderProductionInputs()});

['productionQuantity','productionElectricityCost','productionTransitCost'].forEach(id=>$(id).addEventListener('input',updateProductionPreview));
$('productionForm').onsubmit=e=>{
 e.preventDefault();const date=$('productionDate').value,productionNo=$('productionNo').value,product=$('productionProduct').value.trim(),quantity=Number($('productionQuantity').value),unit=$('productionUnit').value,electricityCost=Number($('productionElectricityCost').value||0),transitCost=Number($('productionTransitCost').value||0);
 if(!date||!product||!unit||!(quantity>0)||!Number.isFinite(quantity)){alert('Enter a production date, finished product name, positive quantity and unit.');return}
 if(!Number.isFinite(electricityCost)||!Number.isFinite(transitCost)||electricityCost<0||transitCost<0){alert('Electricity and transit costs must be zero or greater.');return}
 if(!productionInputs.length||productionInputs.some(input=>!input.product||!(Number(input.quantity)>0))){alert('Add at least one inventory material with a valid quantity.');return}
 const allocation=allocateProductionMaterials(productionInputs,date);if(allocation.error){alert(allocation.error);return}
 const totalCost=roundPurchaseAmount(allocation.ingredientCost+electricityCost+transitCost),id=crypto.randomUUID();
 if(db.productions.some(item=>String(item.productionNo||'').toLocaleLowerCase()===productionNo.toLocaleLowerCase())){alert('This production number already exists. Please refresh the form and try again.');$('productionNo').value=nextProductionNo(date);return}
 const batch={id,productionNo,date,product,regularProduct:false,quantity,unit,ingredientCost:allocation.ingredientCost,electricityCost,transitCost,totalCost,unitCost:quantity>0?totalCost/quantity:0,inputs:allocation.summaries,costMembers:allocation.costMembers,overheadMembers:allocation.costMembers.slice(),overheadCost:roundPurchaseAmount(electricityCost+transitCost)};
 db.productions.unshift(batch);
 allocation.consumptions.forEach(item=>db.consumptions.push({id:crypto.randomUUID(),...item,productionId:id,productionNo,date}));
 if(!db.units.includes(unit))db.units.push(unit);
 resetProductionForm();save();
};

function applySupplierPaymentToBillRows(rows,payment){
 const allocations=Array.isArray(payment?.allocations)?payment.allocations.filter(item=>item&&item.billId):[];
 if(allocations.length){
  allocations.forEach(allocation=>{
   const row=rows.find(item=>String(item.bill.id)===String(allocation.billId));
   if(!row||String(row.bill.date||'')>String(payment.date||''))return;
   const applied=Math.min(Math.max(0,Number(row.remaining)||0),Math.max(0,Number(allocation.amount)||0));
   row.paid+=applied;row.remaining=Math.max(0,row.remaining-applied);
  });
  return;
 }
 let amount=Math.max(0,Number(payment?.amount||0)+Number(payment?.discount||0));
 rows.filter(row=>String(row.bill.date||'')<=String(payment?.date||'')&&row.remaining>0).forEach(row=>{
  if(amount<=0)return;
  const applied=Math.min(row.remaining,amount);row.paid+=applied;row.remaining-=applied;amount-=applied;
 });
}
function supplierBillBalances(supplier,excludePayment=null){
 const rows=db.purchaseBills.filter(b=>b.supplier===supplier).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.id).localeCompare(String(b.id))).map(b=>({bill:b,credit:billCredit(b),paid:0,remaining:billCredit(b)}));
 const payments=db.supplierPayments.filter(p=>p.supplier===supplier&&p!==excludePayment).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.recordedAt||'').localeCompare(String(b.recordedAt||''))||String(a.id).localeCompare(String(b.id)));
 payments.forEach(payment=>applySupplierPaymentToBillRows(rows,payment));
 return rows;
}

function purchaseBillCardHTML(b){
 const billId=esc(b.id),lines=b.lines||[],products=lines.map(line=>{
  const lineId=esc(line.id),used=db.consumptions.filter(c=>c.billId===b.id&&c.lineId===line.id).reduce((t,c)=>t+Number(c.quantity||0),0),remaining=Math.max(0,Number(line.quantity||0)-used),amount=purchaseLineCost(b,line),owners=assignedMembers(line);
  return `<article class="purchase-bill-line" id="purchase-bill-line-${lineId}"><div class="purchase-bill-line-head"><strong>${esc(line.product||'Product')}${line.spec?` · ${esc(line.spec)}`:''}</strong><strong>${money(amount)}</strong></div><small>${numberText(line.quantity)} ${esc(line.unit||'pcs')} × ${money(line.rate||0)}</small><div class="purchase-bill-stock"><span>Purchased <strong>${numberText(line.quantity)} ${esc(line.unit||'pcs')}</strong></span><span>Used <strong>${numberText(used)} ${esc(line.unit||'pcs')}</strong></span><span>In stock <strong>${numberText(remaining)} ${esc(line.unit||'pcs')}</strong></span><span>Assigned to <strong>${esc(owners.length?owners.join(', '):'Not assigned')}</strong></span></div><button type="button" class="edit-btn" data-view-inventory-line="${esc(stockRefKey(b.id,line.id))}">Open inventory record</button></article>`;
 }).join('');
 const label=`${fmt(b.date)}${b.billNo?` · #${b.billNo}`:''}`;
 return `<article class="purchase-bill-card" id="purchase-bill-${billId}" data-purchase-bill-card="${billId}" data-transaction-card>
  <div class="purchase-bill-compact-row recent-standard-row">
   <label class="purchase-bill-select"><input type="checkbox" data-purchase-select="${billId}" aria-label="Select purchase bill ${billId}"></label>
   <span class="purchase-bill-compact-title">${esc(label)}</span>
   <span class="purchase-bill-item-count">${lines.length} item${lines.length===1?'':'s'}</span>
   <strong class="purchase-bill-compact-total">${money(billTotal(b))}</strong>
   <button type="button" class="purchase-bill-more" data-bill-actions-toggle aria-label="Show purchase bill details" aria-expanded="false" onclick="toggleRecentTransactionDetails(this)" title="Bill details">⋯</button>
  </div>
  <div class="purchase-bill-detail-panel" data-transaction-detail hidden>
   <div class="purchase-bill-detail-meta">${b.supplier&&!isCashPurchaseBill(b)?`Supplier ${esc(b.supplier)} · `:''}${b.billNo?`Bill #${esc(b.billNo)} · `:''}Transit ${money(b.transitCost)} · Discount ${money(b.discount)} · Cash ${money(b.cashPaid)} · Bank ${money(b.bankPaid)} · Credit ${money(billCredit(b))}</div>
   <div class="purchase-bill-products">${products||empty('No products on this bill.')}</div>
   <div class="recent-standard-footer">
    ${recentIconButton('share','Share purchase bill',`data-purchase-share="${billId}"`)}
    ${recentIconButton('print','Print purchase bill',`data-purchase-print="${billId}"`)}
    ${db.settings.allowPurchaseBillEdits!==false?recentIconButton('edit','Edit purchase bill',`data-edit-bill="${billId}"`):''}
    ${recentIconButton('delete','Delete purchase bill',`data-delete-bill="${billId}"`)}
   </div>
  </div>
 </article>`;
}
function isCashPurchaseBill(b){return !String(b.supplier||'').trim()||String(b.supplier||'').trim().toLocaleLowerCase()==='cash purchase'}
function renderRecentPurchaseBillCards(){
 const ordered=db.purchaseBills.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 const cashBills=ordered.filter(isCashPurchaseBill),cashTotal=cashBills.reduce((sum,bill)=>sum+billTotal(bill),0);
 let cashGroupRendered=false;
 return ordered.map(bill=>{
  if(isCashPurchaseBill(bill)){
   if(cashGroupRendered)return '';
   cashGroupRendered=true;
   return `<section class="purchase-cash-group" data-cash-purchase-group><div class="purchase-bill-compact-row purchase-cash-group-row"><span class="purchase-bill-compact-title"><strong>Cash Purchase</strong><small>${cashBills.length} Bills</small></span><strong class="purchase-bill-compact-total">${money(cashTotal)}</strong>${recentIconButton('share','Share all cash purchase bills','data-purchase-share-group="cash"')}${recentIconButton('print','Print all cash purchase bills','data-purchase-print-group="cash"')}<button type="button" class="purchase-bill-more" data-cash-purchase-toggle aria-label="Show cash purchase bills" aria-expanded="false" title="Show bills">⋯</button></div><div class="purchase-cash-group-details" data-cash-purchase-details hidden>${cashBills.map(purchaseBillCardHTML).join('')}</div></section>`;
  }
  return purchaseBillCardHTML(bill);
 }).join('')||empty('No purchase bills saved yet.');
}
function renderSupplierAccounts(){
 const names=[...new Set([...db.suppliers,...db.purchaseBills.map(b=>b.supplier),...db.supplierPayments.map(p=>p.supplier)].filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 $('supplierList').innerHTML=names.length?names.map(name=>{const bills=db.purchaseBills.filter(b=>b.supplier===name),billed=bills.reduce((t,b)=>t+billTotal(b),0),due=supplierCombinedOutstandingAt(name,today()),paid=db.supplierPayments.filter(p=>p.supplier===name).reduce((t,p)=>t+Number(p.amount||0),0)+supplierOpeningPaidAt(name,today()),discounts=db.supplierPayments.filter(p=>p.supplier===name).reduce((t,p)=>t+Number(p.discount||0),0);return `<button type="button" class="supplier-row" data-supplier="${esc(name)}"><span><strong>${esc(name)}</strong><small>${bills.length} bills · Billed ${money(billed)} · Paid ${money(paid)} · Discount ${money(discounts)}</small></span><span><strong>${money(due)}</strong><small>Outstanding credit</small></span></button>`}).join(''):empty('No supplier accounts yet. Save a purchase bill to create one.');
 $('supplierList').querySelectorAll('[data-supplier]').forEach(btn=>btn.onclick=()=>openSupplierAccount(btn.dataset.supplier));
 $('purchaseBillCount').textContent=`${db.purchaseBills.length} bills`;
 $('purchaseBillList').innerHTML=renderRecentPurchaseBillCards();

 $('purchaseBillList').querySelectorAll('[data-cash-purchase-toggle]').forEach(button=>button.onclick=()=>{const group=button.closest('[data-cash-purchase-group]'),details=group?.querySelector('[data-cash-purchase-details]');if(!details)return;details.hidden=!details.hidden;button.setAttribute('aria-expanded',String(!details.hidden));button.setAttribute('aria-label',details.hidden?'Show cash purchase bill details':'Hide cash purchase bill details')});
 $('purchaseBillList').querySelectorAll('[data-purchase-share-group]').forEach(button=>button.onclick=()=>sharePurchaseBills(db.purchaseBills.filter(isCashPurchaseBill).map(b=>String(b.id)),'Cash Purchase Report'));
 $('purchaseBillList').querySelectorAll('[data-purchase-print-group]').forEach(button=>button.onclick=()=>printPurchaseBills(db.purchaseBills.filter(isCashPurchaseBill).map(b=>String(b.id)),'Cash Purchase Report'));
 $('purchaseBillList').querySelectorAll('[data-open-supplier]').forEach(btn=>btn.onclick=()=>openSupplierAccount(btn.dataset.openSupplier));
 $('purchaseBillList').querySelectorAll('[data-edit-bill]').forEach(btn=>btn.onclick=()=>editPurchaseBill(btn.dataset.editBill));
 $('purchaseBillList').querySelectorAll('[data-delete-bill]').forEach(btn=>btn.onclick=()=>deletePurchaseBill(btn.dataset.deleteBill));
 $('purchaseBillList').querySelectorAll('[data-view-inventory-line]').forEach(btn=>btn.onclick=()=>openInventoryLine(btn.dataset.viewInventoryLine));
 $('purchaseBillList').querySelectorAll('[data-bill-actions-toggle]').forEach(btn=>btn.setAttribute('aria-expanded','false'));
 $('purchaseBillList').querySelectorAll('[data-purchase-select]').forEach(input=>input.addEventListener('change',renderPurchaseSelectionToolbar));
 $('purchaseBillList').querySelectorAll('[data-purchase-share]').forEach(button=>button.onclick=()=>sharePurchaseBills([button.dataset.purchaseShare]));
 $('purchaseBillList').querySelectorAll('[data-purchase-print]').forEach(button=>button.onclick=()=>printPurchaseBills([button.dataset.purchasePrint]));
 renderPurchaseSelectionToolbar();
 setupPurchaseReportActions();
}
const selectedPurchaseBillIds=new Set();
function purchaseBillsByIds(ids){return ids.map(id=>db.purchaseBills.find(b=>String(b.id)===String(id))).filter(Boolean)}
function purchaseBillsInDateRange(){
 const from=$('purchaseReportFromDate')?.value||'',to=$('purchaseReportToDate')?.value||'';
 if(!from||!to){alert('Choose both From and To dates.');return null}
 if(from>to){alert('From date must be on or before To date.');return null}
 return db.purchaseBills.filter(b=>String(b.date||'')>=from&&String(b.date||'')<=to).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
}
function purchaseReportTotals(bills){return {products:bills.reduce((n,b)=>n+(b.lines||[]).length,0),total:bills.reduce((n,b)=>n+billTotal(b),0)}}
function purchaseReportIsConsolidated(){return $('purchaseReportFormat')?.value==='consolidated'}
function purchaseConsolidatedGroups(bills){
 const suppliers=new Map();
 bills.forEach(bill=>{
  const supplier=String(bill.supplier||'Cash purchase').trim()||'Cash purchase',supplierKey=normalizeProductIdentity(supplier).toLocaleLowerCase();
  if(!suppliers.has(supplierKey))suppliers.set(supplierKey,{name:supplier,bills:[],products:new Map(),total:0});
  const group=suppliers.get(supplierKey);group.bills.push(bill);group.total+=billTotal(bill);
  (bill.lines||[]).forEach(line=>{
   const product=String(line.product||'Product').trim()||'Product',unit=String(line.unit||'').trim(),key=productMasterKey(product)+'|'+unit.toLocaleLowerCase();
   if(!group.products.has(key))group.products.set(key,{name:product,unit,entries:[],amount:0});
   const item=group.products.get(key),amount=purchaseLineCost(bill,line),date=String(bill.date||''),existing=item.entries.find(entry=>entry.date===date);
   if(existing){existing.quantity+=Number(line.quantity||0);existing.amount+=amount}
   else item.entries.push({date,quantity:Number(line.quantity||0),amount});
   item.amount+=amount;
  });
 });
 return [...suppliers.values()].sort((x,y)=>x.name.localeCompare(y.name)).map(group=>({...group,products:[...group.products.values()].sort((x,y)=>x.name.localeCompare(y.name))}));
}
function purchaseConsolidatedProductCount(groups){return new Set(groups.flatMap(group=>group.products.map(item=>productMasterKey(item.name)))).size}
function purchaseConsolidatedShareText(bills,title,period){
 const family=String(db.profile?.familyName||'DayQuest').trim()||'DayQuest',groups=purchaseConsolidatedGroups(bills),total=bills.reduce((sum,bill)=>sum+billTotal(bill),0),lines=[family,title,period,''];
 groups.forEach(group=>{
  lines.push(group.name+' · '+group.bills.length+' Bills');
  lines.push('Bills: '+group.bills.map(bill=>[bill.billNo||'',fmt(bill.date||'')].filter(Boolean).join(' ')).join(', '));
  group.products.forEach(item=>lines.push(item.name+' | '+item.entries.map(entry=>fmt(entry.date)+' · '+numberText(entry.quantity)+' '+item.unit).join(' / ')+' | '+money(item.amount)));
  lines.push('Supplier Total: '+money(group.total),'');
 });
 lines.push('Total Products: '+purchaseConsolidatedProductCount(groups),'Grand Total: '+money(total));
 return lines.filter((line,index)=>line!==''||lines[index-1]!=='').join('\n');
}
function purchaseReportDocument(bills,title='Purchase Report',period=''){
 const family=String(db.profile?.familyName||'DayQuest').trim()||'DayQuest',totals=purchaseReportTotals(bills),consolidated=purchaseReportIsConsolidated();
 let sections='';
 if(consolidated){
  const groups=purchaseConsolidatedGroups(bills);
  sections=groups.map(group=>{
   const billRefs=group.bills.map(bill=>[bill.billNo?'#'+bill.billNo:'',fmt(bill.date||'')].filter(Boolean).join(' ')).filter(Boolean).join(' · ');
   const rows=group.products.map(item=>{
    const dates=item.entries.map(entry=>'<span class="product-date">'+esc(fmt(entry.date))+' · '+numberText(entry.quantity)+' '+esc(item.unit)+'</span>').join('');
    return '<tr><td><strong>'+esc(item.name)+'</strong><small class="product-dates">'+dates+'</small></td><td class="amount">'+money(item.amount)+'</td></tr>';
   }).join('');
   return '<section class="bill consolidated-bill"><h3>'+esc(group.name)+' <small>· '+group.bills.length+' Bills</small></h3><p>'+esc(billRefs)+'</p><table><thead><tr><th>Product · Date / Qty</th><th class="amount">Amount</th></tr></thead><tbody>'+rows+'</tbody></table><div class="supplier-total"><span>'+group.products.length+' Products</span><strong>Supplier Total: '+money(group.total)+'</strong></div></section>';
  }).join('');
 }else{
  sections=bills.map((b,index)=>{
   const lines=(b.lines||[]).map(line=>'<tr><td>'+esc(line.product||'Product')+'</td><td class="qty">'+numberText(line.quantity)+' '+esc(line.unit||'')+'</td><td class="amount">'+money(purchaseLineCost(b,line))+'</td></tr>').join('');
   const cash=Math.max(0,Number(b.cashPaid||0)),bank=Math.max(0,Number(b.bankPaid||0)),due=billCredit(b);
   return '<section class="bill"><h3>'+(index+1)+'. '+esc(b.supplier||'Cash purchase')+' <small>Bill '+esc(b.billNo||'')+'</small></h3><p>'+esc(fmt(b.date||''))+'</p><table class="purchase-standard-table"><colgroup><col style="width:68%"><col style="width:14%"><col style="width:18%"></colgroup><thead><tr><th>Product</th><th class="qty">Qty</th><th class="amount">Amount</th></tr></thead><tbody>'+lines+'</tbody></table><div class="payment">Cash '+money(cash)+' · Bank '+money(bank)+' · Due '+money(due)+'</div><strong class="bill-total">Bill Total: '+money(billTotal(b))+'</strong></section>';
  }).join('');
 }
 const productCount=consolidated?purchaseConsolidatedProductCount(purchaseConsolidatedGroups(bills)):totals.products;
 const reportTitle=consolidated?(title.includes('Consolidated')?title:title.replace('Purchase Report','Consolidated Purchase Report')):title;
 return '<!doctype html><html><head><meta charset="utf-8"><title>'+esc(family)+' · '+esc(reportTitle)+'</title><style>'+
 'body{font:11px Arial,sans-serif;color:#172033;margin:18px}header{text-align:center;margin-bottom:10px}h1{font-size:19px;margin:0 0 3px}h2{font-size:14px;margin:0 0 3px}header small{color:#687386}'+
 '.bill{break-inside:avoid;margin:0 0 9px;padding:0 0 7px;border-bottom:1px solid #d8dee8}.bill h3{font-size:12px;margin:0 0 2px}.bill h3 small{font-size:9px;color:#687386;font-weight:400}.bill p{font-size:9px;color:#687386;margin:0 0 3px}'+
 'table{width:100%;border-collapse:collapse;margin:3px 0}.purchase-standard-table{table-layout:fixed}.purchase-standard-table th.qty,.purchase-standard-table td.qty{text-align:center;white-space:nowrap}.purchase-standard-table td:first-child{overflow-wrap:anywhere}th,td{text-align:left;padding:3px 5px;border-bottom:1px solid #e4e8ef;vertical-align:top}.amount{text-align:right;white-space:nowrap}.payment{font-size:9px;color:#596579;margin-top:3px}.bill-total{display:block;text-align:right;margin-top:3px}'+
 '.product-dates{display:block;margin-top:2px;color:#596579;font-size:9px;line-height:1.25}.product-date{display:block}.supplier-total{display:flex;justify-content:space-between;gap:8px;padding-top:3px;font-size:10px}'+
 '.summary{display:flex;justify-content:space-between;align-items:center;gap:12px;white-space:nowrap;font-size:11px;font-weight:bold;border-top:2px solid #172033;padding-top:6px;margin-top:8px}.foot{text-align:center;color:#8993a2;font-size:8px;margin-top:10px}@media print{body{margin:10mm}}'+
 '</style></head><body><header><h1>'+esc(family)+'</h1><h2>'+esc(reportTitle)+'</h2><small>'+esc(period||fmt(today()))+'</small></header>'+sections+'<div class="summary"><span>Total Products: '+productCount+'</span><span>Grand Total: '+money(totals.total)+'</span></div><div class="foot">Generated by Day Quest</div></body></html>';
}
function printPurchaseBills(ids,title='Purchase Report',period=''){const bills=purchaseBillsByIds(ids);if(!bills.length)return;const popup=window.open('','_blank');if(!popup){alert('Allow pop-ups to print this purchase report.');return}popup.document.open();popup.document.write(purchaseReportDocument(bills,title,period));popup.document.close();popup.onload=()=>{popup.focus();popup.print()}}
async function sharePurchaseBills(ids,title='Purchase Report',period=''){
 const bills=purchaseBillsByIds(ids);if(!bills.length)return;
 const family=String(db.profile?.familyName||'DayQuest').trim()||'DayQuest',totals=purchaseReportTotals(bills),consolidated=purchaseReportIsConsolidated();
 const reportTitle=consolidated?(title.includes('Consolidated')?title:title.replace('Purchase Report','Consolidated Purchase Report')):title;
 const lines=bills.map(b=>[fmt(b.date||'')+' · '+(b.supplier||'Cash purchase')+' · '+(b.billNo||''),...(b.lines||[]).map(line=>'  '+(line.product||'Product')+' · '+numberText(line.quantity)+' '+(line.unit||'')+' · '+money(purchaseLineCost(b,line))),'  Cash '+money(b.cashPaid)+' · Bank '+money(b.bankPaid)+' · Due '+money(billCredit(b))+' · Total '+money(billTotal(b))].join('\n'));
 const text=consolidated?purchaseConsolidatedShareText(bills,reportTitle,period):[family,title,period,'',...lines,'','Total Products: '+totals.products,'Grand Total: '+money(totals.total)].filter(Boolean).join('\n');
 try{if(typeof navigator.share==='function')await navigator.share({title:family+' · '+reportTitle,text});else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);alert('Purchase report copied. You can paste it into a message.')}else alert(text)}catch(error){if(error?.name!=='AbortError')alert('Could not share the purchase report.')}
}
function renderPurchaseSelectionToolbar(){const bar=$('purchaseSelectionToolbar');if(!bar)return;const selected=[...selectedPurchaseBillIds].filter(id=>db.purchaseBills.some(b=>String(b.id)===id)),bills=purchaseBillsByIds(selected),totals=purchaseReportTotals(bills);bar.hidden=!selected.length;$('purchaseSelectionSummary').textContent=`${selected.length} bills · ${money(totals.total)}`;$('purchaseSelectionShare').disabled=!selected.length;$('purchaseSelectionPrint').disabled=!selected.length;const all=[...document.querySelectorAll('[data-purchase-select]')];$('purchaseSelectAll').checked=all.length>0&&all.every(input=>input.checked)}
function setupPurchaseReportActions(){
 const from=$('purchaseReportFromDate'),to=$('purchaseReportToDate');if(!from||from.dataset.bound)return;from.dataset.bound='1';to.dataset.bound='1';
 const now=today(),month=now.slice(0,7);from.value=month+'-01';to.value=now;
 $('purchaseRangeShare').onclick=()=>{const bills=purchaseBillsInDateRange();if(bills)sharePurchaseBills(bills.map(b=>b.id),'Purchase Report',`${fmt(from.value)} to ${fmt(to.value)}`)};
 $('purchaseRangePrint').onclick=()=>{const bills=purchaseBillsInDateRange();if(bills)printPurchaseBills(bills.map(b=>b.id),'Purchase Report',`${fmt(from.value)} to ${fmt(to.value)}`)};
 $('purchaseSelectAll').onchange=()=>{document.querySelectorAll('[data-purchase-select]').forEach(input=>{input.checked=$('purchaseSelectAll').checked;if(input.checked)selectedPurchaseBillIds.add(input.dataset.purchaseSelect);else selectedPurchaseBillIds.delete(input.dataset.purchaseSelect)});renderPurchaseSelectionToolbar()};
 $('purchaseSelectionShare').onclick=()=>sharePurchaseBills([...selectedPurchaseBillIds],'Selected Purchase Bills');
 $('purchaseSelectionPrint').onclick=()=>printPurchaseBills([...selectedPurchaseBillIds],'Selected Purchase Bills');
}

function loanSettledAmount(loan){return (loan.settlements||[]).reduce((total,item)=>total+Math.max(0,Number(item.amount)||0),0)}
function loanOutstanding(loan){return Math.max(0,Number(loan.amount||0)-loanSettledAmount(loan))}
function loanMoneySummary(){
 const given=db.loans.filter(loan=>loan.type!=='taken').reduce((total,loan)=>total+loanOutstanding(loan),0);
 const taken=db.loans.filter(loan=>loan.type==='taken').reduce((total,loan)=>total+loanOutstanding(loan),0);
 return {given,taken,net:given-taken};
}
function buildLoanInstallmentSchedule(amount,count,firstDate,frequency){
 if(!firstDate)return [];
 const n=Math.max(1,Math.min(120,Math.floor(Number(count)||1))),cents=Math.round(Number(amount)*100),base=Math.floor(cents/n),remainder=cents-base*n,rows=[];
 for(let i=0;i<n;i++){
  const due=new Date(firstDate+'T12:00:00');
  if(frequency==='weekly')due.setDate(due.getDate()+7*i);
  else if(frequency==='fortnightly')due.setDate(due.getDate()+14*i);
  else{const day=due.getDate();due.setDate(1);due.setMonth(due.getMonth()+i);due.setDate(Math.min(day,new Date(due.getFullYear(),due.getMonth()+1,0).getDate()))}
  rows.push({id:crypto.randomUUID(),dueDate:due.toISOString().slice(0,10),amount:Number(((base+(i===n-1?remainder:0))/100).toFixed(2))});
 }
 return rows;
}
function loanInstallmentBalances(loan){
 const items=(loan.installments||[]).slice().sort((a,b)=>String(a.dueDate).localeCompare(String(b.dueDate)));
 const balances=new Map(items.map(item=>[item.id,Math.max(0,Number(item.amount)||0)]));
 const settlements=(loan.settlements||[]).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
 settlements.filter(item=>item.installmentId&&balances.has(item.installmentId)).forEach(item=>balances.set(item.installmentId,Math.max(0,(balances.get(item.installmentId)||0)-Math.max(0,Number(item.amount)||0))));
 let unassigned=settlements.filter(item=>!item.installmentId).reduce((total,item)=>total+Math.max(0,Number(item.amount)||0),0);
 items.forEach(item=>{if(unassigned<=0)return;const open=balances.get(item.id)||0,take=Math.min(open,unassigned);balances.set(item.id,open-take);unassigned-=take});
 return balances;
}
function loanInstallmentOutstanding(loan,installment){return loanInstallmentBalances(loan).get(installment.id)||0}
function resetLoanForm(){
 editingLoanId=null;$('loanForm').reset();$('loanType').disabled=false;$('loanMethod').disabled=false;$('loanType').title='';$('loanMethod').title='';$('loanDate').value=today();$('loanDueDate').value='';$('loanInstallmentCount').value=1;$('loanInstallmentFrequency').value='monthly';$('loanMethod').value='Cash';
 $('loanType').value='given';$('loanDueDateLabel').textContent='First installment date';$('loanFormTitle').textContent='Add loan';
 $('loanSaveButton').textContent='Save loan';$('loanCancelEdit').hidden=true;
}

function renderLoans(){
 const summary=loanMoneySummary();
 $('loanGivenOutstanding').textContent=money(summary.given);$('loanTakenOutstanding').textContent=money(summary.taken);$('loanNetOutstanding').textContent=money(summary.net);
 $('loanCount').textContent=`${db.loans.length} ${db.loans.length===1?'loan':'loans'}`;
 const groups=new Map();
 db.loans.forEach(loan=>{
  const given=loan.type!=='taken',party=String(loan.party||'Loan'),key=accountPartyKey(party)+'|'+(given?'given':'taken');
  if(!groups.has(key))groups.set(key,{party,given,loans:[],total:0});
  const group=groups.get(key);group.loans.push(loan);group.total+=Math.max(0,loanOutstanding(loan));
 });
 $('loanList').innerHTML=groups.size?[...groups.values()].sort((a,b)=>a.party.localeCompare(b.party)||Number(a.given)-Number(b.given)).map(group=>{
  const events=[];
  group.loans.forEach(loan=>{
   const given=loan.type!=='taken',outstanding=loanOutstanding(loan),settled=loanSettledAmount(loan);
   const pending=(loan.installments||[]).filter(item=>loanInstallmentOutstanding(loan,item)>0.000001).sort((a,b)=>String(a.dueDate).localeCompare(String(b.dueDate)));
   const dueLabel=pending[0]?(given?'Next collection ':'Next payment ')+fmt(pending[0].dueDate):(given?'Collection completed':'Repayment completed');
   events.push({date:String(loan.date||''),sort:0,html:`<article class="loan-transaction recent-standard-card" data-transaction-card data-loan-entry><div class="recent-standard-row"><span class="recent-standard-date">${esc(fmt(loan.date||''))}</span><span class="recent-standard-label">${given?'Loan given':'Loan taken'}</span><strong class="recent-standard-amount">${money(loan.amount)}</strong><button type="button" class="recent-more" aria-label="Show loan details" aria-expanded="false" onclick="toggleRecentTransactionDetails(this)">⋯</button></div><div class="recent-standard-detail-panel" data-transaction-detail hidden><div class="recent-standard-detail"><span>Loan amount</span><strong>${money(loan.amount)}</strong></div><div class="recent-standard-detail"><span>Settled</span><strong>${money(settled)}</strong></div><div class="recent-standard-detail creditor-remaining-row"><strong>Remaining ${given?'to collect':'to repay'}</strong><strong>${money(outstanding)}</strong></div><div class="recent-standard-detail"><span>Payment account</span><strong>${esc(loan.method||'Cash')}</strong></div><div class="recent-standard-detail"><span>${dueLabel}</span><strong>${outstanding<=0.000001?'Completed':loan.dueDate&&loan.dueDate<today()?'Overdue':'Outstanding'}</strong></div>${loan.installments?.length?`<div class="loan-installments">${loan.installments.map((item,index)=>{const left=loanInstallmentOutstanding(loan,item),status=left<=0.000001?'Paid':item.dueDate<today()?'Overdue':'Upcoming';return `<div class="loan-installment-row"><span>Installment ${index+1} · ${fmt(item.dueDate)} · ${status}</span><strong>${money(left)} / ${money(item.amount)}</strong></div>`}).join('')}</div>`:''}${loan.note?`<div class="recent-standard-detail"><span>Note</span><strong>${esc(loan.note)}</strong></div>`:''}<div class="recent-standard-footer">${outstanding>0.000001?`<button type="button" class="collect-btn" data-loan-settle data-loan-id="${esc(loan.id)}">${given?'Collect':'Pay'} loan</button>`:''}${recentIconButton('edit','Edit loan',`data-loan-edit data-loan-id="${esc(loan.id)}"`)}${recentIconButton('delete','Delete loan',`data-loan-delete data-loan-id="${esc(loan.id)}" data-tone="danger"`)}</div></div></article>`});
   (loan.settlements||[]).forEach((item,index)=>{
    events.push({date:String(item.date||loan.date||''),sort:1,html:`<article class="loan-transaction recent-standard-card" data-transaction-card data-loan-entry><div class="recent-standard-row"><span class="recent-standard-date">${esc(fmt(item.date||loan.date||''))}</span><span class="recent-standard-label">${given?'Collected':'Repaid'}</span><strong class="recent-standard-amount">${money(item.amount)}</strong><button type="button" class="recent-more" aria-label="Show loan settlement details" aria-expanded="false" onclick="toggleRecentTransactionDetails(this)">⋯</button></div><div class="recent-standard-detail-panel" data-transaction-detail hidden><div class="recent-standard-detail"><span>Transaction</span><strong>${given?'Loan collection':'Loan repayment'}</strong></div><div class="recent-standard-detail"><span>Payment method</span><strong>${esc(item.method||loan.method||'Cash')}</strong></div><div class="recent-standard-detail"><span>Installment</span><strong>${esc((loan.installments||[]).findIndex(row=>row.id===item.installmentId)>=0?'Installment '+((loan.installments||[]).findIndex(row=>row.id===item.installmentId)+1):'General payment')}</strong></div>${item.note||loan.note?`<div class="recent-standard-detail"><span>Note</span><strong>${esc(item.note||loan.note)}</strong></div>`:''}<div class="recent-standard-footer">${paymentHistoryActionMarkup('loanSettlement',loan.id,index)}</div></div></article>`});
   });
  });
  events.sort((a,b)=>b.date.localeCompare(a.date)||b.sort-a.sort);
  return `<section class="loan-card loan-party-group"><details class="loan-details-disclosure"><summary class="loan-register-summary"><span class="loan-register-name">${esc(group.party)}</span><small class="loan-party-type">${group.given?'Loan given · To collect':'Loan taken · To repay'}</small><strong class="loan-outstanding-value">${money(group.total)}</strong><span class="loan-details-toggle-icon" aria-hidden="true">⋯</span></summary><div class="loan-details-content">${events.map(event=>event.html).join('')}</div></details></section>`;
 }).join(''):empty('No loans recorded yet.');
 $('loanList').querySelectorAll('[data-loan-settle]').forEach(button=>button.onclick=()=>openLoanSettlement(button.dataset.loanId));
 $('loanList').querySelectorAll('[data-loan-edit]').forEach(button=>button.onclick=()=>editLoan(button.dataset.loanId));
 $('loanList').querySelectorAll('[data-loan-delete]').forEach(button=>button.onclick=()=>deleteLoan(button.dataset.loanId));
}
function editLoan(id){
 const loan=db.loans.find(item=>item.id===id);if(!loan)return;
 editingLoanId=id;const hasSettlements=loanSettledAmount(loan)>0.000001;$('loanType').value=loan.type;$('loanType').disabled=hasSettlements;$('loanType').title=hasSettlements?'Loan type is locked after a repayment or collection.':'';$('loanParty').value=loan.party;$('loanAmount').value=Number(loan.amount||0);$('loanMethod').value=loan.method||'Cash';$('loanMethod').disabled=hasSettlements;$('loanMethod').title=hasSettlements?'Cash/Bank account is locked after a repayment or collection.':'';$('loanDate').value=loan.date||today();$('loanDueDate').value=loan.installments&&loan.installments.length?loan.installments[0].dueDate:loan.dueDate||'';$('loanInstallmentCount').value=loan.installments&&loan.installments.length?loan.installments.length:(loan.installmentCount||1);$('loanInstallmentFrequency').value=loan.installmentFrequency||'monthly';$('loanNote').value=loan.note||'';
 $('loanDueDateLabel').textContent='First installment date';$('loanFormTitle').textContent='Edit loan';$('loanSaveButton').textContent='Update loan';$('loanCancelEdit').hidden=false;$('loanForm').scrollIntoView({behavior:'smooth',block:'start'});
}
async function deleteLoan(id){
 const loan=db.loans.find(item=>item.id===id);if(!loan)return;
 if(!await window.dayQuestConfirm('Delete this loan and its collection / repayment history? The cash and bank balances will be recalculated.'))return;
 db.loans=db.loans.filter(item=>item.id!==id);if(editingLoanId===id)resetLoanForm();save();
}
function openLoanSettlement(id){
 const loan=db.loans.find(item=>item.id===id);if(!loan||loanOutstanding(loan)<=0.000001)return;
 settlingLoanId=id;const given=loan.type!=='taken',due=loanOutstanding(loan);
 $('loanSettlementTitle').textContent=given?'Collect loan':'Pay loan';
 $('loanSettlementBalance').textContent=`${loan.party} · Remaining ${money(due)}`;
 const openInstallments=(loan.installments||[]).filter(item=>loanInstallmentOutstanding(loan,item)>0.000001).sort((a,b)=>String(a.dueDate).localeCompare(String(b.dueDate)));
 $('loanSettlementInstallment').innerHTML='<option value="">General payment / collection</option>'+openInstallments.map(item=>'<option value="'+esc(item.id)+'">Installment '+((loan.installments||[]).indexOf(item)+1)+' · '+fmt(item.dueDate)+' · '+money(loanInstallmentOutstanding(loan,item))+'</option>').join('');
 $('loanSettlementInstallmentLabel').hidden=!openInstallments.length;
 $('loanSettlementInstallment').value=openInstallments[0]?.id||'';
 const cap=openInstallments.length?loanInstallmentOutstanding(loan,openInstallments[0]):due;
 $('loanSettlementAmount').value=cap.toFixed(2);$('loanSettlementAmount').max=cap.toFixed(2);$('loanSettlementDate').value=today();$('loanSettlementMethod').value='Cash';
 $('loanSettlementDateLabel').childNodes[0].textContent=given?'Collection date ':'Repayment date ';
 $('loanSettlementDialog').showModal();
}
$('loanSettlementCancel').onclick=()=>{$('loanSettlementDialog').close();settlingLoanId=null};
$('loanSettlementInstallment').onchange=()=>{
 const loan=db.loans.find(item=>item.id===settlingLoanId),installment=loan?.installments?.find(item=>item.id===$('loanSettlementInstallment').value);
 const cap=installment?loanInstallmentOutstanding(loan,installment):loan?loanOutstanding(loan):0;
 $('loanSettlementAmount').value=cap.toFixed(2);$('loanSettlementAmount').max=cap.toFixed(2);
};
$('loanSettlementForm').onsubmit=event=>{
 event.preventDefault();const loan=db.loans.find(item=>item.id===settlingLoanId);if(!loan)return;
 const amount=Number($('loanSettlementAmount').value),date=$('loanSettlementDate').value,method=$('loanSettlementMethod').value,installmentId=$('loanSettlementInstallment').value||null,installment=loan.installments?.find(item=>item.id===installmentId),limit=installment?loanInstallmentOutstanding(loan,installment):loanOutstanding(loan);
 if(!date||!Number.isFinite(amount)||amount<=0||amount>limit+0.000001||amount>loanOutstanding(loan)+0.000001){alert('Enter a valid amount up to '+money(limit)+' for this installment.');return}
 const paymentMethod=method==='Bank'?'Bank':'Cash';
 if(loan.type==='taken'){const balanceError=paymentBalanceError(paymentMethod,amount);if(balanceError){alert(balanceError);return}}
 loan.settlements.push({id:crypto.randomUUID(),amount,date,method:paymentMethod,installmentId,recordedAt:new Date().toISOString()});
 $('loanSettlementDialog').close();settlingLoanId=null;save();
};
$('loanType').addEventListener('change',()=>{$('loanDueDateLabel').textContent='First installment date'});
$('loanCancelEdit').onclick=resetLoanForm;
$('loanForm').onsubmit=event=>{
 event.preventDefault();const type=$('loanType').value==='taken'?'taken':'given',party=$('loanParty').value.trim(),amount=Number($('loanAmount').value),method=$('loanMethod').value==='Bank'?'Bank':'Cash',date=$('loanDate').value,firstDueDate=$('loanDueDate').value,installmentCount=Math.max(1,Math.min(120,Math.floor(Number($('loanInstallmentCount').value)||1))),installmentFrequency=$('loanInstallmentFrequency').value,note=$('loanNote').value.trim();
 if(!party||!date||!Number.isFinite(amount)||amount<=0){alert('Enter a person or bank name, loan date and a valid amount.');return}
 const existingLoan=editingLoanId?db.loans.find(item=>item.id===editingLoanId):null;
 if(existingLoan&&loanSettledAmount(existingLoan)>0.000001&&(type!==existingLoan.type||method!==(existingLoan.method==='Bank'?'Bank':'Cash'))){
  alert('Loan type and Cash/Bank account cannot be changed after a repayment or collection has been recorded.');
  $('loanType').value=existingLoan.type;$('loanMethod').value=existingLoan.method==='Bank'?'Bank':'Cash';return;
 }
 if(type==='given'){
  const previousBalanceEffect=existingLoan&&existingLoan.method===method?(existingLoan.type==='taken'?-Number(existingLoan.amount||0):Number(existingLoan.amount||0)):0;
  const balanceError=paymentBalanceError(method,amount,previousBalanceEffect);
  if(balanceError){alert(balanceError);return}
 }
 if(installmentCount>1&&!firstDueDate){alert('Choose the first installment date when you add more than one installment.');return}
 if(firstDueDate&&firstDueDate<date){alert('The first installment date cannot be earlier than the loan date.');return}
 const installments=buildLoanInstallmentSchedule(amount,installmentCount,firstDueDate,installmentFrequency);
 if(editingLoanId){
  const loan=db.loans.find(item=>item.id===editingLoanId);if(!loan)return;
  if(amount<loanSettledAmount(loan)){alert('Loan amount cannot be less than the amount already collected or repaid.');return}
  if(loanSettledAmount(loan)>0.000001&&((loan.installments?.[0]?.dueDate||'')!==firstDueDate||(loan.installments?.length||1)!==installmentCount||(loan.installmentFrequency||'monthly')!==installmentFrequency)){alert('This loan already has a payment or collection. Its installment dates and count cannot be changed.');return}
  if(loanSettledAmount(loan)>0.000001)installments.forEach((item,index)=>{if(loan.installments?.[index]?.id)item.id=loan.installments[index].id});
  Object.assign(loan,{type,party,amount,method,date,dueDate:installments.at(-1)?.dueDate||'',installmentCount,installmentFrequency,installments:installments.length?installments:(loan.installments||[]),note});
 }else db.loans.unshift({id:crypto.randomUUID(),type,party,amount,method,date,dueDate:installments.at(-1)?.dueDate||'',installmentCount,installmentFrequency,installments,note,settlements:[],recordedAt:new Date().toISOString()});
 resetLoanForm();save();
};
function revealPurchaseBillActions(card,focusFirst=false){
 if(!card)return;
 document.querySelectorAll('[data-purchase-bill-card].purchase-bill-actions-visible').forEach(openCard=>{if(openCard!==card)hidePurchaseBillActions(openCard)});
 const actions=card.querySelector('[data-bill-actions]'),row=card.querySelector('[data-bill-summary]'),toggle=card.querySelector('[data-bill-actions-toggle]');
 if(!actions||!row)return;
 actions.hidden=false;card.classList.add('purchase-bill-actions-visible');row.setAttribute('aria-expanded','true');toggle?.setAttribute('aria-expanded','true');
 if(focusFirst)actions.querySelector('button')?.focus({preventScroll:true});
}
function hidePurchaseBillActions(card){
 if(!card)return;
 const actions=card.querySelector('[data-bill-actions]'),row=card.querySelector('[data-bill-summary]'),detail=card.querySelector('[data-bill-detail]'),toggle=card.querySelector('[data-bill-actions-toggle]');
 if(actions)actions.hidden=true;if(detail)detail.hidden=true;
 card.classList.remove('purchase-bill-actions-visible');row?.setAttribute('aria-expanded','false');toggle?.setAttribute('aria-expanded','false');
 const view=card.querySelector('[data-bill-detail-toggle]');if(view)view.textContent='View details';
}
const purchaseBillListElement=$('purchaseBillList');
purchaseBillListElement?.addEventListener('click',event=>{
 const toggle=event.target.closest('[data-bill-actions-toggle]'),row=event.target.closest('[data-bill-summary]');
 if(!toggle&&!row)return;
 if(event.target.closest('[data-bill-actions]'))return;
 const card=(toggle||row).closest('[data-purchase-bill-card]');if(!card)return;
 event.preventDefault();
 const actions=card.querySelector('[data-bill-actions]');
 if(actions?.hidden)revealPurchaseBillActions(card);else hidePurchaseBillActions(card);
});
purchaseBillListElement?.addEventListener('contextmenu',event=>{
 const card=event.target.closest('[data-purchase-bill-card]');if(!card)return;
 event.preventDefault();revealPurchaseBillActions(card);
});
purchaseBillListElement?.addEventListener('keydown',event=>{
 const row=event.target.closest('[data-bill-summary]');if(!row||event.target.closest('button'))return;
 if(['Enter',' ','ContextMenu'].includes(event.key)||(event.shiftKey&&event.key==='F10')){
  event.preventDefault();const card=row.closest('[data-purchase-bill-card]');
  const actions=card?.querySelector('[data-bill-actions]');
  if(actions?.hidden)revealPurchaseBillActions(card,true);else hidePurchaseBillActions(card);
 }
});
document.addEventListener('click',event=>{
 const current=event.target.closest('[data-purchase-bill-card]');
 document.querySelectorAll('[data-purchase-bill-card].purchase-bill-actions-visible').forEach(card=>{if(card!==current)hidePurchaseBillActions(card)});
});
function openSupplierAccount(name){
 setTab('supplierAccounts');
 activeSupplierName=name;$('supplierAccountPanel').hidden=false;$('supplierAccountTitle').textContent=name;$('supplierAccountSubtitle').textContent='Supplier / creditor ledger';
 const bills=db.purchaseBills.filter(b=>b.supplier===name).slice().sort((a,b)=>b.date.localeCompare(a.date)),billed=bills.reduce((t,b)=>t+billTotal(b),0),due=supplierCombinedOutstandingAt(name,today()),allocations=supplierBillBalances(name);
 $('supplierBilledTotal').textContent=money(billed);$('supplierDueTotal').textContent=money(due);$('paySupplierBtn').hidden=due<=0.000001;
 $('supplierAccountBills').innerHTML=bills.length?allocations.slice().reverse().map(({bill,credit,paid,remaining})=>`<article class="supplier-bill"><div class="supplier-bill-head"><div><strong>${fmt(bill.date)}${bill.billNo?` · Bill #${esc(bill.billNo)}`:''}</strong><small>${esc(bill.supplier)} · ${esc(bill.category||'Uncategorised')}</small></div><strong>${money(billTotal(bill))}</strong></div><div class="supplier-product-table"><div class="supplier-product-head"><span>Product</span><span>Qty</span><span>Rate</span><span>Amount</span></div>${(bill.lines||[]).map(l=>`<div class="supplier-product-row"><span><strong>${esc(l.product)}</strong><small>${esc(l.productType||'Other')}${l.spec?` · ${esc(l.spec)}`:''}</small></span><span>${numberText(l.quantity)} ${esc(l.unit)}</span><span>${money(l.rate)}</span><strong>${money(purchaseLineCost(bill,l))}</strong></div>`).join('')}</div><div class="supplier-bill-foot"><span>Cash ${money(bill.cashPaid)} · Bank ${money(bill.bankPaid)} · Transit ${money(bill.transitCost)} · Discount ${money(bill.discount)} · Credit ${money(credit)}</span><strong>Credit remaining ${money(remaining)}</strong></div>${bill.note?`<p class="item-sub">${esc(bill.note)}</p>`:''}</article>`).join(''):empty('No bills for this supplier.');
 const payments=[
  ...db.supplierPayments.map((p,index)=>({...p,_historyIndex:index,_historyKind:'supplierPayment',_historyParent:''})).filter(p=>p.supplier===name),
  ...(db.profile?.openingCreditors||[]).filter(item=>accountPartyKey(item.party||item.name)===accountPartyKey(name)).flatMap(item=>(item.settlements||[]).map((p,index)=>({...p,_historyIndex:index,_historyKind:'openingCreditor',_historyParent:item.id})))
 ].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(b.recordedAt||'').localeCompare(String(a.recordedAt||'')));
 $('supplierAccountPayments').innerHTML=payments.length?payments.map(p=>`<div class="breakrow"><span>${fmt(p.date)} · ${esc(p.method||'Cash')} paid ${money(p.amount)} · Discount ${money(p.discount||0)}${p.note?` · ${esc(p.note)}`:''}</span><strong>${money(Number(p.amount||0)+Number(p.discount||0))} settled</strong>${paymentHistoryActionMarkup(p._historyKind,p._historyParent,p._historyIndex)}</div>`).join(''):empty('No supplier payments recorded yet.');
 $('supplierAccountPanel').scrollIntoView({behavior:'smooth',block:'start'});
}
$('closeSupplierAccount').onclick=()=>{$('supplierAccountPanel').hidden=true;activeSupplierName=null;$('supplierPaymentForm').hidden=true};
$('paySupplierBtn').onclick=()=>{
 if(!activeSupplierName)return;
 openSupplierRepayAction(activeSupplierName);
};
$('cancelSupplierPayment').onclick=()=>{payingSupplierName=null;$('supplierPaymentForm').reset();$('supplierPaymentForm').hidden=true};
function updateSupplierPaymentPreview(){
 const paid=Math.max(0,Number($('supplierPaymentAmount')?.value||0)),discount=Math.max(0,Number($('supplierPaymentDiscount')?.value||0));
 if($('supplierPaymentSettlementTotal'))$('supplierPaymentSettlementTotal').textContent=money(paid+discount);
}
$('supplierPaymentAmount').addEventListener('input',updateSupplierPaymentPreview);
$('supplierPaymentDiscount').addEventListener('input',updateSupplierPaymentPreview);
$('supplierPaymentForm').onsubmit=e=>{
 e.preventDefault();if(!payingSupplierName)return;
 const amount=Number($('supplierPaymentAmount').value||0),discount=Number($('supplierPaymentDiscount').value||0),settlement=amount+discount,due=supplierOutstanding(payingSupplierName);
 if(!Number.isFinite(amount)||!Number.isFinite(discount)||amount<0||discount<0||settlement<=0||settlement>due+0.000001){alert(`Enter a cash/bank payment and/or discount greater than 0. Their combined value cannot exceed ${money(due)}.`);return}
 const method=$('supplierPaymentMethod').value==='Bank'?'Bank':'Cash',balanceError=paymentBalanceError(method,amount);
 if(balanceError){alert(balanceError);return}
 db.supplierPayments.push({id:crypto.randomUUID(),supplier:payingSupplierName,amount,discount,date:$('supplierPaymentDate').value,method,note:$('supplierPaymentNote').value.trim(),recordedAt:new Date().toISOString()});
 payingSupplierName=null;$('supplierPaymentForm').reset();$('supplierPaymentForm').hidden=true;save();if(activeSupplierName)openSupplierAccount(activeSupplierName);
};

function renderProductPurchaseReport(from=$('productReportFromDate')?.value||'',to=$('productReportToDate')?.value||''){

 const typeReport=$('productTypePurchaseReport');
 const productReport=$('productPurchaseReport');
 if(!from||!to){
  const message=empty('Choose both a From date and a To date to view purchase costs.');
  if(typeReport)typeReport.innerHTML=message;
  if(productReport)productReport.innerHTML=message;
  return;
 }
 if(from>to){
  const message=empty('Invalid date range: the From date must be on or before the To date.');
  if(typeReport)typeReport.innerHTML=message;
  if(productReport)productReport.innerHTML=message;
  return;
 }
 const periodBills=db.purchaseBills.filter(b=>String(b.date||'')>=from&&String(b.date||'')<=to);
 const rangeLabel=`${fmt(from)} – ${fmt(to)}`;
 const typeTotals=new Map();let typeGrandTotal=0;
 periodBills.forEach(b=>(b.lines||[]).forEach(l=>{
  const type=String(productMasterDefaults(l.product)?.productType||l.productType||'Other').trim()||'Other';
  const key=type.toLocaleLowerCase();
  const amount=purchaseLineCost(b,l);
  let row=typeTotals.get(key);
  if(!row){row={type,amount:0,products:new Set(),bills:new Set(),lines:0};typeTotals.set(key,row)}
  row.amount+=amount;row.lines++;row.bills.add(b.id);if(String(l.product||'').trim())row.products.add(String(l.product).trim());typeGrandTotal+=amount;
 }));
 const typeRows=[...typeTotals.values()].sort((a,b)=>b.amount-a.amount||a.type.localeCompare(b.type)).map(row=>{
  const share=typeGrandTotal>0?row.amount/typeGrandTotal*100:0;
  return `<article class="product-report-row"><div class="product-report-title"><strong>${esc(row.type)}</strong><strong>${money(row.amount)}</strong></div><div class="product-report-grid"><span>Different products<strong>${row.products.size}</strong></span><span>Purchase lines<strong>${row.lines}</strong></span><span>Purchase bills<strong>${row.bills.size}</strong></span><span>Share of purchase cost<strong>${share.toFixed(1)}%</strong></span></div></article>`;
 }).join('');
 $('productTypePurchaseReport').innerHTML=`<div class="product-report-summary"><div><span>Product purchase cost · ${esc(rangeLabel)}</span><strong>${money(typeGrandTotal)}</strong></div><div><span>Product types purchased</span><strong>${typeTotals.size}</strong></div></div>${typeRows||empty(`No product purchases found from ${esc(fmt(from))} to ${esc(fmt(to))}.`)}`;
 const catalog=productCatalog();let grandTotal=0,productCount=0;
 const rows=catalog.map(p=>{
  let boughtNorm=0,boughtSpend=0,billIds=new Set(),lineCount=0;
  periodBills.forEach(b=>(b.lines||[]).forEach(l=>{
   if(productKey(l.product,l.spec,l.unit)===p.key){
    const info=unitInfo(l.unit);
    boughtNorm+=Number(l.quantity||0)*info.factor;
    boughtSpend+=purchaseLineCost(b,l);
    billIds.add(b.id);lineCount++;
   }
  }));
  if(!boughtNorm&&!boughtSpend)return '';
  productCount++;grandTotal+=boughtSpend;
  const qty=boughtNorm/unitInfo(p.unit).factor;
  const avgRate=qty>0?boughtSpend/qty:0;
  const fmtQty=`${numberText(qty)} ${esc(p.unit)}`;
  return `<article class="product-report-row"><div class="product-report-title"><strong>${esc(p.product)}${p.spec?` · ${esc(p.spec)}`:''}</strong><strong>${money(boughtSpend)}</strong></div><div class="product-report-grid"><span>Quantity bought<strong>${fmtQty}</strong></span><span>Total product cost<strong>${money(boughtSpend)}</strong></span><span>Average purchase rate<strong>${money(avgRate)} / ${esc(p.unit)}</strong></span><span>Purchase bills<strong>${billIds.size} (${lineCount} lines)</strong></span></div></article>`;
 }).filter(Boolean).join('');
 $('productPurchaseReport').innerHTML=`<div class="product-report-summary"><div><span>Purchase cost · ${esc(rangeLabel)}</span><strong>${money(grandTotal)}</strong></div><div><span>Products purchased</span><strong>${productCount}</strong></div></div>${rows||empty(`No product purchases found from ${esc(fmt(from))} to ${esc(fmt(to))}.`)}`;
}
function editPurchaseBill(id){
 if(db.settings.allowPurchaseBillEdits===false){setTab('settings');const hint=$('purchaseEditHint');if(hint){hint.textContent='Enable “Allow editing saved purchase bills” in Settings before editing this bill.';hint.hidden=false}return}
 const b=db.purchaseBills.find(x=>x.id===id);if(!b)return;
 setTab('purchaseBills');
 editingPurchaseBillId=id;purchaseBillOriginalDate=String(b.date||'');ensureOption($('purchaseSupplier'),b.supplier);$('purchaseSupplier').value=b.supplier;
 fillChoices();
 refreshPurchaseBazarListChoices(b.bazarListId||'');
 if($('purchaseBazarList')){$('purchaseBazarList').value=b.bazarListId||'';$('purchaseBazarList').dataset.loadedListId=b.bazarListId||'';$('purchaseBazarList').disabled=true}if($('purchaseBazarDropdownToggle')){$('purchaseBazarDropdownToggle').disabled=true;$('purchaseBazarDropdownToggle').setAttribute('aria-expanded','false')}if($('purchaseBazarListMenu'))$('purchaseBazarListMenu').hidden=true;if($('bazarPurchasePicker'))$('bazarPurchasePicker').hidden=true
 if($('purchaseBazarSourceHint')){$('purchaseBazarSourceHint').hidden=!b.bazarListId;if(b.bazarListId){const source=db.bazarLists.find(list=>String(list.id)===String(b.bazarListId));$('purchaseBazarSourceHint').textContent='This bill is linked to '+(source?.name||'a Bazar List')+'. Its purchased quantity is recalculated when you update the bill.'}}
 $('purchaseBillNo').value=b.billNo||'';$('purchaseAmountMode').value='rate';$('purchaseDate').value=b.date||today();if($('purchaseGeneralBudget'))$('purchaseGeneralBudget').value=b.generalBudgetId||'';$('purchaseCashPaid').value=Number(b.cashPaid||0);$('purchaseBankPaid').value=Number(b.bankPaid||0);$('purchaseTransitCost').value=Number(b.transitCost||0);$('purchaseTransitPaidFrom').value=b.transitPaidFrom==='Bank'?'Bank':'Cash';$('purchaseDiscount').value=Number(b.discount||0);$('purchaseNote').value=b.note||'';
 purchaseLines=(b.lines||[]).map(l=>({lineId:l.id||null,product:l.product||'',category:l.category||b.category||db.purchaseCategories[0]||'Staples',productType:l.productType||'Other',spec:l.spec||'',quantity:Number(l.quantity||0),unit:l.unit||'pcs',rate:Number(l.rate||0),amount:Number(l.amount??(Number(l.quantity||0)*Number(l.rate||0))),amountMode:'rate',calcError:'',amountPending:false,costType:l.costType||'unassigned',costMember:l.costMember||'',costMembers:assignedMembers(l),bazarListId:l.bazarListId||b.bazarListId||'',bazarItemId:l.bazarItemId||''}));
 purchaseLines.forEach(l=>{if(!db.units.includes(l.unit))db.units.push(l.unit)});if($('purchaseEditHint'))$('purchaseEditHint').hidden=true;renderPurchaseLines();$('purchaseBillSubmit').textContent='Update recent bill';$('cancelPurchaseEdit').hidden=false;$('purchaseBillForm').scrollIntoView({behavior:'smooth',block:'start'});
}
$('cancelPurchaseEdit').onclick=resetPurchaseForm;
async function deletePurchaseBill(id){const b=db.purchaseBills.find(x=>x.id===id);if(!b)return;if(db.supplierPayments.some(p=>p.supplier===b.supplier)){alert('This supplier has payment history. Keep the bill to preserve the supplier ledger.');return}if(db.consumptions.some(c=>c.billId===id)){alert('This bill has stock usage records. It cannot be deleted because that would break the inventory history.');return}if(await window.dayQuestConfirm('Delete this purchase bill?')){db.purchaseBills=db.purchaseBills.filter(x=>x.id!==id);if(b.bazarListId)syncBazarListPurchaseProgress(b.bazarListId);save()}}

function resetExpenseForm(){
 editingExpenseId=null;$('expenseForm').reset();$('expenseDate').value=today();$('expenseDueDate').value='';$('expenseDueDate').disabled=true;$('quantity').value=1;$('rate').value='0';$('expenseAmount').value='';$('paymentType').value='Cash';$('expenseMoreDetails').open=false;applyExpenseFormLayout();
 $('dueFields').hidden=true;$('duePaidFromField').hidden=true;$('duePerson').required=false;$('expenseFormTitle').textContent='Add expense';
 $('expenseSubmitBtn').textContent='Save expense';$('cancelExpenseEdit').hidden=true;$('expenseEditHint').hidden=true;
 fillChoices();renderExpenseMemberOptions([]);calcTotal();
}
function ensureOption(select,value){
 if(value==null||value==='')return;
 const found=[...select.options].some(o=>o.value===String(value));
 if(!found){const option=document.createElement('option');option.value=String(value);option.textContent=String(value);select.appendChild(option)}
}
function editExpense(id){
 const x=db.expenses.find(item=>item.id===id);if(!x)return;
 setTab('expenseEntries');
 editingExpenseId=id;
 if(x.name)registerExpenseName(x.name);
 if(x.unit&&!db.units.includes(x.unit))db.units.push(x.unit);
 fillChoices();
 renderExpenseMemberOptions(assignedMembers(x));
 ensureOption($('category'),x.category||'Other');
 ensureOption($('unitName'),x.unit||'times');
 $('expenseName').value=x.name||db.expenseNames[0];$('paymentType').value=x.paymentType||'Cash';if($('expenseGeneralBudget'))$('expenseGeneralBudget').value=x.generalBudgetId||'';
 $('dueDirection').value=x.dueDirection||'i_owe';$('duePerson').value=x.duePerson||'';$('expenseDueDate').value=x.dueDate||'';$('duePaidFrom').value=x.duePaidFrom||'Cash';
 updateExpenseDueFields();
 const quantity=Number(x.quantity)>0?Number(x.quantity):1;
 $('quantity').value=quantity;$('unitName').value=x.unit||'times';
 $('rate').value=x.rate!=null?Number(x.rate):(Number(x.amount||0)/quantity);
 $('expenseAmount').value=Number(x.amount??(quantity*Number($('rate').value||0))).toFixed(2);
 $('expenseMoreDetails').open=true;
 $('category').value=x.category||'Other';$('expenseDate').value=x.date||today();$('note').value=x.note||'';
 $('expenseFormTitle').textContent='Edit expense';$('expenseSubmitBtn').textContent='Update expense';
 $('cancelExpenseEdit').hidden=false;$('expenseEditHint').hidden=false;calcTotal();
 $('expenseForm').scrollIntoView({behavior:'smooth',block:'start'});
}
$('cancelExpenseEdit').onclick=resetExpenseForm;
$('expenseForm').onsubmit=e=>{
 e.preventDefault();
 const layout=expenseFormLayoutVisibility();
 const existingExpense=editingExpenseId?db.expenses.find(item=>item.id===editingExpenseId):null;
 let quantity=layout.quantity?Number($('quantity').value):(Number(existingExpense?.quantity)>0?Number(existingExpense.quantity):1);
 let amount=Number($('expenseAmount').value);
 let rate=layout.rate?Number($('rate').value):(quantity>0?amount/quantity:0);
 let unit=layout.unit?$('unitName').value:(existingExpense?.unit||'times');
 const name=resolveExpenseName($('expenseName').value),paymentType=$('paymentType').value;
 if(!name){alert('Enter an expense name.');$('expenseName').focus();return}
 if(layout.rate)amount=Number((quantity*rate).toFixed(2));
 if(!(quantity>0)||!(rate>=0)||!(amount>0)||!Number.isFinite(quantity)||!Number.isFinite(rate)||!Number.isFinite(amount)){
  alert('Enter a valid amount.');$('expenseAmount').focus();return;
 }
 if(paymentType==='Due'&&!$('duePerson').value.trim()){alert('Enter the person name for this due.');$('duePerson').focus();return}
 const outgoingMethod=paymentType==='Due'?($('dueDirection').value==='owed_to_me'?$('duePaidFrom').value:''):paymentType;
 const previousOutgoingMethod=existingExpense?(existingExpense.paymentType==='Due'?(existingExpense.dueDirection==='owed_to_me'?existingExpense.duePaidFrom:''):existingExpense.paymentType):'';
 const balanceError=outgoingMethod?paymentBalanceError(outgoingMethod,amount,previousOutgoingMethod===outgoingMethod?Number(existingExpense?.amount||0):0):'';
 if(balanceError){alert(balanceError);return}
 const costMembers=layout.costOwner?selectedExpenseMembers():(existingExpense?assignedMembers(existingExpense):[]);
 const category=layout.category?$('category').value:(existingExpense?.category||'Other');
 const date=layout.date?$('expenseDate').value:(existingExpense?.date||today());
 const values={amount,name,quantity,unit,rate,paymentType,generalBudgetId:layout.generalBudget?($('expenseGeneralBudget')?.value||''):(existingExpense?.generalBudgetId||''),costType:layout.costOwner?(costMembers.length?'members':'unassigned'):(existingExpense?.costType||'unassigned'),costMember:costMembers.length===1?costMembers[0]:'',costMembers,dueDirection:paymentType==='Due'?$('dueDirection').value:null,duePerson:paymentType==='Due'?$('duePerson').value.trim():null,dueDate:paymentType==='Due'?$('expenseDueDate').value||null:null,duePaidFrom:paymentType==='Due'&&$('dueDirection').value==='owed_to_me'?$('duePaidFrom').value:null,category,date,note:layout.note?$('note').value.trim():(existingExpense?.note||'')};
 if(editingExpenseId){
  const existing=db.expenses.find(x=>x.id===editingExpenseId);
  if(existing){
   const settled=expenseSettledAmount(existing);
   if(settled>0&&(paymentType!=='Due'||amount<settled||$('dueDirection').value!==existing.dueDirection)){
    alert('This due already has payments or collections. Keep the Due type and direction, and set the amount to at least the amount already settled.');return;
   }
   registerExpenseName(name);
   Object.assign(existing,values);
  }
 }else{registerExpenseName(name);db.expenses.unshift({id:crypto.randomUUID(),...values,recordedAt:new Date().toISOString()});}
 resetExpenseForm();save();
};
function quickSelectedMembers(){return [...($('quickActionMembers')?.querySelectorAll('input[type=checkbox]:checked')||[])].map(input=>input.value)}
function renderQuickMemberOptions(selectedNames=[]){
 const list=$('quickActionMembers');if(!list)return;
 const selected=new Set(uniquePeople(selectedNames).map(n=>n.toLocaleLowerCase()));
 const names=assignablePeople();
 list.innerHTML=names.map(name=>`<label class="member-check"><input type="checkbox" value="${esc(name)}" ${selected.has(name.toLocaleLowerCase())?'checked':''}><span>${esc(name)}${db.guestPeople.some(n=>n.toLocaleLowerCase()===name.toLocaleLowerCase())?' · Guest':''}</span></label>`).join('')||'<span class="muted">Add family members in Profile or guest names below.</span>';
}
function fillQuickActionOptions(selectedType='',selectedPerson=''){
 const type=$('quickActionIncomeType'),person=$('quickActionIncomeBy');
 if(type){type.innerHTML=db.incomeHeads.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('');if(db.incomeHeads.includes(selectedType))type.value=selectedType}
 if(person){person.innerHTML=db.incomePeople.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('');if(db.incomePeople.includes(selectedPerson))person.value=selectedPerson;else if(db.incomePeople.includes(db.profile.name))person.value=db.profile.name}
}
function updateQuickActionTypeFields(){const isIncome=$('quickActionType').value==='income';$('quickExpenseConfig').hidden=isIncome;$('quickIncomeConfig').hidden=!isIncome;}
function resetQuickActionForm(){
 editingQuickActionId=null;$('quickActionForm').reset();$('quickActionId').value='';$('quickActionType').value='expense';$('quickActionPayment').value='Cash';$('quickActionFormTitle').textContent='Create quick button';$('quickActionSave').textContent='＋ Create button';$('quickActionCancel').hidden=true;updateQuickActionTypeFields();fillQuickActionOptions();renderQuickMemberOptions([]);
}
function editQuickAction(id){
 const action=db.quickActions.find(x=>x.id===id);if(!action)return;
 setTab('settings');const setup=$('quickActionSettings');if(setup)setup.open=true;
 editingQuickActionId=id;$('quickActionId').value=id;$('quickActionName').value=action.name||'';$('quickActionType').value=action.type||'expense';$('quickActionRate').value=Number(action.rate||0);$('quickActionPayment').value=action.paymentType||'Cash';$('quickActionCategory').value=action.category||'Other';
 fillQuickActionOptions(action.incomeType||'',action.incomeBy||'');renderQuickMemberOptions(action.costMembers||[]);updateQuickActionTypeFields();$('quickActionFormTitle').textContent='Edit quick button';$('quickActionSave').textContent='Save changes';$('quickActionCancel').hidden=false;$('quickActionForm').scrollIntoView({behavior:'smooth',block:'start'});
}
function quickActionTransactions(action){
 const id=String(action?.id||'');if(!id)return [];
 return [
  ...db.expenses.filter(item=>String(item.quickActionId||'')===id).map(item=>({item,list:db.expenses,kind:'expense'})),
  ...db.incomes.filter(item=>String(item.quickActionId||'')===id).map(item=>({item,list:db.incomes,kind:'income'}))
 ];
}
function quickActionStats(action){
 const rows=quickActionTransactions(action),day=today(),todayRows=rows.filter(row=>String(row.item.date||'')===day);
 const units=row=>Math.max(0,Math.floor(Number(row.item.quantity)||1));
 const amount=row=>Number(row.item.amount)||0;
 return {
  totalCount:rows.reduce((total,row)=>total+units(row),0),
  dayCount:todayRows.reduce((total,row)=>total+units(row),0),
  totalCost:rows.reduce((total,row)=>total+amount(row),0),
  dayCost:todayRows.reduce((total,row)=>total+amount(row),0)
 };
}
function updateQuickActionModeButton(){
 const subtract=quickActionMode==='minus';
 ['quickActionModeToggle','overviewQuickActionModeToggle'].forEach(id=>{
  const button=$(id);if(!button)return;
  button.textContent=subtract?'− Minus':'＋ Add';
  button.classList.toggle('minus-mode',subtract);button.classList.toggle('add-mode',!subtract);
  button.setAttribute('aria-pressed',String(subtract));
  button.setAttribute('aria-label',`Current quick button mode: ${subtract?'Minus':'Add'}. Click to switch mode.`);
 });
}
function updateOverviewQuickTapButton(){
 const button=$('overviewQuickActionTapToggle');if(!button)return;
 const enabled=db.settings?.overviewQuickActionsEnabled!==false;
 button.textContent=enabled?'ON':'OFF';
 button.classList.toggle('is-on',enabled);
 button.classList.toggle('is-off',!enabled);
 button.setAttribute('aria-pressed',String(enabled));
 button.setAttribute('aria-label',`Overview Quick Expenses tap is ${enabled?'ON':'OFF'}. Click to switch.`);
}
function vibrateQuickButton(){
 if(db.settings?.quickButtonVibration===false||typeof navigator==='undefined')return false;
 // The Vibration API is supported by many Android browsers, but not iOS Safari.
 if(typeof navigator.vibrate!=='function')return false;
 try{
  navigator.vibrate(0);
  return navigator.vibrate([45,30,45])!==false;
 }catch(error){return false}
}
function bindQuickButtonHaptics(container){
 if(!container||container.dataset.hapticsBound==='true')return;
 container.dataset.hapticsBound='true';
 container.addEventListener('pointerdown',event=>{
  if(event.pointerType==='mouse')return;
  const tile=event.target.closest('[data-quick-activate],[data-quick-supplier],[data-quest-advance]');
  if(!tile||tile.disabled)return;
  if(container.id==='overviewQuickActionList'&&db.settings?.overviewQuickActionsEnabled===false)return;
  if(container.id==='overviewQuickSupplierList'&&db.settings?.overviewQuickSuppliersEnabled===false)return;
  vibrateQuickButton();
 },{passive:true});
}
function renderQuickActions(){
 const list=$('quickActionList'),overview=$('overviewQuickActionList');
 if($('quickActionCount'))$('quickActionCount').textContent=`${db.quickActions.length} button${db.quickActions.length===1?'':'s'}`;
 updateQuickActionModeButton();
 updateOverviewQuickTapButton();
 const makeHtml=(isOverview=false)=>db.quickActions.length?db.quickActions.map(action=>{
  const stats=quickActionStats(action),tapDisabled=isOverview&&db.settings?.overviewQuickActionsEnabled===false;
  const disabled=(quickActionMode==='minus'&&stats.dayCount<1)||tapDisabled;
  const kind=action.type==='income'?'Income':'Expense';
  const aria=`${action.name}, ${kind}. Total count ${numberText(stats.totalCount)}, today count ${numberText(stats.dayCount)}, total cost ${numberText(stats.totalCost)}, today's cost ${numberText(stats.dayCost)}. ${tapDisabled?'Overview quick tap is OFF':quickActionMode==='minus'?'Click to subtract one of today’s entries':'Click to add one'}.`;
  return `<button type="button" class="quick-action-card ${quickActionMode==='minus'?'quick-action-minus':''}" data-quick-activate="${esc(action.id)}" aria-label="${esc(aria)}" ${disabled?'disabled':''}>
   <span class="quick-action-button-title">${esc(action.name)}</span>
   <span class="quick-action-button-stats">
    <span>T: <strong>${numberText(stats.totalCount)}</strong></span>
    <span>Day: <strong>${numberText(stats.dayCount)}</strong></span>
    <span>TC: <strong>${numberText(stats.totalCost)}</strong></span>
    <span>DC: <strong>${numberText(stats.dayCost)}</strong></span>
   </span>
   <span class="quick-action-button-kind">${kind}</span>
  </button>`;
 }).join(''):[1,2].map(n=>`<button type="button" class="quick-action-card quick-demo-card" data-quick-demo="${n}"><span class="quick-action-button-title">Expense Demo ${n}</span><span class="quick-action-button-kind">Tap to customize</span></button>`).join('');
 if(list)list.innerHTML=makeHtml(false);
 if(overview){overview.innerHTML=makeHtml(true);overview.dataset.overviewButtonGroup="quickActions";[...overview.children].forEach((node,index)=>node.dataset.overviewButton=node.dataset.quickActivate||`demo-${node.dataset.quickDemo||index}`);applyOverviewButtonOrder(overview);}
 [list,overview].forEach(container=>container?.querySelectorAll('[data-quick-demo]').forEach(button=>button.onclick=()=>{openQuickExpenseSetup();$('quickActionName').value=`Expense Demo ${button.dataset.quickDemo}`;$('quickActionRate').focus()}));
}

function updateOverviewQuickSupplierTapButton(){
 const button=$('overviewQuickSupplierTapToggle');if(!button)return;
 const enabled=db.settings?.overviewQuickSuppliersEnabled!==false;
 button.textContent=enabled?'ON':'OFF';
 button.classList.toggle('is-on',enabled);
 button.classList.toggle('is-off',!enabled);
 button.setAttribute('aria-pressed',String(enabled));
 button.setAttribute('aria-label',`Overview Quick Suppliers tap is ${enabled?'ON':'OFF'}. Click to switch.`);
}
function renderQuickSuppliers(){
 const panel=$('overviewQuickSuppliersPanel'),list=$('overviewQuickSupplierList');if(!panel||!list)return;
 const names=db.suppliers.filter(name=>db.quickSuppliers.includes(name));
 const tapDisabled=db.settings?.overviewQuickSuppliersEnabled===false;
 updateOverviewQuickSupplierTapButton();
 panel.hidden=false;
 list.dataset.overviewButtonGroup='quickSuppliers';list.innerHTML=names.length?names.map(name=>{
  const bills=db.purchaseBills.filter(b=>b.supplier===name);
  const totalPurchase=bills.reduce((total,bill)=>total+billTotal(bill),0);
  const totalDue=supplierOutstanding(name);
  const paidOnBills=bills.reduce((total,bill)=>total+Number(bill.cashPaid||0)+Number(bill.bankPaid||0),0);
  const laterPayments=db.supplierPayments.filter(payment=>payment.supplier===name).reduce((total,payment)=>total+Number(payment.amount||0),0);
  const paid=paidOnBills+laterPayments;
  const aria=`${name}. Total purchase ${money(totalPurchase)}, total due ${money(totalDue)}, paid ${money(paid)}. ${tapDisabled?'Overview Quick Suppliers is OFF':'Open a new purchase form for this supplier.'}`;
  return `<button type="button" class="quick-action-card quick-supplier-card" data-quick-supplier="${esc(name)}" aria-label="${esc(aria)}" ${tapDisabled?'disabled':''}>
   <span class="quick-action-button-title">${esc(name)}</span>
   <span class="quick-action-button-stats">
    <span>TP: <strong>${money(totalPurchase)}</strong></span>
    <span>TD: <strong>${money(totalDue)}</strong></span>
    <span>P: <strong>${money(paid)}</strong></span>
   </span>
  </button>`;
 }).join(''):[1,2].map(n=>`<button type="button" class="quick-action-card quick-supplier-card quick-demo-card" data-supplier-demo="${n}"><span class="quick-action-button-title">Supplier Demo ${n}</span><span class="quick-action-button-kind">Tap to customize</span></button>`).join('');
 [...list.children].forEach((node,index)=>node.dataset.overviewButton=node.dataset.quickSupplier||`demo-${node.dataset.supplierDemo||index}`);applyOverviewButtonOrder(list);
 list.querySelectorAll('[data-quick-supplier]').forEach(button=>button.onclick=()=>{if(db.settings?.overviewQuickSuppliersEnabled===false)return;openQuickSupplierPurchase(button.dataset.quickSupplier)});
 list.querySelectorAll('[data-supplier-demo]').forEach(button=>button.onclick=()=>{setTab('supplierEntry');$('supplierEntryForm').scrollIntoView({behavior:'smooth',block:'start'});$('supplierEntryCompany')?.focus()});
}
async function openQuickSupplierPurchase(name){
 const supplier=String(name||'').trim();if(!supplier||!db.suppliers.includes(supplier))return;
 if(editingPurchaseBillId&&!await window.dayQuestConfirm('Discard the current purchase bill edit and start a new bill?'))return;
 setTab('purchaseBills');
 resetPurchaseForm();
 $('purchaseSupplier').value=supplier;
 $('purchaseBillForm').scrollIntoView({behavior:'smooth',block:'start'});
 $('purchaseSupplier').focus({preventScroll:true});
}

function resetSupplierEntryForm(){
 $('supplierEntryForm').reset();$('supplierEntryOriginalName').value='';$('supplierEntryQuick').checked=false;
 $('supplierEntryFormTitle').textContent='Add supplier';$('supplierEntrySave').textContent='Save supplier';
 $('supplierEntryCancel').hidden=true;
}
function renderSupplierEntryList(){
 const list=$('supplierEntryList');if(!list)return;
 const names=db.suppliers.slice().sort((a,b)=>a.localeCompare(b));
 if($('supplierEntryCount'))$('supplierEntryCount').textContent=`${names.length} supplier${names.length===1?'':'s'}`;
 list.innerHTML=names.length?names.map(name=>{
  const detail=db.supplierDetails[name]||{};
  return `<article class="supplier-entry-row"><div class="supplier-entry-info"><strong>${esc(name)}</strong><span><b>Owner:</b> ${esc(detail.ownerName||'Not entered')}</span><span><b>Address:</b> ${esc(detail.address||'Not entered')}</span><span><b>Quick button:</b> ${db.quickSuppliers.includes(name)?'Q enabled':'Q disabled'}</span></div><button type="button" class="edit-btn" data-edit-supplier-entry="${esc(name)}">Edit details</button></article>`;
 }).join(''):empty('No suppliers saved yet. Add a supplier company above.');
 list.querySelectorAll('[data-edit-supplier-entry]').forEach(button=>button.onclick=()=>editSupplierEntry(button.dataset.editSupplierEntry));
}
function editSupplierEntry(name){
 const company=String(name||'').trim();if(!db.suppliers.includes(company))return;
 const detail=db.supplierDetails[company]||{};
 $('supplierEntryOriginalName').value=company;$('supplierEntryCompany').value=company;
 $('supplierEntryOwner').value=detail.ownerName||'';$('supplierEntryAddress').value=detail.address||'';$('supplierEntryQuick').checked=db.quickSuppliers.includes(company);
 $('supplierEntryFormTitle').textContent='Edit supplier details';$('supplierEntrySave').textContent='Update supplier';
 $('supplierEntryCancel').hidden=false;$('supplierEntryForm').scrollIntoView({behavior:'smooth',block:'start'});
}
function saveSupplierEntry(){
 const original=$('supplierEntryOriginalName').value.trim(),company=$('supplierEntryCompany').value.trim();
 const ownerName=$('supplierEntryOwner').value.trim(),address=$('supplierEntryAddress').value.trim(),showQuick=$('supplierEntryQuick').checked;
 if(!company){alert('Enter the supplier company name.');$('supplierEntryCompany').focus();return}
 if(db.suppliers.some(name=>name.toLocaleLowerCase()===company.toLocaleLowerCase()&&name!==original)){
  alert('That supplier company already exists. Open it from the Supplier Directory to edit its details.');return;
 }
 if(original&&original!==company){
  const index=db.suppliers.indexOf(original);if(index<0)return;
  db.suppliers[index]=company;
  db.purchaseBills.forEach(bill=>{if(bill.supplier===original)bill.supplier=company});
  db.supplierPayments.forEach(payment=>{if(payment.supplier===original)payment.supplier=company});
  db.quickSuppliers=db.quickSuppliers.map(name=>name===original?company:name);
  const oldDetail=db.supplierDetails[original]||{};delete db.supplierDetails[original];
  db.supplierDetails[company]={...oldDetail,ownerName,address};
 }else{
  if(!db.suppliers.includes(company))db.suppliers.push(company);
  db.supplierDetails[company]={...(db.supplierDetails[company]||{}),ownerName,address};
 }
 if(showQuick){if(!db.quickSuppliers.includes(company))db.quickSuppliers.push(company)}else db.quickSuppliers=db.quickSuppliers.filter(name=>name!==company);resetSupplierEntryForm();fillChoices();renderMasterLists();renderSupplierEntryList();renderQuickSuppliers();renderSupplierAccounts();save();
}

function mealCountForDate(date){return Math.max(0,Math.floor(Number(db.mealPlan.dateCounts[date]??db.mealPlan.defaultCount)||0))}
function mealCountForMember(member,date){return Math.max(0,Math.floor(Number(db.mealPlan.memberCounts?.[date]?.[member]??mealCountForDate(date))||0))}
function mealCountFromChecks(count,saved){
 return Array.from({length:Math.max(0,Math.floor(Number(count)||0))},(_,index)=>!Array.isArray(saved)||saved[index]!==false).filter(Boolean).length;
}
function mealPersonKey(name){return String(name||'').trim().toLocaleLowerCase()}
function mealMemberEnabled(member,date){return mealPersonInDateRange(member,date,false)&&db.mealPlan.memberStatus?.[date]?.[member]!==false}
function mealGuestAssignedHost(guest){
 const assigned=db.mealPlan.guestAssignments?.[mealPersonKey(guest)]||[];
 const names=Array.isArray(assigned)?assigned:[assigned];
 return db.familyMembers.find(member=>names.some(name=>mealPersonKey(name)===mealPersonKey(member)))||'';
}
function mealProductCostForRange(from,to){
 let cost=0;
 db.purchaseBills.filter(b=>b.date>=from&&b.date<=to).forEach(b=>(b.lines||[]).forEach(line=>{
  const item=productDictionaryMatch(line.product);
  if(item?.meal)cost+=Number(line.amount??(Number(line.quantity||0)*Number(line.rate||0)))||0;
 }));
 return cost;
}
function mealGuestAssignedTo(guest,member){return mealPersonKey(mealGuestAssignedHost(guest))===mealPersonKey(member)}
function mealGuestCheckState(guest,member,date){
 const count=mealCountForDate(date),record=db.mealPlan.guestChecks?.[date]?.[mealPersonKey(guest)];
 const saved=Array.isArray(record)?record:Array.isArray(record?.state)?record.state:Object.values(record||{}).find(value=>Array.isArray(value));
 return Array.from({length:count},(_,index)=>!Array.isArray(saved)||saved[index]!==false);
}
function mealGuestChecked(guest,member,date,index=0){return mealGuestCheckState(guest,member,date)[index]!==false}
function mealGuestCheckedCount(guest,member,date){return mealCountFromChecks(mealCountForDate(date),mealGuestCheckState(guest,member,date))}
function mealMemberGuestNames(member,date){
 return db.guestPeople.filter(guest=>mealGuestAssignedTo(guest,member)&&mealPersonEnabled(guest,date,true));
}
function renderMeals(){
 const from=$('mealFromDate')?.value||today(),to=$('mealToDate')?.value||today(),date=$('mealControlDate')?.value||today();
 if($('mealDefaultCount'))$('mealDefaultCount').value=db.mealPlan.defaultCount;
 if($('mealDateEntry')&&$('mealDateEntry').value!==date)$('mealDateEntry').value=date;
 if($('mealDateCount'))$('mealDateCount').value=db.mealPlan.dateCounts[date]??db.mealPlan.defaultCount;
 const list=$('mealMemberControls');
 if(list)list.innerHTML=db.familyMembers.length?db.familyMembers.map(member=>{
  const enabled=mealMemberEnabled(member,date),count=mealCountForMember(member,date);
  const savedChecks=db.mealPlan.memberChecks?.[date]?.[member]||[];
  const ownChecked=enabled?mealCountFromChecks(count,savedChecks):0;
  const mealBoxes=Array.from({length:enabled?count:0},(_,idx)=>'<label class="meal-slot-check"><input type="checkbox" data-meal-slot="'+idx+'" data-meal-slot-member="'+esc(member)+'" '+(!Array.isArray(savedChecks)||savedChecks[idx]!==false?'checked':'')+'><span>M</span></label>').join('');
  const guestNames=mealMemberGuestNames(member,date);
  const guestBoxes=guestNames.flatMap(guest=>mealGuestCheckState(guest,member,date).map((checked,index)=>'<label class="meal-slot-check meal-guest-slot"><input type="checkbox" data-meal-guest-slot="'+esc(guest)+'" data-meal-guest-host="'+esc(member)+'" data-meal-guest-meal="'+index+'" '+(checked?'checked':'')+'><span>G</span></label>')).join('');
  const guestChecked=guestNames.reduce((total,guest)=>total+mealGuestCheckedCount(guest,member,date),0);
  const total=ownChecked+guestChecked;
  return '<div class="meal-member-row'+(enabled?'':' is-meal-inactive')+'"><strong>'+esc(member)+'</strong><label class="meal-toggle"><input type="checkbox" data-meal-member="'+esc(member)+'" '+(enabled?'checked':'')+'> A</label><label class="meal-member-count"><span>M</span><input type="number" min="0" step="1" data-meal-count="'+esc(member)+'" value="'+count+'" aria-label="Meals for '+esc(member)+'"></label><div class="meal-slot-list">'+(enabled?mealBoxes:'')+guestBoxes+'</div><strong class="meal-member-total">T '+total+'</strong></div>';
 }).join(''):empty('Add family members in Profile first.');
 const totals=db.familyMembers.map(member=>{
  let total=0;
  if(from&&to&&from<=to){
   for(let d=dateObj(from),end=dateObj(to);d<=end;d.setDate(d.getDate()+1)){
    const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    if(mealMemberEnabled(member,key)){
     total+=mealCountFromChecks(mealCountForMember(member,key),db.mealPlan.memberChecks?.[key]?.[member]);
    }
    mealMemberGuestNames(member,key).forEach(guest=>{total+=mealGuestCheckedCount(guest,member,key)});
   }
  }
  return {member,total};
 });
 const totalMeals=totals.reduce((n,x)=>n+x.total,0),mealProductCost=from&&to&&from<=to?mealProductCostForRange(from,to):0,costPerMeal=totalMeals?mealProductCost/totalMeals:0;
 if($('mealMemberTotals'))$('mealMemberTotals').innerHTML=totals.length?totals.map(x=>'<div class="meal-total-row"><strong>'+esc(x.member)+'</strong><span class="meal-total-count">T '+numberText(x.total)+'</span><strong class="meal-member-cost">'+money(x.total*costPerMeal)+'</strong></div>').join(''):empty('No family members added.');
 if($('mealRangeTotal'))$('mealRangeTotal').textContent='Meal Count: '+numberText(totalMeals)+' · Meal Cost: '+money(mealProductCost)+' · Cost per meal '+money(costPerMeal);
}

function saveMealDefault(){const n=Number($('mealDefaultCount').value);if(!Number.isInteger(n)||n<0){alert('Enter a whole number of meals, zero or more.');return}db.mealPlan.defaultCount=n;save();renderMeals()}

function renderQuickActionManager(){
 const list=$('quickActionManagerList');if(!list)return;
 list.innerHTML=db.quickActions.length?db.quickActions.map(action=>`<div class="quick-action-manager-row"><div class="quick-action-manager-info"><strong>${esc(action.name)}</strong><span>${action.type==='income'?'Income':'Expense'} · ${money(action.rate)} per click</span></div><div class="quick-action-manager-tools"><button type="button" class="edit-btn" data-quick-edit="${esc(action.id)}">Edit</button><button type="button" class="delete" data-quick-delete="${esc(action.id)}">Delete</button></div></div>`).join(''):empty('No quick buttons created yet.');
}
function saveQuickAction(){
 const name=$('quickActionName').value.trim(),type=$('quickActionType').value,rate=Number($('quickActionRate').value),paymentType=$('quickActionPayment').value;
 if(!name||!(rate>0)||!Number.isFinite(rate)){alert('Enter a button name and a fixed rate greater than zero.');return}
 let values={name,type,rate,paymentType};
 if(type==='expense'){
  values.category=$('quickActionCategory').value||'Other';values.costMembers=quickSelectedMembers();
  if(!db.expenseNames.some(x=>x.toLocaleLowerCase()===name.toLocaleLowerCase()))db.expenseNames.push(name);
 }else{
  values.incomeType=$('quickActionIncomeType').value||'Other';values.incomeBy=$('quickActionIncomeBy').value||db.incomePeople[0]||'Unassigned';
  if(!db.incomeHeads.includes(values.incomeType))db.incomeHeads.push(values.incomeType);
  if(!db.incomePeople.includes(values.incomeBy))db.incomePeople.push(values.incomeBy);
 }
 if(editingQuickActionId){const existing=db.quickActions.find(x=>x.id===editingQuickActionId);if(existing)Object.assign(existing,values)}
 else db.quickActions.unshift({id:crypto.randomUUID(),...values});
 resetQuickActionForm();if($('quickActionSettings'))$('quickActionSettings').open=false;fillChoices();save();setTab('quickExpenses');
}
function addQuickActionOne(id){
 const action=db.quickActions.find(x=>x.id===id);if(!action)return;
 const rate=Number(action.rate||0),amount=Number(rate.toFixed(2)),date=today();
 if(!(rate>0)||!Number.isFinite(amount))return;
 const createdAt=new Date().toISOString();
 if(action.type==='income'){
  const incomeBy=action.incomeBy||db.incomePeople[0]||'Unassigned';
  db.incomes.unshift({id:crypto.randomUUID(),source:action.incomeType||'Other',incomeBy,amount,quantity:1,unit:'times',rate,paymentType:action.paymentType==='Bank'?'Bank':'Cash',duePerson:null,date,note:`Quick income button · ${action.name}`,quickActionId:action.id,quickActionName:action.name,createdAt,collections:[]});
  if(!db.incomeHeads.includes(action.incomeType||'Other'))db.incomeHeads.push(action.incomeType||'Other');if(!db.incomePeople.includes(incomeBy))db.incomePeople.push(incomeBy);
 }else{
  const paymentMethod=action.paymentType==='Bank'?'Bank':'Cash',balanceError=paymentBalanceError(paymentMethod,amount);
  if(balanceError){alert(balanceError);return}
  const costMembers=uniquePeople(action.costMembers||[]);
  db.expenses.unshift({id:crypto.randomUUID(),name:action.name,amount,quantity:1,unit:'times',rate,paymentType:paymentMethod,costType:costMembers.length?'members':'unassigned',costMember:costMembers.length===1?costMembers[0]:'',costMembers,dueDirection:null,duePerson:null,duePaidFrom:null,category:action.category||'Other',date,note:`Quick expense button · ${action.name}`,quickActionId:action.id,quickActionName:action.name,createdAt});
 }
 save();
}
function subtractQuickActionOne(id){
 const action=db.quickActions.find(x=>x.id===id);if(!action)return;
 const date=today(),preferred=action.type==='income'?db.incomes:db.expenses,other=action.type==='income'?db.expenses:db.incomes;
 let list=preferred,index=list.findIndex(item=>String(item.quickActionId||'')===String(id)&&String(item.date||'')===date);
 if(index<0){list=other;index=list.findIndex(item=>String(item.quickActionId||'')===String(id)&&String(item.date||'')===date)}
 if(index<0)return;
 const item=list[index];
 if(item.paymentType==='Due'||(list===db.expenses&&expenseSettledAmount(item)>0.000001)||(list===db.incomes&&Array.isArray(item.collections)&&item.collections.length)){
  alert('This quick entry has been changed to a due or has settlement history. Please manage it from the Expenses or Income list.');return;
 }
 const quantity=Math.max(1,Math.floor(Number(item.quantity)||1)),currentAmount=Number(item.amount)||0;
 const unitAmount=Number((currentAmount/quantity).toFixed(2));
 if(quantity>1){
  item.quantity=quantity-1;item.amount=Number((currentAmount-unitAmount).toFixed(2));item.rate=Number((item.amount/item.quantity).toFixed(4));
 }else list.splice(index,1);
 save();
}
$('quickActionType').onchange=updateQuickActionTypeFields;
const toggleQuickActionMode=()=>{quickActionMode=quickActionMode==='add'?'minus':'add';renderQuickActions()};
$('overviewQuickSupplierSetupLink').onclick=()=>{setTab('supplierEntry');$('supplierEntryForm').scrollIntoView({behavior:'smooth',block:'start'})};
$('supplierEntryForm').onsubmit=e=>{e.preventDefault();saveSupplierEntry()};
// New Product dialog controls are bound when the Purchase Form Add Product action is used.
$('mealDefaultSave').onclick=saveMealDefault;
$('mealDateSave').onclick=()=>{const date=$('mealDateEntry').value,n=Number($('mealDateCount').value);if(!date||!Number.isInteger(n)||n<0){alert('Choose a date and enter a whole number of meals, zero or more.');return}db.mealPlan.dateCounts[date]=n;$('mealControlDate').value=date;save();renderMeals()};

['mealFromDate','mealToDate','mealControlDate'].forEach(id=>$(id).addEventListener('change',renderMeals));
$('mealDateEntry').addEventListener('change',()=>{const date=$('mealDateEntry').value;$('mealControlDate').value=date;renderMeals()});
$('memberReportGuestAssignments').onclick=e=>{
 const button=e.target.closest('[data-report-save-guest]');if(!button)return;
 const row=button.closest('[data-report-guest-row]');if(!row)return;
 const guest=row.dataset.reportGuestRow,key=mealPersonKey(guest),relation=row.querySelector('[data-report-guest-relation]').value.trim(),entryDate=row.querySelector('[data-report-guest-entry]').value,outDate=row.querySelector('[data-report-guest-out]').value;
 if(outDate&&!entryDate){alert('Choose the guest entry date before setting an out date.');return}
 if(entryDate&&outDate&&outDate<entryDate){alert('Guest out date cannot be earlier than the entry date.');return}
 db.guestRelations=db.guestRelations||{};if(relation)db.guestRelations[key]=relation;else delete db.guestRelations[key];
 let stay=db.guests.find(item=>item.id===row.dataset.reportGuestId);
 if(entryDate){
  if(!stay){stay={id:crypto.randomUUID(),entryDate,outDate,members:[guest],purpose:'',relation};db.guests.unshift(stay)}
  else Object.assign(stay,{entryDate,outDate,relation});
 }else if(stay){alert('Keep the guest entry date or remove this guest stay from the Guest register.');return}
 save();renderMemberReportGuestAssignments();renderGuestReport();renderMealPersonDates();renderMeals();
};
$('memberReportGuestAssignments').onchange=e=>{
 const input=e.target.closest('[data-report-meal-assign-guest]');if(!input)return;
 const key=mealPersonKey(input.dataset.reportMealAssignGuest),member=String(input.value||'').trim();
 db.mealPlan.guestAssignments=db.mealPlan.guestAssignments||{};
 if(member)db.mealPlan.guestAssignments[key]=[member];else delete db.mealPlan.guestAssignments[key];
 save();renderMemberReportGuestAssignments();renderMealPersonDates();renderMeals();
};
$('mealPersonDateSettings').onchange=e=>{
 const assign=e.target.closest('[data-meal-assign-guest]');
 if(assign){
  const key=mealPersonKey(assign.dataset.mealAssignGuest),member=String(assign.value||'').trim();
  db.mealPlan.guestAssignments=db.mealPlan.guestAssignments||{};
  if(member)db.mealPlan.guestAssignments[key]=[member];else delete db.mealPlan.guestAssignments[key];
  save();renderMealPersonDates();renderMemberReportGuestAssignments();renderMeals();return;
 }
 const input=e.target.closest('[data-meal-person-start],[data-meal-person-close]');if(!input)return;
 const row=input.closest('[data-meal-person-row]');if(!row)return;
 const name=row.dataset.mealPersonRow,key=mealPersonKey(name),startDate=row.querySelector('[data-meal-person-start]').value,closeDate=row.querySelector('[data-meal-person-close]').value;
 if(startDate&&closeDate&&closeDate<startDate){alert('Meal Close Date cannot be earlier than Meal Start Date.');renderMealPersonDates();return}
 db.mealPlan.personDates=db.mealPlan.personDates||{};
 if(!startDate&&!closeDate)delete db.mealPlan.personDates[key];
 else db.mealPlan.personDates[key]={startDate,closeDate,configured:true};
 save();renderMealPersonDates();renderMeals();
};
$('mealMemberControls').onchange=e=>{
 const toggle=e.target.closest('[data-meal-member]'),guestSlot=e.target.closest('[data-meal-guest-slot]'),slot=e.target.closest('[data-meal-slot]'),countInput=e.target.closest('[data-meal-count]'),date=$('mealControlDate').value;
 if(toggle){const member=toggle.dataset.mealMember;db.mealPlan.memberStatus[date]=db.mealPlan.memberStatus[date]||{};db.mealPlan.memberStatus[date][member]=toggle.checked;save();renderMeals();return}
 if(guestSlot){
  const guest=mealPersonKey(guestSlot.dataset.mealGuestSlot),index=Number(guestSlot.dataset.mealGuestMeal),count=mealCountForDate(date);
  db.mealPlan.guestChecks[date]=db.mealPlan.guestChecks[date]||{};
  const current=mealGuestCheckState(guest,guestSlot.dataset.mealGuestHost,date);
  current[index]=guestSlot.checked;
  db.mealPlan.guestChecks[date][guest]={state:Array.from({length:count},(_,idx)=>current[idx]!==false)};
  save();renderMeals();return;
 }
 if(slot){
  const member=slot.dataset.mealSlotMember,index=Number(slot.dataset.mealSlot);
  db.mealPlan.memberChecks[date]=db.mealPlan.memberChecks[date]||{};
  const count=mealCountForMember(member,date),saved=db.mealPlan.memberChecks[date][member]||[];
  db.mealPlan.memberChecks[date][member]=Array.from({length:count},(_,idx)=>!Array.isArray(saved)||saved[idx]!==false);
  if(index>=0&&index<count)db.mealPlan.memberChecks[date][member][index]=slot.checked;
  save();renderMeals();return;
 }
 if(countInput){
  const member=countInput.dataset.mealCount,n=Number(countInput.value);
  if(!Number.isInteger(n)||n<0){alert('Enter a whole number of meals, zero or more.');renderMeals();return}
  db.mealPlan.memberCounts[date]=db.mealPlan.memberCounts[date]||{};
  db.mealPlan.memberCounts[date][member]=n;save();renderMeals();
 }
};
$('supplierEntryCancel').onclick=resetSupplierEntryForm;
const openQuickExpenseSetup=()=>{
 setTab('settings');
 const setup=$('quickActionSettings');
 if(setup)setup.open=true;
 $('quickActionForm')?.scrollIntoView({behavior:'smooth',block:'start'});
};
$('overviewQuickSetupLink').onclick=openQuickExpenseSetup;
$('quickExpensesTitleSetupLink').onclick=openQuickExpenseSetup;
$('quickActionModeToggle').onclick=toggleQuickActionMode;
$('overviewQuickActionModeToggle').onclick=toggleQuickActionMode;
$('overviewQuickActionTapToggle').onclick=()=>{
 db.settings=db.settings||{};
 db.settings.overviewQuickActionsEnabled=db.settings.overviewQuickActionsEnabled===false;
 save();
};
$('overviewQuickSupplierTapToggle').onclick=()=>{
 db.settings=db.settings||{};
 db.settings.overviewQuickSuppliersEnabled=db.settings.overviewQuickSuppliersEnabled===false;
 save();
};
$('overviewSortingEnabled').onchange=()=>{
 db.settings=db.settings||{};
 db.settings.overviewSortingEnabled=$('overviewSortingEnabled').checked;
 save();
};

$('quickActionForm').onsubmit=e=>{e.preventDefault();saveQuickAction()};
$('quickActionCancel').onclick=()=>{resetQuickActionForm();if($('quickActionSettings'))$('quickActionSettings').open=false};
const handleQuickActionTileClick=e=>{
 const tile=e.target.closest('[data-quick-activate]');if(!tile||tile.disabled)return;
 if(tile.closest('#overviewQuickActionList')&&db.settings?.overviewQuickActionsEnabled===false)return;
 const id=tile.dataset.quickActivate;if(quickActionMode==='minus')subtractQuickActionOne(id);else addQuickActionOne(id);
};
$('quickActionList').onclick=handleQuickActionTileClick;
$('overviewQuickActionList').onclick=handleQuickActionTileClick;
bindQuickButtonHaptics($('quickActionList'));bindQuickButtonHaptics($('overviewQuickActionList'));bindQuickButtonHaptics($('overviewQuickSupplierList'));bindQuickButtonHaptics($('questList'));
$('quickActionManagerList').onclick=async e=>{
 const button=e.target.closest('button');if(!button)return;
 if(button.dataset.quickEdit){editQuickAction(button.dataset.quickEdit);return}
 if(button.dataset.quickDelete){const id=button.dataset.quickDelete,action=db.quickActions.find(x=>x.id===id);if(!action)return;if(await window.dayQuestConfirm(`Delete the quick button “${action.name}”? Existing recorded transactions will remain in Expenses and Income.`)){db.quickActions=db.quickActions.filter(x=>x.id!==id);if(editingQuickActionId===id)resetQuickActionForm();save()}}
};
function prepareCreditorRepaymentPage(title,remaining,action='Repay'){
 setTab('accountDueSettlement');
 $('expenseDueActionLabel').textContent=title;
 $('expenseDueRemaining').textContent='Remaining: '+money(remaining);
 $('expenseDueActionAmount').max=Math.max(0,remaining).toFixed(2);
 $('expenseDueCashAmount').value='0.00';
 $('expenseDueBankAmount').value='0.00';
 $('expenseDueActionDate').value=today();
 updateExpenseDuePaymentTotal();
 $('expenseDueActionNote').value='';
 $('expenseDueActionSubmit').textContent=action;
 $('expenseDueActionForm').hidden=false;
 $('expenseDueActionForm').scrollIntoView({behavior:'smooth',block:'center'});
 const pageTitle=$('pageContextTitle');if(pageTitle)pageTitle.textContent=action;
}
function openSupplierRepayAction(name){
 const supplier=String(name||'').trim(),remaining=supplierCombinedOutstandingAt(supplier,today());
 if(!supplier||remaining<=0.000001)return;
 settlingExpenseId=null;
 settlingOpeningBalance={kind:'supplier',supplier};
 prepareCreditorRepaymentPage('Repay: '+supplier+' · Total balance',remaining,'Repay total');
}
function openStartingBalanceAction(kind,id){
 const key=kind==='creditor'?'openingCreditors':'openingDebtors';const item=(db.profile?.[key]||[]).find(x=>x.id===id);if(!item)return;
 if(kind==='creditor'){openSupplierRepayAction(item.party||item.name);return}
 settlingOpeningBalance={kind,id};
 settlingExpenseId=null;
 const action=kind==='creditor'?'Repay':'Collect';
 const remaining=openingBalanceRemainingAt(item,today());
 if(remaining<=0.000001){alert(kind==='creditor'?'This starting creditor has already been fully repaid.':'This starting debtor has already been fully collected.');return}
 prepareCreditorRepaymentPage(action+': '+(item.party||item.name||'Unknown account')+' · Starting balance',remaining,action);
}
function openExpenseDueAction(id){settlingOpeningBalance=null;
 const x=db.expenses.find(item=>item.id===id);if(!x||expenseOutstanding(x)<=0)return;
 setTab('accountDueSettlement');
 settlingExpenseId=id;const action=x.dueDirection==='i_owe'?'Pay due':'Collect due',remaining=expenseOutstanding(x);
 $('expenseDueActionLabel').textContent=`${action}: ${x.duePerson||'Unknown person'} · ${x.name||x.category||'Expense'}`;
 $('expenseDueActionAmount').max=remaining.toFixed(2);$('expenseDueCashAmount').value='0.00';$('expenseDueBankAmount').value='0.00';
 $('expenseDueActionDate').value=today();updateExpenseDuePaymentTotal();$('expenseDueActionNote').value='';$('expenseDueActionSubmit').textContent=action;
 $('expenseDueActionForm').hidden=false;$('expenseDueActionForm').scrollIntoView({behavior:'smooth',block:'center'});
}

function updateExpenseDuePaymentTotal(){
 const due=Math.max(0,Number($('expenseDueActionAmount').max||0));
 const cash=Math.max(0,Number($('expenseDueCashAmount').value||0));
 const bank=Math.max(0,Number($('expenseDueBankAmount').value||0));
 const total=cash+bank;
 // Leave Cash and Bank untouched while the user types. Only Total and Remaining recalculate.
 $('expenseDueActionAmount').value=total.toFixed(2);
 $('expenseDueRemaining').textContent='Remaining: '+money(Math.max(0,due-total));
}
function expenseDuePaymentSplits(){
 return [
  {method:'Cash',amount:Math.max(0,Number($('expenseDueCashAmount').value||0))},
  {method:'Bank',amount:Math.max(0,Number($('expenseDueBankAmount').value||0))}
 ].filter(x=>x.amount>0);
}
$('expenseDueCashAmount').addEventListener('input',updateExpenseDuePaymentTotal);
$('expenseDueBankAmount').addEventListener('input',updateExpenseDuePaymentTotal);
$('expenseDueActionDate').addEventListener('change',()=>{
 if(settlingOpeningBalance?.kind!=='supplier')return;
 const available=supplierCombinedOutstandingAt(settlingOpeningBalance.supplier,$('expenseDueActionDate').value||today());
 $('expenseDueActionAmount').max=available.toFixed(2);
 updateExpenseDuePaymentTotal();
});
function closeExpenseDueAction(){
 settlingExpenseId=null;settlingOpeningBalance=null;
 $('expenseDueActionForm').reset();$('expenseDueActionDate').value=today();
 $('expenseDueActionForm').hidden=true;
 if(document.querySelector('.panel.active')?.id==='accountDueSettlement')updatePageBalanceTitle('accountDueSettlement');
}
$('cancelExpenseDueAction').onclick=()=>{closeExpenseDueAction();goBackToPreviousPage()};
$('expenseDueActionForm').onsubmit=e=>{
 e.preventDefault();
 const enteredTotal=Number($('expenseDueActionAmount').value||0);
 if(!(enteredTotal>0)){alert('Enter Cash or Bank Amount.');return}
 if(settlingOpeningBalance){
  const state=settlingOpeningBalance,amount=Number($('expenseDueActionAmount').value),splits=expenseDuePaymentSplits(),date=$('expenseDueActionDate').value,note=$('expenseDueActionNote').value.trim();
  if(!splits.length||Math.abs(splits.reduce((total,part)=>total+part.amount,0)-amount)>0.009){alert('Enter a Cash amount, Bank amount, or both. The combined amount must be greater than 0.');return}
  if(state.kind==='supplier'){
   const supplier=String(state.supplier||''),targets=supplierRepaymentTargetsAt(supplier,date),remaining=targets.reduce((total,target)=>total+Math.max(0,Number(target.remaining)||0),0);
   if(!supplier||!date||!(amount>0)||!Number.isFinite(amount)||amount>remaining+0.000001){alert('Enter an amount greater than 0 and no more than '+money(remaining)+' for this payment date.');return}
   for(const part of splits){const balanceError=paymentBalanceError(part.method,part.amount);if(balanceError){alert(balanceError);return}}
   const recordedAt=new Date().toISOString(),repaymentBatchId=crypto.randomUUID();
   db.supplierPayments=Array.isArray(db.supplierPayments)?db.supplierPayments:[];
   for(const part of splits){
    const result=allocateSupplierRepaymentTargets(targets,part.amount);
    if(result.unallocated>0.000001){alert('This repayment could not be allocated fully. Refresh the balance and try again.');return}
    const billAllocations=[];
    result.allocations.forEach(({target,amount:applied})=>{
     if(target.kind==='opening'){
      target.item.settlements=Array.isArray(target.item.settlements)?target.item.settlements:[];
      target.item.settlements.push({id:crypto.randomUUID(),amount:applied,date,method:part.method,note,recordedAt,repaymentBatchId});
     }else billAllocations.push({billId:target.bill.id,amount:applied});
    });
    const purchaseAmount=billAllocations.reduce((total,item)=>total+item.amount,0);
    if(purchaseAmount>0.000001)db.supplierPayments.push({id:crypto.randomUUID(),supplier,amount:purchaseAmount,discount:0,date,method:part.method,note,recordedAt,repaymentBatchId,allocations:billAllocations});
   }
   if($('creditorPageToDate'))$('creditorPageToDate').value=date;
   settlingOpeningBalance=null;pendingSaveAction=null;closeExpenseDueAction();save();
   alert('Repay Successful\\nTo: '+supplier+'\\nTotal paid: '+money(amount));
   openAccountReportPage('creditors',{addBrowserHistory:false,skipHistory:true});
   return;
  }
  const {kind,id}=state,key=kind==='creditor'?'openingCreditors':'openingDebtors',item=(db.profile?.[key]||[]).find(x=>x.id===id);
  if(!item)return closeExpenseDueAction();
  const remaining=openingBalanceRemainingAt(item,today());
  if(!(amount>0)||!Number.isFinite(amount)||amount>remaining+0.000001){alert('Enter an amount greater than 0 and no more than '+money(remaining)+'.');return}
  if(kind==='creditor'){for(const part of splits){const balanceError=paymentBalanceError(part.method,part.amount);if(balanceError){alert(balanceError);return}}}
  item.settlements=Array.isArray(item.settlements)?item.settlements:[];
  splits.forEach(part=>item.settlements.push({id:crypto.randomUUID(),amount:part.amount,date,method:part.method,note,recordedAt:new Date().toISOString()}));
  // Move the account balance snapshot to the repayment date so the newly saved
  // starting-balance settlement is reflected immediately in its ledger.
  if(kind==='creditor'&&accountSettlementReturn?.page==='creditors'&&$('creditorPageToDate'))$('creditorPageToDate').value=date;
  if(kind==='debtor'&&accountSettlementReturn?.page==='debitors'&&$('debtorPageToDate'))$('debtorPageToDate').value=date;
  const repaidParty=kind==='creditor'?item.party:'';
  settlingOpeningBalance=null;pendingSaveAction=null;closeExpenseDueAction();save();
  if(repaidParty)alert('Repay Successful\\nTo: '+repaidParty+'\\nAmount: '+money(amount));
  openAccountReportPage(kind==='creditor'?'creditors':'debitors',{addBrowserHistory:false,skipHistory:true});
  return;
 }
 const x=db.expenses.find(item=>item.id===settlingExpenseId);if(!x)return closeExpenseDueAction();
 const amount=Number($('expenseDueActionAmount').value),remaining=expenseOutstanding(x);
 if(!(amount>0)||!Number.isFinite(amount)||amount>remaining+0.000001){alert(`Enter an amount greater than 0 and no more than ${money(remaining)}.`);return}
 const splits=expenseDuePaymentSplits();if(!splits.length||Math.abs(splits.reduce((t,x)=>t+x.amount,0)-amount)>0.009){alert('Enter a Cash amount, Bank amount, or both. The combined amount must be greater than 0 and no more than the remaining balance.');return}
 if(x.dueDirection==='i_owe'){for(const part of splits){const balanceError=paymentBalanceError(part.method,part.amount);if(balanceError){alert(balanceError);return}}}
 x.settlements=expenseSettlements(x);splits.forEach(part=>x.settlements.push({id:crypto.randomUUID(),amount:part.amount,date:$('expenseDueActionDate').value,method:part.method,note:$('expenseDueActionNote').value.trim(),recordedAt:new Date().toISOString()}));
 closeExpenseDueAction();save();goBackToPreviousPage();
};

function salesStockKey(product,unit){return `${String(product||'').trim().toLocaleLowerCase()}|||${String(unit||'pcs').trim().toLocaleLowerCase()}`}
function salesStockValue(product,unit){return encodeURIComponent(JSON.stringify([product,unit]))}
function decodeSalesStockValue(value){try{const parsed=JSON.parse(decodeURIComponent(value));return Array.isArray(parsed)?{product:String(parsed[0]||''),unit:String(parsed[1]||'pcs')}:{product:'',unit:'pcs'}}catch{return {product:'',unit:'pcs'}}}
function buildSalesStockBuckets(excludeMemoId=null,asOfDate=null){
 const buckets=new Map(),lots=[];
 stockSourceRecords().forEach(record=>{
  if(asOfDate&&String(record.date||'')>asOfDate)return;
  const used=usedStockQuantity(record,{excludeMemoId,asOfDate});
  const remaining=Math.max(0,Number(record.quantity||0)-used);if(remaining<=0.000001)return;
  lots.push({billId:record.billId,lineId:record.lineId,product:record.product,unit:record.unit,remaining,date:record.date,costPerUnit:record.quantity>0?record.amount/record.quantity:0,costMembers:record.costMembers,sourceType:record.sourceType});
 });
 lots.sort((a,b)=>a.date.localeCompare(b.date)||String(a.billId).localeCompare(String(b.billId)));
 lots.forEach(lot=>{
  const key=salesStockKey(lot.product,lot.unit);let bucket=buckets.get(key);
  if(!bucket){bucket={key,product:lot.product,unit:lot.unit,available:0,lots:[]};buckets.set(key,bucket)}
  bucket.available+=lot.remaining;bucket.lots.push(lot);
 });
 return buckets;
}

function defaultSalesMemoLine(){return {product:'',unit:'pcs',quantity:1,rate:0}}
function salesMemoLineAmount(line){return Math.round((Number(line.quantity||0)*Number(line.rate||0))*100)/100}
function salesMemoLineTemplate(line,index,buckets){
 const selectedKey=line.product?salesStockKey(line.product,line.unit):'';
 const options=[...buckets.values()].map(bucket=>`<option value="${salesStockValue(bucket.product,bucket.unit)}" ${bucket.key===selectedKey?'selected':''}>${esc(bucket.product)} · ${numberText(bucket.available)} ${esc(bucket.unit)} available</option>`).join('');
 return `<article class="sales-memo-line" data-sales-line="${index}">
  <div class="sales-memo-line-head"><strong>Product ${index+1}</strong><button type="button" class="delete sm-remove-line" ${salesMemoLines.length===1?'disabled':''}>Remove</button></div>
  <label>Product <select class="sm-product" required><option value="">Select available inventory</option>${options}</select></label>
  <div class="form-grid"><label>Quantity <input class="sm-quantity" type="number" min="0.000001" step="any" value="${Number(line.quantity||1)}" required></label><label>Unit <input class="sm-unit" value="${esc(line.unit||'pcs')}" readonly></label></div>
  <div class="form-grid"><label>Sale rate per unit <input class="sm-rate" type="number" min="0.01" step="any" value="${Number(line.rate||0)}" required></label><div class="sales-line-amount"><span>Line amount</span><strong>${money(salesMemoLineAmount(line))}</strong></div></div>
 </article>`;
}
function renderSalesMemoLines(){
 const wrap=$('salesMemoLines');if(!wrap)return;
 const buckets=buildSalesStockBuckets(editingSalesMemoId,$('salesMemoDate')?.value||today());
 wrap.innerHTML=salesMemoLines.map((line,index)=>salesMemoLineTemplate(line,index,buckets)).join('');
 wrap.querySelectorAll('.sales-memo-line').forEach((node,index)=>{
  const line=salesMemoLines[index];if(!line)return;
  const product=node.querySelector('.sm-product'),quantity=node.querySelector('.sm-quantity'),rate=node.querySelector('.sm-rate');
  product.onchange=()=>{const selected=decodeSalesStockValue(product.value);line.product=selected.product;line.unit=selected.unit;node.querySelector('.sm-unit').value=selected.unit;updateSalesMemoTotals();};
  quantity.oninput=()=>{line.quantity=Number(quantity.value)||0;updateSalesMemoTotals()};
  rate.oninput=()=>{line.rate=Number(rate.value)||0;updateSalesMemoTotals()};
  node.querySelector('.sm-remove-line').onclick=()=>{if(salesMemoLines.length<=1)return;salesMemoLines.splice(index,1);renderSalesMemoLines();updateSalesMemoTotals()};
 });
 updateSalesMemoTotals();
}
function salesMemoPreviouslyCollected(){
 const old=editingSalesMemoId?db.incomes.find(item=>item.id===editingSalesMemoId&&item.salesMemo):null;
 return old?incomeCollections(old).filter(item=>!item.salesMemoInitialPayment).reduce((total,item)=>total+Number(item.amount||0),0):0;
}
function updateSalesMemoTotals(){
 const total=salesMemoLines.reduce((t,line)=>t+salesMemoLineAmount(line),0);
 const cash=Math.max(0,Number($('salesMemoCashPaid')?.value||0)),bank=Math.max(0,Number($('salesMemoBankPaid')?.value||0));
 const due=Math.max(0,Math.round((total-cash-bank-salesMemoPreviouslyCollected())*100)/100);
 if($('salesMemoTotal'))$('salesMemoTotal').textContent=money(total);
 if($('salesMemoDueAmount'))$('salesMemoDueAmount').value=due.toFixed(2);
 if($('salesMemoDueDateField'))$('salesMemoDueDateField').hidden=due<=0.000001;
 if($('salesMemoDueDate'))$('salesMemoDueDate').disabled=due<=0.000001;
 document.querySelectorAll('.sales-memo-line').forEach((node,index)=>{const strong=node.querySelector('.sales-line-amount strong');if(strong&&salesMemoLines[index])strong.textContent=money(salesMemoLineAmount(salesMemoLines[index]))});
}
function nextSalesMemoNo(date,excludeId=null){
 const match=/^(\d{4})-(\d{2})-\d{2}$/.exec(String(date||''));if(!match)return '';
 const prefix=`SM-${match[2]}-${match[1]}`,used=new Set();let highest=0;
 db.incomes.forEach(item=>{if(excludeId&&item.id===excludeId)return;const value=String(item.salesMemo?.memoNo||'').trim();if(!value)return;used.add(value.toLocaleLowerCase());const found=new RegExp(`^${prefix}-(\\d+)$`,'i').exec(value);if(found)highest=Math.max(highest,Number(found[1])||0)});
 let sequence=highest+1,candidate=`${prefix}-${sequence}`;while(used.has(candidate.toLocaleLowerCase())){sequence++;candidate=`${prefix}-${sequence}`}return candidate;
}
function resetSalesMemoForm(){
 editingSalesMemoId=null;salesMemoLines=[defaultSalesMemoLine()];$('salesMemoForm').reset();$('salesMemoDate').value=today();$('salesMemoCashPaid').value='0';$('salesMemoBankPaid').value='0';$('salesMemoDueAmount').value='0.00';$('salesMemoDueDate').value='';$('salesMemoDueDateField').hidden=true;$('salesMemoDueDate').disabled=true;$('salesMemoNo').value=nextSalesMemoNo(today());
 const preferred=db.profile.name&&db.incomePeople.includes(db.profile.name)?db.profile.name:(db.incomePeople[0]||'');$('salesMemoBy').value=preferred;
 ['Country','Division','District','SubDistrict','Village','Road'].forEach(field=>{$('salesMemo'+field).value=String(db.profile[field[0].toLowerCase()+field.slice(1)]||'')});
 $('salesMemoFormTitle').textContent='Create sales memo';$('salesMemoSubmit').textContent='Save sales memo';$('cancelSalesMemoEdit').hidden=true;$('salesMemoEditHint').hidden=true;
 renderSalesMemoLines();
}
function openSalesMemoForm(){resetSalesMemoForm();$('salesMemoWrap').hidden=false;$('salesMemoForm').scrollIntoView({behavior:'smooth',block:'start'});}
$('toggleSalesMemoForm').onclick=()=>{if($('salesMemoWrap').hidden)openSalesMemoForm();else{$('salesMemoWrap').hidden=true;resetSalesMemoForm()}};
$('salesMemoCashPaid').addEventListener('input',updateSalesMemoTotals);
$('salesMemoBankPaid').addEventListener('input',updateSalesMemoTotals);
$('addSalesMemoLine').onclick=()=>{salesMemoLines.push(defaultSalesMemoLine());renderSalesMemoLines()};
$('salesMemoDate').onchange=()=>{
 const old=editingSalesMemoId?db.incomes.find(x=>x.id===editingSalesMemoId):null;
 $('salesMemoNo').value=old&&old.date===$('salesMemoDate').value&&old.salesMemo.memoNo?old.salesMemo.memoNo:nextSalesMemoNo($('salesMemoDate').value,editingSalesMemoId);
 renderSalesMemoLines();
};
$('cancelSalesMemoEdit').onclick=()=>{resetSalesMemoForm();$('salesMemoWrap').hidden=true};
function editSalesMemo(id){
 const x=db.incomes.find(item=>item.id===id&&item.salesMemo);if(!x)return;
 editingSalesMemoId=id;$('salesMemoWrap').hidden=false;
 $('salesMemoCustomer').value=x.salesMemo.customerName||'';$('salesMemoPhone').value=x.salesMemo.customerPhone||'';
 const addressDetails=x.salesMemo.customerAddressDetails&&typeof x.salesMemo.customerAddressDetails==='object'?x.salesMemo.customerAddressDetails:{village:x.salesMemo.customerAddress||''};
 ['Country','Division','District','SubDistrict','Village','Road'].forEach(field=>{$('salesMemo'+field).value=String(addressDetails[field[0].toLowerCase()+field.slice(1)]||'')});
 $('salesMemoDate').value=x.date||today();$('salesMemoNo').value=x.salesMemo.memoNo||nextSalesMemoNo(x.date,id);$('salesMemoBy').value=x.incomeBy||db.profile.name||db.incomePeople[0]||'';
 const storedInitial=x.salesMemo.initialPayments&&typeof x.salesMemo.initialPayments==='object'?x.salesMemo.initialPayments:null;
 const legacyDirect=x.paymentType!=='Due'&&!incomeCollections(x).length;
 $('salesMemoCashPaid').value=Number(storedInitial?.cash??(legacyDirect&&x.paymentType==='Cash'?x.amount:0)).toFixed(2);
 $('salesMemoBankPaid').value=Number(storedInitial?.bank??(legacyDirect&&x.paymentType==='Bank'?x.amount:0)).toFixed(2);
 $('salesMemoDueDate').value=x.dueDate||'';$('salesMemoNote').value=x.note||'';
 salesMemoLines=(x.salesMemo.items||[]).map(item=>({product:item.product||'',unit:item.unit||'pcs',quantity:Number(item.quantity||0),rate:Number(item.rate||0)}));
 if(!salesMemoLines.length)salesMemoLines=[defaultSalesMemoLine()];
 $('salesMemoFormTitle').textContent=`Edit sales memo ${x.salesMemo.memoNo||''}`;$('salesMemoSubmit').textContent='Update sales memo';$('cancelSalesMemoEdit').hidden=false;$('salesMemoEditHint').hidden=false;
 renderSalesMemoLines();$('salesMemoForm').scrollIntoView({behavior:'smooth',block:'start'});
}
function allocateSalesStock(items,excludeMemoId=null){
 const buckets=buildSalesStockBuckets(excludeMemoId,$('salesMemoDate').value),consumptions=[];
 for(const item of items){
  const bucket=buckets.get(salesStockKey(item.product,item.unit));if(!bucket)return {error:`${item.product} (${item.unit}) is no longer available in Inventory.`};
  let remaining=Number(item.quantity||0);
  for(const lot of bucket.lots){if(remaining<=0.000001)break;if(lot.remaining<=0.000001)continue;const take=Math.min(remaining,lot.remaining);lot.remaining-=take;remaining-=take;consumptions.push({billId:lot.billId,lineId:lot.lineId,quantity:Number(take.toFixed(6))})}
  if(remaining>0.000001)return {error:`Not enough stock for ${item.product}. Available: ${numberText(bucket.available)} ${item.unit}; requested: ${numberText(item.quantity)} ${item.unit}.`};
 }
 return {consumptions};
}
$('salesMemoForm').onsubmit=e=>{
 e.preventDefault();
 const date=$('salesMemoDate').value,customerName=$('salesMemoCustomer').value.trim(),incomeBy=$('salesMemoBy').value.trim();
 const items=salesMemoLines.map(line=>({product:String(line.product||'').trim(),unit:String(line.unit||'pcs').trim()||'pcs',quantity:Number(line.quantity),rate:Number(line.rate),amount:salesMemoLineAmount(line)}));
 if(!date||!customerName||!incomeBy){alert('Enter the sales date, customer name and person who prepared the memo.');return}
 if(!items.length||items.some(item=>!item.product||!(item.quantity>0)||!(item.rate>0)||!Number.isFinite(item.quantity)||!Number.isFinite(item.rate)||!(item.amount>0))){alert('Select an inventory product and enter a valid quantity and sale rate for every line.');return}
 const old=editingSalesMemoId?db.incomes.find(x=>x.id===editingSalesMemoId):null;
 const amount=items.reduce((t,item)=>t+item.amount,0);
 const cashPaid=Number($('salesMemoCashPaid').value||0),bankPaid=Number($('salesMemoBankPaid').value||0);
 if(!Number.isFinite(cashPaid)||!Number.isFinite(bankPaid)||cashPaid<0||bankPaid<0){alert('Cash and Bank received amounts must be zero or greater.');return}
 if(cashPaid+bankPaid>amount+0.000001){alert('Cash plus Bank received cannot be greater than the Sales Memo total.');return}
 const previousCollections=old?incomeCollections(old).filter(item=>!item.salesMemoInitialPayment):[];
 const previouslyCollected=previousCollections.reduce((total,item)=>total+Number(item.amount||0),0);
 if(cashPaid+bankPaid+previouslyCollected>amount+0.000001){alert('Cash, Bank and previously collected amounts cannot exceed the Sales Memo total.');return}
 const dueAmount=Math.max(0,Math.round((amount-cashPaid-bankPaid-previouslyCollected)*100)/100);
 const allocated=allocateSalesStock(items,editingSalesMemoId);if(allocated.error){alert(allocated.error);return}
 const memoNo=old&&date===old.date&&old.salesMemo.memoNo?String(old.salesMemo.memoNo):nextSalesMemoNo(date,editingSalesMemoId);
 if(!memoNo){alert('Select a valid sales date to generate the memo number.');return}
 if(db.incomes.some(x=>x.id!==editingSalesMemoId&&String(x.salesMemo?.memoNo||'').toLocaleLowerCase()===memoNo.toLocaleLowerCase())){alert('This sales memo number already exists. Please save again to generate a new number.');return}
 const id=old?old.id:crypto.randomUUID();
 const initialPayments=[{method:'Cash',amount:cashPaid},{method:'Bank',amount:bankPaid}].filter(payment=>payment.amount>0).map(payment=>({id:crypto.randomUUID(),amount:payment.amount,date,method:payment.method,note:'Sales memo initial payment',salesMemoInitialPayment:true,recordedAt}));
 const recordedAt=new Date().toISOString();const collections=[...previousCollections,...initialPayments];
 const values={source:'Sales',incomeBy,amount,paymentType:'Due',duePerson:dueAmount>0?customerName:null,dueDate:dueAmount>0?$('salesMemoDueDate').value||null:null,date,note:$('salesMemoNote').value.trim(),salesMemo:{memoNo,customerName,customerPhone:$('salesMemoPhone').value.trim(),customerAddress:composeMemberAddress({country:$('salesMemoCountry').value,division:$('salesMemoDivision').value,district:$('salesMemoDistrict').value,subDistrict:$('salesMemoSubDistrict').value,village:$('salesMemoVillage').value,road:$('salesMemoRoad').value}),customerAddressDetails:{country:$('salesMemoCountry').value.trim(),division:$('salesMemoDivision').value.trim(),district:$('salesMemoDistrict').value.trim(),subDistrict:$('salesMemoSubDistrict').value.trim(),village:$('salesMemoVillage').value.trim(),road:$('salesMemoRoad').value.trim()},initialPayments:{cash:cashPaid,bank:bankPaid},items}};
 db.consumptions=db.consumptions.filter(c=>c.salesMemoId!==id);
 allocated.consumptions.forEach(c=>db.consumptions.push({id:crypto.randomUUID(),...c,salesMemoId:id,salesMemoNo:memoNo,date}));
 if(old){Object.assign(old,values);old.collections=collections;if(!old.recordedAt)old.recordedAt=recordedAt}else db.incomes.unshift({id,...values,recordedAt,collections});
 if(!db.incomeHeads.includes('Sales'))db.incomeHeads.push('Sales');if(!db.incomePeople.includes(incomeBy))db.incomePeople.push(incomeBy);
 resetSalesMemoForm();$('salesMemoWrap').hidden=true;save();
};
function renderSalesMemoList(){
 const list=$('salesMemoList');if(!list)return;
 const memos=db.incomes.filter(x=>x.salesMemo).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 $('salesMemoCount').textContent=`${memos.length} ${memos.length===1?'memo':'memos'}`;
 list.innerHTML=memos.length?memos.map(x=>{
  const memo=x.salesMemo,remaining=incomeOutstanding(x),status=x.paymentType==='Due'?(remaining<=0.000001?'Paid':collectedAmount(x)>0?'Partly paid':'Due'):x.paymentType;
  const count=(memo.items||[]).length;
  return `<article class="sales-memo-row"><div class="item-main"><strong>${esc(memo.memoNo||'Sales memo')}</strong><small>${fmt(x.date)} · ${esc(memo.customerName||'Customer')} · ${count} product ${count===1?'line':'lines'} · ${esc(status||'Paid')}</small></div><strong class="sales-memo-total">${money(x.amount)}</strong><div class="sales-memo-actions"><button type="button" class="edit-btn" data-print-sales="${esc(x.id)}">Print</button><button type="button" class="edit-btn" data-edit-sales="${esc(x.id)}">Edit</button><button type="button" class="delete" data-delete-sales="${esc(x.id)}" aria-label="Delete sales memo ${esc(memo.memoNo||'')}">×</button></div></article>`;
 }).join(''):empty('No sales memos yet. Select New sales memo to record a product sale.');
 list.querySelectorAll('[data-print-sales]').forEach(button=>button.onclick=()=>printSalesMemo(button.dataset.printSales));
 list.querySelectorAll('[data-edit-sales]').forEach(button=>button.onclick=()=>editSalesMemo(button.dataset.editSales));
 list.querySelectorAll('[data-delete-sales]').forEach(button=>button.onclick=()=>deleteIncome(button.dataset.deleteSales));
}
function printSalesMemo(id){
 const x=db.incomes.find(item=>item.id===id&&item.salesMemo);if(!x)return;
 const popup=window.open('','_blank','width=900,height=800');if(!popup){alert('Please allow pop-ups to print the sales memo.');return}
 const memo=x.salesMemo,brand=db.profile.familyName||'DayQuest',seller=db.profile.name||brand,phone=db.profile.phone||'',items=(memo.items||[]).map((item,index)=>`<tr><td>${index+1}</td><td>${esc(item.product)}</td><td class="num">${numberText(item.quantity)} ${esc(item.unit||'pcs')}</td><td class="num">${money(item.rate)}</td><td class="num">${money(item.amount)}</td></tr>`).join('');
 const hasPaymentRecords=incomeCollections(x).length>0;
 const cashReceived=hasPaymentRecords?incomeCollections(x).filter(payment=>(payment.method||'Cash')==='Cash').reduce((total,payment)=>total+Number(payment.amount||0),0):(x.paymentType==='Cash'?Number(x.amount||0):0);
 const bankReceived=hasPaymentRecords?incomeCollections(x).filter(payment=>payment.method==='Bank').reduce((total,payment)=>total+Number(payment.amount||0),0):(x.paymentType==='Bank'?Number(x.amount||0):0);
 const paid=cashReceived+bankReceived,due=Math.max(0,Number(x.amount||0)-paid);
 popup.document.open();popup.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(memo.memoNo||'Sales Memo')}</title><style>@page{size:A4;margin:16mm}*{box-sizing:border-box}body{font:14px Arial,sans-serif;color:#172033;margin:0}.sheet{max-width:780px;margin:0 auto}.head{display:flex;justify-content:space-between;gap:24px;border-bottom:2px solid #263b5c;padding-bottom:16px}.brand{font-size:22px;font-weight:800;color:#263b5c}.sub{color:#687386;font-size:11px;margin-top:5px}.memo-title{text-align:right}.memo-title h1{font-size:24px;margin:0 0 7px}.memo-title strong{font-size:14px}.meta{display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;margin:18px 0 22px;font-size:12px}.meta div{padding:7px 0;border-bottom:1px solid #edf0f4}.meta b{display:block;font-size:10px;color:#7b8798;margin-bottom:4px;text-transform:uppercase}.table{width:100%;border-collapse:collapse;font-size:12px}.table th{background:#f0f3f8;text-align:left;color:#536176}.table th,.table td{padding:10px 8px;border-bottom:1px solid #e7ebf1}.num{text-align:right;white-space:nowrap}.total-box{margin:18px 0 0 auto;width:270px}.total-box div{display:flex;justify-content:space-between;padding:7px 0;font-size:12px}.total-box .grand{font-size:17px;font-weight:800;border-top:2px solid #263b5c;margin-top:5px;padding-top:11px}.note{margin-top:18px;color:#667286;font-size:11px}.sign{display:flex;justify-content:space-between;gap:70px;margin-top:68px}.sign div{border-top:1px solid #8b95a5;padding-top:8px;width:45%;text-align:center;font-size:11px;color:#637087}@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><main class="sheet"><header class="head"><div><div class="brand">${esc(brand)}</div><div class="sub">${esc(seller)}${phone?` · ${esc(phone)}`:''}</div></div><div class="memo-title"><h1>SALES MEMO</h1><strong>${esc(memo.memoNo||'')}</strong></div></header><section class="meta"><div><b>Customer</b>${esc(memo.customerName||'Walk-in customer')}</div><div><b>Memo date</b>${fmt(x.date)}</div><div><b>Phone</b>${esc(memo.customerPhone||'—')}</div><div><b>Prepared by</b>${esc(x.incomeBy||seller)}</div><div style="grid-column:1/-1"><b>Address</b>${esc(memo.customerAddress||'—')}</div></section><table class="table"><thead><tr><th>#</th><th>Product</th><th class="num">Quantity</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead><tbody>${items}</tbody></table><section class="total-box"><div><span>Cash received</span><strong>${money(cashReceived)}</strong></div><div><span>Bank received</span><strong>${money(bankReceived)}</strong></div><div><span>Total received</span><strong>${money(paid)}</strong></div>${due?`<div><span>Balance due</span><strong>${money(due)}</strong></div>`:''}<div class="grand"><span>Total</span><strong>${money(x.amount)}</strong></div></section>${x.note?`<p class="note">Note: ${esc(x.note)}</p>`:''}<section class="sign"><div>Customer signature</div><div>Authorized signature</div></section></main><script>window.addEventListener('load',()=>window.print());<\/script></body></html>`);popup.document.close();popup.focus();
}

function resetIncomeForm(){
 editingIncomeId=null;$('incomeForm').reset();$('incomeDate').value=today();$('incomeDueDate').value='';$('incomeDueDate').disabled=true;if($('incomeSource').options.length)$('incomeSource').selectedIndex=0;
 const preferred=db.profile.name&&db.incomePeople.includes(db.profile.name)?db.profile.name:(db.incomePeople[0]||'Unassigned');$('incomeBy').value=preferred;
 $('incomeDueFields').hidden=true;$('incomeDuePerson').required=false;syncIncomePaymentChecks();
 $('incomeSubmitBtn').textContent='Save income';$('cancelIncomeEdit').hidden=true;$('incomeEditHint').hidden=true;$('incomeTotalPreview').textContent=money(0);
}
function editIncome(id){
 const x=db.incomes.find(item=>item.id===id);if(!x)return;if(x.salesMemo){editSalesMemo(id);return;}
 editingIncomeId=id;ensureOption($('incomeSource'),x.source||'Other');$('incomeSource').value=x.source||'Other';
 const earner=x.incomeBy||'Unassigned';ensureOption($('incomeBy'),earner);$('incomeBy').value=earner;
 $('incomeAmount').value=Number(x.amount||0);$('incomePaymentType').value=x.paymentType||'Cash';
 $('incomeDuePerson').value=x.duePerson||'';$('incomeDueDate').value=x.dueDate||'';updateIncomePaymentType($('incomePaymentType').value);
 $('incomeDate').value=x.date||today();$('incomeNote').value=x.note||'';$('incomeTotalPreview').textContent=money(x.amount||0);
 $('incomeSubmitBtn').textContent='Update income';$('cancelIncomeEdit').hidden=false;$('incomeEditHint').hidden=false;
 $('incomeForm').scrollIntoView({behavior:'smooth',block:'start'});
}
$('cancelIncomeEdit').onclick=resetIncomeForm;
$('incomeForm').onsubmit=e=>{
 e.preventDefault();const source=$('incomeSource').value.trim(),incomeBy=$('incomeBy').value.trim(),amount=Number($('incomeAmount').value),paymentType=$('incomePaymentType').value,duePerson=$('incomeDuePerson').value.trim();
 if(!source||!incomeBy||!(amount>0)||!Number.isFinite(amount)){alert('Select an income type, the person who earned it, and a valid amount.');return}
 if(paymentType==='Due'&&!duePerson){alert('Enter the customer or person who owes you.');$('incomeDuePerson').focus();return}
 if(!db.incomePeople.includes(incomeBy))db.incomePeople.push(incomeBy);
 const values={source,incomeBy,amount,paymentType,duePerson:paymentType==='Due'?duePerson:null,dueDate:paymentType==='Due'?$('incomeDueDate').value||null:null,date:$('incomeDate').value,note:$('incomeNote').value.trim()};
 if(editingIncomeId){const existing=db.incomes.find(x=>x.id===editingIncomeId);if(existing){const hadCollections=incomeCollections(existing).length>0;if(hadCollections&&(values.paymentType!=='Due'||amount<collectedAmount(existing))){alert('This income already has collections. Keep it as Due and set the amount to at least the amount already collected.');return}Object.assign(existing,values);if(paymentType!=='Due')existing.collections=[]}}
 else db.incomes.unshift({id:crypto.randomUUID(),...values,recordedAt:new Date().toISOString(),collections:[]});
 resetIncomeForm();save();
};
function openCollectIncome(id){
 const x=db.incomes.find(item=>item.id===id);if(!x||incomeOutstanding(x)<=0)return;
 collectingIncomeId=id;$('collectIncomeLabel').textContent=`${x.source} · ${x.duePerson||'Customer'}`;$('collectDueRemaining').textContent=`Remaining: ${money(incomeOutstanding(x))}`;
 $('collectAmount').value=incomeOutstanding(x).toFixed(2);$('collectAmount').max=incomeOutstanding(x).toFixed(2);$('collectDate').value=today();$('collectMethod').value='Cash';$('collectNote').value='';$('incomeCollectForm').hidden=false;
 $('incomeCollectForm').scrollIntoView({behavior:'smooth',block:'center'});
}
function closeCollectForm(){collectingIncomeId=null;$('incomeCollectForm').reset();$('collectDate').value=today();$('incomeCollectForm').hidden=true}
$('cancelCollect').onclick=closeCollectForm;
$('incomeCollectForm').onsubmit=e=>{
 e.preventDefault();const x=db.incomes.find(item=>item.id===collectingIncomeId);if(!x)return closeCollectForm();
 const amount=Number($('collectAmount').value),remaining=incomeOutstanding(x);
 if(!(amount>0)||!Number.isFinite(amount)||amount>remaining+0.000001){alert(`Enter an amount greater than 0 and no more than ${money(remaining)}.`);return}
 x.collections=incomeCollections(x);x.collections.push({id:crypto.randomUUID(),amount,date:$('collectDate').value,method:$('collectMethod').value,note:$('collectNote').value.trim(),recordedAt:new Date().toISOString()});
 closeCollectForm();save();
};
async function deleteIncome(id){const item=db.incomes.find(x=>x.id===id);if(!item)return;const message=item.salesMemo?'Delete this sales memo and its collection history? Sold inventory quantities will be returned to stock.':'Delete this income entry and its collection history?';if(await window.dayQuestConfirm('DayQuest: '+message)){if(collectingIncomeId===id)closeCollectForm();if(editingIncomeId===id)resetIncomeForm();if(editingSalesMemoId===id){resetSalesMemoForm();$('salesMemoWrap').hidden=true}if(item.salesMemo)db.consumptions=db.consumptions.filter(c=>c.salesMemoId!==id);db.incomes=db.incomes.filter(x=>x.id!==id);save()}}
$('incomeDateFilter').onchange=render;
$('incomeHeadFilter').onchange=render;
$('incomePersonFilter').onchange=render;
$('reportIncomePersonFilter').onchange=renderReport;
$('productReportFromDate').onchange=renderReport;
$('productReportToDate').onchange=renderReport;
$('showDueAccounts').onclick=()=>renderReport();
$('memberProductFilter').onchange=renderReport;
$('costGroupBy').onchange=renderReport;

const REPORT_TITLES={purchase:'Purchase Reports',assets:'Assets',members:'Members Report',production:'Production Report',creditors:'Creditors',debitors:'Debtors',cost:'Cost Report',income:'Income Report',sales:'Sales Report'};
let reportPresentationReady=false;
function prepareReportPresentation(){
 if(reportPresentationReady)return;reportPresentationReady=true;
 document.querySelectorAll('[data-report-pane]').forEach(pane=>{
  const key=pane.dataset.reportPane,title=REPORT_TITLES[key]||'Report';
  const detail=document.createElement('details');detail.className='report-detail-disclosure';
  const summary=document.createElement('summary');summary.className='report-detail-summary';summary.innerHTML=`<span>${title}</span><span class="report-summary-metrics" data-report-summary="${key}">Summary</span><span class="report-summary-arrow" aria-hidden="true">▾</span>`;
  const content=document.createElement('div');content.className='report-detail-body';
  while(pane.firstChild)content.appendChild(pane.firstChild);
  detail.append(summary,content);pane.append(detail);
 });
 const exportSelect=$('reportExportFormat');
 if(exportSelect)exportSelect.addEventListener('change',()=>{
  const format=exportSelect.value;if(!format)return;
  const selected=document.querySelector('[data-report-go].active')?.dataset.reportGo||'members';
  const from=$('productReportFromDate')?.value||'',to=$('productReportToDate')?.value||'';
  if(selected==='all'){alert('Choose an individual report from the Reports menu before exporting.');exportSelect.value='';return}
  if(!from||!to||from>to){alert('Select a valid From and To date range before continuing.');exportSelect.value='';return}
  if(format==='chart'&&selected==='cost'){
   renderReport();
   if($('costChartPageTotal'))$('costChartPageTotal').textContent=$('reportTotal').textContent;
   if($('costChartPageRange'))$('costChartPageRange').textContent=$('reportRange').textContent;
   setTab('costChartPage');
  }else if(format==='chart'){alert('Show Chart is available for the Cost report.');}
  else exportReport(selected,format);
  exportSelect.value='';
 });
}
function reportMetricText(id){const node=$(id);return node?node.textContent.trim():''}
function reportSummaryMetrics(key){
 const from=$('productReportFromDate')?.value||'',to=$('productReportToDate')?.value||'';
 if(!from||!to||from>to)return 'Select a valid date range';
 if(key==='purchase'){const bills=db.purchaseBills.filter(b=>b.date>=from&&b.date<=to),total=bills.reduce((t,b)=>t+billTotal(b),0);return `${money(total)} · ${bills.length} bills`}
 if(key==='assets')return `${reportMetricText('assetPurchaseTotal')} · ${reportMetricText('assetPurchaseLines')} lines`;
 if(key==='members')return `${reportMetricText('familyCostTotal')} shared · ${reportMetricText('memberDirectCostTotal')} direct`;
 if(key==='production')return `${reportMetricText('productionReportCost')} · ${reportMetricText('productionReportBatchCount')} batches`;
 if(key==='creditors')return `${money(latestCreditorOutstandingTotal)} outstanding`;
 if(key==='debitors')return `${reportMetricText('owedToMeTotal')} receivable`;
 if(key==='cost')return `${reportMetricText('reportTotal')} total cost`;
 if(key==='income')return `${reportMetricText('reportIncomeTotal')} recorded · ${reportMetricText('reportIncomeCollected')} received`;
 return '';
}
function updateReportSummaryMetrics(){
 Object.keys(REPORT_TITLES).forEach(key=>{const node=document.querySelector(`[data-report-summary="${key}"]`);if(node)node.textContent=reportSummaryMetrics(key)});
}
function reportPurchaseRows(from,to){
 const settlements=supplierBillSettlementByBill(to),out=[];
 db.purchaseBills.filter(b=>String(b.date||'')>=from&&String(b.date||'')<=to).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))).forEach(bill=>{
  const total=billTotal(bill),directPaid=Math.max(0,Number(bill.cashPaid||0))+Math.max(0,Number(bill.bankPaid||0));
  const settlement=settlements.get(String(bill.id))||{paid:0,discount:0,remaining:billCredit(bill)};
  const paid=Math.min(total,directPaid+Number(settlement.paid||0)),due=Math.max(0,Number(settlement.remaining??billCredit(bill)));
  (bill.lines||[]).forEach((line,index)=>{
   const lineAmount=purchaseLineCost(bill,line),billLineAmount=purchaseBillLineBillAmount(bill,line),share=total>0?billLineAmount/total:0,transitShare=Math.max(0,lineAmount-billLineAmount),lineId=line.id||String(index),quantity=Math.max(0,Number(line.quantity||0));
   const used=usedStockQuantity({billId:bill.id,lineId},{asOfDate:to}),stock=Math.max(0,quantity-used);
   const productDefaults=productMasterDefaults(line.product)||{};
   out.push([fmt(bill.date),bill.billNo||'',bill.supplier||'Unassigned Supplier',productDefaults.category||line.category||bill.category||'Uncategorised',productDefaults.productType||line.productType||'Other',line.product||'Unspecified product',quantity?`${numberText(quantity)} ${line.unit||'pcs'}`:'—',money(Number(line.rate||0)),money(lineAmount),money(paid*share+transitShare),money(due*share),`${numberText(stock)} ${line.unit||'pcs'}`]);
  });
 });
 return out;
}
function reportMemberSections(from,to){
 const entries=[];
 db.expenses.filter(x=>String(x.date||'')>=from&&String(x.date||'')<=to).forEach(x=>entries.push({date:x.date,source:'Expense',product:x.name||x.note||x.category||'Expense',quantity:Number(x.quantity||0)?`${numberText(x.quantity)} ${x.unit||''}`.trim():'—',amount:Number(x.amount||0),members:assignedMembers(x)}));
 db.purchaseBills.filter(b=>String(b.date||'')>=from&&String(b.date||'')<=to).forEach(b=>(b.lines||[]).forEach(line=>entries.push({date:b.date,source:'Purchase',product:line.product||'Product',quantity:`${numberText(line.quantity||0)} ${line.unit||'pcs'}`,amount:purchaseLineCost(b,line),members:assignedMembers(line)})));
 db.productions.filter(p=>String(p.date||'')>=from&&String(p.date||'')<=to&&Number(p.overheadCost||0)>0).forEach(p=>entries.push({date:p.date,source:'Production overhead',product:p.product||'Produced product',quantity:`${numberText(p.quantity||0)} ${p.unit||'pcs'}`,amount:Number(p.overheadCost||0),members:uniquePeople(p.overheadMembers||[])}));
 const detail=[],summary=new Map();
 entries.forEach(entry=>{
  const owners=uniquePeople(entry.members),share=owners.length?entry.amount/owners.length:0;
  if(!owners.length){detail.push([fmt(entry.date),'Unassigned',entry.source,entry.product,entry.quantity,money(entry.amount),'—','—']);return}
  owners.forEach(name=>{
   detail.push([fmt(entry.date),name,entry.source,entry.product,entry.quantity,money(entry.amount),money(share),owners.join(', ')]);
   const key=name.toLocaleLowerCase(),row=summary.get(key)||{name,direct:0,shared:0,total:0};
   if(owners.length===1)row.direct+=share;else row.shared+=share;row.total+=share;summary.set(key,row);
  });
 });
 const summaryRows=[...summary.values()].sort((a,b)=>a.name.localeCompare(b.name)).map(x=>[x.name,money(x.direct),money(x.shared),money(x.total)]);
 const guestRows=db.guests.filter(g=>guestOverlapsRange(g,from,to)).map(g=>[g.members.join(', '),fmt(g.entryDate),g.outDate?fmt(g.outDate):'Not left yet',g.purpose||'—']);
 return {summaryRows,detailRows:detail,guestRows};
}
function reportProductionRows(from,to){
 return db.productions.filter(p=>String(p.date||'')>=from&&String(p.date||'')<=to).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))).map(p=>[
  fmt(p.date),p.productionNo||'',p.product||'',p.productType||'Other',p.spec||'—',`${numberText(p.quantity||0)} ${p.unit||'pcs'}`,money(p.ingredientCost),money(p.electricityCost),money(p.transitCost),money(p.totalCost),money(p.unitCost),(p.inputs||[]).map(i=>`${i.product} ${numberText(i.quantity)} ${i.unit||''} (${money(i.cost)})`).join('; ')
 ]);
}
function reportCreditorRows(from,to){
 const rows=[],settlements=supplierBillSettlementByBill(to);
 db.purchaseBills.filter(b=>String(b.date||'')<=to).forEach(b=>{
  const settlement=settlements.get(String(b.id))||{paid:0,discount:0,remaining:billCredit(b)};
  if(!(String(b.date||'')>=from&&String(b.date||'')<=to))return;
  rows.push([fmt(b.date),b.supplier||'Unassigned Supplier','Purchase',b.billNo||'',money(billTotal(b)),money(Math.max(0,Number(b.cashPaid||0))+Math.max(0,Number(b.bankPaid||0))+Number(settlement.paid||0)),money(settlement.discount||0),money(settlement.remaining||0)]);
 });
 db.expenses.filter(x=>x.paymentType==='Due'&&x.dueDirection==='i_owe'&&String(x.date||'')<=to).forEach(x=>{
  const due=expenseOutstandingAt(x,to);if(!(String(x.date||'')>=from&&String(x.date||'')<=to))return;
  const settled=expenseSettlements(x).filter(s=>!s.date||String(s.date)<=to).reduce((t,s)=>t+Number(s.amount||0),0);
  rows.push([fmt(x.date),x.duePerson||'Unknown creditor','Expense due',x.name||x.category||x.note||'',money(x.amount),money(settled),'—',money(due)]);
 });
 (db.profile?.openingCreditors||[]).filter(x=>(String(x.date||'')>=from&&String(x.date||'')<=to)||((x.settlements||[]).some(s=>String(s.date||'')>=from&&String(s.date||'')<=to))).forEach(x=>{
  const settled=(x.settlements||[]).filter(s=>!s.date||String(s.date)<=to).reduce((t,s)=>t+Number(s.amount||0),0),due=Math.max(0,Number(x.amount||0)-settled);
  rows.push([fmt(x.date||from),x.party||'Unknown creditor','Starting','Starting balance',money(x.amount),money(settled),'—',money(due)]);
 });
 return rows.sort((a,b)=>String(a[0]).localeCompare(String(b[0])));
}
function reportDebtorRows(from,to){
 const rows=[];
 db.expenses.filter(x=>x.paymentType==='Due'&&x.dueDirection==='owed_to_me'&&String(x.date||'')<=to).forEach(x=>{
  const due=expenseOutstandingAt(x,to);if(!(String(x.date||'')>=from&&String(x.date||'')<=to))return;
  const received=expenseSettlements(x).filter(s=>!s.date||String(s.date)<=to).reduce((t,s)=>t+Number(s.amount||0),0);
  rows.push([fmt(x.date),x.duePerson||'Unknown debtor','Receivable expense',x.name||x.category||x.note||'',money(x.amount),money(received),money(due)]);
 });
 db.incomes.filter(x=>x.paymentType==='Due'&&String(x.date||'')<=to).forEach(x=>{
  const due=incomeOutstandingAt(x,to);if(!(String(x.date||'')>=from&&String(x.date||'')<=to))return;
  const received=incomeCollections(x).filter(c=>!c.date||String(c.date)<=to).reduce((t,c)=>t+Number(c.amount||0),0);
  rows.push([fmt(x.date),x.duePerson||'Unknown customer','Income due',x.source||'Income',money(x.amount),money(received),money(due)]);
 });
 (db.profile?.openingDebtors||[]).filter(x=>(String(x.date||'')>=from&&String(x.date||'')<=to)||((x.settlements||[]).some(s=>String(s.date||'')>=from&&String(s.date||'')<=to))).forEach(x=>{
  const received=(x.settlements||[]).filter(s=>!s.date||String(s.date)<=to).reduce((t,s)=>t+Number(s.amount||0),0),due=Math.max(0,Number(x.amount||0)-received);
  rows.push([fmt(x.date||from),x.party||'Unknown debtor','Starting','Starting balance',money(x.amount),money(received),money(due)]);
 });
 return rows.sort((a,b)=>String(a[0]).localeCompare(String(b[0])));
}
function reportIncomeRows(from,to){
 return db.incomes.filter(x=>!x.salesMemo&&String(x.date||'')>=from&&String(x.date||'')<=to).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))).map(x=>{
  const received=x.paymentType==='Due'?incomeCollections(x).filter(c=>!c.date||String(c.date)<=to).reduce((t,c)=>t+Number(c.amount||0),0):Number(x.amount||0);
  return [fmt(x.date),'Income entry',x.source||'Other',x.description||x.note||'—',x.incomeBy||'Unassigned',x.paymentType||'Cash',money(x.amount),money(received),money(x.paymentType==='Due'?incomeOutstandingAt(x,to):0)];
 });
}
function reportSalesRows(from,to){return db.incomes.filter(x=>x.salesMemo&&x.date>=from&&x.date<=to).map(x=>{const m=x.salesMemo,items=m.items||[],p=incomeCollections(x),col=p.filter(c=>!c.date||c.date<=to).reduce((t,c)=>t+Number(c.amount||0),0);return [fmt(x.date),m.memoNo||'—',m.customerName||'—',m.customerPhone||'—',x.incomeBy||'Unassigned',items.map(i=>i.product+' · '+numberText(i.quantity)+' '+(i.unit||'pcs')).join('; '),money(x.amount),money(m.initialPayments?.cash||0),money(m.initialPayments?.bank||0),money(col),money(incomeOutstandingAt(x,to))]})}
function reportSalesCollectionRows(from,to){const rows=[];db.incomes.filter(x=>x.salesMemo).forEach(x=>incomeCollections(x).filter(c=>c.date>=from&&c.date<=to).forEach(c=>rows.push({date:c.date,row:[fmt(c.date),x.salesMemo.memoNo||'—',x.salesMemo.customerName||'—',x.incomeBy||'Unassigned',money(c.amount),c.method||'Cash']})));return rows.sort((a,b)=>a.date.localeCompare(b.date)).map(x=>x.row)}
function reportIncomeCollectionRows(from,to){
 const rows=[];
 db.incomes.filter(x=>!x.salesMemo).forEach(x=>incomeCollections(x).filter(c=>String(c.date||'')>=from&&String(c.date||'')<=to).forEach(c=>rows.push({date:String(c.date||''),row:[fmt(c.date),'Collection',x.source||'Other',x.description||x.note||'—',x.incomeBy||'Unassigned',c.method||'Cash',money(c.amount),money(c.amount),money(incomeOutstandingAt(x,to))]})));
 return rows.sort((a,b)=>a.date.localeCompare(b.date)).map(item=>item.row);
}
function reportAssetRows(from,to){return reportPurchaseRows(from,to).filter((row)=>String(row[3]||'').toLocaleLowerCase()==='assets')}
function reportCostRows(from,to){
 return buildCostReportRows(from,to).map(row=>[fmt(row.date),row.product,row.quantity,row.rate,money(row.paidAmount),money(row.dueAmount),row.supplier,row.inventoryStock]);
}
function reportTableSections(keys,from,to){
 const sections=[];
 keys.forEach(key=>{
  if(key==='purchase')sections.push({title:REPORT_TITLES[key],headers:['Date','Bill No.','Supplier','Category','Product Type','Product Name','Quantity','Rate','Line Cost','Paid Amount','Due Amount','Inventory Stock'],rows:reportPurchaseRows(from,to)});
  else if(key==='assets')sections.push({title:REPORT_TITLES[key],headers:['Date','Bill No.','Supplier','Category','Product Type','Asset / Product','Quantity','Rate','Line Cost','Paid Amount','Due Amount','Inventory Stock'],rows:reportAssetRows(from,to)});
  else if(key==='cost')sections.push({title:REPORT_TITLES[key],headers:['Date of Cost','Product Name','Quantity','Rate','Paid Amount','Due Amount','Supplier','Inventory Stock'],rows:reportCostRows(from,to)});
  else if(key==='production')sections.push({title:REPORT_TITLES[key],headers:['Production Date','Production No.','Finished Product','Product Type','Size','Produced Quantity','Material Cost','Electricity Cost','Transit Cost','Total Cost','Unit Cost','Materials Used'],rows:reportProductionRows(from,to)});
  else if(key==='members'){
   const member=reportMemberSections(from,to);
   sections.push({title:'Members Report · Member Cost Summary',headers:['Member','Personal Cost','Shared Cost Share','Total Member Cost'],rows:member.summaryRows});
   sections.push({title:'Members Report · Individual Cost Entries',headers:['Date','Member','Source','Product / Description','Quantity','Full Entry Cost','Member Share','All Cost Owners'],rows:member.detailRows});
   sections.push({title:'Members Report · Guest Stays',headers:['Guest Members','Entry Date','Out Date','Purpose'],rows:member.guestRows});
  }
  else if(key==='creditors')sections.push({title:REPORT_TITLES[key],headers:['Date','Creditor / Supplier','Entry Type','Bill / Description','Original Amount','Paid / Settled','Discount','Outstanding Due'],rows:reportCreditorRows(from,to)});
  else if(key==='debitors')sections.push({title:REPORT_TITLES[key],headers:['Date','Debtor / Customer','Entry Type','Description','Original Amount','Received / Collected','Outstanding Receivable'],rows:reportDebtorRows(from,to)});
  else if(key==='income'){
   const headers=['Date','Entry Type','Income Type','Description','Received From / Person','Payment Method','Recorded Amount','Collected Amount','Due Amount'];
   sections.push({title:'Income Report · Income Entries',headers,rows:reportIncomeRows(from,to)});
   sections.push({title:'Income Report · Collections Received',headers,rows:reportIncomeCollectionRows(from,to)});
  }
  else if(key==='sales'){
   sections.push({title:'Sales Report · Sales Memos',headers:['Date','Memo No.','Customer','Phone','Prepared By','Products','Sales Total','Cash Received','Bank Received','Total Collected','Due Amount'],rows:reportSalesRows(from,to)});
   sections.push({title:'Sales Report · Collections',headers:['Collection Date','Memo No.','Customer','Received By','Collection Amount','Method'],rows:reportSalesCollectionRows(from,to)});
  }
 });
 return sections;
}
function reportDocumentHtml(keys){
 const from=$('productReportFromDate')?.value||'',to=$('productReportToDate')?.value||'';
 const sections=reportTableSections(keys,from,to),sectionHtml=sections.map(section=>{
  const headers=section.headers.map(value=>`<th>${esc(value)}</th>`).join('');
  const rows=section.rows.map(row=>`<tr>${row.map(value=>`<td>${esc(value??'—')}</td>`).join('')}</tr>`).join('');
  const emptyRow=`<tr><td colspan="${section.headers.length}">No entries in the selected date range.</td></tr>`;
  return `<section class="report-section"><h2>${esc(section.title)}</h2><table><thead><tr>${headers}</tr></thead><tbody>${rows||emptyRow}</tbody></table></section>`;
 }).join('');
 const title=keys.length===1?REPORT_TITLES[keys[0]]:'DayQuest · All Reports';
 return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>@page{size:landscape;margin:10mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#182337;padding:18px}h1{font-size:21px;margin:0 0 5px}.period{font-size:11px;color:#667085;margin:0 0 16px}.report-section{margin:0 0 22px;break-inside:auto}.report-section h2{font-size:14px;margin:0 0 7px;padding:0 0 5px;border-bottom:1px solid #cbd3df}table{border-collapse:collapse;width:100%;font-size:8px;table-layout:auto}th,td{border:1px solid #cbd3df;padding:5px 5px;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{background:#edf1f6;white-space:normal;font-weight:700}tbody tr:nth-child(even){background:#fafbfd}thead{display:table-header-group}tr{break-inside:avoid}@media print{body{padding:0}h1{font-size:18px}.report-section{break-before:auto}.report-section h2{break-after:avoid}}</style></head><body><h1>${esc(title)}</h1><p class="period">Reporting period: ${esc(from)} to ${esc(to)}</p>${sectionHtml||'<p>No report data available.</p>'}</body></html>`;
}
function exportReport(key,format){
 const keys=key==='all'?Object.keys(REPORT_TITLES):[key];
 if(format==='excel'){
  const html=key==='cost'?costReportDocumentHtml():reportDocumentHtml(keys),blob=new Blob([html],{type:'application/vnd.ms-excel;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`dayquest-${key}-report-${today()}.xls`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
 }
 const popup=window.open('','_blank');if(!popup){alert('Allow pop-ups for DayQuest to print or save this report as PDF.');return}
 popup.document.open();popup.document.write(key==='cost'?costReportDocumentHtml():reportDocumentHtml(keys));popup.document.close();popup.focus();setTimeout(()=>{try{popup.print()}catch{}},350);
}
function activateReportSection(key){
 const known=['members','production','cost','income','sales','creditors','debitors','assets','purchase'];
 const selected=key==='all'?'all':(known.includes(key)?key:'members');
 activeReportSectionKey=selected;
 prepareReportPresentation();
 const costGroupControl=document.querySelector('.report-cost-group-control');if(costGroupControl)costGroupControl.hidden=selected!=='cost';

 document.querySelectorAll('[data-report-go]').forEach(item=>item.classList.toggle('active',item.dataset.reportGo===selected));
 document.querySelectorAll('[data-report-pane]').forEach(pane=>{
  const visible=selected==='all'||pane.dataset.reportPane===selected;pane.hidden=!visible;pane.classList.toggle('report-pane-all',selected==='all');pane.classList.toggle('report-pane-single',selected!=='all');
  const detail=pane.querySelector('.report-detail-disclosure');if(detail){detail.open=selected!=='all';}
 });
 const accountPage=['creditors','debitors'].includes(selected);
 const showDueButton=$('showDueAccounts');if(showDueButton)showDueButton.hidden=!accountPage;
 const reportMenuSection=document.querySelector('[data-menu-section="reports"]');
 setSideMenuSectionOpen(reportMenuSection,true);
 updateReportSummaryMetrics();
 updatePageBalanceTitle('reports');
 const target=selected==='all'?document.querySelector('[data-report-pane="purchase"]'):document.querySelector(`[data-report-pane="${selected}"]`);
 if(target&&$('reports')?.classList.contains('active'))target.scrollIntoView({behavior:'smooth',block:'start'});
}

// Capture report navigation before the sidebar's hold-to-reorder handlers.
document.addEventListener('click',event=>{
 const target=event.target;
 const button=target?.closest?.('#sideNav [data-report-go]');
 if(!button)return;
 event.preventDefault();
 event.stopPropagation();
 event.stopImmediatePropagation();
 const reportKey=button.dataset.reportGo;
 try{
  if(document.querySelector('.panel.active')?.id!=='reports')setTab('reports');
  renderReport();
  activateReportSection(reportKey);
 }catch(error){
  console.error('Reports submenu navigation failed:',error);
  document.querySelectorAll('.panel').forEach(panel=>panel.classList.toggle('active',panel.id==='reports'));
  activateReportSection(reportKey);
  updateBackButton();
 }
 if(window.innerWidth<760)closeSidebar();
},true);
function setColorDropdown(prefix,color){
 const select=$(prefix+'Select'),input=$(prefix+'Input'),value=$(prefix+'Value'),swatch=$(prefix+'Swatch');
 const normalized=String(color||'').toLowerCase();
 const hasPreset=!!select&&Array.from(select.options).some(option=>option.value===normalized);
 if(select)select.value=hasPreset?normalized:'other';
 if(input&&/^#[0-9a-f]{6}$/i.test(normalized))input.value=normalized;
 if(value)value.textContent=normalized.toUpperCase();
 if(swatch)swatch.style.background=normalized||'#f3f5f9';
}
function openCustomColorPicker(prefix){
 const input=$(prefix+'Input');
 if(input){
  try{if(typeof input.showPicker==='function')input.showPicker();else input.click()}catch{input.click()}
 }
}
function applyThemeColor(color,persist=true){
 if(!/^#[0-9a-f]{6}$/i.test(String(color||'')))return;
 const normalized=String(color).toLowerCase();
 document.documentElement.style.setProperty('--accent-color',normalized);
 const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.content=normalized;
 setColorDropdown('themeColor',normalized);
 if(persist){db.settings=db.settings||{};db.settings.themeColor=normalized;localSaveOnly()}
}
function applyFontColor(color,persist=true){
 if(!/^#[0-9a-f]{6}$/i.test(String(color||'')))return;
 const value=String(color).toLowerCase();
 document.documentElement.style.setProperty('--dq-font-color',value);
 const input=$('fontColorInput'),select=$('fontColorSelect'),swatch=$('fontColorSwatch'),label=$('fontColorValue');
 if(input)input.value=value;if(swatch)swatch.style.background=value;if(label)label.textContent=value.toUpperCase();
 if(select){const preset=[...select.options].some(option=>option.value.toLowerCase()===value.toLowerCase());select.value=preset?value:'other';}
 if(persist){db.settings.fontColor=value;save();}
}

function applyQuickButtonColor(color,persist=true){
 if(!/^#[0-9a-f]{6}$/i.test(String(color||'')))return;
 const normalized=String(color).toLowerCase();
 document.documentElement.style.setProperty('--quick-button-color',normalized);
 setColorDropdown('quickButtonColor',normalized);
 if(persist){db.settings=db.settings||{};db.settings.quickButtonColor=normalized;localSaveOnly()}
}
function applyBackgroundColor(color,persist=true){
 if(!/^#[0-9a-f]{6}$/i.test(String(color||'')))return;
 const normalized=String(color).toLowerCase();
 document.documentElement.style.setProperty('--page-background',normalized);
 setColorDropdown('backgroundColor',normalized);
 if(persist){db.settings=db.settings||{};db.settings.backgroundColor=normalized;localSaveOnly()}
}
function getReadableTextColor(color,light='#ffffff',dark='#172033'){
 const hex=String(color||'').replace('#','');
 if(!/^[0-9a-f]{6}$/i.test(hex))return light;
 const r=parseInt(hex.slice(0,2),16),g=parseInt(hex.slice(2,4),16),b=parseInt(hex.slice(4,6),16);
 const luminance=(0.299*r+0.587*g+0.114*b);
 return luminance>158?dark:light;
}
function applySideMenuColor(color,persist=true){
 if(!/^#[0-9a-f]{6}$/i.test(String(color||'')))return;
 const normalized=String(color).toLowerCase();
 const root=document.documentElement;
 root.style.setProperty('--sidebar-color',normalized);
 root.style.setProperty('--sidebar-text-color',getReadableTextColor(normalized));
 root.style.setProperty('--sidebar-muted-color',getReadableTextColor(normalized,'#d2dbe8','#45546a'));
 setColorDropdown('sideMenuColor',normalized);
 if(persist){db.settings=db.settings||{};db.settings.sideMenuColor=normalized;localSaveOnly()}
}
function applyTopBarColor(color,persist=true){
 if(!/^#[0-9a-f]{6}$/i.test(String(color||'')))return;
 const normalized=String(color).toLowerCase();
 document.documentElement.style.setProperty('--topbar-color',normalized);
 document.documentElement.style.setProperty('--topbar-text-color',getReadableTextColor(normalized));
 setColorDropdown('topBarColor',normalized);
 if(persist){db.settings=db.settings||{};db.settings.topBarColor=normalized;localSaveOnly()}
}
applySideMenuColor(db.settings.sideMenuColor||'#111d30',false);
applyTopBarColor(db.settings.topBarColor||'#101827',false);
applyQuickButtonColor(db.settings.quickButtonColor||'#ee7d2f',false);
applyBackgroundColor(db.settings.backgroundColor||'#f3f5f9',false);applyFontColor(db.settings.fontColor||'#263b5c',false);

const SETTINGS_MASTER_CONFIG={
 supplier:{list:'settingsSupplierList',array:'suppliers',input:'newSettingSupplier',form:'addSettingSupplierForm',title:'supplier'},
 productType:{list:'settingsProductTypeList',array:'productTypes',input:'newSettingProductType',form:'addSettingProductTypeForm',title:'product type'},
 unit:{list:'settingsUnitList',array:'units',input:'newSettingUnit',form:'addSettingUnitForm',title:'unit'}
};
function renderMasterLists(){
 Object.entries(SETTINGS_MASTER_CONFIG).forEach(([kind,cfg])=>{
  const list=$(cfg.list);if(!list)return;const values=db[cfg.array]||[];
  list.innerHTML=values.map((name,index)=>{
   const quickToggle=kind==='supplier'?(`<label class="quick-supplier-toggle" title="Show this supplier on Overview"><input type="checkbox" data-master-quick-supplier="${esc(name)}" ${db.quickSuppliers.includes(name)?'checked':''}><span>Q</span></label>`):'';
   const supplierDetail=kind==='supplier'?(db.supplierDetails[name]||{}):null;
   const subline=kind==='supplier'?[supplierDetail.ownerName,supplierDetail.address].filter(Boolean).join(' · '):'Available for new entries';
   return `<div class="category-setting-row"><span><strong>${esc(name)}</strong><small>${esc(subline||'Available for new entries')}</small></span><div>${quickToggle}<button type="button" class="edit-btn" data-master-rename="${kind}" data-index="${index}">Rename</button><button type="button" class="delete" data-master-delete="${kind}" data-index="${index}" aria-label="Delete ${esc(name)}">×</button></div></div>`;
  }).join('')||empty(`No ${cfg.title}s added yet.`);
  list.querySelectorAll('[data-master-quick-supplier]').forEach(input=>input.onchange=()=>{
   const name=input.dataset.masterQuickSupplier;
   if(input.checked&&!db.quickSuppliers.includes(name))db.quickSuppliers.push(name);
   if(!input.checked)db.quickSuppliers=db.quickSuppliers.filter(value=>value!==name);
   save();
  });
  list.querySelectorAll('[data-master-rename]').forEach(button=>button.onclick=()=>renameMasterValue(kind,Number(button.dataset.index)));
  list.querySelectorAll('[data-master-delete]').forEach(button=>button.onclick=()=>deleteMasterValue(kind,Number(button.dataset.index)));
 });
}
function productCatalogOptions(values,selected,fallback){
 const all=[...new Set([...(values||[]),fallback].filter(Boolean))];
 return all.map(value=>`<option value="${esc(value)}" ${productMasterKey(value)===productMasterKey(selected)?'selected':''}>${esc(value)}</option>`).join('');
}
function updateNewProductCatalogDefaults(){
 const english=String($('newProductCatalogName')?.value||''),bangla=String($('newProductCatalogBangla')?.value||''),defaults=defaultProductClassification(english,bangla);
 const category=$('newProductCatalogCategory'),type=$('newProductCatalogType'),meal=$('newProductCatalogMeal');
 if(category&&!category.dataset.userSelected)category.value=defaults.category;
 if(type&&!type.dataset.userSelected)type.value=defaults.productType;
 if(meal&&!meal.dataset.userSelected)meal.checked=defaults.meal;
}
function renderProductCatalogSettings(){
 const categorySelect=$('newProductCatalogCategory'),typeSelect=$('newProductCatalogType');
 if(categorySelect){const selected=categorySelect.value||defaultProductClassification($('newProductCatalogName')?.value||'').category;categorySelect.innerHTML=productCatalogOptions(db.purchaseCategories,selected,'Other');categorySelect.value=selected}
 if(typeSelect){const selected=typeSelect.value||defaultProductClassification($('newProductCatalogName')?.value||'').productType;typeSelect.innerHTML=productCatalogOptions(db.productTypes,selected,'Other');typeSelect.value=selected}
 const list=$('productCatalogSettingsList');if(!list)return;
 db.productDictionary.sort((x,y)=>x.english.localeCompare(y.english,undefined,{sensitivity:'base'}));
 const query=String($('productCatalogSearch')?.value||'').trim().toLocaleLowerCase();
 const entries=db.productDictionary.map((entry,index)=>({entry,index}))
  .filter(({entry})=>!query||entry.english.toLocaleLowerCase().includes(query)||String(entry.bangla||'').toLocaleLowerCase().includes(query)||(entry.aliases||[]).some(alias=>String(alias).toLocaleLowerCase().includes(query)));
 list.innerHTML=entries.map(({entry,index})=>`<article class="product-catalog-row" data-product-catalog-row="${index}">
  <label>English <input data-product-catalog-english value="${esc(entry.english)}" maxlength="80" required></label>
  <label>বাংলা <input data-product-catalog-bangla value="${esc(entry.bangla||'')}" maxlength="80" lang="bn" placeholder="বাংলা নাম"></label>
  <label>Category <select data-product-catalog-category>${productCatalogOptions(db.purchaseCategories,entry.category,'Other')}</select></label>
  <label>Type <select data-product-catalog-type>${productCatalogOptions(db.productTypes,entry.productType,'Other')}</select></label>
  <label class="product-catalog-meal"><input type="checkbox" data-product-catalog-meal ${entry.meal?'checked':''}> Meals</label>
  <div class="product-catalog-actions"><button type="button" class="edit-btn" data-product-catalog-save="${index}">Save</button><button type="button" class="delete" data-product-catalog-delete="${index}" aria-label="Delete ${esc(entry.english)}">×</button></div>
 </article>`).join('')||empty('No products found. Add a product above or clear the search.');
 if($('productCatalogCount'))$('productCatalogCount').textContent=`${db.productDictionary.length} products`;
 list.querySelectorAll('[data-product-catalog-save]').forEach(button=>button.onclick=async()=>{
  const index=Number(button.dataset.productCatalogSave),entry=db.productDictionary[index],row=button.closest('[data-product-catalog-row]');if(!entry||!row)return;
  const english=normalizeProductIdentity(row.querySelector('[data-product-catalog-english]')?.value),bangla=normalizeProductIdentity(row.querySelector('[data-product-catalog-bangla]')?.value||'');
  if(!english){alert('Enter an English product name.');return}
  if(db.productDictionary.some((item,i)=>i!==index&&productMasterKey(item.english)===productMasterKey(english))){alert('That product already exists in the Product Catalogue.');return}
  if(productMasterKey(english)!==productMasterKey(entry.english)&&!renameProductCatalogEntry(index,english))return;
  const current=db.productDictionary[index];if(!current)return;
  current.bangla=bangla;
  current.category=String(row.querySelector('[data-product-catalog-category]')?.value||'Other');
  current.productType=String(row.querySelector('[data-product-catalog-type]')?.value||'Other');
  current.meal=!!row.querySelector('[data-product-catalog-meal]')?.checked;
  syncProductCatalogEntry(current);db.productDictionary=normalizeProductDictionary(db.productDictionary);
  save();renderProductCatalogSettings();renderProductNameSuggestions();
 });
 list.querySelectorAll('[data-product-catalog-delete]').forEach(button=>button.onclick=()=>deleteProductCatalogEntry(Number(button.dataset.productCatalogDelete)));
}
function renameProductCatalogEntry(index,nextValue){
 const entry=db.productDictionary[index];if(!entry)return false;
 const old=entry.english,next=normalizeProductIdentity(nextValue);if(!next){alert('Product name cannot be empty.');return false}
 if(db.productDictionary.some((item,i)=>i!==index&&productMasterKey(item.english)===productMasterKey(next))){alert('That product already exists in the Product Catalogue.');return false}
 const oldKey=productMasterKey(old),newKey=productMasterKey(next);
 const isMatch=value=>productMasterKey(resolvePurchaseProductName(value))===oldKey;
 db.purchaseBills.forEach(bill=>(bill.lines||[]).forEach(line=>{if(isMatch(line.product))line.product=next}));
 db.productions.forEach(production=>{if(isMatch(production.product))production.product=next;(production.inputs||[]).forEach(input=>{if(isMatch(input.product))input.product=next})});
 db.consumptions.forEach(item=>{if(isMatch(item.product))item.product=next});
 db.incomes.forEach(item=>(item.salesMemo?.items||[]).forEach(line=>{if(isMatch(line.product))line.product=next}));
 db.bazarLists.forEach(list=>(list.items||[]).forEach(item=>{if(isMatch(item.product))item.product=next}));
 db.productNames=db.productNames.map(name=>productMasterKey(name)===oldKey?next:name);
 const legacy=db.productDefaults[oldKey]||{};
 delete db.productDefaults[oldKey];
 entry.english=next;
 db.productDefaults[newKey]={...legacy,product:next,category:entry.category||legacy.category||'Other',productType:entry.productType||legacy.productType||'Other',updatedAt:today()};
 return true;
}
async function deleteProductCatalogEntry(index){
 const entry=db.productDictionary[index];if(!entry)return;
 const product=entry.english,key=productMasterKey(product);
 const isMatch=value=>productMasterKey(resolvePurchaseProductName(value))===key;
 const used=db.purchaseBills.some(bill=>(bill.lines||[]).some(line=>isMatch(line.product)))
  ||db.bazarLists.some(list=>(list.items||[]).some(item=>isMatch(item.product)))
  ||db.productions.some(item=>isMatch(item.product)||(item.inputs||[]).some(line=>isMatch(line.product)))
  ||db.consumptions.some(item=>isMatch(item.product))
  ||db.incomes.some(item=>(item.salesMemo?.items||[]).some(line=>isMatch(line.product)));
 if(used){alert('This product is used in a purchase, Bazar List, inventory or sales record. It cannot be deleted; rename it or keep it in the Product Catalogue.');return}
 if(await window.dayQuestConfirm(`Delete “${product}” from the Product Catalogue?`)){
  db.productDictionary.splice(index,1);db.productNames=db.productNames.filter(name=>productMasterKey(name)!==key);delete db.productDefaults[key];
  save();renderProductCatalogSettings();renderProductNameSuggestions();
 }
}
$('addProductCatalogForm').onsubmit=event=>{
 event.preventDefault();
 const english=normalizeProductIdentity($('newProductCatalogName').value),bangla=normalizeProductIdentity($('newProductCatalogBangla').value||'');
 if(!english){alert('Enter an English product name.');return}
 if(db.productDictionary.some(item=>productMasterKey(item.english)===productMasterKey(english))){alert('That product already exists in the Product Catalogue.');return}
 const defaults=defaultProductClassification(english,bangla);
 const entry={english,bangla,aliases:[],meal:!!$('newProductCatalogMeal').checked,category:String($('newProductCatalogCategory').value||defaults.category),productType:String($('newProductCatalogType').value||defaults.productType)};
 db.productDictionary.push(entry);syncProductCatalogEntry(entry);
 $('newProductCatalogName').value='';$('newProductCatalogBangla').value='';
 ['newProductCatalogCategory','newProductCatalogType','newProductCatalogMeal'].forEach(id=>{const node=$(id);if(node)delete node.dataset.userSelected});
 updateNewProductCatalogDefaults();$('newProductCatalogName').focus();renderProductCatalogSettings();renderProductNameSuggestions();save();
};
$('productCatalogSearch').oninput=renderProductCatalogSettings;
['newProductCatalogName','newProductCatalogBangla'].forEach(id=>$(id)?.addEventListener('input',updateNewProductCatalogDefaults));
$('newProductCatalogCategory').onchange=()=>{$('newProductCatalogCategory').dataset.userSelected='true'};
$('newProductCatalogType').onchange=()=>{$('newProductCatalogType').dataset.userSelected='true'};
$('newProductCatalogMeal').onchange=()=>{$('newProductCatalogMeal').dataset.userSelected='true'};
updateNewProductCatalogDefaults();
async function renameMasterValue(kind,index){
 const cfg=SETTINGS_MASTER_CONFIG[kind],arr=db[cfg.array]||[],old=arr[index];if(!old)return;
 const raw=await window.dayQuestPrompt(`Rename ${cfg.title}:`,old);if(raw===null)return;const next=raw.trim();if(!next){alert('Name cannot be empty.');return}
 if(arr.some((value,i)=>i!==index&&String(value).toLocaleLowerCase()===next.toLocaleLowerCase())){alert(`That ${cfg.title} already exists.`);return}
 if(kind==='supplier'){
  db.purchaseBills.forEach(b=>{if(b.supplier===old)b.supplier=next});db.supplierPayments.forEach(p=>{if(p.supplier===old)p.supplier=next});db.quickSuppliers=db.quickSuppliers.map(value=>value===old?next:value);if(db.supplierDetails[old]){db.supplierDetails[next]=db.supplierDetails[old];delete db.supplierDetails[old]}
 }else if(kind==='product'){
  db.purchaseBills.forEach(b=>(b.lines||[]).forEach(line=>{if(line.product===old)line.product=next}));
  db.productions.forEach(p=>{if(p.product===old)p.product=next;(p.inputs||[]).forEach(input=>{if(input.product===old)input.product=next})});
  db.consumptions.forEach(c=>{if(c.product===old)c.product=next});
  db.incomes.forEach(item=>(item.salesMemo?.items||[]).forEach(line=>{if(line.product===old)line.product=next}));
 }else if(kind==='productType'){
  db.purchaseBills.forEach(b=>(b.lines||[]).forEach(line=>{if(line.productType===old)line.productType=next}));
  db.productions.forEach(p=>{if(p.productType===old)p.productType=next});
  db.incomes.forEach(item=>(item.salesMemo?.items||[]).forEach(line=>{if(line.productType===old)line.productType=next}));
  db.productDictionary.forEach(entry=>{if(entry&&entry.productType===old)entry.productType=next});
  Object.values(db.productDefaults).forEach(entry=>{if(entry&&entry.productType===old)entry.productType=next});
 }else if(kind==='unit'){
  db.settings.unitAliases=db.settings.unitAliases||{};let canonical=old,guard=0;while(db.settings.unitAliases[canonical]&&guard++<12)canonical=db.settings.unitAliases[canonical];db.settings.unitAliases[next.toLocaleLowerCase()]=canonical;delete db.settings.unitAliases[String(old).toLocaleLowerCase()];
  db.purchaseBills.forEach(b=>(b.lines||[]).forEach(line=>{if(line.unit===old)line.unit=next}));
  db.productions.forEach(p=>{if(p.unit===old)p.unit=next;(p.inputs||[]).forEach(input=>{if(input.unit===old)input.unit=next})});
  db.consumptions.forEach(c=>{if(c.unit===old)c.unit=next});
  db.incomes.forEach(item=>(item.salesMemo?.items||[]).forEach(line=>{if(line.unit===old)line.unit=next}));
 }
 arr[index]=next;fillChoices();renderMasterLists();renderPurchaseCategorySettings();renderProductCatalogSettings();save();
}
async function deleteMasterValue(kind,index){
 const cfg=SETTINGS_MASTER_CONFIG[kind],arr=db[cfg.array]||[],name=arr[index];if(!name)return;
 let used=false;
 if(kind==='supplier')used=db.purchaseBills.some(b=>b.supplier===name)||db.supplierPayments.some(p=>p.supplier===name);
 if(kind==='product')used=db.purchaseBills.some(b=>(b.lines||[]).some(line=>line.product===name))||db.productions.some(p=>p.product===name||(p.inputs||[]).some(input=>input.product===name))||db.incomes.some(item=>(item.salesMemo?.items||[]).some(line=>line.product===name));
 if(kind==='productType')used=db.purchaseBills.some(b=>(b.lines||[]).some(line=>line.productType===name))||db.productions.some(p=>p.productType===name)||db.incomes.some(item=>(item.salesMemo?.items||[]).some(line=>line.productType===name))||Object.values(db.productDefaults).some(entry=>String(entry?.productType||'')===name);
 if(kind==='unit')used=db.purchaseBills.some(b=>(b.lines||[]).some(line=>line.unit===name))||db.productions.some(p=>p.unit===name||(p.inputs||[]).some(input=>input.unit===name))||db.consumptions.some(c=>c.unit===name)||db.incomes.some(item=>(item.salesMemo?.items||[]).some(line=>line.unit===name));
 if(used){alert(`This ${cfg.title} is used in saved transactions or inventory. Rename it instead; deletion is blocked to preserve history.`);return}
 if(await window.dayQuestConfirm(`Delete ${cfg.title} “${name}”?`)){arr.splice(index,1);if(kind==='supplier'){db.quickSuppliers=db.quickSuppliers.filter(value=>value!==name);delete db.supplierDetails[name]}if(kind==='productType'&&!arr.length)arr.push('Other');if(kind==='unit'){if(!arr.length)arr.push('pcs');if(db.settings.unitAliases)delete db.settings.unitAliases[name]}fillChoices();renderMasterLists();renderProductCatalogSettings();save()}
}
Object.entries(SETTINGS_MASTER_CONFIG).forEach(([kind,cfg])=>{
 const form=$(cfg.form);if(!form)return;form.onsubmit=e=>{e.preventDefault();const field=$(cfg.input),name=field.value.trim();if(!name)return;const arr=db[cfg.array];if(arr.some(value=>String(value).toLocaleLowerCase()===name.toLocaleLowerCase())){alert(`That ${cfg.title} already exists.`);return}arr.push(name);field.value='';fillChoices();renderMasterLists();renderProductCatalogSettings();save()};
});

function renderPurchaseCategorySettings(){
 const list=$('purchaseCategoryList');if(!list)return;
 list.innerHTML=db.purchaseCategories.map((name,index)=>`<div class="category-setting-row"><span><strong>${esc(name)}</strong><small>Used on purchase bills and reports</small></span><div><button type="button" class="edit-btn" data-rename-category="${index}">Rename</button><button type="button" class="delete" data-delete-category="${index}" aria-label="Delete ${esc(name)}">×</button></div></div>`).join('')||empty('No purchase categories. Add one above.');
 list.querySelectorAll('[data-rename-category]').forEach(button=>button.onclick=async()=>{
  const index=Number(button.dataset.renameCategory),old=db.purchaseCategories[index];if(!old)return;
  const raw=await window.dayQuestPrompt('Rename purchase category:',old);if(raw===null)return;const next=raw.trim();if(!next){alert('Category name cannot be empty.');return}
  if(db.purchaseCategories.some((name,i)=>i!==index&&name.toLowerCase()===next.toLowerCase())){alert('That purchase category already exists.');return}
  db.purchaseBills.forEach(b=>{if((b.category||'Uncategorised')===old)b.category=next;(b.lines||[]).forEach(line=>{if((line.category||b.category||'Uncategorised')===old)line.category=next})});db.productDictionary.forEach(entry=>{if(entry&&entry.category===old)entry.category=next});Object.values(db.productDefaults).forEach(entry=>{if(entry&&entry.category===old)entry.category=next});db.purchaseCategories[index]=next;fillChoices();renderPurchaseCategorySettings();renderProductCatalogSettings();save();
 });
 list.querySelectorAll('[data-delete-category]').forEach(button=>button.onclick=async()=>{
  const index=Number(button.dataset.deleteCategory),name=db.purchaseCategories[index];if(!name)return;if(db.purchaseCategories.length===1){alert('Keep at least one purchase category.');return}
  if(db.purchaseBills.some(b=>(b.lines||[]).some(line=>(line.category||b.category||'Uncategorised')===name)||(!b.lines?.length&&(b.category||'Uncategorised')===name))||Object.values(db.productDefaults).some(entry=>String(entry?.category||'')===name)){alert('This category is used by saved products or purchase records. Rename it instead, or reassign those products before deleting.');return}
  if(await window.dayQuestConfirm(`Delete the purchase category “${name}”?`)){db.purchaseCategories.splice(index,1);fillChoices();renderPurchaseCategorySettings();renderProductCatalogSettings();save()}
 });
}
$('requireSupplierForDuePurchase').checked=db.settings.requireSupplierForDuePurchase!==false;
$('requireSupplierForDuePurchase').onchange=e=>{db.settings.requireSupplierForDuePurchase=!!e.target.checked;save()};
$('allowPurchaseBillEdits').checked=db.settings.allowPurchaseBillEdits!==false;
$('allowPurchaseBillEdits').onchange=e=>{db.settings.allowPurchaseBillEdits=!!e.target.checked;if(!db.settings.allowPurchaseBillEdits&&editingPurchaseBillId)resetPurchaseForm();save()};
$('bankCreditOption').onchange=e=>{db.settings.bankCreditOption=!!e.target.checked;save()};
$('themeColorSelect').onchange=e=>e.target.value==='other'?openCustomColorPicker('themeColor'):applyThemeColor(e.target.value);
$('themeColorInput').oninput=e=>applyThemeColor(e.target.value);
$('quickButtonColorSelect').onchange=e=>e.target.value==='other'?openCustomColorPicker('quickButtonColor'):applyQuickButtonColor(e.target.value);
$('quickButtonColorInput').oninput=e=>applyQuickButtonColor(e.target.value);
$('backgroundColorSelect').onchange=e=>e.target.value==='other'?openCustomColorPicker('backgroundColor'):applyBackgroundColor(e.target.value);
$('backgroundColorInput').oninput=e=>applyBackgroundColor(e.target.value);
$('sideMenuColorSelect').onchange=e=>e.target.value==='other'?openCustomColorPicker('sideMenuColor'):applySideMenuColor(e.target.value);
$('sideMenuColorInput').oninput=e=>applySideMenuColor(e.target.value);
$('topBarColorSelect').onchange=e=>e.target.value==='other'?openCustomColorPicker('topBarColor'):applyTopBarColor(e.target.value);
$('topBarColorInput').oninput=e=>applyTopBarColor(e.target.value);
 $('fontColorSelect').onchange=e=>e.target.value==='other'?openCustomColorPicker('fontColor'):applyFontColor(e.target.value);
 $('fontColorInput').oninput=e=>applyFontColor(e.target.value);
$('quickButtonVibration').onchange=e=>{db.settings.quickButtonVibration=!!e.target.checked;save()};

$('addPurchaseCategoryForm').onsubmit=e=>{
 e.preventDefault();const name=$('newPurchaseCategory').value.trim();if(!name)return;
 if(db.purchaseCategories.some(item=>item.toLowerCase()===name.toLowerCase())){alert('That category already exists.');return}
 db.purchaseCategories.push(name);$('newPurchaseCategory').value='';fillChoices();renderPurchaseCategorySettings();renderProductCatalogSettings();save();
};
$('clearIncomeDate').onclick=()=>{$('incomeDateFilter').value='';render()};
function updateProfilePhotoPreview(){
 const image=$('profilePhotoPreview'),fallback=$('profilePhotoFallback'),photo=db.profile.photoData||'';
 if(image){image.src=photo;image.hidden=!photo}
 if(fallback){fallback.hidden=!!photo;fallback.textContent=(db.profile.name||db.profile.familyName||'DQ').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase()||'DQ'}
}
function updateAppBrand(){
 const familyName=String($('familyName')?.value ?? db.profile?.familyName ?? '').trim();
 const brandTitle=familyName||'DayQuest';
 const documentTitle=familyName?`${familyName} · DayQuest`:'DayQuest';
 const sideTitle=$('sidebarBrandTitle'),sideSubtitle=$('sidebarBrandSubtitle');
 if(sideTitle)sideTitle.textContent=brandTitle;
 if(sideSubtitle)sideSubtitle.textContent=familyName?'Family dashboard':'Personal dashboard';
 document.title=documentTitle;
 const authTitle=$('authTitle');if(authTitle)authTitle.textContent='Day Quest';
}
function mealPersonKey(name){return String(name||'').trim().toLocaleLowerCase()}
function guestStayRangesForPerson(name){
 const key=mealPersonKey(name);
 return db.guests.filter(g=>(g.members||[]).some(person=>mealPersonKey(person)===key));
}
function mealPersonDateValues(name,isGuest=false){
 const saved=db.mealPlan.personDates?.[mealPersonKey(name)];
 if(saved&&saved.configured)return {startDate:String(saved.startDate||''),closeDate:String(saved.closeDate||'')};
 if(!isGuest)return {startDate:'',closeDate:''};
 const stays=guestStayRangesForPerson(name);
 if(!stays.length)return {startDate:'',closeDate:''};
 const startDate=stays.map(g=>String(g.entryDate||'')).filter(Boolean).sort()[0]||'';
 const activeStay=stays.some(g=>!g.outDate);
 const closeDate=activeStay?'':(stays.map(g=>String(g.outDate||'')).filter(Boolean).sort().slice(-1)[0]||'');
 return {startDate,closeDate};
}
function mealPersonInDateRange(name,date,isGuest=false){
 const saved=db.mealPlan.personDates?.[mealPersonKey(name)];
 if(saved?.configured||saved?.startDate||saved?.closeDate){
  return (!saved.startDate||date>=saved.startDate)&&(!saved.closeDate||date<=saved.closeDate);
 }
 if(!isGuest)return true;
 return guestStayRangesForPerson(name).some(g=>date>=String(g.entryDate||'')&&(!g.outDate||date<=g.outDate));
}
function mealPersonEnabled(name,date,isGuest=false){
 if(!mealPersonInDateRange(name,date,isGuest))return false;
 return isGuest?(db.mealPlan.guestStatus?.[date]?.[mealPersonKey(name)]!==false&&db.mealPlan.guestStatus?.[date]?.[name]!==false):db.mealPlan.memberStatus?.[date]?.[name]!==false;
}
function renderMealPersonDates(){
 const host=$('mealPersonDateSettings');if(!host)return;
 const rows=db.familyMembers.map(name=>{
  const dates=mealPersonDateValues(name,false);
  return '<div class="meal-person-date-row" data-meal-person-row="'+esc(name)+'"><strong>'+esc(name)+'</strong><label>Meal Start<input type="date" data-meal-person-start value="'+esc(dates.startDate)+'"></label><label>Meal Close<input type="date" data-meal-person-close value="'+esc(dates.closeDate)+'"></label></div>';
 }).join('');
 const guests=db.guestPeople.map(name=>{
  const dates=mealPersonDateValues(name,true),hostMember=mealGuestAssignedHost(name);
  const options='<option value="">Not assigned</option>'+db.familyMembers.map(member=>'<option value="'+esc(member)+'" '+(mealPersonKey(member)===mealPersonKey(hostMember)?'selected':'')+'>'+esc(member)+'</option>').join('');
  return '<div class="meal-person-date-row meal-person-guest-setting" data-meal-person-row="'+esc(name)+'"><strong>'+esc(name)+' · Guest</strong><label>Meal Start<input type="date" data-meal-person-start value="'+esc(dates.startDate)+'"></label><label>Meal Close<input type="date" data-meal-person-close value="'+esc(dates.closeDate)+'"></label><label class="meal-guest-host-field">Host Member<select data-meal-assign-guest="'+esc(name)+'" aria-label="Assign '+esc(name)+' to one family member">'+options+'</select></label></div>';
 }).join('');
 host.innerHTML='<div class="meal-person-date-group"><h4>Members</h4>'+(rows||'<p class="muted meal-person-date-empty">No family members added.</p>')+'</div><div class="meal-person-date-group"><h4>Guests</h4>'+(guests||'<p class="muted meal-person-date-empty">No guests added.</p>')+'</div>';
}
let memberLongPressTimer=null,selectedMemberProfileName='';
function updateMemberProfilePhotoPreview(){
 const p=ensureMemberProfile(selectedMemberProfileName),photo=p?.photoData||'';
 const image=$('memberProfilePhotoPreview'),fallback=$('memberProfilePhotoFallback');
 if(image){image.src=photo;image.hidden=!photo}
 if(fallback){fallback.hidden=!!photo;fallback.textContent=String(selectedMemberProfileName||'DQ').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase()||'DQ'}
}
function openMemberIndividualPage(name){
 const profile=ensureMemberProfile(name);if(!profile)return;
 selectedMemberProfileName=String(name).trim();$('memberProfilePageTitle').textContent=selectedMemberProfileName;$('memberProfileName').value=selectedMemberProfileName;
 const fields=['Phone','Phone2','Email','Gender','Religion','BirthDate','Relation','Occupation','Country','Division','District','SubDistrict','Village','Road','Notes'];
 fields.forEach(field=>{const el=$('memberProfile'+field);if(el)el.value=profile[field[0].toLowerCase()+field.slice(1)]||''});
 updateMemberProfilePhotoPreview();setTab('memberProfilePage');
}
function renderFamilyMembers(){
 const list=$('familyMemberList');if(!list)return;
 list.innerHTML=db.familyMembers.map((name,index)=>{
  const photo=ensureMemberProfile(name)?.photoData||'';
  const avatar=photo?`<img src="${esc(photo)}" alt="" loading="lazy">`:`<span>${esc(name.trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase())}</span>`;
  return `<div class="family-member-row" data-family-member-name="${esc(name)}" tabindex="0" role="button" aria-label="Hold To Open: ${esc(name)}"><span class="family-member-avatar">${avatar}</span><span class="family-member-name"><strong>${esc(name)}</strong><small>Hold To Open</small></span><button type="button" class="delete" data-remove-family-member="${index}" aria-label="Remove ${esc(name)}">×</button></div>`;
 }).join('')||empty('No family members added yet.');
 list.querySelectorAll('.family-member-row').forEach(row=>{
  const start=event=>{if(event.target.closest('button')||(event.pointerType==='mouse'&&event.button!==0))return;clearTimeout(memberLongPressTimer);memberLongPressTimer=setTimeout(()=>openMemberIndividualPage(row.dataset.familyMemberName),650)};
  const cancel=()=>clearTimeout(memberLongPressTimer);
  row.addEventListener('pointerdown',start);row.addEventListener('pointerup',cancel);row.addEventListener('pointerleave',cancel);row.addEventListener('pointercancel',cancel);
  row.addEventListener('contextmenu',event=>{event.preventDefault();cancel();openMemberIndividualPage(row.dataset.familyMemberName)});
  row.addEventListener('keydown',event=>{if(event.target===row&&['Enter',' '].includes(event.key)){event.preventDefault();openMemberIndividualPage(row.dataset.familyMemberName)}});
 });
 list.querySelectorAll('[data-remove-family-member]').forEach(button=>button.onclick=async()=>{
  const index=Number(button.dataset.removeFamilyMember),name=db.familyMembers[index];if(!name)return;
  if(memberProfileKey(name)===memberProfileKey(db.profile.name)){alert('The account holder is the first family member and cannot be removed.');return}
  if(!await window.dayQuestConfirm(`Remove ${name} from the family member list? Past income records will keep this person's name.`))return;
  db.familyMembers.splice(index,1);delete db.memberProfiles[memberProfileKey(name)];renderFamilyMembers();fillChoices();save();
 });
}

function loadProfileForm(){
 $('profileName').value=db.profile.name||'';$('profilePhone').value=db.profile.phone||'';$('profilePhone2').value=db.profile.phone2||'';
 ['Country','Division','District','SubDistrict','Village','Road','Religion','Gender','BirthDate'].forEach(field=>{const key=field[0].toLowerCase()+field.slice(1);$('profile'+field).value=db.profile[key]||''});
 $('profileAddress').value=composeMemberAddress(db.profile)||db.profile.address||'';$('familyName').value=db.profile.familyName||'';
 renderStartingBalanceSections();
 updateAppBrand();updateProfilePhotoPreview();renderFamilyMembers();renderMealPersonDates();
}
initializeAddressCascades();
$('profilePhotoInput').onchange=async e=>{
 const file=e.target.files?.[0];if(!file)return;
 if(!file.type.startsWith('image/')){alert('Choose an image file.');e.target.value='';return}
 if(file.size>10*1024*1024){alert('Choose an image smaller than 10 MB.');e.target.value='';return}
 const objectUrl=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{
  try{
   const max=480,scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
   const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height);
   db.profile.photoData=canvas.toDataURL('image/jpeg',0.82);updateProfilePhotoPreview();localSaveOnly();
  }catch{alert('Could not process this image. Try another photo.')}
  URL.revokeObjectURL(objectUrl);
 };
 img.onerror=()=>{URL.revokeObjectURL(objectUrl);alert('Could not open this image. Try another photo.')};img.src=objectUrl;
};
$('removeProfilePhoto').onclick=()=>{db.profile.photoData='';$('profilePhotoInput').value='';updateProfilePhotoPreview();localSaveOnly()};
$('memberProfileBack').onclick=()=>setTab('profile');
$('memberProfilePhotoInput').onchange=event=>{
 const file=event.target.files?.[0];if(!file)return;
 if(!file.type.startsWith('image/')){alert('Choose an image file.');event.target.value='';return}
 if(file.size>10*1024*1024){alert('Choose an image smaller than 10 MB.');event.target.value='';return}
 const url=URL.createObjectURL(file),image=new Image();
 image.onload=()=>{
  try{
   const max=480,scale=Math.min(1,max/Math.max(image.naturalWidth,image.naturalHeight)),canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
   canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
   const photoData=canvas.toDataURL('image/jpeg',0.82),p=ensureMemberProfile(selectedMemberProfileName);p.photoData=photoData;
   if(memberProfileKey(selectedMemberProfileName)===memberProfileKey(db.profile.name)){db.profile.photoData=photoData;updateProfilePhotoPreview()}
   updateMemberProfilePhotoPreview();renderFamilyMembers();save();alert('Member picture saved successfully.');
  }catch{alert('Could not process this picture. Try another photo.')}
  URL.revokeObjectURL(url);
 };
 image.onerror=()=>{URL.revokeObjectURL(url);alert('Could not open this picture. Try another photo.')};image.src=url;
};
$('removeMemberProfilePhoto').onclick=()=>{
 const p=ensureMemberProfile(selectedMemberProfileName);if(!p)return;p.photoData='';
 if(memberProfileKey(selectedMemberProfileName)===memberProfileKey(db.profile.name)){db.profile.photoData='';updateProfilePhotoPreview()}
 $('memberProfilePhotoInput').value='';updateMemberProfilePhotoPreview();renderFamilyMembers();save();alert('Member picture removed successfully.');
};
$('memberProfileForm').onsubmit=event=>{
 event.preventDefault();const name=selectedMemberProfileName;
 if(!name||!db.familyMembers.some(person=>memberProfileKey(person)===memberProfileKey(name))){alert('This family member is no longer in the member list.');setTab('profile');return}
 const p=ensureMemberProfile(name);
 Object.assign(p,{phone:$('memberProfilePhone').value.trim(),phone2:$('memberProfilePhone2').value.trim(),email:$('memberProfileEmail').value.trim(),gender:$('memberProfileGender').value,religion:$('memberProfileReligion').value.trim(),birthDate:$('memberProfileBirthDate').value,relation:$('memberProfileRelation').value.trim(),occupation:$('memberProfileOccupation').value.trim(),country:$('memberProfileCountry').value.trim(),division:$('memberProfileDivision').value.trim(),district:$('memberProfileDistrict').value.trim(),subDistrict:$('memberProfileSubDistrict').value.trim(),village:$('memberProfileVillage').value.trim(),road:$('memberProfileRoad').value.trim(),notes:$('memberProfileNotes').value.trim()});
 if(memberProfileKey(name)===memberProfileKey(db.profile.name)){Object.assign(db.profile,{phone:p.phone,phone2:p.phone2,gender:p.gender,religion:p.religion,birthDate:p.birthDate,country:p.country,division:p.division,district:p.district,subDistrict:p.subDistrict,village:p.village,road:p.road,address:composeMemberAddress(p)});loadProfileForm()}
 save();renderFamilyMembers();alert('Member information saved.');
};
$('familyName').addEventListener('input',updateAppBrand);
$('addFamilyMember').onclick=()=>{
 const input=$('newFamilyMember'),name=input.value.trim();if(!name){alert('Enter a family member name.');input.focus();return}
 if(db.familyMembers.some(n=>n.toLocaleLowerCase()===name.toLocaleLowerCase())){alert('This family member is already listed.');return}
 db.familyMembers.push(name);if(!db.incomePeople.includes(name))db.incomePeople.push(name);ensureMemberProfile(name);
 input.value='';renderFamilyMembers();renderMealPersonDates();fillChoices();save();
};
$('profileForm').onsubmit=async e=>{
 e.preventDefault();
 if(!['Cash','Bank','Loan','Creditor','Debtor'].every(validateStartingBalanceRows))return;
 const starting=readStartingBalanceSections();
 const name=$('profileName').value.trim(),details={country:$('profileCountry').value.trim(),division:$('profileDivision').value.trim(),district:$('profileDistrict').value.trim(),subDistrict:$('profileSubDistrict').value.trim(),village:$('profileVillage').value.trim(),road:$('profileRoad').value.trim(),religion:$('profileReligion').value.trim(),gender:$('profileGender').value,birthDate:$('profileBirthDate').value};
 db.profile={...db.profile,...details,name,phone:$('profilePhone').value.trim(),phone2:$('profilePhone2').value.trim(),address:composeMemberAddress(details),familyName:$('familyName').value.trim(),openingCash:0,openingBank:0,openingCashEntries:starting.cash,openingBankEntries:starting.bank,openingLoans:starting.loans,openingCreditors:starting.creditors,openingDebtors:starting.debtors};
 starting.creditors.forEach(item=>{if(!db.suppliers.some(n=>n.toLocaleLowerCase()===item.party.toLocaleLowerCase()))db.suppliers.push(item.party);db.supplierDetails[item.party]=db.supplierDetails[item.party]||{ownerName:'',address:''}});
 syncOpeningLoansToRegister(starting.loans);
 if(name&&!db.familyMembers.some(n=>n.toLocaleLowerCase()===name.toLocaleLowerCase()))db.familyMembers.unshift(name);
 if(name&&!db.incomePeople.includes(name))db.incomePeople.unshift(name);
 if(name){const p=ensureMemberProfile(name);Object.assign(p,{phone:db.profile.phone,phone2:db.profile.phone2,...details})}
 fillChoices();renderMasterLists();renderSupplierEntryList();renderSupplierAccounts();renderFamilyMembers();renderMealPersonDates();renderGuestMemberControls();updateProfilePhotoPreview();pendingSaveAction=null;save();await showDayQuestSuccess('Profile updated successfully.');
};


function startingMemberOptions(selected=''){
 return '<option value="">Member</option>'+assignablePeople().map(name=>`<option value="${esc(name)}" ${name===selected?'selected':''}>${esc(name)}</option>`).join('');
}
function renderStartingRows(kind){
 const host=$('opening'+kind+'Rows');if(!host)return;
 const key={Cash:'openingCashEntries',Bank:'openingBankEntries',Loan:'openingLoans',Creditor:'openingCreditors',Debtor:'openingDebtors'}[kind];
 const rows=Array.isArray(db.profile?.[key])?db.profile[key]:[];
 host.innerHTML=rows.map(item=>startingRowMarkup(kind,item)).join('');
}
function startingRowMarkup(kind,item={}){
 const id=esc(item.id||crypto.randomUUID()),amount=Number(item.amount||0)||'',date=esc(item.date||today()),recordedAt=esc(item.recordedAt||'');
 const amountInput=`<input type="number" data-starting-amount min="0.01" step="0.01" inputmode="decimal" value="${amount}" placeholder="Amount" aria-label="Amount">`;
 const dateInput=`<input type="date" data-starting-date value="${date}" aria-label="Date">`;
 let fields='';
 if(kind==='Cash'||kind==='Bank')fields=amountInput+`<select data-starting-member aria-label="Member">${startingMemberOptions(item.member||'')}</select>`+dateInput;
 if(kind==='Loan')fields=amountInput+`<input type="text" data-starting-party maxlength="100" value="${esc(item.party||'')}" placeholder="Loan giver name" aria-label="Loan giver name"><select data-starting-member aria-label="Member">${startingMemberOptions(item.member||'')}</select><select data-starting-type aria-label="Loan type"><option value="given" ${item.type!=='taken'?'selected':''}>To collect</option><option value="taken" ${item.type==='taken'?'selected':''}>To repay</option></select>`+dateInput;
 if(kind==='Creditor')fields=amountInput+`<input type="text" data-starting-party maxlength="100" value="${esc(item.party||'')}" placeholder="Supplier name" aria-label="Supplier name">`+dateInput;
 if(kind==='Debtor')fields=amountInput+`<input type="text" data-starting-party maxlength="100" value="${esc(item.party||'')}" placeholder="Customer name" aria-label="Customer name">`+dateInput;
 return `<div class="opening-balance-row" data-starting-row data-kind="${kind}" data-recorded-at="${recordedAt}">${fields}<button type="button" class="delete" data-starting-remove aria-label="Remove ${kind} entry">×</button><input type="hidden" data-starting-id value="${id}"></div>`;
}
function readStartingRows(kind){
 const host=$('opening'+kind+'Rows');
 const key={Cash:'openingCashEntries',Bank:'openingBankEntries',Loan:'openingLoans',Creditor:'openingCreditors',Debtor:'openingDebtors'}[kind];
 const previousById=new Map((Array.isArray(db.profile?.[key])?db.profile[key]:[]).map(item=>[String(item.id||''),item]));
 return [...(host?.querySelectorAll('[data-starting-row]')||[])].map(row=>{
  const id=row.querySelector('[data-starting-id]')?.value||crypto.randomUUID();
  const previous=previousById.get(String(id))||{};
  const item={
   ...previous,
   id,
   amount:Number(row.querySelector('[data-starting-amount]')?.value||0),
   party:row.querySelector('[data-starting-party]')?.value.trim()||'',
   member:row.querySelector('[data-starting-member]')?.value||'',
   type:row.querySelector('[data-starting-type]')?.value==='taken'?'taken':'given',
   date:row.querySelector('[data-starting-date]')?.value||today(),
   recordedAt:previous.recordedAt||row.dataset.recordedAt||''
  };
  if(kind==='Creditor'||kind==='Debtor')item.settlements=Array.isArray(previous.settlements)?previous.settlements:[];
  return item;
 }).filter(item=>Number.isFinite(item.amount)&&item.amount>0&&item.date&&((kind==='Cash'||kind==='Bank')||item.party));
}
function addStartingRow(kind){
 const host=$('opening'+kind+'Rows');if(!host)return;
 const item={id:crypto.randomUUID(),amount:'',party:'',member:'',type:'given',date:today(),recordedAt:new Date().toISOString()};
 const wrap=document.createElement('div');wrap.innerHTML=startingRowMarkup(kind,item);host.appendChild(wrap.firstElementChild);
 const row=host.lastElementChild;row.querySelector('[data-starting-remove]').onclick=()=>row.remove();
 row.querySelector('[data-starting-amount]')?.focus();
}
['Cash','Bank','Loan','Creditor','Debtor'].forEach(kind=>{
 const host=$('opening'+kind+'Rows');
 host?.addEventListener('click',event=>{if(event.target.closest('[data-starting-remove]'))event.target.closest('[data-starting-row]')?.remove()});
 $('addOpening'+kind)?.addEventListener('click',()=>addStartingRow(kind));
});
function renderStartingBalanceSections(){
 ['Cash','Bank','Loan','Creditor','Debtor'].forEach(renderStartingRows);
}
function readStartingBalanceSections(){
 const cash=readStartingRows('Cash'),bank=readStartingRows('Bank'),loans=readStartingRows('Loan'),creditors=readStartingRows('Creditor'),debtors=readStartingRows('Debtor');
 return {cash,bank,loans,creditors,debtors};
}
function validateStartingBalanceRows(kind){
 const host=$('opening'+kind+'Rows');
 const rows=[...(host?.querySelectorAll('[data-starting-row]')||[])];
 for(const row of rows){
  const amount=row.querySelector('[data-starting-amount]');
  const party=row.querySelector('[data-starting-party]');
  const date=row.querySelector('[data-starting-date]');
  if(!amount||!(Number(amount.value)>0)||!Number.isFinite(Number(amount.value))){
   alert('Enter an amount greater than zero in every '+kind+' starting-balance row.');
   amount?.focus();return false;
  }
  if(date&&!date.value){
   alert('Choose a date for every '+kind+' starting-balance row.');
   date.focus();return false;
  }
  if(party&&!party.value.trim()){
   alert('Enter a name in every '+kind+' starting-balance row.');
   party.focus();return false;
  }
 }
 return true;
}
function saveStartingBalanceSection(kind){
 const config={
  Cash:{key:'openingCashEntries',label:'Cash'},
  Bank:{key:'openingBankEntries',label:'Bank'},
  Loan:{key:'openingLoans',label:'Loans'},
  Creditor:{key:'openingCreditors',label:'Creditors'},
  Debtor:{key:'openingDebtors',label:'Debtors'}
 }[kind];
 if(!config)return;
 if(!validateStartingBalanceRows(kind))return;
 const rows=readStartingRows(kind);
 db.profile=db.profile||{};
 db.profile[config.key]=rows;
 if(kind==='Cash')db.profile.openingCash=0;
 if(kind==='Bank')db.profile.openingBank=0;
 if(kind==='Loan')syncOpeningLoansToRegister(rows);
 if(kind==='Creditor'){
  db.suppliers=Array.isArray(db.suppliers)?db.suppliers:[];
  db.supplierDetails=db.supplierDetails&&typeof db.supplierDetails==='object'?db.supplierDetails:{};
  rows.forEach(item=>{
   if(!db.suppliers.some(name=>name.toLocaleLowerCase()===item.party.toLocaleLowerCase()))db.suppliers.push(item.party);
   db.supplierDetails[item.party]=db.supplierDetails[item.party]||{ownerName:'',address:''};
  });
 }
 pendingSaveAction=null;
 if(kind==='Creditor'){fillChoices();renderMasterLists();renderSupplierEntryList();renderSupplierAccounts()}
 if(kind==='Debtor')renderReport();
 save();
 alert('Saved Successfully');
}
document.querySelectorAll('[data-save-starting]').forEach(button=>{
 button.addEventListener('click',()=>saveStartingBalanceSection(button.dataset.saveStarting));
});
function syncOpeningLoansToRegister(items){
 const old=new Map(db.loans.filter(loan=>loan.openingBalance).map(loan=>[loan.id,loan]));
 const next=items.map(item=>{
  const previous=old.get(item.id);
  return {...previous,id:item.id,type:item.type,party:item.party,amount:item.amount,member:item.member||'',method:previous?.method||'Cash',date:item.date||previous?.date||today(),dueDate:previous?.dueDate||'',note:previous?.note||'Opening loan balance',settlements:previous?.settlements||[],openingBalance:true};
 });
 const ids=new Set(next.map(item=>item.id));
 db.loans=[...db.loans.filter(loan=>!loan.openingBalance||ids.has(loan.id)).filter(loan=>!loan.openingBalance),...next];
}


function renderGuestMemberControls(){fillGuestMemberOptions(selectedGuestMembers());renderExpenseMemberOptions(selectedExpenseMembers())}
$('addGuestName').onclick=()=>{
 const input=$('newGuestName'),name=input.value.trim();if(!name){alert('Enter a guest name.');input.focus();return}
 if(assignablePeople().some(n=>n.toLocaleLowerCase()===name.toLocaleLowerCase())){alert('That name is already available in the member list.');return}
 db.guestPeople.push(name);input.value='';renderGuestMemberControls();renderMealPersonDates();fillChoices();save();
};
$('guestForm').onsubmit=e=>{
 e.preventDefault();const members=selectedGuestMembers(),entryDate=$('guestEntryDate').value,purpose=$('guestPurpose').value.trim(),relation=$('guestRelation').value.trim();
 if(!members.length){alert('Select at least one guest member.');return}
 if(!entryDate){alert('Choose the guest entry date.');return}
 if(!relation){alert('Enter the guest relation to the assigned family member.');$('guestRelation').focus();return}
 db.guestRelations=db.guestRelations||{};members.forEach(name=>{db.guestRelations[mealPersonKey(name)]=relation});
 db.guests.unshift({id:crypto.randomUUID(),entryDate,outDate:'',members,purpose,relation});
 $('guestForm').reset();$('guestEntryDate').value=today();fillGuestMemberOptions([]);renderGuestReport();renderMemberReportGuestAssignments();renderMealPersonDates();save();
};
$('guestEntryDate').value=today();

$('dailyQuestSetupLink').onclick=()=>setTab('questSetup');
$('addQuestTimeRange').onclick=()=>{
 const row=document.createElement('div');row.className='quest-time-range-row';row.dataset.timeRangeRow='';
 row.innerHTML='<label>Start <input type="time" name="questRangeStart" value="09:00"></label><label>End <input type="time" name="questRangeEnd" value="10:00"></label><button type="button" class="secondary compact" data-remove-time-range>Remove</button>';
 $('questTimeRanges').appendChild(row);
};
$('questTimeRanges').onclick=e=>{
 const remove=e.target.closest('[data-remove-time-range]');if(!remove)return;
 remove.closest('[data-time-range-row]').remove();
};
$('questList').onclick=e=>{
 const demo=e.target.closest('[data-quest-demo]');if(demo){setTab('questSetup');$('questTitle').value=`Quest Demo ${demo.dataset.questDemo}`;$('questTitle').focus();return}
 const tile=e.target.closest('[data-quest-advance]');if(!tile||tile.disabled)return;
 const q=db.quests.find(item=>item.id===tile.dataset.questAdvance);if(!q)return;
 toggleQuest(q.id,Number(tile.dataset.rangeIndex),tile.dataset.questDate||questLocalDate());
};
$('questForm').onsubmit=e=>{
 e.preventDefault();
 const title=$('questTitle').value.trim(),times=Math.max(1,Math.floor(Number($('questTimes').value)||1)),eachTime=Number($('questEachTime').value),startDate=$('questStartDate').value,endDate=$('questEndDate').value;
 const repeatDays=[...document.querySelectorAll('[name="questDays"]:checked')].map(input=>input.value);
 const timeRangeRows=[...$('questTimeRanges').querySelectorAll('[data-time-range-row]')];
 const timeRanges=timeRangeRows.map(row=>({start:row.querySelector('[name="questRangeStart"]').value,end:row.querySelector('[name="questRangeEnd"]').value})).filter(r=>r.start||r.end).sort((a,b)=>a.start.localeCompare(b.start));
 if(!title||!(eachTime>0)||!Number.isFinite(eachTime)){alert('Enter a quest name and a valid Value greater than 0.');return}
 if(!startDate||!endDate||endDate<startDate){alert('Choose a valid Achievement Start Date and End Date.');return}
 if(!repeatDays.length){alert('Select at least one repeat day.');return}
 if(timeRanges.some(r=>!r.start||!r.end||r.start===r.end)){alert('Complete both Start and End times, or remove the time range. Start and End times cannot be the same.');return}
 const intervals=timeRanges.map(r=>{const start=Number(r.start.slice(0,2))*60+Number(r.start.slice(3,5));let end=Number(r.end.slice(0,2))*60+Number(r.end.slice(3,5));if(end<=start)end+=1440;return{start,end}});
 for(let i=0;i<intervals.length;i++)for(let j=i+1;j<intervals.length;j++)for(const shift of [-1440,0,1440]){
  if(Math.max(intervals[i].start,intervals[j].start+shift)<Math.min(intervals[i].end,intervals[j].end+shift)){alert('Time ranges must not overlap. Please adjust their start and end times.');return}
 }
 db.quests.push({id:crypto.randomUUID(),title,date:startDate,startDate,endDate,repeat:'weekly',repeatDays,times,eachTime,timeRanges});
 e.target.reset();$('questTitle').value='Namaz';$('questTimes').value=5;$('questEachTime').value=2;$('questStartDate').value=questLocalDate();$('questEndDate').value=questLocalDate();
 document.querySelectorAll('[name="questDays"]').forEach(input=>input.checked=true);
 $('questTimeRanges').innerHTML='';
 save()
};
$('questStartDate').value=questLocalDate();$('questEndDate').value=questLocalDate();
setInterval(()=>{
 const d=questLocalDate(),items=dayQuestsForNow(d);
 if($('questList'))$('questList').innerHTML=questTileHTML(items);
},30000);
function questRanges(q){return Array.isArray(q.timeRanges)&&q.timeRanges.length?q.timeRanges:[{start:'00:00',end:'23:59'}]}
function questRangeState(q,d,index){
 const count=Math.max(1,Math.floor(Number(q.times)||1)),raw=(db.checks[d]||{})[q.id];
 if(raw&&typeof raw==='object'&&!Array.isArray(raw)&&raw.ranges&&Array.isArray(raw.ranges[index]))return Array.from({length:count},(_,i)=>!!raw.ranges[index][i]);
 if(index===0&&Array.isArray(raw))return Array.from({length:count},(_,i)=>!!raw[i]);
 if(index===0&&raw===true)return Array(count).fill(true);
 return Array(count).fill(false);
}
function questCheckState(q,d){return questRanges(q).flatMap((r,i)=>questRangeState(q,d,i))}
function questCheckedCount(q,d){return questCheckState(q,d).filter(Boolean).length}
function questAchieved(q,d){return questCheckedCount(q,d)*Number(q.eachTime??1)}
function questTarget(q){return Math.max(1,Math.floor(Number(q.times)||1))*Number(q.eachTime??1)*questRanges(q).length}
function numberText(n){return Number(n).toLocaleString(undefined,{maximumFractionDigits:2})}
function completed(q,d){const state=questCheckState(q,d);return state.length>0&&state.every(Boolean)}
function questActiveRange(q,d,now=new Date()){
 const nowMs=now.getTime(),ranges=questRanges(q);
 for(let i=0;i<ranges.length;i++){
  const r=ranges[i],startAt=new Date(`${d}T${r.start}:00`),endAt=new Date(`${d}T${r.end}:00`);
  if(endAt<=startAt)endAt.setDate(endAt.getDate()+1);
  const state=questRangeState(q,d,i);
  if(state.every(Boolean))continue;
  if(nowMs>=endAt.getTime())continue;
  if(nowMs<startAt.getTime())return{status:'waiting',index:i,startAt,endAt,checked:state.filter(Boolean).length};
  return{status:'active',index:i,startAt,endAt,checked:state.filter(Boolean).length};
 }
 return{status:completed(q,d)?'completed':'expired',index:-1};
}
function questTimeText(value){
 const [h,m]=String(value||'00:00').split(':').map(Number),hour=h%12||12;
 return `${hour}:${String(m).padStart(2,"0")} ${h>=12?"PM":"AM"}`;
}
function toggleQuest(id,rangeIndex,d){
 const q=db.quests.find(x=>x.id===id);if(!q)return;
 const active=questActiveRange(q,d,new Date());if(active.status!=='active'||active.index!==rangeIndex)return;
 const state=questRangeState(q,d,rangeIndex),next=state.findIndex(value=>!value);if(next<0)return;
 state[next]=true;db.checks[d]??={};const raw=db.checks[d][id],ranges=raw&&typeof raw==='object'&&!Array.isArray(raw)&&raw.ranges?raw.ranges:{};
 ranges[rangeIndex]=state;db.checks[d][id]={ranges};save()
}
async function delExpense(id){if(await window.dayQuestConfirm('Delete this expense?')){if(editingExpenseId===id)resetExpenseForm();if(settlingExpenseId===id)closeExpenseDueAction();db.expenses=db.expenses.filter(x=>x.id!==id);save()}}
async function delQuest(id){if(await window.dayQuestConfirm('Delete this quest?')){db.quests=db.quests.filter(x=>x.id!==id);Object.values(db.checks).forEach(v=>delete v[id]);save()}}
function empty(msg){return `<div class="empty">${msg}</div>`}
function renderBalanceTransfers(){
 const list=$('balanceTransferList');if(!list)return;
 const transfers=(db.moneyTransfers||[]).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
 list.innerHTML=transfers.length?transfers.map(item=>`<article class="balance-transfer-row"><div class="item-main"><strong>${esc(item.from)} → ${esc(item.to)}</strong><small>${fmt(item.date)}${Number(item.cost||0)>0?' · Cost '+money(item.cost):''}${item.note?' · '+esc(item.note):''}</small></div><strong class="balance-transfer-amount">${money(item.amount)}</strong><button type="button" class="delete" data-delete-balance-transfer="${esc(item.id)}" aria-label="Delete transfer">×</button></article>`).join(''):empty('No balance transfers recorded yet.');
 list.querySelectorAll('[data-delete-balance-transfer]').forEach(button=>button.onclick=async()=>{
  const transfer=db.moneyTransfers.find(item=>item.id===button.dataset.deleteBalanceTransfer);if(!transfer)return;
  if(!await window.dayQuestConfirm('Delete this balance transfer? Cash and Bank balances will be recalculated.'))return;
  db.moneyTransfers=db.moneyTransfers.filter(item=>item.id!==transfer.id);save();
 });
}
$('balanceTransferDate').value=today();
$('balanceTransferSubmit').onclick=()=>{
 const direction=$('balanceTransferDirection').value.split('-'),amount=Number($('balanceTransferAmount').value),cost=Number($('balanceTransferCost').value||0),date=$('balanceTransferDate').value;
 if(direction.length!==2||!['Cash','Bank'].includes(direction[0])||!['Cash','Bank'].includes(direction[1])||direction[0]===direction[1]){alert('Choose Cash to Bank or Bank to Cash.');return}
 if(!(amount>0)||!Number.isFinite(amount)){alert('Enter a transfer amount greater than zero.');$('balanceTransferAmount').focus();return}
 if(!Number.isFinite(cost)||cost<0){alert('Enter a valid transfer cost of zero or more.');$('balanceTransferCost').focus();return}
 if(!date){alert('Choose the transfer date.');$('balanceTransferDate').focus();return}
 const balanceError=paymentBalanceError(direction[0],amount+cost);
 if(balanceError){alert(balanceError);return}
 db.moneyTransfers=db.moneyTransfers||[];
 db.moneyTransfers.unshift({id:crypto.randomUUID(),from:direction[0],to:direction[1],amount,cost,date,note:$('balanceTransferNote').value.trim(),createdAt:new Date().toISOString()});
 $('balanceTransferAmount').value='';$('balanceTransferCost').value='0.00';$('balanceTransferNote').value='';pendingSaveAction=null;save();alert('Balance transferred successfully.');
};
function renderOverviewAccountTotals(){
 const host=$('overviewAccountTotalsList');if(!host)return;host.dataset.overviewButtonGroup='accountTotals';
 const asOf=today(),dueExpenses=db.expenses.filter(x=>x.paymentType==='Due'&&String(x.date||'')<=asOf);
 const iOwe=dueExpenses.filter(x=>x.dueDirection==='i_owe').reduce((t,x)=>t+expenseOutstandingAt(x,asOf),0);
 const owedExpenses=dueExpenses.filter(x=>x.dueDirection==='owed_to_me').reduce((t,x)=>t+expenseOutstandingAt(x,asOf),0);
 const incomeDue=db.incomes.filter(x=>x.paymentType==='Due'&&String(x.date||'')<=asOf).reduce((t,x)=>t+incomeOutstandingAt(x,asOf),0);
 const supplierNames=[...new Set([...db.suppliers,...db.purchaseBills.map(b=>b.supplier),...db.supplierPayments.map(p=>p.supplier)].filter(Boolean))];
 const supplierDue=supplierNames.reduce((t,name)=>t+supplierBillBalancesAt(name,asOf).reduce((v,row)=>v+row.remaining,0),0);
 const openingCreditors=(db.profile?.openingCreditors||[]).filter(x=>!x.date||x.date<=asOf).reduce((t,x)=>t+Math.max(0,Number(x.amount||0)-(x.settlements||[]).filter(s=>!s.date||s.date<=asOf).reduce((v,s)=>v+Number(s.amount||0),0)),0);
 const openingDebtors=(db.profile?.openingDebtors||[]).filter(x=>!x.date||x.date<=asOf).reduce((t,x)=>t+Math.max(0,Number(x.amount||0)-(x.settlements||[]).filter(s=>!s.date||s.date<=asOf).reduce((v,s)=>v+Number(s.amount||0),0)),0);
 const creditors=supplierDue+iOwe+openingCreditors;
 const debtors=owedExpenses+incomeDue+openingDebtors;
 const loans=loanMoneySummary(),totalLoans=loans.given+loans.taken;
 host.innerHTML=`
  <button type="button" class="quick-action-card account-total-card" data-overview-button="debtors" data-account-summary-route="debitors" aria-label="Open Debtors. Outstanding ${esc(money(debtors))}.">
   <span class="quick-action-button-title">Total Debtors</span><span class="quick-action-button-stats"><span><strong>${money(debtors)}</strong></span><span>Collect</span></span>
  </button>
  <button type="button" class="quick-action-card account-total-card" data-overview-button="creditors" data-account-summary-route="creditors" aria-label="Open Creditors. Outstanding ${esc(money(creditors))}.">
   <span class="quick-action-button-title">Total Creditors</span><span class="quick-action-button-stats"><span><strong>${money(creditors)}</strong></span><span>To pay</span></span>
  </button>
  <button type="button" class="quick-action-card account-total-card" data-overview-button="loans" data-account-summary-route="loans" aria-label="Open Loans. Total outstanding ${esc(money(totalLoans))}.">
   <span class="quick-action-button-title">Total Loans</span><span class="quick-action-button-stats"><span><strong>${money(totalLoans)}</strong></span><span>Collect ${money(loans.given)} · Repay ${money(loans.taken)}</span></span>
  </button>`;
 applyOverviewButtonOrder(host);
}

function renderOverviewIncomeTotals(){const host=$('overviewIncomeTotalsList');if(!host)return;host.dataset.overviewButtonGroup='incomeTotals';const m=today().slice(0,7),inc=db.incomes.filter(x=>!x.salesMemo&&String(x.date||'').startsWith(m)),sal=db.incomes.filter(x=>x.salesMemo&&String(x.date||'').startsWith(m));host.innerHTML=`<button type="button" class="quick-action-card account-total-card" data-overview-button="income" data-overview-income-go="income"><span class="quick-action-button-title">Income</span><span class="quick-action-button-stats"><span><strong>${money(sum(inc))}</strong></span><span>Recorded</span></span></button><button type="button" class="quick-action-card account-total-card" data-overview-button="sales" data-overview-income-go="sales"><span class="quick-action-button-title">Sales</span><span class="quick-action-button-stats"><span><strong>${money(sum(sal))}</strong></span><span>Sales total</span></span></button>`;applyOverviewButtonOrder(host);host.querySelectorAll('[data-overview-income-go]').forEach(b=>b.onclick=()=>setTab(b.dataset.overviewIncomeGo))}
function generalBudgetOptionsMarkup(selected=''){
 const value=String(selected||'');
 return '<option value="">No budget link</option>'+db.generalBudgets.slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''))).map(plan=>'<option value="'+esc(plan.id)+'" '+(plan.id===value?'selected':'')+'>'+esc(plan.name||'General Budget')+'</option>').join('');
}
function refreshGeneralBudgetSelectors(){
 [['expenseGeneralBudget',''],['purchaseGeneralBudget',''],['bazarGeneralBudget','']].forEach(([id])=>{
  const field=$(id);if(!field)return;const selected=field.value;
  field.innerHTML=generalBudgetOptionsMarkup(selected);
  if(selected&&db.generalBudgets.some(plan=>plan.id===selected))field.value=selected;
 });
}
function generalBudgetActual(plan){
 const id=String(plan?.id||'');
 const insideRange=date=>String(date||'')>=String(plan.from||'')&&String(date||'')<=String(plan.to||'');
 const expenses=db.expenses.filter(item=>item.generalBudgetId===id&&insideRange(item.date)).reduce((sum,item)=>sum+Math.max(0,Number(item.amount)||0),0);
 const purchases=db.purchaseBills.filter(item=>item.generalBudgetId===id&&insideRange(item.date)).reduce((sum,item)=>sum+billTotal(item),0);
 return {expenses,purchases,total:expenses+purchases};
}
function resetGeneralBudgetForm(){
 activeGeneralBudgetId=null;
 $('generalBudgetForm').reset();
 $('generalBudgetSaveBtn').textContent='Save General Budget';
 $('generalBudgetFrom').value=today();$('generalBudgetTo').value=today();
}
function renderGeneralBudgets(){
 refreshGeneralBudgetSelectors();
 const host=$('generalBudgetList');if(!host)return;
 const plans=db.generalBudgets.slice().sort((a,b)=>String(b.updatedAt||b.createdAt||'').localeCompare(String(a.updatedAt||a.createdAt||'')));
 if($('generalBudgetCount'))$('generalBudgetCount').textContent=plans.length+' budgets';
 host.innerHTML=plans.length?plans.map(plan=>{
  const actual=generalBudgetActual(plan),planned=Math.max(0,Number(plan.plannedAmount)||0),remaining=planned-actual.total;
  const progress=planned>0?Math.min(100,actual.total/planned*100):0;
  return '<article class="general-budget-card"><div class="general-budget-card-head"><div><strong>'+esc(plan.name)+'</strong><small>'+esc([plan.category,plan.from&&plan.to?fmt(plan.from)+' – '+fmt(plan.to):''].filter(Boolean).join(' · '))+'</small></div><strong>'+money(planned)+'</strong></div><div class="general-budget-meter"><span style="width:'+progress.toFixed(1)+'%"></span></div><div class="general-budget-actual"><span>Actual '+money(actual.total)+'</span><span>Remaining '+money(remaining)+'</span></div><small class="muted">Expense '+money(actual.expenses)+' · Purchase '+money(actual.purchases)+'</small><div class="general-budget-actions"><button type="button" class="secondary" data-general-budget-edit="'+esc(plan.id)+'">Edit</button><button type="button" class="delete" data-general-budget-delete="'+esc(plan.id)+'">Delete</button></div></article>';
 }).join(''):empty('No General Budgets yet. Create your first plan.');
}
function bazarListProgress(list){
 const items=Array.isArray(list?.items)?list.items:[];
 const pending=items.filter(item=>Math.max(0,Number(item.plannedQty||0)-Number(item.purchasedQty||0))>0);
 const purchasedProducts=items.filter(item=>Number(item.purchasedQty||0)>0).length;
 const statusRank=items.length&&pending.length===0?2:(purchasedProducts>0?1:0);
 const statusLabel=statusRank===1?(`${purchasedProducts}/${items.length} purchased`):(statusRank===2?'Completed':'Pending');
 return {items,pending,purchasedProducts,statusRank,statusLabel};
}
function sortBazarListsByProgress(lists){
 return (Array.isArray(lists)?lists:[]).slice().sort((a,b)=>{
  const progressA=bazarListProgress(a),progressB=bazarListProgress(b);
  return progressA.statusRank-progressB.statusRank||String(b.updatedAt||b.createdAt||'').localeCompare(String(a.updatedAt||a.createdAt||''));
 });
}
function renderBazarList(){
 const host=$('bazarRecentList');if(!host)return;
 const lists=sortBazarListsByProgress(db.bazarLists);
 if($('bazarListCount'))$('bazarListCount').textContent=lists.length+' lists';
 host.innerHTML=lists.length?lists.map(list=>{
  const {items,pending,statusLabel}=bazarListProgress(list);
  const progressText=statusLabel==='Pending'?`${pending.length} pending · Pending`:statusLabel==='Completed'?'Completed':statusLabel;
  return '<article class="bazar-list-card"><button type="button" class="bazar-list-open" data-bazar-open="'+esc(list.id)+'"><span><strong>'+esc(list.name||'Bazar List')+'</strong><small>'+esc(fmt(list.date||''))+' · '+progressText+'</small></span><span class="bazar-list-count">'+items.length+' items</span></button><div class="bazar-list-actions"><button type="button" class="primary" data-bazar-purchase="'+esc(list.id)+'" '+(pending.length?'':'disabled')+'>'+(pending.length?'Purchase':'Completed')+'</button><button type="button" class="secondary" data-bazar-report-excel="'+esc(list.id)+'">Excel</button><button type="button" class="secondary" data-bazar-report-pdf="'+esc(list.id)+'">PDF</button><button type="button" class="delete" data-bazar-delete="'+esc(list.id)+'">Delete</button></div></article>';
 }).join(''):empty('No Bazar Lists yet. Create a list of products you plan to buy.');
}
function bazarPlanAmount(quantity,rate){
 return Number((Math.max(0,Number(quantity)||0)*Math.max(0,Number(rate)||0)).toFixed(2));
}
function bazarPlanRateFromAmount(amount,quantity){
 const qty=Math.max(0,Number(quantity)||0);
 return qty>0?Number((Math.max(0,Number(amount)||0)/qty).toFixed(6)):0;
}
function bazarPlanRow(item={}){
 const product=String(item.product||''),unit=String(item.unit||'kg'),previous=latestPurchaseRateForProduct(product,unit),lastRate=bazarPreviousPurchaseRateLabel(product,unit);
 const hasSavedRate=item.plannedRate!==undefined&&item.plannedRate!==null&&item.plannedRate!=='';
 const rate=hasSavedRate?Math.max(0,Number(item.plannedRate)||0):(previous?.converted?Math.max(0,Number(previous.rate)||0):0);
 const rateSource=hasSavedRate?String(item.plannedRateSource||'manual'):(rate>0?'previous':'');
 const quantity=Math.max(0,Number(item.plannedQty)||0);
 const amount=item.plannedAmount!==undefined&&item.plannedAmount!==null&&item.plannedAmount!==''?Math.max(0,Number(item.plannedAmount)||0):bazarPlanAmount(quantity,rate);
 return '<div class="bazar-plan-row" data-rate-product-key="'+esc(productMasterKey(resolvePurchaseProductName(product)))+'"><input type="hidden" data-bazar-plan-id value="'+esc(item.id||'')+'"><input type="hidden" data-bazar-plan-purchased value="'+esc(item.purchasedQty||0)+'"><label class="bazar-plan-product-field">Product<input list="productNameSuggestions" data-bazar-plan-product maxlength="80" value="'+esc(product)+'" placeholder="Product name"></label><label>Qty<input data-bazar-plan-qty type="number" min="0.001" step="any" value="'+(quantity>0?esc(quantity):'')+'" placeholder="0"></label><label>Unit<input data-bazar-plan-unit maxlength="15" value="'+esc(unit)+'" placeholder="kg"></label><label>Rate<input data-bazar-plan-rate data-bazar-plan-last-rate data-user-edited="'+(rateSource==='manual'?'true':'false')+'" data-previous-rate="'+(rateSource==='previous'?'true':'false')+'" type="number" min="0" step="0.000001" value="'+(rate>0?esc(rate):'')+'" placeholder="0.00" title="'+esc(lastRate)+'"></label><label>Amount<input data-bazar-plan-amount type="number" min="0" step="0.01" value="'+(amount>0?esc(amount.toFixed(2)):'')+'" placeholder="0.00"></label><button type="button" class="delete" data-bazar-plan-remove aria-label="Remove product">×</button></div>';
}
function updateBazarPlanPreviousRate(row,changedField='product'){
 if(!row)return;
 const product=String(row.querySelector('[data-bazar-plan-product]')?.value||'').trim(),unit=String(row.querySelector('[data-bazar-plan-unit]')?.value||'kg').trim()||'kg';
 const rateInput=row.querySelector('[data-bazar-plan-rate]'),amountInput=row.querySelector('[data-bazar-plan-amount]'),quantity=Number(row.querySelector('[data-bazar-plan-qty]')?.value||0);
 if(!rateInput||!amountInput)return;
 const productKey=productMasterKey(resolvePurchaseProductName(product));
 if(changedField==='product'&&productKey!==String(row.dataset.rateProductKey||'')){
  row.dataset.rateProductKey=productKey;
  rateInput.dataset.userEdited='false';
  rateInput.dataset.previousRate='false';
 }
 if((changedField==='product'||changedField==='unit')&&rateInput.dataset.userEdited!=='true'){
  const previous=latestPurchaseRateForProduct(product,unit),suggested=previous?.converted?Math.max(0,Number(previous.rate)||0):0;
  rateInput.value=suggested>0?String(suggested):'';
  rateInput.dataset.previousRate=suggested>0?'true':'false';
  rateInput.title=bazarPreviousPurchaseRateLabel(product,unit);
 }
 if(changedField==='amount'){
  const enteredAmount=Math.max(0,Number(amountInput.value)||0),inferredRate=bazarPlanRateFromAmount(enteredAmount,quantity);
  rateInput.value=quantity>0&&inferredRate>0?String(inferredRate):'';
  rateInput.dataset.userEdited='true';rateInput.dataset.previousRate='false';
 }else if(changedField==='rate'){
  rateInput.dataset.userEdited='true';rateInput.dataset.previousRate='false';
  amountInput.value=bazarPlanAmount(quantity,rateInput.value)>0?bazarPlanAmount(quantity,rateInput.value).toFixed(2):'';
 }else if(changedField!=='amount'){
  const calculated=bazarPlanAmount(quantity,rateInput.value);
  amountInput.value=calculated>0?calculated.toFixed(2):'';
 }
}
function createBazarList(){
 activeBazarListId=null;
 $('bazarCreateTitle').textContent='New Bazar List';$('bazarName').value='';
 $('bazarDate').value=today();$('bazarGeneralBudget').value='';
 $('bazarCreateItems').innerHTML=bazarPlanRow();
 $('bazarSaveBtn').textContent='Save List';
 setTab('bazarCreatePage');$('bazarName').focus();
}
function openBazarList(id,edit=false){
 const list=db.bazarLists.find(item=>item.id===id);if(!list)return;
 activeBazarListId=id;
 if(edit){
  $('bazarCreateTitle').textContent='Edit Bazar List';$('bazarName').value=list.name||'';
  $('bazarDate').value=list.date||today();$('bazarGeneralBudget').value=list.generalBudgetId||'';
  const editable=(list.items||[]).filter(item=>Math.max(0,Number(item.plannedQty||0)-Number(item.purchasedQty||0))>0);
  $('bazarCreateItems').innerHTML=(editable.length?editable:[{}]).map(bazarPlanRow).join('');
  $('bazarSaveBtn').textContent='Update List';setTab('bazarCreatePage');return;
 }
 setTab('bazarShoppingPage');renderBazarShopping();
}
function saveBazarList(event){
 event.preventDefault();
 const name=String($('bazarName').value||'').trim(),date=String($('bazarDate').value||'');
 const rows=[...$('bazarCreateItems').querySelectorAll('.bazar-plan-row')].map(row=>({
  id:String(row.querySelector('[data-bazar-plan-id]')?.value||'')||crypto.randomUUID(),
  purchasedQty:Math.max(0,Number(row.querySelector('[data-bazar-plan-purchased]')?.value||0)),
  product:String(row.querySelector('[data-bazar-plan-product]')?.value||'').trim(),
  plannedQty:Math.max(0,Number(row.querySelector('[data-bazar-plan-qty]')?.value||0)),
  unit:String(row.querySelector('[data-bazar-plan-unit]')?.value||'kg').trim()||'kg',
  plannedRate:Math.max(0,Number(row.querySelector('[data-bazar-plan-rate]')?.value||0)),
  plannedAmount:Math.max(0,Number(row.querySelector('[data-bazar-plan-amount]')?.value||0)),
  plannedRateSource:row.querySelector('[data-bazar-plan-rate]')?.dataset.userEdited==='true'?'manual':row.querySelector('[data-bazar-plan-rate]')?.dataset.previousRate==='true'?'previous':'manual'
 })).filter(row=>row.product);
 if(!name||!date){alert('Enter a list name and date.');return}
 if(!rows.length||rows.some(row=>!(row.plannedQty>row.purchasedQty))){alert('Add at least one product with a pending quantity greater than 0.');return}
 const duplicate=rows.some((row,index)=>rows.findIndex(other=>other.product.toLocaleLowerCase()===row.product.toLocaleLowerCase())!==index);
 if(duplicate){alert('A product appears more than once. Combine its planned quantity or add it as an extra product while shopping.');return}
 rows.forEach(row=>{row.product=resolvePurchaseProductName(row.product);ensureProductCatalogEntry(row.product)});
 const now=new Date().toISOString();
 let list=db.bazarLists.find(item=>item.id===activeBazarListId);
 if(list){
  const existingItems=Array.isArray(list.items)?list.items:[];
  const submittedIds=new Set(rows.map(row=>row.id));
  const completed=existingItems.filter(item=>Math.max(0,Number(item.plannedQty||0)-Number(item.purchasedQty||0))<=0);
  // Removing a partly purchased product cancels only its remaining quantity; keep its purchase history.
  const preservedPurchased=existingItems.filter(item=>Math.max(0,Number(item.plannedQty||0)-Number(item.purchasedQty||0))>0&&Number(item.purchasedQty||0)>0&&!submittedIds.has(item.id))
   .map(item=>({...item,plannedQty:Number(item.purchasedQty)||0,actualQty:0,rate:0,shop:'',cashPaid:0,bankPaid:0,status:'purchased'}));
  list.items=completed.concat(preservedPurchased,rows.map(row=>{
   const existing=existingItems.find(item=>item.id===row.id);
   return {...(existing||{}),...row,actualQty:0,rate:0,shop:'',cashPaid:0,bankPaid:0,status:'pending'};
  }));
  Object.assign(list,{name,date,generalBudgetId:$('bazarGeneralBudget').value||'',updatedAt:now});
 }else{
  list={id:crypto.randomUUID(),name,date,generalBudgetId:$('bazarGeneralBudget').value||'',items:rows.map(row=>({...row,actualQty:0,rate:0,shop:'',cashPaid:0,bankPaid:0,status:'pending'})),createdAt:now,updatedAt:now,checkoutHistory:[]};
  db.bazarLists.unshift(list);activeBazarListId=list.id;
 }
 save();setTab('bazar');
}
function bazarPendingItems(list){
 return (list?.items||[]).filter(item=>Math.max(0,Number(item.plannedQty||0)-Number(item.purchasedQty||0))>0);
}
function syncBazarListPurchaseProgress(listId){
 const list=db.bazarLists.find(item=>String(item.id)===String(listId));if(!list)return;
 (list.items||[]).forEach(item=>{
  let purchased=0;
  db.purchaseBills.forEach(bill=>{
   if(String(bill.bazarListId||'')!==String(list.id))return;
   (bill.lines||[]).forEach(line=>{
    if(String(line.bazarItemId||'')!==String(item.id))return;
    const ratio=unitConversionRatio(line.unit||item.unit,item.unit);
    if(ratio!==null)purchased+=Math.max(0,Number(line.quantity)||0)*ratio;
   });
  });
  item.purchasedQty=Number(purchased.toFixed(4));
  item.status=item.purchasedQty+0.000001>=Number(item.plannedQty||0)?'purchased':'pending';
 });
 list.status=bazarPendingItems(list).length?'pending':'completed';
 list.updatedAt=new Date().toISOString();
}
function bazarShoppingRow(item){
 const remaining=Math.max(0,Number(item.plannedQty||0)-Number(item.purchasedQty||0)),unit=String(item.unit||'kg');
 const previous=latestPurchaseRateForProduct(item.product,unit),lastRate=bazarPreviousPurchaseRateLabel(item.product,unit);
 const savedRate=Number(item.rate)>0&&item.rateSource!=='previous'?Number(item.rate):0;
 const suggestedRate=!savedRate&&previous?.converted?Number(previous.rate):0,shownRate=savedRate||suggestedRate;
 return '<article class="bazar-shopping-row" data-bazar-shop-row="'+esc(item.id)+'"><div class="bazar-shopping-product"><div><strong>'+esc(item.product||'Product')+'</strong><small>Pending '+numberText(remaining)+' '+esc(unit)+'</small><small class="bazar-previous-rate" data-bazar-last-rate '+(lastRate?'':'hidden')+'>'+esc(lastRate)+'</small></div></div><div class="bazar-actual-grid"><label>Actual Q<input data-bazar-actual type="number" min="0" step="any" value="'+(Number(item.actualQty)>0?esc(item.actualQty):'')+'" placeholder="0"></label><label>Rate<input data-bazar-rate data-previous-rate="'+(suggestedRate>0?'true':'false')+'" type="number" min="0" step="0.01" value="'+(shownRate>0?esc(Number(shownRate).toFixed(2)):'')+'" placeholder="0.00"></label><label>Shop / Supplier<input data-bazar-shop-name maxlength="80" value="'+esc(item.shop||'')+'" placeholder="Shop name"></label><label>Cash<input data-bazar-cash type="number" min="0" step="0.01" value="'+(Number(item.cashPaid)>0?esc(item.cashPaid):'0')+'"></label><label>Bank<input data-bazar-bank type="number" min="0" step="0.01" value="'+(Number(item.bankPaid)>0?esc(item.bankPaid):'0')+'"></label></div><div class="bazar-line-total">Line total <strong>'+money(Number(item.actualQty||0)*shownRate)+'</strong></div></article>';
}
function updateBazarExtraProductReference(row){
 if(!row)return;
 const product=row.querySelector('[data-bazar-extra-product]')?.value||'',unit=row.querySelector('[data-bazar-extra-unit]')?.value||'kg';
 const previous=latestPurchaseRateForProduct(product,unit),label=bazarPreviousPurchaseRateLabel(product,unit);
 const reference=row.querySelector('[data-bazar-extra-last-rate]');if(reference){reference.textContent=label;reference.hidden=!label}
 const rateInput=row.querySelector('[data-bazar-rate]');
 if(rateInput&&rateInput.dataset.userEdited!=='true'){
  const suggested=previous?.converted?Number(previous.rate):0;
  rateInput.value=suggested>0?suggested.toFixed(2):'';
  rateInput.dataset.previousRate=suggested>0?'true':'false';
 }
 const qty=Number(row.querySelector('[data-bazar-actual]')?.value||0),rate=Number(rateInput?.value||0),total=row.querySelector('.bazar-line-total strong');
 if(total)total.textContent=money(qty*rate);
}
function renderBazarShopping(){
 const list=db.bazarLists.find(item=>item.id===activeBazarListId);if(!list){setTab('bazar');return}
 const pending=bazarPendingItems(list),historyHost=$('bazarPurchasedSummary');
 if(historyHost){
  const purchased=(list.items||[]).filter(item=>Number(item.purchasedQty||0)>0);
  const linkedLines=db.purchaseBills.filter(bill=>bill.bazarListId===list.id).flatMap(bill=>(bill.lines||[]).filter(line=>line.bazarItemId).map(line=>({bill,line})));
  historyHost.innerHTML=purchased.length?'<section class="bazar-purchased-section"><div class="bazar-purchased-head"><strong>Already Purchased</strong><span>'+purchased.length+' product(s)</span></div>'+purchased.map(item=>{
   const matches=linkedLines.filter(entry=>entry.line.bazarItemId===item.id);
   const amount=matches.reduce((sum,entry)=>sum+Math.max(0,Number(entry.line.amount)||0),0);
   const shops=[...new Set(matches.map(entry=>String(entry.bill.supplier||'').trim()).filter(Boolean))].join(', ');
   const bought=Number(item.purchasedQty||0),planned=Number(item.plannedQty||0),remaining=Math.max(0,planned-bought),over=Math.max(0,bought-planned);
   const progress='Purchased '+numberText(bought)+' / '+numberText(planned)+' '+esc(item.unit||'kg');
   const status=over>0?' · Over by '+numberText(over):remaining>0?' · Remaining '+numberText(remaining)+' '+esc(item.unit||'kg'):' · Complete';
   return '<article class="bazar-purchased-row"><span><strong>'+esc(item.product||'Product')+'</strong><small>'+progress+status+(shops?' · '+esc(shops):'')+'</small></span><strong>'+money(amount)+'</strong></article>';
  }).join('')+'</section>':'';
 }
 if($('bazarCurrentShopName'))$('bazarCurrentShopName').value=String(list.currentShop||'');
 $('bazarShoppingTitle').textContent=list.name||'Shopping';
 $('bazarShoppingStatus').textContent=pending.length+' product(s) still pending';
 $('bazarShoppingItems').innerHTML=pending.map(bazarShoppingRow).join('')||empty('Nothing pending. This Bazar List is completed.');
 $('bazarCheckoutBtn').disabled=!pending.length;
}
function bazarListReportRows(list){
 return (list?.items||[]).map((item,index)=>{
  const unit=String(item.unit||'kg'),planned=Math.max(0,Number(item.plannedQty||0)),purchased=Math.max(0,Number(item.purchasedQty||0)),remaining=Math.max(0,planned-purchased);
  let actualQty=0,actualCost=0;
  db.purchaseBills.filter(bill=>String(bill.bazarListId||'')===String(list.id)).forEach(bill=>(bill.lines||[]).forEach(line=>{
   if(String(line.bazarItemId||'')!==String(item.id))return;
   const ratio=unitConversionRatio(line.unit||unit,unit);if(ratio===null)return;
   actualQty+=Math.max(0,Number(line.quantity)||0)*ratio;actualCost+=purchaseLineCost(bill,line);
  }));
  const defaults=productMasterDefaults(item.product)||{};
  const previous=latestPurchaseRateForProduct(item.product,unit);
  const referenceRate=Number(item.plannedRate)>0?Number(item.plannedRate):(previous?.converted?Number(previous.rate):(Number(item.rate)>0?Number(item.rate):0));
  const plannedCost=item.plannedAmount!==undefined&&item.plannedAmount!==null&&Number.isFinite(Number(item.plannedAmount))?Math.max(0,Number(item.plannedAmount)):planned*referenceRate;
  return {index:index+1,product:String(item.product||'Product'),category:String(defaults.category||'Uncategorised'),type:String(defaults.productType||'Other'),planned,purchased,remaining,unit,referenceRate,plannedCost,actualQty,actualCost};
 });
}
function bazarListReportDocumentHtml(list){
 const rows=bazarListReportRows(list),totalPlanned=rows.reduce((sum,row)=>sum+row.plannedCost,0),totalActual=rows.reduce((sum,row)=>sum+row.actualCost,0);
 const body=rows.map(row=>`<tr><td>${row.index}</td><td>${esc(row.product)}</td><td>${esc(row.category)}</td><td>${esc(row.type)}</td><td class="num">${numberText(row.planned)}</td><td class="num">${numberText(row.purchased)}</td><td class="num">${numberText(row.remaining)}</td><td>${esc(row.unit)}</td><td class="num">${money(row.referenceRate)}</td><td class="num">${money(row.plannedCost)}</td><td class="num">${money(row.actualCost)}</td></tr>`).join('');
 return `<!doctype html><html><head><meta charset="utf-8"><title>DayQuest · Bazar List Report</title><style>@page{size:A4 landscape;margin:10mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#172033;padding:14px}h1{font-size:20px;margin:0 0 6px}.muted{color:#718096;font-size:11px}.summary{display:flex;gap:22px;flex-wrap:wrap;margin:15px 0;font-size:11px}.summary strong{display:block;font-size:15px;margin-top:3px}table{width:100%;border-collapse:collapse;font-size:9px}th,td{border:1px solid #cbd3df;padding:6px;text-align:left}th{background:#edf1f6}.num{text-align:right;white-space:nowrap}tfoot{font-weight:700}tr{break-inside:avoid}@media print{body{padding:0}}</style></head><body><h1>DayQuest · Bazar List Report</h1><p class="muted">${esc(list?.name||'Bazar List')} · Date: ${esc(fmt(list?.date||''))} · Generated: ${esc(fmt(today()))}</p><div class="summary"><div>Products<strong>${rows.length}</strong></div><div>Planned Cost<strong>${money(totalPlanned)}</strong></div><div>Actual Purchased Cost<strong>${money(totalActual)}</strong></div></div><table><thead><tr><th>SL</th><th>Product</th><th>Category</th><th>Type</th><th>Planned Q</th><th>Purchased Q</th><th>Remaining Q</th><th>Unit</th><th>Ref. Rate</th><th>Planned Cost</th><th>Actual Cost</th></tr></thead><tbody>${body||'<tr><td colspan="11">No products in this Bazar List.</td></tr>'}</tbody><tfoot><tr><td colspan="9">Total</td><td class="num">${money(totalPlanned)}</td><td class="num">${money(totalActual)}</td></tr></tfoot></table></body></html>`;
}
function exportBazarListReport(format,listId=activeBazarListId){
 const list=db.bazarLists.find(item=>String(item.id)===String(listId));if(!list){alert('Open a Bazar List first.');return}
 const html=bazarListReportDocumentHtml(list),safeName=String(list.name||'bazar-list').toLocaleLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'bazar-list';
 if(format==='excel'){
  const blob=new Blob(['\\ufeff',html],{type:'application/vnd.ms-excel;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='dayquest-'+safeName+'-report.xls';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);return;
 }
 const popup=window.open('','_blank');if(!popup){alert('Allow pop-ups for DayQuest to print or save this Bazar List report as PDF.');return}
 popup.document.open();popup.document.write(html);popup.document.close();popup.focus();setTimeout(()=>{try{popup.print()}catch{}},350);
}
$('bazarReportExcel').onclick=()=>exportBazarListReport('excel');
$('bazarReportPdf').onclick=()=>exportBazarListReport('pdf');
function collectBazarShoppingValues(){
 const list=db.bazarLists.find(item=>item.id===activeBazarListId);if(!list)return {ok:false,message:'Open a Bazar List first.'};
 const map=new Map(list.items.map(item=>[item.id,item]));
 for(const row of $('bazarShoppingItems').querySelectorAll('[data-bazar-shop-row]')){
  const item=map.get(row.dataset.bazarShopRow);if(!item)continue;
  item.actualQty=Math.max(0,Number(row.querySelector('[data-bazar-actual]')?.value||0));
  const rateInput=row.querySelector('[data-bazar-rate]');
  item.rate=Math.max(0,Number(rateInput?.value||0));
  item.rateSource=rateInput?.dataset.userEdited==='true'?'manual':rateInput?.dataset.previousRate==='true'?'previous':item.rateSource||'manual';
  item.shop=String(row.querySelector('[data-bazar-shop-name]')?.value||'').trim();
  item.cashPaid=Math.max(0,Number(row.querySelector('[data-bazar-cash]')?.value||0));
  item.bankPaid=Math.max(0,Number(row.querySelector('[data-bazar-bank]')?.value||0));
  const product=row.querySelector('[data-bazar-extra-product]'),planned=row.querySelector('[data-bazar-extra-planned]'),unit=row.querySelector('[data-bazar-extra-unit]');
  if(product){item.product=String(product.value||'').trim();item.plannedQty=Math.max(0,Number(planned?.value||0),Number(item.actualQty||0));item.unit=String(unit?.value||'kg').trim()||'kg'}
 }
 const selected=list.items.filter(item=>Number(item.actualQty||0)>0);
 for(const item of selected){
  if(!(item.rate>0)||!Number.isFinite(item.rate))return {ok:false,message:'Enter a rate greater than 0 for '+item.product+'.'};
  if(!item.shop)return {ok:false,message:'Enter the shop or supplier for '+item.product+'.'};
  const total=Number((item.actualQty*item.rate).toFixed(2));
  if(item.cashPaid+item.bankPaid>total+0.000001)return {ok:false,message:'Cash plus Bank cannot exceed the item total for '+item.product+'.'};
 }
 list.updatedAt=new Date().toISOString();
 return {ok:true,list,selected};
}
function bazarCheckoutGroups(list){
 const groups=new Map();
 (list?.items||[]).filter(item=>Number(item.actualQty||0)>0).forEach(item=>{
  const key=String(item.shop||'').trim().toLocaleLowerCase();
  if(!groups.has(key))groups.set(key,{shop:String(item.shop||'').trim(),items:[],total:0,cash:0,bank:0});
  const group=groups.get(key),total=Number((Number(item.actualQty)*Number(item.rate)).toFixed(2));
  group.items.push(item);group.total+=total;group.cash+=Number(item.cashPaid||0);group.bank+=Number(item.bankPaid||0);
 });
 return [...groups.values()].map(group=>({...group,total:Number(group.total.toFixed(2)),cash:Number(group.cash.toFixed(2)),bank:Number(group.bank.toFixed(2))}));
}
function applyBazarAdjustment(groups,field,amount){
 let remaining=Math.abs(Number(amount)||0);
 for(const group of groups){
  if(remaining<0.000001)break;
  if(amount>=0){
   const room=Math.max(0,group.total-group.cash-group.bank);
   const add=Math.min(room,remaining);group[field]=Number((group[field]+add).toFixed(2));remaining-=add;
  }else{
   const take=Math.min(group[field],remaining);group[field]=Number((group[field]-take).toFixed(2));remaining-=take;
  }
 }
 return remaining<0.01;
}
function bazarAdjustedGroups(){
 const list=db.bazarLists.find(item=>item.id===activeBazarListId),groups=bazarCheckoutGroups(list);
 const cashAdjustment=Number($('bazarCashAdjustment')?.value||0),bankAdjustment=Number($('bazarBankAdjustment')?.value||0);
 const changes=[['cash',cashAdjustment],['bank',bankAdjustment]];
 let valid=true;
 // Apply reductions first so a transfer from one payment method to the other can free capacity.
 changes.filter(([,amount])=>amount<0).forEach(([field,amount])=>{if(!applyBazarAdjustment(groups,field,amount))valid=false});
 changes.filter(([,amount])=>amount>=0).forEach(([field,amount])=>{if(!applyBazarAdjustment(groups,field,amount))valid=false});
 return {list,groups,cashAdjustment,bankAdjustment,valid};
}
function updateBazarCheckoutTotals(){
 const {groups,valid}=bazarAdjustedGroups();
 const total=groups.reduce((sum,group)=>sum+group.total,0),cash=groups.reduce((sum,group)=>sum+group.cash,0),bank=groups.reduce((sum,group)=>sum+group.bank,0),due=total-cash-bank;
 let allocationValid=true;
 $('bazarCheckoutTotal').textContent=money(total);
 $('bazarCheckoutPayments').textContent=money(cash)+' / '+money(bank)+' / '+money(due);
 $('bazarCheckoutShops').querySelectorAll('[data-bazar-checkout-shop]').forEach(node=>{
  const group=groups[Number(node.dataset.bazarCheckoutShop)];if(!group)return;
  const label=node.querySelector('[data-bazar-shop-payment]');if(label)label.textContent='Cash '+money(group.cash)+' · Bank '+money(group.bank)+' · Due '+money(group.total-group.cash-group.bank);
  const previewItems=group.items.map(item=>({...item}));
  if(!allocateBazarLinePayments(previewItems,group.cash,group.bank))allocationValid=false;
  node.querySelectorAll('[data-bazar-line-payment]').forEach(line=>{
   const item=previewItems.find(value=>String(value.id)===String(line.dataset.bazarLinePayment));
   if(!item)return;
   const lineTotal=Number((Number(item.actualQty)*Number(item.rate)).toFixed(2));
   const lineDue=Number((lineTotal-Number(item.cashPaid||0)-Number(item.bankPaid||0)).toFixed(2));
   line.textContent='Item split · Cash '+money(item.cashPaid)+' · Bank '+money(item.bankPaid)+' · Due '+money(lineDue);
  });
 });
 $('bazarConfirmCheckout').disabled=!groups.length||!valid||!allocationValid||cash<0||bank<0||due<-0.005;
}
function renderBazarCheckout(){
 const collected=collectBazarShoppingValues();if(!collected.ok){alert(collected.message);setTab('bazarShoppingPage');return}
 const groups=bazarCheckoutGroups(collected.list);
 $('bazarCheckoutSummary').textContent=groups.length+' shop(s) · '+groups.reduce((sum,group)=>sum+group.items.length,0)+' purchased product line(s)';
 $('bazarCheckoutShops').innerHTML=groups.map((group,index)=>'<article class="bazar-checkout-shop" data-bazar-checkout-shop="'+index+'"><h3>'+esc(group.shop)+'</h3>'+group.items.map(item=>'<div class="bazar-checkout-line"><span>'+esc(item.product)+' · '+numberText(item.actualQty)+' '+esc(item.unit||'kg')+'</span><strong>'+money(item.actualQty*item.rate)+'</strong><small data-bazar-line-payment="'+esc(item.id)+'">Item split · Cash '+money(item.cashPaid)+' · Bank '+money(item.bankPaid)+' · Due '+money(item.actualQty*item.rate-item.cashPaid-item.bankPaid)+'</small></div>').join('')+'<small data-bazar-shop-payment>Cash '+money(group.cash)+' · Bank '+money(group.bank)+' · Due '+money(group.total-group.cash-group.bank)+'</small></article>').join('');
 $('bazarCashAdjustment').value='0';$('bazarBankAdjustment').value='0';updateBazarCheckoutTotals();
}
function allocateBazarLinePayments(items,cashTarget,bankTarget){
 const cents=value=>Math.max(0,Math.round(Number(value||0)*100));
 const adjust=(field,target,otherField)=>{
  let delta=cents(target)-items.reduce((sum,item)=>sum+cents(item[field]),0);
  if(delta<0){
   for(let index=items.length-1;index>=0&&delta<0;index--){
    const current=cents(items[index][field]),take=Math.min(current,-delta);
    items[index][field]=(current-take)/100;delta+=take;
   }
  }else if(delta>0){
   for(const item of items){
    const lineTotal=cents(Number(item.actualQty||0)*Number(item.rate||0));
    const room=Math.max(0,lineTotal-cents(item[otherField])-cents(item[field]));
    const add=Math.min(room,delta);
    item[field]=(cents(item[field])+add)/100;delta-=add;
    if(delta===0)break;
   }
  }
  return delta===0;
 };
 // Reduce both sides first so a Cash increase can use capacity freed by a Bank decrease.
 const cashTargetCents=cents(cashTarget),bankTargetCents=cents(bankTarget);
 const reduceCash=adjust('cashPaid',Math.min(cashTargetCents,items.reduce((sum,item)=>sum+cents(item.cashPaid),0))/100,'bankPaid');
 const reduceBank=adjust('bankPaid',Math.min(bankTargetCents,items.reduce((sum,item)=>sum+cents(item.bankPaid),0))/100,'cashPaid');
 if(!reduceCash||!reduceBank)return false;
 return adjust('cashPaid',cashTargetCents/100,'bankPaid')&&adjust('bankPaid',bankTargetCents/100,'cashPaid');
}
async function confirmBazarCheckout(){
 const {list,groups,valid}=bazarAdjustedGroups();if(!list||!groups.length)return;
 if(!valid){alert('The overall adjustment exceeds the unpaid or paid amount available. Reduce the adjustment and try again.');return}
 const total=groups.reduce((sum,group)=>sum+group.total,0),cashTotal=groups.reduce((sum,group)=>sum+group.cash,0),bankTotal=groups.reduce((sum,group)=>sum+group.bank,0);
 if(cashTotal+bankTotal>total+0.000001){alert('Total Cash and Bank cannot exceed the purchase total.');return}
 const cashError=paymentBalanceError('Cash',cashTotal),bankError=paymentBalanceError('Bank',bankTotal);
 if(cashError){alert(cashError);return}if(bankError){alert(bankError);return}
 const billDate=today(),reserved=new Set(),newBills=[];
 for(const group of groups){
  if(!allocateBazarLinePayments(group.items,group.cash,group.bank)){alert('Could not allocate the final Cash and Bank totals to product lines. Review the adjustment and try again.');return}
  const due=Number((group.total-group.cash-group.bank).toFixed(2));
  const billNo=nextPurchaseBillNo(billDate,null,reserved);reserved.add(billNo);
  const lines=group.items.map(item=>{
   const lineTotal=Number((item.actualQty*item.rate).toFixed(2)),defaults=productMasterDefaults(item.product)||{};
   return {id:crypto.randomUUID(),product:resolvePurchaseProductName(item.product),category:String(defaults.category||db.purchaseCategories[0]||'Staples'),productType:String(defaults.productType||'Other'),spec:'',quantity:Number(item.actualQty),unit:String(item.unit||'kg'),rate:Number(item.rate),amount:lineTotal,costType:'unassigned',costMember:'',costMembers:[],bazarListId:list.id,bazarItemId:item.id,bazarPaymentSplit:{cash:Number(item.cashPaid||0),bank:Number(item.bankPaid||0),due:Number((lineTotal-Number(item.cashPaid||0)-Number(item.bankPaid||0)).toFixed(2))}};
  });
  const subtotal=Number(group.total.toFixed(2)),categories=uniquePeople(lines.map(line=>line.category));
  newBills.push({id:crypto.randomUUID(),supplier:group.shop,category:categories.length===1?categories[0]:'Multiple categories',billNo,date:billDate,lines,subtotal,transitCost:0,transitPaidFrom:'Cash',discount:0,total:subtotal,cashPaid:group.cash,bankPaid:group.bank,credit:due,note:'Bazar List: '+String(list.name||''),generalBudgetId:list.generalBudgetId||'',bazarListId:list.id,recordedAt:new Date().toISOString()});
 }
 newBills.forEach(bill=>{
  db.purchaseBills.unshift(bill);
  bill.lines.forEach(line=>{
   if(!db.productNames.some(name=>productMasterKey(name)===productMasterKey(line.product)))db.productNames.push(line.product);
   if(!db.purchaseCategories.includes(line.category))db.purchaseCategories.push(line.category);
   if(!db.productTypes.some(type=>type.toLocaleLowerCase()===line.productType.toLocaleLowerCase()))db.productTypes.push(line.productType);
   if(!db.units.includes(line.unit))db.units.push(line.unit);
  });
  rememberPurchaseProductDefaults(bill.lines);
 });
 groups.forEach(group=>{if(group.shop&&!db.suppliers.includes(group.shop))db.suppliers.push(group.shop)});
 groups.forEach(group=>group.items.forEach(item=>{
  item.purchasedQty=Number((Number(item.purchasedQty||0)+Number(item.actualQty||0)).toFixed(4));
  item.status=item.purchasedQty+0.000001>=Number(item.plannedQty||0)?'purchased':'pending';
  item.actualQty=0;item.rate=0;item.shop='';item.cashPaid=0;item.bankPaid=0;delete item.checkoutBaseCash;delete item.checkoutBaseBank;
 }));
 list.checkoutHistory=Array.isArray(list.checkoutHistory)?list.checkoutHistory:[];
 list.checkoutHistory.push({id:crypto.randomUUID(),date:billDate,billIds:newBills.map(bill=>bill.id),total,cash:cashTotal,bank:bankTotal,due:Number((total-cashTotal-bankTotal).toFixed(2))});
 const hasPending=bazarPendingItems(list).length>0;list.status=hasPending?'pending':'completed';list.updatedAt=new Date().toISOString();
 save();await showDayQuestSuccess(hasPending?'Purchased products saved. Unbought quantities remain pending in this Bazar List.':'Purchases saved. This Bazar List is completed.');
 setTab('bazar');renderBazarList();
}
function render(){
 // Balances are global navigation data; refresh them before page-specific rendering.
 showBalances();
 refreshGeneralBudgetSelectors();
 applySideMenuOrder();applyMenuLayoutVisibility();applyOverviewSectionOrder();
 let d=today(),questDate=questLocalDate(),exToday=db.expenses.filter(x=>x.date===d),billsToday=db.purchaseBills.filter(x=>x.date===d),qToday=dayQuestsForNow(questDate),done=qToday.filter(q=>completed(q,q._occurrenceDate||questDate)).length;
 $('todayTotal').textContent=money(sum(exToday)+billsToday.reduce((t,b)=>t+billTotal(b),0));$('questProgress').textContent=`${done}/${qToday.length}`;$('questBar').style.width=(qToday.length?done/qToday.length*100:0)+'%';$('todayQuestLabel').textContent=`${done} quests done`;
 let ws=startWeek(d),ms=d.slice(0,7);$('weekTotal').textContent=money(sum(db.expenses.filter(x=>x.date>=ws&&x.date<=d))+db.purchaseBills.filter(b=>b.date>=ws&&b.date<=d).reduce((t,b)=>t+billTotal(b),0));$('monthTotal').textContent=money(sum(db.expenses.filter(x=>x.date.startsWith(ms)))+db.purchaseBills.filter(b=>b.date.startsWith(ms)).reduce((t,b)=>t+billTotal(b),0));
 $('todayIncome').textContent=money(db.incomes.reduce((t,x)=>t+incomeReceivedOn(x,d),0));$('monthIncome').textContent=money(incomeReceivedBetween(ms+'-01',d));showBalances();renderBalanceTransfers();
 renderRecentTransactions();
  renderOverviewAccountTotals();renderOverviewIncomeTotals();
  $('todayQuests').innerHTML=questHTML(qToday.slice(0,4),false);
 $('expenseCount').textContent=`${db.expenses.length} expenses · ${db.purchaseBills.length} bills`;renderLoans();
 let filtered=db.expenses.filter(x=>( $('expenseFilter').value==='all'||x.category===$('expenseFilter').value)&&(`${x.name||''} ${x.note||''} ${x.category||''}`).toLowerCase().includes($('expenseSearch').value.toLowerCase())).sort((a,b)=>expenseRecordedOrder(b)-expenseRecordedOrder(a)||String(b.date||'').localeCompare(String(a.date||'')));
 visibleExpenseRows=filtered;$('expenseList').innerHTML=expenseHTML(filtered,true);renderExpenseSelectionToolbar();$('questList').innerHTML=questTileHTML(dayQuestsForNow(questDate));if($('questSetupList'))$('questSetupList').innerHTML=questHTML(dayQuests(questDate),true);renderQuickActions();renderQuickSuppliers();renderQuickActionManager();renderSupplierAccounts();renderInventory();renderProductionList();renderGuestReport();
 $('questSummary').textContent=`${done}/${qToday.length} completed`;$('incomeCount').textContent=`${db.incomes.filter(x=>!x.salesMemo).length} entries`;if($('salesPageCount'))$('salesPageCount').textContent=`${db.incomes.filter(x=>x.salesMemo).length} memos`;
 const incomeFilter=$('incomeDateFilter').value,incomeHead=$('incomeHeadFilter').value,incomePerson=$('incomePersonFilter').value;const incomes=[...db.incomes].filter(x=>!x.salesMemo&&(!incomeFilter||x.date===incomeFilter)&&(incomeHead==='all'||(x.source||'Other')===incomeHead)&&(incomePerson==='all'||(x.incomeBy||'Unassigned')===incomePerson)).sort((a,b)=>b.date.localeCompare(a.date));$('incomeList').innerHTML=incomeHTML(incomes,true);renderSalesMemoList();applyDashboardSectionVisibility();
}
async function bazarDeleteList(id){
 const list=db.bazarLists.find(item=>item.id===id);if(!list)return;
 if(db.purchaseBills.some(bill=>bill.bazarListId===id)){alert('This Bazar List already has confirmed purchase bills. Keep the list for its shopping history.');return}
 if(!await window.dayQuestConfirm('Delete this Bazar List?'))return;
 db.bazarLists=db.bazarLists.filter(item=>item.id!==id);if(activeBazarListId===id)activeBazarListId=null;save();renderBazarList();
}

function recentIconButton(name,aria,attrs=''){
 const paths={
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
  delete:'<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4"/>',
  print:'<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5h-2"/><path d="M6 14h12v7H6z"/>'
 };
 return '<button type="button" class="recent-row-icon" aria-label="'+esc(aria)+'" title="'+esc(aria)+'" '+attrs+'><svg viewBox="0 0 24 24" aria-hidden="true">'+(paths[name]||'')+'</svg></button>';
}
function toggleRecentTransactionDetails(button,selector='[data-transaction-detail]'){
 const root=button.closest('[data-transaction-card]')||button.closest('[data-creditor-party-card]')||button.closest('[data-loan-entry]')||button.closest('.recent-standard-card');
 const panel=root?.querySelector(selector);if(!panel)return;
 panel.hidden=!panel.hidden;
 button.setAttribute('aria-expanded',String(!panel.hidden));
}

function recentTransactionSortTime(event){
 const raw=String(event?.recordedAt||event?.createdAt||'').trim();
 const recorded=Date.parse(raw);
 if(Number.isFinite(recorded))return recorded;
 const date=String(event?.date||'').trim();
 const fallback=Date.parse(date+'T00:00:00');
 return Number.isFinite(fallback)?fallback:0;
}
function recentTransactionTimeLabel(event){
 const raw=String(event?.recordedAt||event?.createdAt||'').trim();
 if(!raw)return 'Time not recorded';
 const date=new Date(raw);
 return Number.isNaN(date.getTime())?'Time not recorded':date.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
}
function recentTransactionFullTimestamp(event){
 const raw=String(event?.recordedAt||event?.createdAt||'').trim();
 if(!raw)return 'Time not recorded';
 const date=new Date(raw);
 return Number.isNaN(date.getTime())?'Time not recorded':date.toLocaleString(undefined,{day:'2-digit',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
}
function buildRecentTransactionRows(){
 const rows=[];
 const add=(type,title,record,amountLabel,amountTone,entries=[],id='')=>{
  if(!record)return;
  const date=String(record.date||'');
  const hiddenProducts=entries.filter(([label])=>label==='Products'||(type==='Sales memo'&&label==='Items')).flatMap(([label,value])=>Array.isArray(value)?value.map(row=>({name:String(row.name||'Item'),quantity:String(row.quantity||''),rate:String(row.rate||''),amount:String(row.amount||'')})):[[String(label),String(value)]]);
  const visibleEntries=entries.filter(([label])=>!hiddenProducts.some(([hiddenLabel])=>hiddenLabel===label));
  const details=[['Transaction Date',date?fmt(date):'Date not recorded'],['Recorded At',recentTransactionFullTimestamp(record)],...visibleEntries]
   .filter(([label,value])=>value!==undefined&&value!==null&&String(value).trim()!==''&&!isRecentUnnecessaryZero(label,value))
   .map(([label,value])=>[String(label),String(value)]);
  const seenDetails=new Set();
  const uniqueDetails=details.filter(([label,value])=>{const key=label.toLocaleLowerCase()+'|'+value.trim().toLocaleLowerCase();if(seenDetails.has(key))return false;seenDetails.add(key);return true;});
  rows.push({id:String(id||type+'-'+rows.length),type:String(type),title:String(title||type),date,recordedAt:String(record.recordedAt||record.createdAt||''),amountLabel:String(amountLabel||''),amountTone:String(amountTone||'neutral'),details:uniqueDetails,products:hiddenProducts,sortTime:recentTransactionSortTime(record),sequence:rows.length});
 };
 const amountText=(prefix,value)=>prefix+money(Math.max(0,Number(value)||0));
 const isRecentUnnecessaryZero=(label,value)=>{const key=String(label||'').toLocaleLowerCase();if(!/(amount|total|paid|due|discount|cost|rate|cash|bank|transit|settled|remaining|transfer)/.test(key))return false;const raw=String(value).replace(/[^0-9.-]/g,'');return raw!==''&&Number(raw)===0;};
 (Array.isArray(db.expenses)?db.expenses:[]).forEach(item=>{
  const amount=Number(item.amount||0);if(amount<=0)return;
  const payable=item.paymentType==='Due'&&item.dueDirection==='i_owe';
  const method=item.paymentType==='Due'?(payable?'Due':(item.duePaidFrom||'Cash')):(item.paymentType||'Cash');
  const owners=assignedMembers(item);
  const details=[
   ['Payment',method],['Category',item.category||''],['Assigned to',owners.length?owners.join(', '):'Not assigned'],
   ['Quantity',item.quantity?numberText(item.quantity)+' '+(item.unit||''):''],['Rate',item.quantity?money(item.rate||0):''],
   ['Due direction',item.dueDirection==='i_owe'?'I owe':item.dueDirection==='owed_to_me'?'Owed to me':''],
   ['Due person',item.duePerson||''],['Settled',item.paymentType==='Due'?money(expenseSettledAmount(item)):''],
   ['Remaining',item.paymentType==='Due'?money(expenseOutstanding(item)):''],['Note',item.note||'']
  ];
  add('Expense',item.name||item.note||item.category||'Expense',item,payable?amountText('Due ',amount):amountText('− ',amount),payable?'neutral':'outgoing',details,'expense:'+item.id);
  expenseSettlements(item).forEach((settlement,index)=>{
   const value=Number(settlement.amount||0);if(value<=0)return;
   const repayment=item.dueDirection==='i_owe',date=settlement.date||item.date||'',methodName=settlement.method||'Cash';
   add(repayment?'Expense repayment':'Expense collection',(item.name||item.category||'Expense')+(item.duePerson?' · '+item.duePerson:''),{...settlement,date},amountText(repayment?'− ':'+ ',value),repayment?'outgoing':'positive',[
    ['Person',item.duePerson||''],['Expense',item.name||item.category||'Expense'],['Payment method',methodName],['Note',settlement.note||'']
   ],'expense-settlement:'+item.id+':'+index);
  });
 });
 (Array.isArray(db.purchaseBills)?db.purchaseBills:[]).forEach(bill=>{
  const lines=Array.isArray(bill.lines)?bill.lines:[];
  const cash=Math.max(0,Number(bill.cashPaid||0)),bank=Math.max(0,Number(bill.bankPaid||0)),transit=Math.max(0,Number(bill.transitCost||0));
  const paid=cash+bank+transit,credit=Math.max(0,Number(billCredit(bill)||0)),total=Math.max(0,Number(billTotal(bill)||0));
  if(total<=0&&paid<=0&&credit<=0)return;
  const products=lines.map(line=>({name:line.product||'Item',quantity:numberText(line.quantity||0)+' '+(line.unit||'pcs'),rate:money(line.rate||0),amount:money(purchaseLineCost(bill,line))}));
  const title=bill.supplier||((lines[0]?.product||'Purchase')+(lines.length>1?' + '+(lines.length-1)+' more':''));
  add('Purchase',title,bill,credit>0?amountText('Due ',credit):amountText('− ',paid),credit>0?'neutral':'outgoing',[
   ['Supplier',bill.supplier||'Cash purchase'],['Bill number',bill.billNo||''],['Products',products],['Product lines',lines.length>0?String(lines.length):''],
   ['Grand Total',money(total)],['Cash paid',money(cash)],['Bank paid',money(bank)],['Transit cost',money(transit)],
   ['Credit due',money(credit)],['Discount',money(bill.discount||0)],['Note',bill.note||'']
  ],'purchase:'+bill.id);
 });
 (Array.isArray(db.incomes)?db.incomes:[]).forEach(item=>{
  const amount=Math.max(0,Number(item.amount||0));
  if(item.salesMemo){
   const memo=item.salesMemo,collections=incomeCollections(item);
   const initialCash=Number(memo.initialPayments?.cash??collections.filter(row=>row.salesMemoInitialPayment&&row.method==='Cash').reduce((total,row)=>total+Number(row.amount||0),0));
   const initialBank=Number(memo.initialPayments?.bank??collections.filter(row=>row.salesMemoInitialPayment&&row.method==='Bank').reduce((total,row)=>total+Number(row.amount||0),0));
   const products=(memo.items||[]).map(line=>({name:line.product||'Item',quantity:numberText(line.quantity||0)+' '+(line.unit||'pcs'),rate:money(line.rate||0),amount:money(line.amount||0)}));
   add('Sales memo',memo.memoNo||memo.customerName||'Sales memo',item,amountText('Sale ',amount),'neutral',[
    ['Customer',memo.customerName||''],['Memo number',memo.memoNo||''],['Prepared by',item.incomeBy||''],['Products',products],
    ['Grand Total',money(amount)],['Initial Cash received',money(initialCash)],['Initial Bank received',money(initialBank)],
    ['Remaining due',money(incomeOutstanding(item))],['Note',item.note||'']
   ],'sales:'+item.id);
  }else{
   const due=item.paymentType==='Due';
   add('Income',item.source||'Income',item,due?amountText('Due ',amount):amountText('+ ',amount),due?'neutral':'positive',[
    ['Income type',item.source||'Income'],['Earned by',item.incomeBy||'Unassigned'],['Payment',item.paymentType||'Cash'],
    ['Customer / due person',item.duePerson||''],['Remaining due',due?money(incomeOutstanding(item)):''],['Note',item.note||'']
   ],'income:'+item.id);
  }
  incomeCollections(item).forEach((collection,index)=>{
   const amount=Math.max(0,Number(collection.amount||0));if(amount<=0)return;
   const initial=!!(item.salesMemo&&collection.salesMemoInitialPayment);
   const collectionTitle=item.salesMemo?(item.salesMemo.memoNo||item.salesMemo.customerName||'Sales memo'):(item.source||'Income');
   add(item.salesMemo?(initial?'Sales initial receipt':'Sales collection'):'Income collection',collectionTitle,{...collection,date:collection.date||item.date||''},amountText('+ ',amount),'positive',[
    ['Customer / source',item.salesMemo?(item.salesMemo.customerName||''):(item.duePerson||item.source||'')],
    ['Payment method',collection.method||'Cash'],['Sales memo',item.salesMemo?.memoNo||''],
    ['Receipt type',initial?'Initial receipt':'Collection'],['Note',collection.note||'']
   ],'income-collection:'+item.id+':'+index);
  });
 });
 (Array.isArray(db.supplierPayments)?db.supplierPayments:[]).forEach((payment,index)=>{
  const paid=Math.max(0,Number(payment.amount||0)),discount=Math.max(0,Number(payment.discount||0));
  if(paid<=0&&discount<=0)return;
  const title=payment.supplier||'Supplier';
  add(paid>0?'Supplier repayment':'Supplier discount',title,payment,paid>0?amountText('− ',paid):amountText('Discount ',discount),paid>0?'outgoing':'neutral',[
   ['Supplier',title],['Payment method',payment.method||'Cash'],['Paid amount',money(paid)],['Discount',money(discount)],
   ['Total settled',money(paid+discount)],['Applied bills',Array.isArray(payment.allocations)&&payment.allocations.length?payment.allocations.length+' bill(s)':''],['Note',payment.note||'']
  ],'supplier-payment:'+payment.id+':'+index);
 });
 (Array.isArray(db.profile?.openingCreditors)?db.profile.openingCreditors:[]).forEach(item=>{
  const party=item.party||item.name||'Unknown creditor';
  (Array.isArray(item.settlements)?item.settlements:[]).forEach((settlement,index)=>{
   const amount=Math.max(0,Number(settlement.amount||0));if(amount<=0)return;
   add('Starting creditor repayment',party,{...settlement,date:settlement.date||item.date||''},amountText('− ',amount),'outgoing',[
    ['Creditor',party],['Payment method',settlement.method||'Cash'],['Note',settlement.note||'']
   ],'opening-creditor:'+item.id+':'+index);
  });
 });
 (Array.isArray(db.profile?.openingDebtors)?db.profile.openingDebtors:[]).forEach(item=>{
  const party=item.party||item.name||'Unknown debtor';
  (Array.isArray(item.settlements)?item.settlements:[]).forEach((settlement,index)=>{
   const amount=Math.max(0,Number(settlement.amount||0));if(amount<=0)return;
   add('Starting debtor collection',party,{...settlement,date:settlement.date||item.date||''},amountText('+ ',amount),'positive',[
    ['Debtor',party],['Payment method',settlement.method||'Cash'],['Note',settlement.note||'']
   ],'opening-debtor:'+item.id+':'+index);
  });
 });
 (Array.isArray(db.loans)?db.loans:[]).forEach(loan=>{
  const party=loan.party||'Loan';
  if(!loan.openingBalance&&Number(loan.amount)>0){
   const taken=loan.type==='taken';
   add(taken?'Loan taken':'Loan given',party,loan,amountText(taken?'+ ':'− ',loan.amount),taken?'positive':'outgoing',[
    ['Loan type',taken?'Taken':'Given'],['Payment account',loan.method||'Cash'],['Loan amount',money(loan.amount)],
    ['Due date',loan.dueDate?fmt(loan.dueDate):''],['Note',loan.note||'']
   ],'loan:'+loan.id);
  }
  (Array.isArray(loan.settlements)?loan.settlements:[]).forEach((settlement,index)=>{
   const amount=Math.max(0,Number(settlement.amount||0));if(amount<=0)return;
   const given=loan.type!=='taken',installment=(loan.installments||[]).find(row=>row.id===settlement.installmentId);
   add(given?'Loan collection':'Loan repayment',party,{...settlement,date:settlement.date||loan.date||''},amountText(given?'+ ':'− ',amount),given?'positive':'outgoing',[
    ['Loan type',given?'Given · To collect':'Taken · To repay'],['Payment method',settlement.method||loan.method||'Cash'],
    ['Installment',installment?'Installment '+((loan.installments||[]).indexOf(installment)+1)+' · '+fmt(installment.dueDate):'General payment'],
    ['Note',settlement.note||loan.note||'']
   ],'loan-settlement:'+loan.id+':'+index);
  });
 });
 (Array.isArray(db.moneyTransfers)?db.moneyTransfers:[]).forEach(transfer=>{
  const amount=Math.max(0,Number(transfer.amount||0));if(amount<=0)return;
  add('Cash / Bank transfer',String(transfer.from||'Cash')+' → '+String(transfer.to||'Bank'),transfer,amountText('Transfer ',amount),'transfer',[
   ['From account',transfer.from||''],['To account',transfer.to||''],['Transferred amount',money(amount)],
   ['Transfer cost',money(transfer.cost||0)],['Note',transfer.note||'']
  ],'transfer:'+transfer.id);
 });
 return rows.sort((a,b)=>b.sortTime-a.sortTime||b.sequence-a.sequence);
}

function recentTransactionActionMarkup(event){
 const [kind,recordId]=String(event.id||'').split(':');
 const actions={expense:['editExpense','delExpense'],purchase:['editPurchaseBill','deletePurchaseBill'],income:['editIncome','deleteIncome'],sales:['editIncome','deleteIncome'],loan:['editLoan','deleteLoan']};
 const pair=actions[kind];if(!pair||!recordId)return '';
 return recentIconButton('edit','Edit '+event.type,`data-recent-edit="${kind}" data-record-id="${esc(recordId)}"`)+recentIconButton('delete','Delete '+event.type,`data-recent-delete="${kind}" data-record-id="${esc(recordId)}" data-tone="danger"`);
}
function recentTransactionRowHTML(event){
 const dateLabel=event.date?fmt(event.date):'Date not recorded';
 const details=event.details.map(([label,value])=>'<div class="recent-standard-detail"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>').join('');
 const products=Array.isArray(event.products)?event.products.map(item=>{if(Array.isArray(item))return '<div class="recent-standard-detail"><span>'+esc(item[0])+'</span><strong>'+esc(item[1])+'</strong></div>';return '<div class="recent-product-grid-row"><span>'+esc(item.name)+'</span><span>'+esc(item.quantity)+' × '+esc(item.rate)+'</span><strong>'+esc(item.amount)+'</strong></div>';}).join(''):'';
 const eye=products?recentIconButton('eye','View products','onclick="toggleRecentTransactionDetails(this,\'[data-recent-products]\')" aria-expanded="false"'):'';
 const actions=recentTransactionActionMarkup(event);
 return '<article class="recent-standard-card recent-transaction-card" data-transaction-card><div class="recent-standard-row"><span class="recent-standard-date">'+esc(dateLabel)+'</span><span class="recent-standard-label">'+esc(event.type+' · '+event.title)+'</span><strong class="recent-standard-amount is-'+esc(event.amountTone)+'">'+esc(event.amountLabel)+'</strong><button type="button" class="recent-more" aria-label="Show transaction details" aria-expanded="false" onclick="toggleRecentTransactionDetails(this)">⋯</button></div><div class="recent-standard-detail-panel" data-transaction-detail hidden>'+details+(products?'<div class="recent-product-panel" data-recent-products hidden><div class="recent-standard-subhead">Products</div><div class="recent-product-grid-head"><span>Product</span><span>Qty × Rate</span><span>Amount</span></div>'+products+'</div>':'')+'<div class="recent-standard-footer">'+eye+actions+'</div></div></article>';
}
function renderRecentTransactions(){
 const rows=buildRecentTransactionRows();
 const overview=$('recentExpenses'),all=$('recentTransactionsAllList');
 if(overview)overview.innerHTML=rows.length?rows.slice(0,8).map(recentTransactionRowHTML).join(''):empty('No transactions recorded yet.');
 if(all)all.innerHTML=rows.length?rows.map(recentTransactionRowHTML).join(''):empty('No transactions recorded yet.');
 const count=$('recentTransactionsCount');if(count)count.textContent=rows.length+' '+(rows.length===1?'transaction':'transactions');
 [overview,all].filter(Boolean).forEach(root=>{
  root.querySelectorAll('[data-recent-edit]').forEach(button=>{
   const id=button.dataset.recordId,kind=button.dataset.recentEdit;
   button.onclick=()=>({expense:editExpense,purchase:editPurchaseBill,income:editIncome,sales:editIncome,loan:editLoan}[kind]||(()=>{}))(id);
  });
  root.querySelectorAll('[data-recent-delete]').forEach(button=>{
   const id=button.dataset.recordId,kind=button.dataset.recentDelete;
   button.onclick=()=>({expense:delExpense,purchase:deletePurchaseBill,income:deleteIncome,sales:deleteIncome,loan:deleteLoan}[kind]||(()=>{}))(id);
  });
 });
}
function openRecentPurchase(billId,lineId){
 setTab('purchaseBills');
 const details=document.getElementById(`purchase-bill-detail-${billId}`);if(details)details.open=true;
 const target=document.getElementById(`purchase-bill-line-${lineId}`)||document.getElementById(`purchase-bill-${billId}`);
 document.querySelectorAll('.recent-purchase-target').forEach(el=>el.classList.remove('recent-purchase-target'));
 target?.classList.add('recent-purchase-target');target?.scrollIntoView({behavior:'smooth',block:'center'});
}
function openInventoryLine(stockRef){
 setTab('inventory');
 let key=String(stockRef||'');if(!key.includes('::')){const record=stockSourceRecords().find(item=>item.lineId===key);if(record)key=record.stockRef}
 const target=document.getElementById(`inventory-record-${encodeURIComponent(key)}`);
 document.querySelectorAll('.recent-purchase-target').forEach(el=>el.classList.remove('recent-purchase-target'));
 target?.classList.add('recent-purchase-target');target?.scrollIntoView({behavior:'smooth',block:'center'});
}
function expenseRecordedTime(item){if(!item.recordedAt)return 'Time not recorded';const date=new Date(item.recordedAt);return Number.isNaN(date.getTime())?'Time not recorded':new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'}).format(date)}
function expenseRecordedOrder(item){const recorded=Date.parse(item.recordedAt||'');if(Number.isFinite(recorded))return recorded;const dated=Date.parse(String(item.date||'')+'T00:00:00');return Number.isFinite(dated)?dated:0}
function expenseGroupKey(item){return String(item.name||item.note||item.category||'Expense').normalize('NFC').replace(/\s+/g,' ').trim().toLocaleLowerCase()}
function expenseSharePrintIcons(id){return `<button type="button" class="expense-group-icon-btn" data-expense-share="${esc(id)}" aria-label="Share expense" title="Share"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4"/></svg></button><button type="button" class="expense-group-icon-btn" data-expense-print="${esc(id)}" aria-label="Print expense" title="Print"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6zM18 12h.01"/></svg></button>`}
function expenseSelectionCheckbox(item){return expenseSelectionMode?`<input class="expense-select-checkbox" type="checkbox" data-expense-select="${esc(item.id)}" aria-label="Select expense ${esc(item.name||'')}" ${selectedExpenseIds.has(String(item.id))?'checked':''}>`:''}
function expenseReportDocument(items){const family=String(db.profile?.familyName||'DayQuest').trim()||'DayQuest',total=items.reduce((sum,item)=>sum+Number(item.amount||0),0),rows=items.slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))).map(item=>{const detail=[item.category||'',item.paymentType||'Cash',item.quantity?`${numberText(item.quantity)} ${item.unit||''} × ${money(item.rate||0)}`:'',item.paymentType==='Due'?(item.dueDirection==='owed_to_me'?'Others owe me':'I owe')+(item.duePerson?' · '+item.duePerson:''):'',item.note||''].filter(Boolean).join(' · ');return `<tr><td>${esc(fmt(item.date||''))}</td><td><strong>${esc(item.name||item.note||item.category||'Expense')}</strong>${detail?`<small>${esc(detail)}</small>`:''}</td><td class="amount">${money(item.amount)}</td></tr>`}).join('');return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(family)} · Expense Report</title><style>@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#172033;margin:0;font-size:11px}header{text-align:center;margin:0 0 18px}h1{font-size:22px;margin:0 0 5px}h2{font-size:15px;margin:0 0 4px}header small{color:#667085}table{width:100%;border-collapse:collapse}th,td{padding:8px 7px;border-bottom:1px solid #d9dee7;text-align:left;vertical-align:top}th{background:#f3f5f8;font-size:10px}td small{display:block;color:#667085;margin-top:3px;line-height:1.4}.amount{text-align:right;white-space:nowrap;font-weight:700}.summary{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:13px;padding-top:10px;border-top:1.5px solid #667085;font-weight:700}.summary strong{font-size:16px;white-space:nowrap}.foot{text-align:center;color:#7b8493;font-size:9px;margin-top:22px}@media print{tr{break-inside:avoid}}</style></head><body><header><h1>${esc(family)}</h1><h2>Expense Report</h2><small>${esc(fmt(today()))}</small></header><table><thead><tr><th>Date</th><th>Expense Details</th><th class="amount">Amount</th></tr></thead><tbody>${rows}</tbody></table><div class="summary"><span>Total Expenses: ${items.length}</span><span>Grand Total: <strong>${money(total)}</strong></span></div><div class="foot">Generated by Day Quest</div></body></html>`}
function printExpenseRecords(items){if(!items.length)return;const popup=window.open('','_blank');if(!popup){alert('Allow pop-ups to print this expense report.');return}popup.document.open();popup.document.write(expenseReportDocument(items));popup.document.close();popup.onload=()=>{popup.focus();popup.print()};}
async function shareExpenseRecords(items){if(!items.length)return;const family=String(db.profile?.familyName||'DayQuest').trim()||'DayQuest',total=items.reduce((sum,item)=>sum+Number(item.amount||0),0),lines=items.map(item=>`${fmt(item.date||'')} · ${item.name||item.category||'Expense'} · ${money(item.amount)}`);const text=[family,'Expense Report · '+fmt(today()),'',...lines,'','Total Expenses: '+items.length,'Grand Total: '+money(total)].join('\n');try{if(typeof navigator.share==='function')await navigator.share({title:family+' · Expense Report',text});else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);alert('Expense report copied. You can paste it into a message.')}else alert(text)}catch(error){if(error?.name!=='AbortError')alert('Could not share the expense report.');}}
function renderExpenseSelectionToolbar(){const bar=$('expenseSelectionToolbar'),summary=$('expenseSelectionSummary'),share=$('expenseSelectionShare'),print=$('expenseSelectionPrint');if(!bar)return;const selected=visibleExpenseRows.filter(item=>selectedExpenseIds.has(String(item.id))),total=selected.reduce((sum,item)=>sum+Number(item.amount||0),0);bar.hidden=!expenseSelectionMode;if(summary)summary.textContent=selected.length+' selected · '+money(total);if(share)share.disabled=!selected.length;if(print)print.disabled=!selected.length;const toggle=$('expenseSelectModeBtn');if(toggle)toggle.textContent=expenseSelectionMode?'Cancel':'Select';}

function expenseEntryHTML(x,actions){
 const title=x.name||x.note||x.category||'Expense',settled=expenseSettledAmount(x),remaining=expenseOutstanding(x),direction=x.dueDirection==='i_owe'?'I owe':x.dueDirection==='owed_to_me'?'Owed to me':'Old due',owners=assignedMembers(x),costInfo=owners.length>1?'Shared by '+owners.join(', '):owners.length?'For '+owners[0]:'Not assigned';
 const details=[['Payment',x.paymentType||'Cash'],['Assignment',costInfo],['Category',x.category||''],['Due direction',x.paymentType==='Due'?direction:''],['Due person',x.duePerson||''],['Settled',x.paymentType==='Due'?money(settled):''],['Remaining Due',x.paymentType==='Due'?money(remaining):''],['Quantity',x.quantity?numberText(x.quantity)+' '+(x.unit||''):''],['Rate',x.quantity?money(x.rate||0):''],['Note',x.note||'']];
 const actionLabel=x.dueDirection==='i_owe'?'Pay due':'Collect';
 const footer=actions?`<div class="recent-standard-footer">${x.paymentType==='Due'&&remaining>0&&['i_owe','owed_to_me'].includes(x.dueDirection)?`<button class="collect-btn" onclick="openExpenseDueAction('${esc(x.id)}')">${actionLabel}</button>`:''}${expenseSharePrintIcons(x.id)}${recentIconButton('edit','Edit expense',`onclick="editExpense('${esc(x.id)}')"`)}${recentIconButton('delete','Delete expense',`onclick="delExpense('${esc(x.id)}')" data-tone="danger"`)}</div>`:'';
 return `<article class="recent-standard-card expense-item" data-transaction-card><div class="recent-standard-row"><span class="recent-standard-date">${esc(fmt(x.date))}</span><span class="recent-standard-label">${esc(title)}</span><strong class="recent-standard-amount">${money(x.amount)}</strong><button type="button" class="recent-more" aria-label="Show expense details" aria-expanded="false" onclick="toggleRecentTransactionDetails(this)">⋯</button></div><div class="recent-standard-detail-panel" data-transaction-detail hidden>${details.filter(([,v])=>v!==undefined&&v!==null&&String(v).trim()!=='').map(([label,value])=>`<div class="recent-standard-detail"><span>${esc(label)}</span><strong>${esc(String(value))}</strong></div>`).join('')}${footer}</div></article>`;
}
function expenseGroupedEntryHTML(x,actions){
 const title=x.name||x.note||x.category||'Expense',settled=expenseSettledAmount(x),remaining=expenseOutstanding(x),direction=x.dueDirection==='i_owe'?'I owe':x.dueDirection==='owed_to_me'?'Owed to me':'Old due',owners=assignedMembers(x),costInfo=owners.length>1?'Shared by '+owners.join(', '):owners.length?'For '+owners[0]:'Not assigned';
 const details=[['Expense',title],['Payment',x.paymentType||'Cash'],['Assignment',costInfo],['Due direction',x.paymentType==='Due'?direction:''],['Due person',x.duePerson||''],['Settled',x.paymentType==='Due'?money(settled):''],['Remaining Due',x.paymentType==='Due'?money(remaining):''],['Quantity',x.quantity?numberText(x.quantity)+' '+(x.unit||''):''],['Rate',x.quantity?money(x.rate||0):''],['Category',x.category||''],['Recorded at',expenseRecordedTime(x)],['Note',x.note||'']];
 const actionLabel=x.dueDirection==='i_owe'?'Pay due':'Collect';
 const footer=actions?`<div class="recent-standard-footer">${x.paymentType==='Due'&&remaining>0&&['i_owe','owed_to_me'].includes(x.dueDirection)?`<button type="button" class="collect-btn" onclick="openExpenseDueAction('${esc(x.id)}')">${actionLabel}</button>`:''}${expenseSharePrintIcons(x.id)}${recentIconButton('edit','Edit expense',`onclick="editExpense('${esc(x.id)}')"`)}${recentIconButton('delete','Delete expense',`onclick="delExpense('${esc(x.id)}')" data-tone="danger"`)}</div>`:'';
 return `<article class="expense-group-entry recent-standard-card" data-transaction-card><div class="recent-standard-row"><span class="recent-standard-date">${esc(fmt(x.date))}</span><span class="recent-standard-label">${esc(title)}</span><strong class="recent-standard-amount">${money(x.amount)}</strong><button type="button" class="recent-more" aria-label="Show expense details" aria-expanded="false" onclick="toggleRecentTransactionDetails(this)">⋯</button></div><div class="recent-standard-detail-panel" data-transaction-detail hidden>${details.filter(([,v])=>v!==undefined&&v!==null&&String(v).trim()!=='').map(([label,value])=>`<div class="recent-standard-detail"><span>${esc(label)}</span><strong>${esc(String(value))}</strong></div>`).join('')}${footer}</div></article>`;
}
function expenseHTML(items,actions){
 if(!items.length)return empty('No expenses yet. Add your first one above.');
 const groups=new Map();
 items.forEach(item=>{const key=expenseGroupKey(item);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item)});
 const ordered=[...groups.values()].map(rows=>rows.sort((a,b)=>expenseRecordedOrder(b)-expenseRecordedOrder(a)||String(b.date||'').localeCompare(String(a.date||'')))).sort((a,b)=>expenseRecordedOrder(b[0])-expenseRecordedOrder(a[0])||String(b[0].date||'').localeCompare(String(a[0].date||'')));
 return ordered.map(rows=>{
  if(rows.length===1)return expenseEntryHTML(rows[0],actions);
  const latest=rows[0],title=latest.name||latest.note||latest.category||'Expense',total=rows.reduce((sum,item)=>sum+Number(item.amount||0),0);
  return `<details class="expense-group"><summary class="expense-group-summary"><span class="expense-group-main"><strong>${esc(title)}</strong><small>${rows.length} entries · Last: ${fmt(latest.date)} · ${esc(expenseRecordedTime(latest))}</small></span><strong class="expense-group-total">${money(total)}</strong><span class="expense-group-arrow" aria-hidden="true">⋯</span></summary><div class="expense-group-details">${rows.map(item=>expenseGroupedEntryHTML(item,actions)).join('')}</div></details>`;
 }).join('');
}
function incomeHTML(items,actions){
 if(!items.length)return empty('No income entries for this date. Add your first income above.');
 const groups={};items.forEach(x=>(groups[x.date||'Undated']??=[]).push(x));
 return Object.keys(groups).sort((a,b)=>b.localeCompare(a)).map(d=>{
  const rows=groups[d],dayTotal=sum(rows);
  const cards=rows.map(x=>{
   const collected=collectedAmount(x),remaining=incomeOutstanding(x),status=x.paymentType==='Due'?(remaining<=0.000001?'Fully collected':collected>0?'Partially collected':'Due'):x.paymentType||'Cash';
   const memo=x.salesMemo,details=[['Customer',memo?memo.customerName||'Customer':x.duePerson||''],['Income by',x.incomeBy||'Unassigned'],['Payment',x.paymentType||'Cash'],['Due person',x.duePerson||''],['Collected',x.paymentType==='Due'?money(collected):''],['Remaining Due',x.paymentType==='Due'?money(remaining):''],['Note',x.note||''],['Collection history',incomeCollections(x).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).map(c=>fmt(c.date)+': '+money(c.amount)+' ('+(c.method||'Cash')+')').join(' | ')]];
   const title=memo?`Sales memo · ${memo.memoNo||''}`:(x.source||'Income');
   const productRows=(memo?.items||[]).map(line=>`<div class="creditor-product-row"><span>${esc(line.product||'Product')}</span><span>${numberText(line.quantity)} ${esc(line.unit||'pcs')}</span><strong>${money(line.amount??Number(line.quantity||0)*Number(line.rate||0))}</strong></div>`).join('');
   const footer=actions?`<div class="recent-standard-footer">${memo?recentIconButton('print','Print sales memo',`onclick="printSalesMemo('${esc(x.id)}')"`):''}${remaining>0?`<button class="collect-btn" onclick="openCollectIncome('${esc(x.id)}')">Collect</button>`:''}${recentIconButton('edit','Edit income',`onclick="editIncome('${esc(x.id)}')"`)}${recentIconButton('delete','Delete income',`onclick="deleteIncome('${esc(x.id)}')" data-tone="danger"`)}</div>`:'';
   const products=productRows?`<div class="recent-product-panel" data-recent-products hidden><div class="recent-standard-subhead">Products</div>${productRows}</div>`:'';
   const eye=productRows?recentIconButton('eye','View sales products',`onclick="toggleRecentTransactionDetails(this,'[data-recent-products]')" aria-expanded="false"`):'';
   return `<article class="recent-standard-card income-item" data-transaction-card><div class="recent-standard-row"><span class="recent-standard-date">${esc(fmt(x.date))}</span><span class="recent-standard-label">${esc(title)}</span><strong class="recent-standard-amount">${money(x.amount)}</strong><button type="button" class="recent-more" aria-label="Show income details" aria-expanded="false" onclick="toggleRecentTransactionDetails(this)">⋯</button></div><div class="recent-standard-detail-panel" data-transaction-detail hidden>${details.filter(([,v])=>v!==undefined&&v!==null&&String(v).trim()!=='').map(([label,value])=>`<div class="recent-standard-detail"><span>${esc(label)}</span><strong>${esc(String(value))}</strong></div>`).join('')}<div class="recent-standard-detail"><span>Status</span><strong class="income-status ${remaining>0?'is-due':'is-paid'}">${esc(status)}</strong></div>${products}<div class="recent-standard-footer">${eye}${footer}</div></div></article>`;
  }).join('');
  return `<div class="income-date-group"><div class="income-date-head"><strong>${d==='Undated'?'Undated':fmt(d)}</strong><span>${rows.length} ${rows.length===1?'entry':'entries'} · ${money(dayTotal)}</span></div>${cards}</div>`;
 }).join('');
}
function questTileHTML(items){
 return items.length?items.map(q=>{
  const d=q._occurrenceDate||questLocalDate(),state=questCheckState(q,d),checked=state.filter(Boolean).length,achieved=questAchieved(q,d),target=questTarget(q),active=questActiveRange(q,d,new Date()),ranges=questRanges(q),range=active.index>=0?ranges[active.index]:null;
  const rangeState=active.index>=0?questRangeState(q,d,active.index):[];
  const doneInRange=rangeState.filter(Boolean).length,rangeLabel=range?questTimeText(range.start)+' – '+questTimeText(range.end):'';
  const buttonText=active.status==='active'?'Tap to record · '+rangeLabel:active.status==='waiting'?'Next: '+rangeLabel:active.status==='completed'?'Completed for this date range':'All time ranges ended';
  const activeIndex=active.index>=0?active.index:0;
  return `<button type="button" class="quick-action-card daily-quest-tile" data-quest-advance="${esc(q.id)}" data-range-index="${activeIndex}" data-quest-date="${d}" aria-label="${esc(q.title)}. ${buttonText}"${active.status!=='active'?' disabled':''}>
   <span class="quick-action-button-title">${esc(q.title)}</span>
   <span class="quick-action-button-stats"><span>Done: <strong>${doneInRange}/${Math.max(1,Math.floor(Number(q.times)||1))}</strong></span><span>Achieved: <strong>${numberText(achieved)}/${numberText(target)}</strong></span></span>
   <span class="quick-action-button-kind">${buttonText}</span>
  </button>`;
 }).join(''):[1,2].map(n=>`<button type="button" class="quick-action-card daily-quest-tile quick-demo-card" data-quest-demo="${n}"><span class="quick-action-button-title">Quest Demo ${n}</span><span class="quick-action-button-kind">Tap to customize</span></button>`).join('');
}
function questHTML(items,del){return items.length?items.map(q=>{
 const d=q._occurrenceDate||questLocalDate(),state=questCheckState(q,d),checked=state.filter(Boolean).length,achieved=questAchieved(q,d),target=questTarget(q);
 const dayNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],days=Array.isArray(q.repeatDays)&&q.repeatDays.length?q.repeatDays.map(Number).sort((a,b)=>[6,0,1,2,3,4,5].indexOf(a)-[6,0,1,2,3,4,5].indexOf(b)).map(day=>dayNames[day]).join(', '):(q.repeat==='daily'?'Every day':'One day');
 const ranges=questRanges(q).map(r=>questTimeText(r.start)+' – '+questTimeText(r.end)).join(', ');
 return `<div class="quest-item ${completed(q,d)?'done':''}">
  <div class="quest-item-head"><div class="item-main"><div class="item-title">${esc(q.title)}</div><div class="item-sub">Repeat: ${esc(days)} · Dates: ${esc(q.startDate||q.date||'—')} to ${esc(q.endDate||'No end date')} · Times/range: ${numberText(Number(q.times||1))} · Value: ${numberText(Number(q.eachTime??1))} · ${esc(ranges)}</div></div>
   <div class="quest-score"><strong>Achieved: ${numberText(achieved)} / ${numberText(target)}</strong><span>${checked} / ${state.length} Times</span></div>
   ${del?`<button class="delete" onclick="delQuest('${q.id}')" aria-label="Delete ${esc(q.title)}">×</button>`:''}
  </div>
  <div class="quest-progress-track"><span style="width:${target?Math.min(100,achieved/target*100):0}%"></span></div>
 </div>`
 }).join(''):empty('No Daily Quests scheduled for today.')}

function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('expenseSearch').oninput=render;$('expenseFilter').onchange=render;
$('expenseSelectModeBtn')?.addEventListener('click',()=>{expenseSelectionMode=!expenseSelectionMode;if(!expenseSelectionMode)selectedExpenseIds.clear();render()});
$('expenseSelectAllBtn')?.addEventListener('click',()=>{if(visibleExpenseRows.every(item=>selectedExpenseIds.has(String(item.id))))visibleExpenseRows.forEach(item=>selectedExpenseIds.delete(String(item.id)));else visibleExpenseRows.forEach(item=>selectedExpenseIds.add(String(item.id)));render()});
$('expenseSelectionShare')?.addEventListener('click',()=>shareExpenseRecords(visibleExpenseRows.filter(item=>selectedExpenseIds.has(String(item.id)))));
$('expenseSelectionPrint')?.addEventListener('click',()=>printExpenseRecords(visibleExpenseRows.filter(item=>selectedExpenseIds.has(String(item.id)))));
document.addEventListener('change',event=>{const box=event.target.closest?.('[data-expense-select]');if(!box)return;const id=String(box.dataset.expenseSelect);if(box.checked)selectedExpenseIds.add(id);else selectedExpenseIds.delete(id);renderExpenseSelectionToolbar()});
document.addEventListener('click',event=>{const print=event.target.closest?.('[data-expense-print]'),share=event.target.closest?.('[data-expense-share]');if(print){const item=db.expenses.find(row=>String(row.id)===String(print.dataset.expensePrint));if(item)printExpenseRecords([item])}else if(share){const item=db.expenses.find(row=>String(row.id)===String(share.dataset.expenseShare));if(item)shareExpenseRecords([item])}});
function renderFamilyCostReport(items,bills=[],rangeStart='',rangeEnd=''){
 const familyMembers=uniquePeople(db.familyMembers);
 const purchaseLines=bills.flatMap(b=>(b.lines||[]).map(line=>({amount:purchaseLineCost(b,line),costMembers:assignedMembers(line),product:line.product||'Product'})));
 const expenseRows=items.map(x=>({amount:Number(x.amount||0),costMembers:assignedMembers(x),title:x.name||x.category||'Expense'}));
 const productionOverheads=db.productions.filter(p=>(!rangeStart||p.date>=rangeStart)&&(!rangeEnd||p.date<=rangeEnd)&&Number(p.overheadCost||0)>0).map(p=>({amount:Number(p.overheadCost||0),costMembers:uniquePeople(p.overheadMembers||[]),product:`Production overhead · ${p.product||'Product'}`}));
 const allRows=[...expenseRows,...purchaseLines,...productionOverheads];
 const sharedRows=allRows.filter(x=>x.costMembers.length>1),directRows=allRows.filter(x=>x.costMembers.length===1),unassignedRows=allRows.filter(x=>x.costMembers.length===0);
 const familyTotal=sharedRows.reduce((total,x)=>total+x.amount,0);
 const directTotal=directRows.reduce((total,x)=>total+x.amount,0);
 const unassignedTotal=unassignedRows.reduce((total,x)=>total+x.amount,0);
 const guestsInRange=db.guests.filter(g=>guestOverlapsRange(g,rangeStart,rangeEnd));
 const guestNames=guestsInRange.flatMap(g=>g.members);
 const people=uniquePeople([...familyMembers,...guestNames,...allRows.flatMap(x=>x.costMembers)]);
 const directByMember=new Map(people.map(name=>[name,directRows.filter(x=>x.costMembers[0].toLocaleLowerCase()===name.toLocaleLowerCase()).reduce((total,x)=>total+x.amount,0)]));
 const sharedByMember=new Map(people.map(name=>[name,sharedRows.reduce((total,x)=>{const match=x.costMembers.find(n=>n.toLocaleLowerCase()===name.toLocaleLowerCase());return total+(match?x.amount/x.costMembers.length:0)},0)]));
 const allocatedMembers=new Set(sharedRows.flatMap(x=>x.costMembers.map(n=>n.toLocaleLowerCase())));
 const averageSharedShare=allocatedMembers.size?sharedRows.reduce((t,x)=>t+x.amount,0)/allocatedMembers.size:0;
 $('familyCostTotal').textContent=money(familyTotal);
 $('familyCostMemberCount').textContent=`Members Shared: ${allocatedMembers.size}`;
 $('familyCostPerMember').textContent=allocatedMembers.size?money(averageSharedShare):'—';
 $('memberDirectCostTotal').textContent=money(directTotal);
 $('unassignedCostTotal').textContent=money(unassignedTotal);
 $('memberCostCount').textContent=`${people.length} ${people.length===1?'person':'people'}`;
 $('memberCostBreakdown').innerHTML=people.map(name=>{
  const direct=directByMember.get(name)||0,share=sharedByMember.get(name)||0,total=direct+share;
  const guestStay=guestsInRange.find(g=>g.members.some(n=>n.toLocaleLowerCase()===name.toLocaleLowerCase()));
  const guestLabel=guestStay?`Guest · ${fmt(guestStay.entryDate)} – ${guestStay.outDate?fmt(guestStay.outDate):'Not left yet'}`:'';
  return `<div class="member-cost-row" title="${esc(guestLabel)}"><strong class="member-cost-name">${esc(name)}</strong><span class="member-cost-personal">Personal: ${money(direct)}</span><span class="member-cost-shared">Shared: ${money(share)}</span><strong class="member-cost-total">${money(total)}</strong></div>`;
 }).join('')||empty('Add family members in Profile to see the member-wise cost breakdown.');
 renderMemberProductConsumptionReport(rangeStart,rangeEnd,people);
}
function renderMemberProductConsumptionReport(rangeStart,rangeEnd,reportPeople=[]){
 const select=$('memberProductFilter'),list=$('memberProductConsumption');
 if(!select||!list)return;
 const owners=uniquePeople([...reportPeople,...assignablePeople(),...inventoryEntries().flatMap(record=>record.costMembers)]);
 const previous=select.value||'all';
 select.innerHTML=`<option value="all">All assigned members</option>${owners.map(name=>`<option value="${esc(name)}">${esc(name)}</option>`).join('')}`;
 select.value=previous==='all'||owners.some(name=>name.toLocaleLowerCase()===previous.toLocaleLowerCase())?previous:'all';
 const selected=select.value==='all'?'':select.value;
 const movements=db.consumptions.filter(entry=>{
  const date=String(entry.date||'');return date&&date>=rangeStart&&date<=rangeEnd&&Number(entry.quantity||0)>0;
 }).map(entry=>{
  const record=resolveStockSource(entry.billId,entry.lineId);if(!record)return null;
  const costMembers=uniquePeople(record.costMembers||[]);
  if(selected&&!costMembers.some(name=>name.toLocaleLowerCase()===selected.toLocaleLowerCase()))return null;
  const sourceQuantity=Number(record.quantity||0),unitCost=sourceQuantity>0?Number(record.amount||0)/sourceQuantity:0;
  const fullCost=Number(entry.quantity||0)*unitCost;
  const memberShare=costMembers.length?fullCost/costMembers.length:fullCost;
  let movementType='Manual stock use',reference='';
  if(entry.salesMemoId){const memo=db.incomes.find(item=>item.id===entry.salesMemoId);movementType='Sales memo';reference=memo?.salesMemo?.memoNo||memo?.source||''}
  else if(entry.productionId){const batch=db.productions.find(item=>item.id===entry.productionId);movementType='Production material';reference=batch?.productionNo||batch?.product||''}
  return {entry,record,costMembers,unitCost,fullCost,memberShare,movementType,reference};
 }).filter(Boolean).sort((a,b)=>String(b.entry.date||'').localeCompare(String(a.entry.date||''))||a.record.product.localeCompare(b.record.product));
 const attributedTotal=movements.reduce((total,row)=>total+(selected?row.memberShare:row.fullCost),0);
 const entryCount=movements.length;
 const targetLabel=selected?selected:'All products';

 if(!movements.length){list.innerHTML=empty(selected?`No product stock consumption for ${esc(selected)}.`:'No product stock consumption.');return}
 const rows=movements.map(row=>{
  const qty=`${numberText(row.entry.quantity)} ${esc(row.record.unit)}`;
  const useLabel=row.reference?`${row.movementType} · ${row.reference}`:row.movementType;
  const ownerLabel=row.costMembers.length?row.costMembers.join(', '):'Not assigned';
  const displayedCost=selected?row.memberShare:row.fullCost;
  return `<article class="member-consumption-row"><div class="member-consumption-head"><div><strong>${esc(row.record.product)}${row.record.spec?` · ${esc(row.record.spec)}`:''}</strong><small>${esc(fmt(row.entry.date))} · ${esc(useLabel)}</small></div><strong>${money(displayedCost)}</strong></div><div class="member-consumption-meta"><span>Quantity <strong>${qty}</strong></span><span>Unit cost <strong>${money(row.unitCost)}</strong></span><span>Full cost <strong>${money(row.fullCost)}</strong></span><span>${selected?'Member share':'Assigned to'} <strong>${selected?money(row.memberShare):esc(ownerLabel)}</strong></span></div></article>`;
 }).join('');
 list.innerHTML=`<div class="member-consumption-summary"><span>${entryCount} consumption ${entryCount===1?'entry':'entries'}</span><strong>${selected?'Member allocated cost':'Total consumption value'}: ${money(attributedTotal)}</strong></div>${rows}`;
}

function guestOverlapsRange(guest,start,end){
 if(!start||!end)return true;
 const guestEnd=guest.outDate||end;
 return String(guest.entryDate||'')<=end&&guestEnd>=start;
}
function guestStayCosts(guest,rangeStart='',rangeEnd=''){
 const start=[guest.entryDate,rangeStart||guest.entryDate].sort().at(-1);
 const actualEnd=guest.outDate||rangeEnd||today();
 const end=[actualEnd,rangeEnd||actualEnd].sort()[0];
 if(start>end)return {purposeCost:0,sharedFamilyCost:0,guestShareOfFamily:0};
 const names=new Set(guest.members.map(n=>n.toLocaleLowerCase()));
 const expenseRows=db.expenses.filter(x=>x.date>=start&&x.date<=end).map(x=>({date:x.date,amount:Number(x.amount||0),members:assignedMembers(x)}));
 const productRows=db.purchaseBills.filter(b=>b.date>=start&&b.date<=end).flatMap(b=>(b.lines||[]).map(l=>({date:b.date,amount:purchaseLineCost(b,l),members:assignedMembers(l)})));
 const productionRows=db.productions.filter(p=>p.date>=start&&p.date<=end&&Number(p.overheadCost||0)>0).map(p=>({date:p.date,amount:Number(p.overheadCost||0),members:uniquePeople(p.overheadMembers||[])}));
 let purposeCost=0,sharedFamilyCost=0,guestShareOfFamily=0;
 [...expenseRows,...productRows,...productionRows].forEach(row=>{
  if(row.members.length===1&&names.has(row.members[0].toLocaleLowerCase()))purposeCost+=row.amount;
  if(row.members.length>1){sharedFamilyCost+=row.amount;row.members.forEach(name=>{if(names.has(name.toLocaleLowerCase()))guestShareOfFamily+=row.amount/row.members.length})}
 });
 return {purposeCost,sharedFamilyCost,guestShareOfFamily};
}
function renderGuestReport(rangeStart='',rangeEnd=''){
 const list=$('guestStayList'),report=$('guestReport');if(!list||!report)return;
 list.innerHTML=db.guests.slice().sort((a,b)=>String(b.entryDate).localeCompare(String(a.entryDate))).map(g=>'<article class="guest-row" data-guest-id="'+esc(g.id)+'"><div class="guest-row-head"><div><strong>'+esc(g.members.join(', '))+'</strong><small>Entry: '+fmt(g.entryDate)+' · Out: '+(g.outDate?fmt(g.outDate):'Still staying')+' · Relation: '+esc(g.relation||'Not set')+(g.purpose?' · Purpose: '+esc(g.purpose):'')+'</small></div><span class="guest-status '+(g.outDate?'guest-left':'guest-staying')+'">'+(g.outDate?'Left':'Staying')+'</span></div></article>').join('')||empty('No guest entries yet.');
 const filteredGuests=db.guests.filter(g=>guestOverlapsRange(g,rangeStart,rangeEnd));
 report.innerHTML=filteredGuests.slice().sort((a,b)=>String(b.entryDate).localeCompare(String(a.entryDate))).map(g=>{
  const costs=guestStayCosts(g,rangeStart,rangeEnd);
  return '<article class="guest-report-row"><div><strong>'+esc(g.members.join(', '))+'</strong><small>Entry date: '+fmt(g.entryDate)+' · Out date: '+(g.outDate?fmt(g.outDate):'Still staying')+' · Relation: '+esc(g.relation||'Not set')+' · Purpose: '+esc(g.purpose||'Not specified')+'</small></div><div class="guest-report-costs"><span>Guest purpose cost<strong>'+money(costs.purposeCost)+'</strong></span><span>Family cost<strong>'+money(costs.sharedFamilyCost)+'</strong></span><span>Guest share<strong>'+money(costs.guestShareOfFamily)+'</strong></span></div></article>';
 }).join('')||empty('No guest stays in this report.');
}
function renderProductionReport(from,to){
 const list=$('productionReportList');if(!list)return;
 const batches=db.productions.filter(batch=>String(batch.date||'')>=from&&String(batch.date||'')<=to).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 const totalCost=batches.reduce((total,batch)=>total+Number(batch.totalCost||0),0);
 const totalsByUnit=new Map();batches.forEach(batch=>{const unit=String(batch.unit||'pcs');totalsByUnit.set(unit,(totalsByUnit.get(unit)||0)+Number(batch.quantity||0))});
 $('productionReportBatchCount').textContent=String(batches.length);
 $('productionReportQuantity').textContent=totalsByUnit.size?[...totalsByUnit].map(([unit,quantity])=>`${numberText(quantity)} ${unit}`).join(' · '):'0';
 $('productionReportUnitLabel').textContent=totalsByUnit.size>1?'Output quantity by unit':'Output quantity';
 $('productionReportCost').textContent=money(totalCost);
 list.innerHTML=batches.length?batches.map(batch=>{
  const materials=(batch.inputs||[]).map(item=>`${esc(item.product)} · ${numberText(item.quantity)} ${esc(item.unit||'pcs')} · ${money(item.cost)}`).join('<br>');
  return `<article class="production-batch"><div class="production-batch-head"><div><strong>${esc(batch.product)}${batch.spec?` · ${esc(batch.spec)}`:''}</strong><small>${esc(batch.productionNo||'Production')} · ${fmt(batch.date)} · Produced ${numberText(batch.quantity)} ${esc(batch.unit||'pcs')}</small></div><strong>${money(batch.totalCost)}</strong></div><div class="production-batch-grid"><span>Materials<strong>${money(batch.ingredientCost)}</strong></span><span>Electricity<strong>${money(batch.electricityCost)}</strong></span><span>Transit<strong>${money(batch.transitCost)}</strong></span><span>Cost per ${esc(batch.unit||'unit')}<strong>${money(batch.unitCost)}</strong></span></div><small class="production-batch-materials">Materials used:<br>${materials||'No materials recorded'}</small></article>`;
 }).join(''):empty('No production batches in the selected date range.');
}
function renderAssetsReport(from,to){
 const list=$('assetPurchaseReportList');if(!list)return;
 const bills=db.purchaseBills.filter(b=>String(b.date||'')>=from&&String(b.date||'')<=to);
 const rows=bills.flatMap(b=>(b.lines||[]).filter(line=>String(productMasterDefaults(line.product)?.category||line.category||b.category||'').toLocaleLowerCase()==='assets').map(line=>({bill:b,line,amount:purchaseLineCost(b,line)})));
 const total=rows.reduce((sum,row)=>sum+row.amount,0);
 $('assetPurchaseTotal').textContent=money(total);$('assetPurchaseLines').textContent=String(rows.length);$('assetPurchaseBills').textContent=String(new Set(rows.map(row=>row.bill.id)).size);
 list.innerHTML=rows.length?rows.sort((a,b)=>String(b.bill.date||'').localeCompare(String(a.bill.date||''))).map(({bill,line,amount})=>{const defaults=productMasterDefaults(line.product)||{};return `<article class="asset-report-row"><div><strong>${esc(line.product||'Asset')}${line.spec?` · ${esc(line.spec)}`:''}</strong><small>${fmt(bill.date)} · ${esc(bill.supplier||'Supplier')} · Bill ${esc(bill.billNo||'')}</small><small>${numberText(line.quantity)} ${esc(line.unit||'pcs')} · ${esc(defaults.productType||line.productType||'Other')} · ${esc(defaults.category||line.category||bill.category||'Uncategorised')}</small></div><strong>${money(amount)}</strong></article>`}).join(''):empty('No product lines with category Assets in the selected date range.');
}

function supplierBillSettlementByBill(asOfDate){
 const result=new Map();
 const supplierNames=[...new Set(db.purchaseBills.map(b=>String(b.supplier||'').trim()).filter(Boolean))];
 supplierNames.forEach(supplier=>{
  const rows=db.purchaseBills.filter(b=>String(b.supplier||'').trim()===supplier&&String(b.date||'')<=asOfDate).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.id).localeCompare(String(b.id))).map(b=>({bill:b,remaining:billCredit(b),paid:0,discount:0}));
  const payments=db.supplierPayments.filter(p=>p.supplier===supplier&&String(p.date||'')<=asOfDate).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.id).localeCompare(String(b.id)));
  payments.forEach(payment=>{
   let cash=Math.max(0,Number(payment.amount||0)),discount=Math.max(0,Number(payment.discount||0));
   rows.forEach(row=>{
    if(row.remaining<=0)return;
    if(cash>0){const applied=Math.min(row.remaining,cash);row.paid+=applied;row.remaining-=applied;cash-=applied}
    if(discount>0&&row.remaining>0){const applied=Math.min(row.remaining,discount);row.discount+=applied;row.remaining-=applied;discount-=applied}
   });
  });
  rows.forEach(row=>result.set(String(row.bill.id),{paid:row.paid,discount:row.discount,remaining:row.remaining}));
 });
 return result;
}
function buildCostReportRows(from,to){
 const rows=[],billSettlements=supplierBillSettlementByBill(to);
 db.purchaseBills.filter(b=>String(b.date||'')>=from&&String(b.date||'')<=to).forEach(bill=>{
  const billTotalAmount=billTotal(bill),directPaid=Math.min(billTotalAmount,Math.max(0,Number(bill.cashPaid||0))+Math.max(0,Number(bill.bankPaid||0)));
  const settlement=billSettlements.get(String(bill.id))||{paid:0,discount:0,remaining:billCredit(bill)};
  const totalPaid=Math.min(billTotalAmount,directPaid+Number(settlement.paid||0));
  const totalDue=Math.max(0,Number(settlement.remaining??billCredit(bill)));
  (bill.lines||[]).forEach((line,index)=>{
   const lineId=line.id||String(index),lineCost=purchaseLineCost(bill,line),billLineAmount=purchaseBillLineBillAmount(bill,line),share=billTotalAmount>0?billLineAmount/billTotalAmount:0,transitShare=Math.max(0,lineCost-billLineAmount);
   const quantity=Math.max(0,Number(line.quantity||0));
   const consumed=usedStockQuantity({billId:bill.id,lineId},{asOfDate:to});
   const stock=Math.max(0,quantity-consumed);
   rows.push({
    date:String(bill.date||''),product:String(line.product||'Unspecified product'),quantity:quantity>0?`${numberText(quantity)} ${String(line.unit||'pcs')}`:'—',
    rate:money(Number(line.rate||0)),paidAmount:totalPaid*share+transitShare,dueAmount:totalDue*share,supplier:String(bill.supplier||'Unassigned Supplier'),
    inventoryStock:`${numberText(stock)} ${String(line.unit||'pcs')}`,
    category:String(productMasterDefaults(line.product)?.category||line.category||bill.category||'Uncategorised'),type:String(productMasterDefaults(line.product)?.productType||line.productType||'Other'),productGroup:String(line.product||'Unspecified product'),
    source:'Purchase',discountAllocated:Number(settlement.discount||0)*share
   });
  });
 });
 db.expenses.filter(item=>String(item.date||'')>=from&&String(item.date||'')<=to).forEach(item=>{
  const amount=Math.max(0,Number(item.amount||0)),quantity=Math.max(0,Number(item.quantity||0));
  const paid=item.paymentType==='Due'?expenseSettlements(item).filter(entry=>!entry.date||String(entry.date)<=to).reduce((total,entry)=>total+Number(entry.amount||0),0):amount;
  const due=item.paymentType==='Due'?expenseOutstandingAt(item,to):0;
  const product=String(item.name||item.note||item.category||'Expense');
  rows.push({
   date:String(item.date||''),product,quantity:quantity>0?`${numberText(quantity)} ${String(item.unit||'')}`.trim():'—',
   rate:money(Number(item.rate??(quantity>0?amount/quantity:amount))),paidAmount:paid,dueAmount:due,
   supplier:String(item.duePerson||'—'),inventoryStock:'—',category:String(item.category||'Uncategorised'),type:String(item.category||'Expense'),productGroup:product,source:'Expense',discountAllocated:0
  });
 });
 db.productions.filter(p=>String(p.date||'')>=from&&String(p.date||'')<=to).forEach(p=>{
  const electricity=Math.max(0,Number(p.electricityCost||0)),transit=Math.max(0,Number(p.transitCost||0));
  const parts=[['Electricity',electricity],['Production transit',transit]].filter(([,v])=>v>0);
  if(!parts.length&&Number(p.overheadCost||0)>0)parts.push(['Production overhead',Math.max(0,Number(p.overheadCost||0))]);
  parts.forEach(([label,amount])=>{const qty=Math.max(0,Number(p.quantity||0));rows.push({date:String(p.date||''),product:'Production overhead · '+String(p.product||'Product'),quantity:qty>0?numberText(qty)+' '+String(p.unit||'pcs'):'—',rate:money(qty>0?amount/qty:amount),paidAmount:amount,dueAmount:0,supplier:'—',inventoryStock:'—',category:'Production Overhead',type:label,productGroup:String(p.product||'Production overhead'),source:'Production overhead',productionNo:String(p.productionNo||''),discountAllocated:0})});
 });

 return rows.sort((a,b)=>String(b.date).localeCompare(String(a.date))||a.product.localeCompare(b.product));
}
function costReportRowTotal(row){return Math.max(0,Number(row.paidAmount||0))+Math.max(0,Number(row.dueAmount||0))+Math.max(0,Number(row.discountAllocated||0))}
function costReportTotals(rows){return rows.reduce((t,r)=>{t.paid+=Math.max(0,Number(r.paidAmount||0));t.due+=Math.max(0,Number(r.dueAmount||0));t.discount+=Math.max(0,Number(r.discountAllocated||0));t.total+=costReportRowTotal(r);return t},{paid:0,due:0,discount:0,total:0})}
function renderCostReport(from,to){
 const rows=buildCostReportRows(from,to),mode=$('costGroupBy')?.value||'category';
 const cfg={category:{field:'category',title:'Category'},type:{field:'type',title:'Type'},product:{field:'productGroup',title:'Product'}}[mode]||{field:'category',title:'Category'};
 const groups=new Map();rows.forEach(r=>{const k=String(r[cfg.field]||'Uncategorised');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)});
 $('costBreakdownTitle').textContent='Cost by '+cfg.title;$('costReportRangeCaption').textContent=fmt(from)+' – '+fmt(to);
 $('categoryBreakdown').innerHTML=[...groups.entries()].sort((a,b)=>b[1].reduce((s,r)=>s+costReportRowTotal(r),0)-a[1].reduce((s,r)=>s+costReportRowTotal(r),0)).map(([name,entries])=>{
  const total=entries.reduce((s,r)=>s+costReportRowTotal(r),0);
  const details=entries.map(r=>{
   const summary='<summary><span class="cost-report-item-main"><strong>'+esc(r.product)+'</strong><small>'+esc(fmt(r.date))+' · '+esc(r.source||'Cost entry')+'</small></span><strong class="cost-report-item-total">'+money(costReportRowTotal(r))+'</strong></summary>';
   const fields=[['Date',fmt(r.date)],['Bill number',r.billNo||r.productionNo||'—'],['Quantity',r.quantity||'—'],['Rate',r.rate||'—'],['Paid amount',money(r.paidAmount)],['Due amount',money(r.dueAmount)],['Discount settled',money(r.discountAllocated)],['Supplier',r.supplier||'—'],['Inventory stock as of To date',r.inventoryStock||'—']];
   return '<details class="cost-report-item">'+summary+'<div class="cost-report-item-details">'+fields.map(f=>'<span><small>'+esc(f[0])+'</small><strong>'+esc(f[1])+'</strong></span>').join('')+'</div></details>';
  }).join('');
  return '<details class="cost-report-group"><summary><span class="cost-report-group-name"><strong>'+esc(name)+'</strong><small>'+entries.length+' '+(entries.length===1?'entry':'entries')+'</small></span><strong class="cost-report-group-total">'+money(total)+'</strong><span class="cost-report-disclosure" aria-hidden="true">⌄</span></summary><div class="cost-report-group-items">'+details+'</div></details>';
 }).join('')||empty('No costs in this date range.');
}
function costReportDocumentHtml(){
 const from=$('productReportFromDate')?.value||'',to=$('productReportToDate')?.value||'',rows=buildCostReportRows(from,to);
 const mode=$('costGroupBy')?.value||'category',label={category:'Category',type:'Type',product:'Product'}[mode]||'Category';
 const totals=costReportTotals(rows),field={category:'category',type:'type',product:'productGroup'}[mode]||'category',groups=new Map();
 rows.forEach(row=>{const name=String(row[field]||'Uncategorised');groups.set(name,(groups.get(name)||0)+costReportRowTotal(row))});
 const summary=[...groups.entries()].sort((a,b)=>b[1]-a[1]).map(([name,amount])=>'<tr><td>'+esc(name)+'</td><td>'+esc(money(amount))+'</td></tr>').join('');
 const body=rows.map(row=>'<tr><td>'+esc(fmt(row.date))+'</td><td>'+esc(row.source||'Cost')+'</td><td>'+esc(row.product)+'</td><td>'+esc(row.category)+'</td><td>'+esc(row.type)+'</td><td>'+esc(row.quantity)+'</td><td>'+esc(row.rate)+'</td><td>'+esc(money(row.paidAmount))+'</td><td>'+esc(money(row.dueAmount))+'</td><td>'+esc(money(row.discountAllocated))+'</td><td>'+esc(row.supplier)+'</td><td>'+esc(row.inventoryStock)+'</td></tr>').join('');
 return '<!doctype html><html><head><meta charset="utf-8"><title>DayQuest Cost Report</title><style>@page{size:landscape;margin:10mm}body{font-family:Arial,sans-serif;color:#182337;padding:16px}h1{font-size:20px}.summary{display:flex;gap:18px;flex-wrap:wrap;font-size:10px}.summary strong{display:block;font-size:14px}table{border-collapse:collapse;width:100%;font-size:8px;margin-bottom:18px}th,td{border:1px solid #cbd3df;padding:5px;text-align:left;overflow-wrap:anywhere}th{background:#edf1f6}thead{display:table-header-group}tr{break-inside:avoid}@media print{body{padding:0}}</style></head><body><h1>DayQuest · Cost Report</h1><p>Date of Cost: '+esc(from)+' to '+esc(to)+' · Grouped by '+esc(label)+' · Inventory stock as of '+esc(fmt(to))+'</p><div class="summary"><div>Total Cost<strong>'+esc(money(totals.total))+'</strong></div><div>Total Paid<strong>'+esc(money(totals.paid))+'</strong></div><div>Total Due<strong>'+esc(money(totals.due))+'</strong></div><div>Discount Settled<strong>'+esc(money(totals.discount))+'</strong></div><div>Entries<strong>'+rows.length+'</strong></div></div><h2>Cost Summary by '+esc(label)+'</h2><table><thead><tr><th>'+esc(label)+'</th><th>Total Cost</th></tr></thead><tbody>'+(summary||'<tr><td colspan="2">No costs in range.</td></tr>')+'</tbody></table><h2>Itemized Cost Details</h2><table><thead><tr><th>Date</th><th>Source</th><th>Product / Description</th><th>Category</th><th>Type</th><th>Quantity</th><th>Rate</th><th>Paid</th><th>Due</th><th>Discount</th><th>Supplier</th><th>Stock as of To</th></tr></thead><tbody>'+(body||'<tr><td colspan="12">No cost entries in range.</td></tr>')+'</tbody><tfoot><tr><td colspan="7">Total</td><td>'+esc(money(totals.paid))+'</td><td>'+esc(money(totals.due))+'</td><td>'+esc(money(totals.discount))+'</td><td colspan="2">Stock as of To date</td></tr></tfoot></table></body></html>';
}
function renderMemberReportGuestAssignments(){
 const host=$('memberReportGuestAssignments');if(!host)return;
 host.innerHTML=db.guestPeople.length?db.guestPeople.map(guest=>{
  const key=mealPersonKey(guest),assigned=mealGuestAssignedHost(guest);
  const stay=guestStayRangesForPerson(guest).slice().sort((a,b)=>String(b.entryDate).localeCompare(String(a.entryDate)))[0]||null;
  const relation=String(stay?.relation||db.guestRelations?.[key]||'');
  const options='<option value="">Not assigned</option>'+db.familyMembers.map(member=>'<option value="'+esc(member)+'" '+(mealPersonKey(member)===mealPersonKey(assigned)?'selected':'')+'>'+esc(member)+'</option>').join('');
  return '<div class="member-report-guest-row" data-report-guest-row="'+esc(guest)+'" data-report-guest-id="'+esc(stay?.id||'')+'" aria-label="Guest settings for '+esc(guest)+'"><span class="visually-hidden">'+esc(guest)+'</span><div class="member-report-guest-dates"><label>Relation<input type="text" maxlength="60" data-report-guest-relation value="'+esc(relation)+'" placeholder="Relation"></label><label>In<input type="date" data-report-guest-entry value="'+esc(stay?.entryDate||'')+'"></label><label>Out<input type="date" data-report-guest-out value="'+esc(stay?.outDate||'')+'" min="'+esc(stay?.entryDate||'')+'"></label><button type="button" class="edit-btn" data-report-save-guest>Save</button></div><div class="member-report-guest-checks"><label>Host member <select data-report-meal-assign-guest="'+esc(guest)+'">'+options+'</select></label></div></div>';
 }).join(''):empty('No guest members added yet.');
}
function renderReport(){
 
 const from=$('productReportFromDate')?.value||'',to=$('productReportToDate')?.value||'';
 renderMemberReportGuestAssignments();
 const hint=$('reportDateHint');
 const reportOutputs=['productTypePurchaseReport','productPurchaseReport','supplierCreditorReport','iOweList','startingCreditorList','creditorHistoryList','owedToMeList','incomeDueList','categoryBreakdown','memberCostBreakdown','memberProductConsumption','guestReport','incomePersonBreakdown','incomeHeadBreakdown','salesReportList','productionReportList','assetPurchaseReportList'];
 if(!from||!to||from>to){
  const message=!from||!to?'Choose both a From date and a To date to view reports.':'Invalid date range: the From date must be on or before the To date.';
  latestCreditorOutstandingTotal=0;
  if(hint){hint.textContent=message;hint.classList.add('date-range-error')}
  reportOutputs.forEach(id=>{const node=$(id);if(node)node.innerHTML=empty(message)});
  ['reportTotal','costReportPaidTotal','costReportDueTotal','costReportDiscountTotal','reportIncomeTotal','reportIncomeCollected','reportSalesTotal','reportSalesCollected','reportSalesDue','familyCostTotal','familyCostPerMember','memberDirectCostTotal','unassignedCostTotal','iOweExpenseTotal','owedToMeExpenseTotal','incomeDueTotal','productionReportCost','assetPurchaseTotal'].forEach(id=>{if($(id))$(id).textContent=money(0)});
  ['productionReportBatchCount','productionReportQuantity','assetPurchaseLines','assetPurchaseBills'].forEach(id=>{if($(id))$(id).textContent='0'});
  if($('reportRange'))$('reportRange').textContent=message;
  if($('reportBars'))$('reportBars').innerHTML='';
  if($('costReportRangeCaption'))$('costReportRangeCaption').textContent=message;
  if($('categoryBreakdown'))$('categoryBreakdown').innerHTML=empty(message);
  updateReportSummaryMetrics();
  return;
 }
 if(hint){hint.textContent='Both dates are included. All report sections use this date range. Creditor and debtor balances are shown as of the To date.';hint.classList.remove('date-range-error')}
 const days=[];let cursor=dateObj(from),last=dateObj(to);
 while(cursor<=last){days.push(cursor.toISOString().slice(0,10));cursor.setDate(cursor.getDate()+1)}
 const items=db.expenses.filter(x=>String(x.date||'')>=from&&String(x.date||'')<=to);
 const bills=db.purchaseBills.filter(x=>String(x.date||'')>=from&&String(x.date||'')<=to);
 const costRows=buildCostReportRows(from,to),costTotals=costReportTotals(costRows);
 const total=costTotals.total;
 $('reportLabel').textContent='Total Cost';$('reportTotal').textContent=money(total);$('reportRange').textContent='';
 $('costReportPaidTotal').textContent=money(costTotals.paid);$('costReportDueTotal').textContent=money(costTotals.due);$('costReportDiscountTotal').textContent=money(costTotals.discount);
 renderFamilyCostReport(items,bills,from,to);
 renderGuestReport(from,to);
 renderProductionReport(from,to);
 renderAssetsReport(from,to);
 const salesInRange=db.incomes.filter(x=>x.salesMemo&&x.date>=from&&x.date<=to),salesTotal=sum(salesInRange),salesCollected=salesInRange.reduce((t,x)=>t+incomeCollections(x).filter(c=>c.date>=from&&c.date<=to).reduce((v,c)=>v+Number(c.amount||0),0),0),salesDue=db.incomes.filter(x=>x.salesMemo&&x.date<=to).reduce((t,x)=>t+incomeOutstandingAt(x,to),0);
if($('reportSalesTotal'))$('reportSalesTotal').textContent=money(salesTotal);if($('reportSalesCollected'))$('reportSalesCollected').textContent=money(salesCollected);if($('reportSalesDue'))$('reportSalesDue').textContent=money(salesDue);
if($('salesReportList'))$('salesReportList').innerHTML=salesInRange.length?salesInRange.map(x=>`<div class="income-report-row"><div><strong>${esc(x.salesMemo.memoNo||'Sales memo')} · ${esc(x.salesMemo.customerName||'Customer')}</strong><small>${fmt(x.date)} · ${(x.salesMemo.items||[]).length} product lines</small></div><strong>${money(x.amount)}<small> ${money(incomeOutstandingAt(x,to))} due</small></strong></div>`).join(''):empty('No sales memos in the selected date range.');
const selectedIncomePerson=$('reportIncomePersonFilter').value;
 const incomeInScope=db.incomes.filter(x=>!x.salesMemo&&(selectedIncomePerson==='all'||(x.incomeBy||'Unassigned')===selectedIncomePerson));
 const incomeEntriesInPeriod=incomeInScope.filter(x=>x.date>=from&&x.date<=to);
 const receivedForPeriod=entries=>entries.reduce((total,x)=>total+(x.paymentType==='Due'?incomeCollections(x).filter(c=>c.date>=from&&c.date<=to).reduce((t,c)=>t+Number(c.amount||0),0):(x.date>=from&&x.date<=to?Number(x.amount||0):0)),0);
 const receivedInPeriod=receivedForPeriod(incomeInScope);
 $('reportIncomeTotal').textContent=money(sum(incomeEntriesInPeriod));$('reportIncomeCollected').textContent=money(receivedInPeriod);
 const peopleToShow=selectedIncomePerson==='all'?db.incomePeople:[selectedIncomePerson];
 $('incomePersonBreakdown').innerHTML=peopleToShow.map(person=>{
  const personEntries=db.incomes.filter(x=>!x.salesMemo&&(x.incomeBy||'Unassigned')===person),recorded=sum(personEntries.filter(x=>x.date>=from&&x.date<=to));
  const received=receivedForPeriod(personEntries);
  if(!recorded&&!received)return '';
  return `<div class="income-report-row"><div><strong>${esc(person)}</strong><small>Recorded: ${money(recorded)}</small></div><strong>${money(received)}<small> received</small></strong></div>`;
 }).filter(Boolean).join('')||empty('No income by person in the selected date range.');
 const typesToShow=db.incomeHeads;
 $('incomeHeadBreakdown').innerHTML=typesToShow.map(type=>{
  const typeEntries=incomeInScope.filter(x=>(x.source||'Other')===type),recorded=sum(typeEntries.filter(x=>x.date>=from&&x.date<=to));
  const received=receivedForPeriod(typeEntries);
  if(!recorded&&!received)return '';
  return `<div class="income-report-row"><div><strong>${esc(type)}</strong><small>Recorded: ${money(recorded)}</small></div><strong>${money(received)}<small> received</small></strong></div>`;
 }).filter(Boolean).join('')||empty('No income by type in the selected date range.');
 showBalances();
 // Use daily bars for shorter selections and monthly totals for longer ranges.
 let chartBuckets=[];
 if(days.length<=31){chartBuckets=days.map(d=>({key:d,label:dateObj(d).toLocaleDateString(undefined,{day:'numeric',month:'short'}),from:d,to:d}))}
 else{
  const seen=new Set();days.forEach(d=>{const key=d.slice(0,7);if(seen.has(key))return;seen.add(key);const [y,m]=key.split('-').map(Number);const monthStart=`${key}-01`;const monthEnd=new Date(y,m,0,12).toISOString().slice(0,10);chartBuckets.push({key,label:dateObj(monthStart).toLocaleDateString(undefined,{month:'short',year:'2-digit'}),from:monthStart<from?from:monthStart,to:monthEnd>to?to:monthEnd})});
 }
 const vals=chartBuckets.map(bucket=>costRows.filter(row=>row.date>=bucket.from&&row.date<=bucket.to).reduce((sum,row)=>sum+costReportRowTotal(row),0));
 const max=Math.max(...vals,1);
 $('reportBars').innerHTML=vals.map((v,i)=>`<div class="bar-wrap"><div class="bar" title="${esc(chartBuckets[i].label)} · ${money(v)}" style="height:${Math.max(v?3:1,v/max*82)}px"></div><span class="bar-label">${esc(chartBuckets[i].label)}</span></div>`).join('');
 if($('costChartPageTotal'))$('costChartPageTotal').textContent=money(total);
 if($('costChartPageRange'))$('costChartPageRange').textContent=`${fmt(from)} – ${fmt(to)}`;
 renderCostReport(from,to);
 renderProductPurchaseReport(from,to);renderDueReport(from,to);updateReportSummaryMetrics();
}

function supplierBillBalancesAt(supplier,asOf,excludePayment=null){
 const date=String(asOf||today());
 const rows=db.purchaseBills.filter(b=>b.supplier===supplier&&String(b.date||'')<=date).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.id).localeCompare(String(b.id))).map(b=>({bill:b,credit:billCredit(b),paid:0,remaining:billCredit(b)}));
 const payments=db.supplierPayments.filter(p=>p.supplier===supplier&&p!==excludePayment&&String(p.date||'')<=date).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.recordedAt||'').localeCompare(String(b.recordedAt||''))||String(a.id).localeCompare(String(b.id)));
 payments.forEach(payment=>applySupplierPaymentToBillRows(rows,payment));
 return rows;
}
function renderDueReport(from,to){
 const asOf=to;
 const inRange=(date)=>String(date||'')>=from&&String(date||'')<=to;
 const due=db.expenses.filter(x=>x.paymentType==='Due'&&String(x.date||'')<=asOf);
 const iOwe=due.filter(x=>x.dueDirection==='i_owe'&&expenseOutstandingAt(x,asOf)>0),owedExpenses=due.filter(x=>x.dueDirection==='owed_to_me'&&expenseOutstandingAt(x,asOf)>0);
 const incomeDue=db.incomes.filter(x=>x.paymentType==='Due'&&String(x.date||'')<=asOf&&incomeOutstandingAt(x,asOf)>0),legacy=due.filter(x=>!['i_owe','owed_to_me'].includes(x.dueDirection));
 const supplierNames=[...new Set([...db.suppliers,...db.purchaseBills.map(b=>b.supplier),...db.supplierPayments.map(p=>p.supplier)].filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 const supplierRows=supplierNames.map(name=>{
  const balance=supplierBillBalancesAt(name,asOf).reduce((total,row)=>total+Math.max(0,Number(row.remaining)||0),0);
  const safeBalance=Math.max(0,balance);
  if(safeBalance<=0.000001)return '';
  return `<button class="supplier-creditor-report-row creditor-one-line" type="button" data-creditor="${esc(name)}" aria-label="Repay ${esc(name)}"><span class="supplier-creditor-main"><strong>${esc(name)}</strong></span><strong class="creditor-row-balance">${money(safeBalance)}</strong></button>`;
 }).filter(Boolean).join('');
 $('supplierCreditorReport').innerHTML=supplierRows||empty(`No recent creditor balances as of ${fmt(asOf)}.`);
 $('supplierCreditorReport').querySelectorAll('[data-creditor]').forEach(btn=>btn.onclick=()=>openSupplierRepayAction(btn.dataset.creditor));
 const suppliersInRange=supplierNames.filter(name=>supplierBillBalancesAt(name,asOf).some(row=>row.remaining>0.000001)||db.purchaseBills.some(b=>b.supplier===name&&inRange(b.date))||db.supplierPayments.some(p=>p.supplier===name&&inRange(p.date)));
 const supplierTotal=suppliersInRange.reduce((t,name)=>t+supplierBillBalancesAt(name,asOf).reduce((v,row)=>v+row.remaining,0),0);
 const openingCreditors=Array.isArray(db.profile?.openingCreditors)?db.profile.openingCreditors:[];
 const openingDebtors=Array.isArray(db.profile?.openingDebtors)?db.profile.openingDebtors:[];
 const openingRemaining=x=>Math.max(0,Number(x.amount||0)-(x.settlements||[]).filter(s=>!s.date||String(s.date)<=asOf).reduce((t,s)=>t+Number(s.amount||0),0));
 const openingCreditorsAsOf=openingCreditors.filter(x=>!x.date||String(x.date)<=asOf);
 const openingDebtorsAsOf=openingDebtors.filter(x=>!x.date||String(x.date)<=asOf);
 const openingCreditorTotal=openingCreditorsAsOf.reduce((t,x)=>t+Math.max(0,Number(x.amount||0)-(x.settlements||[]).filter(s=>!s.date||s.date<=asOf).reduce((v,s)=>v+Number(s.amount||0),0)),0);
 const openingDebtorTotal=openingDebtorsAsOf.reduce((t,x)=>t+Math.max(0,Number(x.amount||0)-(x.settlements||[]).filter(s=>!s.date||s.date<=asOf).reduce((v,s)=>v+Number(s.amount||0),0)),0);
 const expenseOweTotal=iOwe.reduce((t,x)=>t+expenseOutstandingAt(x,asOf),0);
 const owedExpenseTotal=owedExpenses.reduce((t,x)=>t+expenseOutstandingAt(x,asOf),0);
 const incomeDueAmount=incomeDue.reduce((t,x)=>t+incomeOutstandingAt(x,asOf),0);
 latestCreditorOutstandingTotal=supplierTotal+expenseOweTotal+openingCreditorTotal;
 const creditorTotalNode=$('iOweTotal');if(creditorTotalNode)creditorTotalNode.textContent=money(latestCreditorOutstandingTotal);
 const creditorExpenseTotalNode=$('iOweExpenseTotal');if(creditorExpenseTotalNode)creditorExpenseTotalNode.textContent=money(expenseOweTotal+openingCreditorTotal);
 $('owedToMeTotal').textContent=money(owedExpenseTotal+incomeDueAmount+openingDebtorTotal);$('owedToMeExpenseTotal').textContent=money(owedExpenseTotal+openingDebtorTotal);$('incomeDueTotal').textContent=money(incomeDueAmount);
 const creditorDateNode=$('creditorAsOfLabel');if(creditorDateNode)creditorDateNode.textContent=fmt(asOf);
 const debtorDateNode=$('debitorAsOfLabel');if(debtorDateNode)debtorDateNode.textContent=fmt(asOf);
 const openingRows=(items,kind)=>items.filter(x=>(!x.date||String(x.date)<=asOf)).map(x=>{
  const remaining=openingRemaining(x),canSettle=remaining>0.000001;
  return `<button type="button" class="breakrow creditor-one-line recent-balance-row" data-opening-balance="${kind}" data-opening-id="${esc(x.id)}" ${canSettle?'':'disabled'} aria-label="${canSettle?(kind==='creditor'?'Repay':'Collect'):'Settled'} ${esc(x.party||x.name||'Unknown account')}"><span><strong>${esc(x.party||x.name||'Unknown creditor')}</strong></span><strong class="creditor-row-balance">${money(remaining)}</strong></button>`;
 }).join('');
 const expenseRows=items=>items.map(x=>`<button type="button" class="breakrow creditor-one-line recent-balance-row" data-due-expense="${esc(x.id)}"><span>${esc(x.duePerson||'Unknown person')} <small>${esc(x.name||x.category||'Expense')}</small></span><small>${fmt(x.date||asOf)}</small><strong>${money(expenseOutstandingAt(x,asOf))}</strong></button>`).join('');
 const grouped=(expenseItems,openingItems=[],kind='creditor')=>{const rows=[...openingItems.filter(x=>openingRemaining(x)>0.000001).map(x=>({date:x.date||'',html:openingRows([x],kind)})),...expenseItems.map(x=>({date:x.date||'',html:expenseRows([x])}))].sort((a,b)=>String(b.date).localeCompare(String(a.date)));return rows.map(x=>x.html).join('')||empty('No balances recorded by this date.')};
 $('iOweList').innerHTML=grouped(iOwe,[],'creditor');
 const startingCreditorsOutstanding=openingCreditorsAsOf.filter(x=>openingRemaining(x)>0.000001);
 $('startingCreditorList').innerHTML=startingCreditorsOutstanding.length?startingCreditorsOutstanding.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).map(x=>openingRows([x],'creditor')).join(''):empty('No unpaid starting creditor balances as of '+fmt(asOf)+'.');
 const debtorRows=[...incomeDue.map(x=>({date:x.date,html:`<button type="button" class="breakrow creditor-one-line recent-balance-row" data-due-income="${esc(x.id)}"><span>${esc(x.duePerson||'Unknown person')} <small>${esc(x.source||'Income')}</small></span><small>${fmt(x.date||asOf)}</small><strong>${money(incomeOutstandingAt(x,asOf))}</strong></button>`})),...owedExpenses.map(x=>({date:x.date,html:`<button type="button" class="breakrow creditor-one-line recent-balance-row" data-due-expense="${esc(x.id)}"><span>${esc(x.duePerson||'Unknown person')} <small>${esc(x.name||x.category||'Expense')}</small></span><small>${fmt(x.date||asOf)}</small><strong>${money(expenseOutstandingAt(x,asOf))}</strong></button>`})),...openingDebtorsAsOf.filter(x=>openingRemaining(x)>0.000001).map(x=>({date:x.date,html:openingRows([x],'debtor')}))].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 $('owedToMeList').innerHTML=debtorRows.map(x=>x.html).join('')||empty('No balances recorded by this date.');$('incomeDueList').innerHTML='';
 $('startingCreditorList').querySelectorAll('[data-opening-balance]').forEach(btn=>btn.onclick=()=>openStartingBalanceAction('creditor',btn.dataset.openingId));
 $('owedToMeList').querySelectorAll('[data-opening-balance]').forEach(btn=>btn.onclick=()=>openStartingBalanceAction('debtor',btn.dataset.openingId));
 document.querySelectorAll('#iOweList [data-due-expense],#owedToMeList [data-due-expense]').forEach(btn=>btn.onclick=()=>openExpenseDueAction(btn.dataset.dueExpense));
 $('owedToMeList').querySelectorAll('[data-due-income]').forEach(btn=>btn.onclick=()=>openCollectIncome(btn.dataset.dueIncome));
 $('unassignedDueHint').hidden=!legacy.length;$('unassignedDueHint').textContent=legacy.length?`${legacy.length} older Due ${legacy.length===1?'entry is':'entries are'} not assigned to either side. These older records are preserved and excluded from creditor and debtor totals.`:'';

 // Build a dated creditor activity ledger from all creditor sources.
 // Purchase credits and starting balances increase the payable balance;
 // supplier payments, expense settlements and starting-balance repayments reduce it.
 const creditorHistory=[];
 const addCreditorHistory=(date,name,activity,method,amount,kind='credit',detail='')=>{
  const when=String(date||'');
  const value=Number(amount||0);
  if(!when||when<from||when>to||!Number.isFinite(value)||value<=0.000001)return;
  creditorHistory.push({
   date:when,
   html:`<article class="creditor-history-row" data-history-kind="${kind}">
    <div class="creditor-history-main"><strong>${esc(name||'Unknown creditor')}</strong><small>${fmt(when)} · ${esc(activity)}${detail?' · '+esc(detail):''}</small></div>
    <div class="creditor-history-amount"><span>${esc(method||'')}</span><strong>${money(value)}</strong></div>
   </article>`
  });
 };
 db.purchaseBills.forEach(bill=>{
  const credit=Math.max(0,billCredit(bill));
  if(credit>0)addCreditorHistory(bill.date,bill.supplier,'Purchase credit','Credit',credit,'credit',bill.billNo?'Bill #'+bill.billNo:'');
 });
 db.supplierPayments.forEach(payment=>{
  addCreditorHistory(payment.date,payment.supplier,'Repayment',payment.method||'Cash',payment.amount,'payment',payment.note||'');
  addCreditorHistory(payment.date,payment.supplier,'Discount','Discount',payment.discount,'discount',payment.note||'');
 });
 openingCreditors.forEach(item=>{
  addCreditorHistory(item.date||asOf,item.party||item.name,'Starting balance','Opening',item.amount,'credit');
  (item.settlements||[]).forEach(settlement=>{
   addCreditorHistory(settlement.date||item.date||asOf,item.party||item.name,'Repayment',settlement.method||'Cash',settlement.amount,'payment',settlement.note||'');
  });
 });
 db.expenses.filter(item=>item.paymentType==='Due'&&item.dueDirection==='i_owe').forEach(item=>{
  addCreditorHistory(item.date,item.duePerson||'Unknown creditor','Expense due','Due',item.amount,'credit',item.name||item.category||'');
  expenseSettlements(item).forEach(settlement=>{
   addCreditorHistory(settlement.date||item.date,item.duePerson||'Unknown creditor','Repayment',settlement.method||'Cash',settlement.amount,'payment',settlement.note||item.name||'');
  });
 });
 creditorHistory.sort((left,right)=>right.date.localeCompare(left.date));
 $('creditorHistoryList').innerHTML=creditorHistory.map(item=>item.html).join('')||empty('No creditor history recorded up to '+fmt(asOf)+'.');
}


function openingBalanceRemainingAt(item,asOfDate=today()){
 const amount=Math.max(0,Number(item?.amount)||0);
 const settlements=Array.isArray(item?.settlements)?item.settlements:[];
 const settled=settlements.reduce((total,settlement)=>{
  const date=String(settlement?.date||'');
  if(date&&date>String(asOfDate||today()))return total;
  return total+Math.max(0,Number(settlement?.amount)||0);
 },0);
 return Math.max(0,amount-settled);
}


function accountPartyKey(value){return String(value||'').normalize('NFC').replace(/\s+/g,' ').trim().toLocaleLowerCase()}
function supplierOpeningPaidAt(supplier,asOf=today()){
 const key=accountPartyKey(supplier),date=String(asOf||today());
 return (db.profile?.openingCreditors||[]).filter(item=>accountPartyKey(item.party||item.name)===key).reduce((sum,item)=>sum+(item.settlements||[]).filter(settlement=>!settlement.date||String(settlement.date)<=date).reduce((total,settlement)=>total+Math.max(0,Number(settlement.amount)||0),0),0);
}

function supplierRepaymentTargetsAt(supplier,asOf=today()){
 const key=accountPartyKey(supplier);if(!key)return [];
 const date=String(asOf||today()),opening=Array.isArray(db.profile?.openingCreditors)?db.profile.openingCreditors:[];
 const openingTargets=opening.filter(item=>accountPartyKey(item.party||item.name)===key&&(!item.date||String(item.date)<=date)).map(item=>({kind:'opening',item,date:String(item.date||'0000-01-01'),remaining:openingBalanceRemainingAt(item,date)}));
 const supplierNames=[...new Set((Array.isArray(db.purchaseBills)?db.purchaseBills:[]).filter(bill=>accountPartyKey(bill.supplier)===key).map(bill=>String(bill.supplier||'')))];
 const billTargets=supplierNames.flatMap(name=>supplierBillBalancesAt(name,date).map(row=>({kind:'bill',bill:row.bill,date:String(row.bill.date||'0000-01-01'),remaining:Math.max(0,Number(row.remaining)||0)})));
 return [...openingTargets,...billTargets].filter(target=>target.remaining>0.000001).sort((a,b)=>a.date.localeCompare(b.date)||(a.kind==='opening'?0:1)-(b.kind==='opening'?0:1)||String(a.item?.recordedAt||a.bill?.recordedAt||'').localeCompare(String(b.item?.recordedAt||b.bill?.recordedAt||'')));
}
function supplierCombinedOutstandingAt(supplier,asOf=today()){
 return supplierRepaymentTargetsAt(supplier,asOf).reduce((total,target)=>total+Math.max(0,Number(target.remaining)||0),0);
}
function allocateSupplierRepaymentTargets(targets,amount){
 let remaining=Math.max(0,Math.round((Number(amount)||0)*100)/100);const allocations=[];
 for(const target of Array.isArray(targets)?targets:[]){
  if(remaining<=0.000001)break;
  const available=Math.max(0,Number(target.remaining)||0),applied=Math.min(available,remaining);
  if(applied<=0.000001)continue;
  allocations.push({target,amount:Math.round(applied*100)/100});
  target.remaining=Math.max(0,Math.round((available-applied)*100)/100);
  remaining=Math.max(0,Math.round((remaining-applied)*100)/100);
 }
 return {allocations,unallocated:remaining};
}
function supplierBillAllocationsForPayment(supplier,date,amount,excludePayment=null){
 const rows=supplierBillBalancesAt(supplier,date,excludePayment).filter(row=>row.remaining>0.000001);
 let remaining=Math.max(0,Math.round((Number(amount)||0)*100)/100);const allocations=[];
 for(const row of rows){
  if(remaining<=0.000001)break;
  const applied=Math.min(Math.max(0,Number(row.remaining)||0),remaining);
  if(applied<=0.000001)continue;
  allocations.push({billId:row.bill.id,amount:Math.round(applied*100)/100});
  remaining=Math.max(0,Math.round((remaining-applied)*100)/100);
 }
 return {allocations,unallocated:remaining};
}

function accountPartyBalance(recentAmount,openingItems,asOfDate=today()){
 const recent=Math.max(0,Number(recentAmount)||0);
 const items=Array.isArray(openingItems)?openingItems:[];
 const openingOriginal=items.reduce((sum,item)=>sum+Math.max(0,Number(item.amount)||0),0);
 const openingRemaining=items.reduce((sum,item)=>sum+openingBalanceRemainingAt(item,asOfDate),0);
 const openingPaid=Math.max(0,openingOriginal-openingRemaining);
 return {recent,openingOriginal,openingPaid,openingRemaining,total:recent+openingRemaining};
}

function accountHistoryTimestamp(record){
 const raw=String(record?.recordedAt||record?.createdAt||'').trim();
 if(!raw)return {short:'Time not recorded',full:'Time not recorded'};
 const stamp=new Date(raw);
 if(Number.isNaN(stamp.getTime()))return {short:'Time not recorded',full:'Time not recorded'};
 return {short:stamp.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),full:stamp.toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})};
}
function accountHistoryFields(entries){return entries.filter(([,value])=>value!==undefined&&value!==null&&String(value).trim()!=='')}
function accountHistoryPurchaseDetails(bill){
 const products=(bill.lines||[]).map(line=>[String(line.product||'Item'),numberText(line.quantity||0),String(line.unit||''),money(line.rate||0),money(line.amount||0)].filter(Boolean).join(' · ')).join(' | ');
 return accountHistoryFields([['Bill No',bill.billNo||''],['Purchase Total',money(bill.total??bill.subtotal??0)],['Cash Paid',money(bill.cashPaid||0)],['Bank Paid',money(bill.bankPaid||0)],['Due Added',money(billCredit(bill))],['Discount',money(bill.discount||0)],['Transit Cost',money(bill.transitCost||0)],['Products',products],['Note',bill.note||'']]);
}
function accountHistoryExpenseDetails(item){
 return accountHistoryFields([['Expense',item.name||item.category||'Expense'],['Category',item.category||''],['Quantity',numberText(item.quantity||1)+' '+(item.unit||'')],['Rate',money(item.rate||0)],['Due Direction',item.dueDirection==='owed_to_me'?'To collect':'To pay'],['Person',item.duePerson||''],['Payment From',item.duePaidFrom||''],['Note',item.note||'']]);
}
function accountHistoryIncomeDetails(item){
 const memoLines=(item.salesMemo?.items||[]).map(line=>[String(line.product||'Item'),numberText(line.quantity||0),String(line.unit||''),money(line.rate||0),money(line.amount||0)].filter(Boolean).join(' · ')).join(' | ');
 return accountHistoryFields([['Income Type',item.source||'Income'],['Earned By',item.incomeBy||''],['Customer',item.duePerson||item.salesMemo?.customerName||''],['Sales Memo',item.salesMemo?.memoNo||''],['Items',memoLines],['Due Date',item.dueDate?fmt(item.dueDate):''],['Note',item.note||'']]);
}

function accountHistoryRowMarkup(row){
 const timestamp=accountHistoryTimestamp(row.record);
 const details=[['Transaction Date',fmt(row.date)],['Recorded At',timestamp.full],['Activity',row.activity],['Method',row.method||'Not specified'],['Amount',money(row.amount)],...(row.detail?[['Reference',row.detail]]:[]),...(Array.isArray(row.details)?row.details:[])];
 const detailRows=details.map(([label,value])=>`<div class="creditor-history-detail recent-standard-detail"><span>${esc(label)}</span><strong>${esc(String(value))}</strong></div>`).join('');
 const action=row.action?paymentHistoryActionMarkup(row.action.kind,row.action.parentId,row.action.index):'';
 return `<details class="creditor-history-disclosure"><summary class="recent-standard-summary"><span class="creditor-history-main"><strong>${esc(fmt(row.date))}</strong><small>${esc(row.name)} · ${esc(row.activity)} · ${esc(timestamp.short)}</small></span><span class="creditor-history-amount"><strong>${money(row.amount)}</strong></span><span class="recent-summary-more" aria-hidden="true">⋯</span></summary><div class="creditor-history-expanded recent-standard-detail-panel">${detailRows}${action}</div></details>`;
}
function renderCreditorsPage(){
 const fromInput=$('creditorPageFromDate'),toInput=$('creditorPageToDate');
 const recent=$('creditorPageRecentList'),historyList=$('creditorPageHistoryList');
 const totalNode=$('creditorPageTotal'),asOfNode=$('creditorPageAsOf'),recentTotalNode=$('creditorPageRecentTotal'),startingTotalNode=$('creditorPageStartingTotal');
 if(!fromInput||!toInput||!recent||!historyList||!totalNode||!asOfNode||!recentTotalNode||!startingTotalNode)return;
 if(!fromInput.value)fromInput.value=today().slice(0,8)+'01';
 if(!toInput.value)toInput.value=today();
 const from=String(fromInput.value||''),to=String(toInput.value||'');
 const validDate=value=>{if(value.length!==10||value[4]!=='-'||value[7]!=='-')return false;const year=Number(value.slice(0,4)),month=Number(value.slice(5,7)),day=Number(value.slice(8,10));return year>=1000&&month>=1&&month<=12&&day>=1&&day<=new Date(year,month,0).getDate()};
 if(!validDate(from)||!validDate(to)||from>to){const message=empty('Choose a valid From and To date. The From date must be on or before the To date.');totalNode.textContent=money(0);recentTotalNode.textContent=money(0);startingTotalNode.textContent=money(0);asOfNode.textContent='Choose a valid date range';recent.innerHTML=message;historyList.innerHTML=message;return}
 const asOf=to,inRange=date=>{const value=String(date||'');return !!value&&value>=from&&value<=to};
 const openingCreditors=Array.isArray(db.profile?.openingCreditors)?db.profile.openingCreditors:[];
 const remainingOpening=item=>openingBalanceRemainingAt(item,asOf);
 // Group supplier bills and starting balances by supplier; I Owe expenses remain separate.
 const supplierGroups=new Map();
 const ensureSupplier=name=>{const label=String(name||'').replace(/\s+/g,' ').trim(),key=accountPartyKey(label);if(!key)return null;if(!supplierGroups.has(key))supplierGroups.set(key,{name:label,names:new Set(),openingItems:[]});const group=supplierGroups.get(key);group.names.add(label);return group};
 (Array.isArray(db.suppliers)?db.suppliers:[]).forEach(ensureSupplier);
 (Array.isArray(db.purchaseBills)?db.purchaseBills:[]).forEach(bill=>ensureSupplier(bill.supplier));
 (Array.isArray(db.supplierPayments)?db.supplierPayments:[]).forEach(payment=>ensureSupplier(payment.supplier));
 openingCreditors.filter(item=>!item.date||String(item.date)<=asOf).forEach(item=>{const group=ensureSupplier(item.party||item.name);if(group)group.openingItems.push(item)});
 const supplierRowsData=[...supplierGroups.values()].map(group=>{
  const bills=[...group.names].map(name=>({name,balance:supplierBillBalancesAt(name,asOf).reduce((sum,row)=>sum+Math.max(0,Number(row.remaining)||0),0)})).filter(row=>row.balance>0.000001);
  const billTotal=bills.reduce((sum,row)=>sum+row.balance,0);
  const breakdown=accountPartyBalance(billTotal,group.openingItems,asOf);
  return {...group,bills,billTotal,...breakdown};
 }).filter(group=>group.total>0.000001).sort((a,b)=>a.name.localeCompare(b.name));
 const supplierBillTotal=supplierRowsData.reduce((sum,group)=>sum+group.billTotal,0);
 const openingTotal=openingCreditors.filter(item=>!item.date||String(item.date)<=asOf).reduce((sum,item)=>sum+remainingOpening(item),0);
 const expenseRowsData=db.expenses.filter(item=>item.paymentType==='Due'&&item.dueDirection==='i_owe'&&String(item.date||'')<=asOf).map(item=>({item,balance:expenseOutstandingAt(item,asOf)})).filter(row=>row.balance>0.000001);
 const expenseTotal=expenseRowsData.reduce((sum,row)=>sum+row.balance,0);
 totalNode.textContent=money(supplierBillTotal+expenseTotal+openingTotal);recentTotalNode.textContent=money(supplierBillTotal+expenseTotal);startingTotalNode.textContent=money(openingTotal);asOfNode.textContent='As of '+fmt(asOf);

 const supplierRows=supplierRowsData.map(group=>{
  const billRows=[...group.names].flatMap(name=>supplierBillBalancesAt(name,asOf)).filter(row=>Number(row.remaining)>0.000001).map(row=>({bill:row.bill,remaining:Math.max(0,Number(row.remaining)||0)})).sort((a,b)=>String(b.bill.date||'').localeCompare(String(a.bill.date||''))||String(b.bill.id).localeCompare(String(a.bill.id)));
  const billsMarkup=billRows.map(({bill,remaining})=>{
   const billTotalAmount=billTotal(bill),paid=Math.max(0,billTotalAmount-remaining);
   const products=(bill.lines||[]).map(line=>`<div class="creditor-product-row"><span>${esc(line.product||'Product')}${line.spec?` · ${esc(line.spec)}`:''}</span><span>${numberText(line.quantity)} ${esc(line.unit||'pcs')}</span><strong>${money(purchaseLineCost(bill,line))}</strong></div>`).join('');
   return `<article class="creditor-bill-transaction" data-transaction-card>
    <div class="creditor-bill-summary recent-standard-row">
     <span class="creditor-bill-date">${esc(fmt(bill.date))}</span>
     <strong class="creditor-bill-due">${money(remaining)}</strong>
     <button type="button" class="recent-more" aria-label="Show due details for ${esc(fmt(bill.date))}" aria-expanded="false" onclick="toggleRecentTransactionDetails(this)">⋯</button>
    </div>
    <div class="creditor-bill-details" data-transaction-detail hidden>
     <div class="creditor-financial-row"><span>Purchase Total</span><strong>${money(billTotalAmount)}</strong></div>
     <div class="creditor-financial-row"><span>Paid</span><strong>${money(paid)}</strong></div>
     <div class="creditor-financial-row creditor-remaining-row"><strong>Remaining Due</strong><strong>${money(remaining)}</strong></div>
     <div class="recent-standard-footer">
      ${recentIconButton('eye','View purchase products',`onclick="toggleRecentTransactionDetails(this,'[data-creditor-products]')" aria-expanded="false"`)}
      ${db.settings.allowPurchaseBillEdits!==false?recentIconButton('edit','Edit purchase bill',`data-creditor-edit-bill="${esc(bill.id)}"`):''}
      ${recentIconButton('delete','Delete purchase bill',`data-creditor-delete-bill="${esc(bill.id)}"`)}
     </div>
     <div class="creditor-products" data-creditor-products hidden>${products||empty('No products on this purchase.')}</div>
    </div>
   </article>`;
  }).join('');
  const openingMarkup=group.openingItems.map(item=>{
   const remaining=remainingOpening(item);if(remaining<=0.000001)return '';
   const original=Math.max(0,Number(item.amount)||0),paid=Math.max(0,original-remaining);
   return `<article class="creditor-bill-transaction" data-transaction-card>
    <div class="creditor-bill-summary recent-standard-row">
     <span class="creditor-bill-date">${item.date?esc(fmt(item.date)):'Starting Balance'}</span>
     <span class="creditor-bill-type">Starting Balance</span>
     <strong class="creditor-bill-due">${money(remaining)}</strong>
     <button type="button" class="recent-more" aria-label="Show starting creditor balance details" aria-expanded="false" onclick="toggleRecentTransactionDetails(this)">⋯</button>
    </div>
    <div class="creditor-bill-details" data-transaction-detail hidden>
     <div class="creditor-financial-row"><span>Starting Balance</span><strong>${money(original)}</strong></div>
     <div class="creditor-financial-row"><span>Paid</span><strong>${money(paid)}</strong></div>
     <div class="creditor-financial-row creditor-remaining-row"><strong>Remaining Due</strong><strong>${money(remaining)}</strong></div>
    </div>
   </article>`;
  }).join('');
  const repayAction=`<div class="ledger-party-actions"><button type="button" class="primary ledger-party-action" data-creditor-total="${esc(group.name)}">Repay Total</button></div>`;
  return `<details class="creditor-page-party" data-creditor-party-card><summary><span class="creditor-page-row-main"><strong>${esc(group.name)}</strong><small>Supplier</small></span><strong class="creditor-page-row-amount">${money(group.total)}</strong><span class="creditor-summary-more" aria-hidden="true">⋯</span></summary><div class="ledger-party-details">${billsMarkup}${openingMarkup}${repayAction}</div></details>`;
 }).join('');
 const expenseGroups=new Map();
 expenseRowsData.forEach(({item,balance})=>{const name=String(item.duePerson||'Unknown creditor').trim()||'Unknown creditor',key=accountPartyKey(name);if(!expenseGroups.has(key))expenseGroups.set(key,{name,items:[],total:0});const group=expenseGroups.get(key);group.items.push({item,balance});group.total+=balance});
 const expenseRows=[...expenseGroups.values()].sort((a,b)=>a.name.localeCompare(b.name)).map(group=>{
  const details=group.items.map(({item,balance})=>`<article class="creditor-bill-transaction" data-transaction-card><div class="creditor-bill-summary recent-standard-row"><span class="creditor-bill-date">${esc(fmt(item.date))}</span><span class="creditor-bill-type">${esc(item.name||item.category||'Expense')}</span><strong class="creditor-bill-due">${money(balance)}</strong><button type="button" class="recent-more" aria-label="Show expense due details" aria-expanded="false" onclick="toggleRecentTransactionDetails(this)">⋯</button></div><div class="creditor-bill-details" data-transaction-detail hidden><div class="creditor-financial-row"><span>Expense</span><strong>${esc(item.name||item.category||'Expense')}</strong></div><div class="creditor-financial-row"><span>Original Amount</span><strong>${money(item.amount)}</strong></div><div class="creditor-financial-row creditor-remaining-row"><strong>Remaining Due</strong><strong>${money(balance)}</strong></div><div class="recent-standard-footer"><button type="button" class="collect-btn" data-due-expense="${esc(item.id)}">Pay</button><button type="button" class="recent-row-icon" onclick="editExpense('${esc(item.id)}')" aria-label="Edit expense"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg></button><button type="button" data-tone="danger" onclick="delExpense('${esc(item.id)}')" aria-label="Delete expense"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6"/></svg></button></div></div></article>`).join('');
  return `<details class="creditor-page-party creditor-page-expense-party"><summary><span class="creditor-page-row-main"><strong>${esc(group.name)}</strong><small>Expense creditor</small></span><strong class="creditor-page-row-amount">${money(group.total)}</strong><span class="creditor-summary-more" aria-hidden="true">⋯</span></summary><div class="ledger-party-details">${details}</div></details>`;
 }).join('');
 recent.innerHTML=supplierRows+expenseRows||empty('No outstanding supplier or expense creditor balances as of '+fmt(asOf)+'.');
 const history=[];
 const addHistory=(date,name,activity,method,amount,detail='',action=null,record=null,details=[])=>{const when=String(date||''),value=Number(amount||0);if(!inRange(when)||!Number.isFinite(value)||value<=0.000001)return;history.push({date:when,name:String(name||'Unknown creditor'),activity,method,amount:value,detail,action,record,details})};
 (Array.isArray(db.purchaseBills)?db.purchaseBills:[]).forEach(bill=>{if(!bill.supplier||String(bill.date||'')>asOf)return;addHistory(bill.date,bill.supplier,'Purchase credit','Credit',billCredit(bill),bill.billNo?'Bill #'+bill.billNo:'',null,bill,accountHistoryPurchaseDetails(bill))});
 (Array.isArray(db.supplierPayments)?db.supplierPayments:[]).forEach((payment,index)=>{if(String(payment.date||'')>asOf)return;addHistory(payment.date,payment.supplier,'Repayment',payment.method||'Cash',payment.amount,payment.note||'',{kind:'supplierPayment',parentId:'',index},payment,accountHistoryFields([['Supplier',payment.supplier],['Payment Method',payment.method||'Cash'],['Note',payment.note||'']]));addHistory(payment.date,payment.supplier,'Discount','Discount',payment.discount,payment.note||'',null,payment,accountHistoryFields([['Supplier',payment.supplier],['Discount',money(payment.discount||0)],['Note',payment.note||'']]))});
 openingCreditors.forEach(item=>{if(item.date&&String(item.date)>asOf)return;const name=item.party||item.name||'Unknown creditor';addHistory(item.date||asOf,name,'Starting balance','Opening',item.amount,'',null,item,accountHistoryFields([['Supplier',name],['Starting Balance',money(item.amount||0)]]));(Array.isArray(item.settlements)?item.settlements:[]).forEach((settlement,index)=>{const when=settlement.date||item.date||asOf;if(String(when)>asOf)return;addHistory(when,name,'Repayment',settlement.method||'Cash',settlement.amount,settlement.note||'',{kind:'openingCreditor',parentId:item.id,index},settlement,accountHistoryFields([['Supplier',name],['Payment Method',settlement.method||'Cash'],['Note',settlement.note||'']]))})});
 (Array.isArray(db.expenses)?db.expenses:[]).filter(item=>item.paymentType==='Due'&&item.dueDirection==='i_owe'&&String(item.date||'')<=asOf).forEach(item=>{const name=item.duePerson||'Unknown creditor';addHistory(item.date,name,'Expense due','Due',item.amount,item.name||item.category||'',null,item,accountHistoryExpenseDetails(item));expenseSettlements(item).forEach((settlement,index)=>{const when=settlement.date||item.date||asOf;if(String(when)>asOf)return;addHistory(when,name,'Repayment',settlement.method||'Cash',settlement.amount,settlement.note||item.name||'',{kind:'expenseSettlement',parentId:item.id,index},settlement,accountHistoryFields([['Creditor',name],['Expense',item.name||item.category||'Expense'],['Payment Method',settlement.method||'Cash'],['Note',settlement.note||'']]))})});
 history.sort((a,b)=>b.date.localeCompare(a.date)||a.name.localeCompare(b.name)||a.activity.localeCompare(b.activity));
 historyList.innerHTML=history.map(accountHistoryRowMarkup).join('')||empty('No creditor transactions from '+fmt(from)+' to '+fmt(to)+'.');
 recent.querySelectorAll('[data-creditor-total]').forEach(button=>button.onclick=()=>openSupplierRepayAction(button.dataset.creditorTotal));
 recent.querySelectorAll('[data-due-expense]').forEach(button=>button.onclick=()=>{const item=db.expenses.find(row=>row.id===button.dataset.dueExpense);if(!item||expenseOutstanding(item)<=0.000001){alert('This expense due has already been settled.');return}openExpenseDueAction(button.dataset.dueExpense)});
 recent.querySelectorAll('[data-creditor-edit-bill]').forEach(button=>button.onclick=()=>editPurchaseBill(button.dataset.creditorEditBill));
 recent.querySelectorAll('[data-creditor-delete-bill]').forEach(button=>button.onclick=()=>deletePurchaseBill(button.dataset.creditorDeleteBill));
}
$('creditorPageShow')?.addEventListener('click',()=>{
 const from=$('creditorPageFromDate')?.value||'',to=$('creditorPageToDate')?.value||'';
 if(!from||!to||from>to){alert('Choose a valid From and To date.');return}
 renderCreditorsPage();
});


function renderDebtorsPage(){
 const fromInput=$('debtorPageFromDate'),toInput=$('debtorPageToDate');
 const totalNode=$('debtorPageTotal'),recent=$('debtorPageRecentList'),historyList=$('debtorPageHistoryList');
 const asOfNode=$('debtorPageAsOf'),recentTotalNode=$('debtorPageRecentTotal'),startingTotalNode=$('debtorPageStartingTotal');
 if(!fromInput||!toInput||!totalNode||!recent||!historyList||!asOfNode||!recentTotalNode||!startingTotalNode)return;
 if(!fromInput.value)fromInput.value=today().slice(0,8)+'01';
 if(!toInput.value)toInput.value=today();
 const from=String(fromInput.value||''),to=String(toInput.value||'');
 const validDate=value=>{if(value.length!==10||value[4]!=='-'||value[7]!=='-')return false;const year=Number(value.slice(0,4)),month=Number(value.slice(5,7)),day=Number(value.slice(8,10));return year>=1000&&month>=1&&month<=12&&day>=1&&day<=new Date(year,month,0).getDate()};
 if(!validDate(from)||!validDate(to)||from>to){const message=empty('Choose a valid From and To date. The From date must be on or before the To date.');totalNode.textContent=money(0);recentTotalNode.textContent=money(0);startingTotalNode.textContent=money(0);asOfNode.textContent='Choose a valid date range';recent.innerHTML=message;historyList.innerHTML=message;return}
 const asOf=to,inRange=date=>{const value=String(date||'');return !!value&&value>=from&&value<=to};
 const openingDebtors=Array.isArray(db.profile?.openingDebtors)?db.profile.openingDebtors:[];
 const remainingOpening=item=>openingBalanceRemainingAt(item,asOf);
 const expenses=Array.isArray(db.expenses)?db.expenses:[];
 const incomes=Array.isArray(db.incomes)?db.incomes:[];
 const owedExpenses=expenses.filter(item=>item.paymentType==='Due'&&item.dueDirection==='owed_to_me'&&String(item.date||'')<=asOf).map(item=>({item,balance:expenseOutstandingAt(item,asOf)})).filter(row=>row.balance>0.000001);
 const incomeDue=incomes.filter(item=>item.paymentType==='Due'&&String(item.date||'')<=asOf).map(item=>({item,balance:incomeOutstandingAt(item,asOf)})).filter(row=>row.balance>0.000001);
 const openingAsOf=openingDebtors.filter(item=>!item.date||String(item.date)<=asOf);
 const openingTotal=openingAsOf.reduce((sum,item)=>sum+remainingOpening(item),0);
 const expenseTotal=owedExpenses.reduce((sum,row)=>sum+row.balance,0),incomeTotal=incomeDue.reduce((sum,row)=>sum+row.balance,0);
 totalNode.textContent=money(openingTotal+expenseTotal+incomeTotal);recentTotalNode.textContent=money(expenseTotal+incomeTotal);startingTotalNode.textContent=money(openingTotal);asOfNode.textContent='As of '+fmt(asOf);
 // One expandable row per debtor, combining opening balances, income dues and receivable expenses.
 const groups=new Map();
 const ensureParty=name=>{const label=String(name||'Unknown debtor').replace(/\s+/g,' ').trim()||'Unknown debtor',key=accountPartyKey(label);if(!groups.has(key))groups.set(key,{name:label,openingItems:[],incomeItems:[],expenseItems:[]});return groups.get(key)};
 openingAsOf.forEach(item=>ensureParty(item.party||item.name).openingItems.push(item));
 incomeDue.forEach(row=>ensureParty(row.item.duePerson||'Unknown customer').incomeItems.push(row));
 owedExpenses.forEach(row=>ensureParty(row.item.duePerson||'Unknown debtor').expenseItems.push(row));
 const partyRows=[...groups.values()].map(group=>{
  const incomeAmount=group.incomeItems.reduce((sum,row)=>sum+row.balance,0),expenseAmount=group.expenseItems.reduce((sum,row)=>sum+row.balance,0);
  const breakdown=accountPartyBalance(incomeAmount+expenseAmount,group.openingItems,asOf);
  return {...group,incomeAmount,expenseAmount,...breakdown};
 }).filter(group=>group.total>0.000001).sort((a,b)=>a.name.localeCompare(b.name));
 recent.innerHTML=partyRows.map(group=>{
  const openingDetails=group.openingOriginal>0.000001?`<div class="ledger-party-detail"><span>Starting balance</span><strong>${money(group.openingOriginal)}</strong></div><div class="ledger-party-detail"><span>Collected against starting balance</span><strong class="ledger-paid-amount">− ${money(group.openingPaid)}</strong></div><div class="ledger-party-detail ledger-party-subtotal"><span>Starting balance remaining</span><strong>${money(group.openingRemaining)}</strong></div>${group.openingItems.filter(item=>remainingOpening(item)>0.000001).map(item=>`<button type="button" class="secondary ledger-party-action" data-opening-balance="debtor" data-opening-id="${esc(item.id)}">Collect starting balance</button>`).join('')}`:'';
  const incomeDetails=group.incomeItems.map(({item,balance})=>`<div class="ledger-party-detail"><span>${item.salesMemo?'Sales due':'Income due'} · ${esc(item.source||item.description||'Income')} · ${fmt(item.date)}</span><strong>${money(balance)}</strong><button type="button" class="secondary ledger-party-action" data-debtor-income="${esc(item.id)}" data-debtor-asof="${esc(asOf)}">Collect</button></div>`).join('');
  const expenseDetails=group.expenseItems.map(({item,balance})=>`<div class="ledger-party-detail"><span>Receivable expense · ${esc(item.name||item.category||'Expense')} · ${fmt(item.date)}</span><strong>${money(balance)}</strong><button type="button" class="secondary ledger-party-action" data-debtor-expense="${esc(item.id)}" data-debtor-asof="${esc(asOf)}">Collect</button></div>`).join('');
  return `<details class="creditor-page-party"><summary><span class="creditor-page-row-main"><strong>${esc(group.name)}</strong><small>Debtor</small></span><strong class="creditor-page-row-amount">${money(group.total)}</strong></summary><div class="ledger-party-details">${openingDetails}${incomeDetails}${expenseDetails}</div></details>`;
 }).join('')||empty('No outstanding debtor or customer balances as of '+fmt(asOf)+'.');
 const history=[];
 const addHistory=(date,name,activity,method,amount,detail='',action=null,record=null,details=[])=>{const when=String(date||''),value=Number(amount||0);if(!inRange(when)||!Number.isFinite(value)||value<=0.000001)return;history.push({date:when,name:String(name||'Unknown debtor'),activity,method,amount:value,detail,action,record,details})};
 expenses.filter(item=>item.paymentType==='Due'&&item.dueDirection==='owed_to_me'&&String(item.date||'')<=asOf).forEach(item=>{const name=item.duePerson||'Unknown debtor';addHistory(item.date,name,'Receivable expense','Due',item.amount,item.name||item.category||'',null,item,accountHistoryExpenseDetails(item));expenseSettlements(item).forEach((settlement,index)=>addHistory(settlement.date||item.date,name,'Collection',settlement.method||'Cash',settlement.amount,settlement.note||item.name||'',{kind:'expenseSettlement',parentId:item.id,index},settlement,accountHistoryFields([['Debtor',name],['Expense',item.name||item.category||'Expense'],['Collection Method',settlement.method||'Cash'],['Note',settlement.note||'']])))});
 incomes.filter(item=>item.paymentType==='Due'&&String(item.date||'')<=asOf).forEach(item=>{const name=item.duePerson||'Unknown customer';addHistory(item.date,name,item.salesMemo?'Sales due':'Income due','Due',item.amount,item.salesMemo?.memoNo||item.source||'',null,item,accountHistoryIncomeDetails(item));incomeCollections(item).forEach((collection,index)=>addHistory(collection.date||item.date,name,'Collection',collection.method||'Cash',collection.amount,collection.note||item.source||'',{kind:'incomeCollection',parentId:item.id,index},collection,accountHistoryFields([['Customer',name],['Income Type',item.source||'Income'],['Collection Method',collection.method||'Cash'],['Note',collection.note||'']])))});
 openingDebtors.forEach(item=>{if(item.date&&String(item.date)>asOf)return;const name=item.party||item.name||'Unknown debtor';addHistory(item.date||asOf,name,'Starting balance','Opening',item.amount,'',null,item,accountHistoryFields([['Customer',name],['Starting Balance',money(item.amount||0)]]));(Array.isArray(item.settlements)?item.settlements:[]).forEach((settlement,index)=>{const when=settlement.date||item.date||asOf;if(String(when)>asOf)return;addHistory(when,name,'Collection',settlement.method||'Cash',settlement.amount,settlement.note||'',{kind:'openingDebtor',parentId:item.id,index},settlement,accountHistoryFields([['Customer',name],['Collection Method',settlement.method||'Cash'],['Note',settlement.note||'']]))})});
 history.sort((a,b)=>b.date.localeCompare(a.date)||a.name.localeCompare(b.name)||a.activity.localeCompare(b.activity));
 historyList.innerHTML=history.map(accountHistoryRowMarkup).join('')||empty('No debtor transactions from '+fmt(from)+' to '+fmt(to)+'.');
 recent.querySelectorAll('[data-debtor-income]').forEach(button=>button.onclick=()=>{const item=db.incomes.find(row=>row.id===button.dataset.debtorIncome);if(!item||incomeOutstanding(item)<=0.000001){alert('This receivable was outstanding on '+fmt(button.dataset.debtorAsof||asOf)+', but has no balance remaining today.');return}openCollectIncome(button.dataset.debtorIncome)});
 recent.querySelectorAll('[data-debtor-expense]').forEach(button=>button.onclick=()=>{const item=db.expenses.find(row=>row.id===button.dataset.debtorExpense);if(!item||expenseOutstanding(item)<=0.000001){alert('This expense receivable was outstanding on '+fmt(button.dataset.debtorAsof||asOf)+', but has no balance remaining today.');return}openExpenseDueAction(button.dataset.debtorExpense)});
 recent.querySelectorAll('[data-opening-balance="debtor"]').forEach(button=>button.onclick=()=>openStartingBalanceAction('debtor',button.dataset.openingId));
}
$('debtorPageShow')?.addEventListener('click',()=>{
 const from=$('debtorPageFromDate')?.value||'',to=$('debtorPageToDate')?.value||'';
 if(!from||!to||from>to){alert('Choose a valid From and To date.');return}
 renderDebtorsPage();
});


activateReportSection('members');purchaseLines=[defaultPurchaseLine()];renderPurchaseLines();fillChoices();restorePurchaseDraft();renderQuickMemberOptions([]);fillQuickActionOptions();updateQuickActionTypeFields();$('purchaseDate').value=today();updatePurchaseBillNo();productionInputs=[defaultProductionInput()];fillProductionOptions();resetProductionForm();applyThemeColor(db.settings.themeColor,false);applySideMenuColor(db.settings.sideMenuColor||'#111d30',false);applyTopBarColor(db.settings.topBarColor||'#101827',false);renderPurchaseCategorySettings();renderMasterLists();
$('exportBtn').onclick=()=>{let blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`dayquest-backup-${today()}.json`;a.click();URL.revokeObjectURL(a.href)};
$('importFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!Array.isArray(x.expenses)||!Array.isArray(x.quests)||typeof x.checks!=='object')throw Error();if(!Array.isArray(x.incomes))x.incomes=[];if(!Array.isArray(x.loans))x.loans=[];if(!Array.isArray(x.quickActions))x.quickActions=[];if(!Array.isArray(x.purchaseBills))x.purchaseBills=[];if(!Array.isArray(x.supplierPayments))x.supplierPayments=[];if(!Array.isArray(x.suppliers))x.suppliers=[];if(!Array.isArray(x.productNames))x.productNames=[];if(!Array.isArray(x.productTypes))x.productTypes=['Food & Grocery','Medicine','Household','Personal Care','Clothing','Education','Utilities','Other'];if(!Array.isArray(x.purchaseCategories))x.purchaseCategories=['Assets','Staples','Fixed Ex.'];if(!x.settings||typeof x.settings!=='object')x.settings={themeColor:'#263b5c'};if(!Array.isArray(x.consumptions))x.consumptions=[];if(!Array.isArray(x.productions))x.productions=[];if(!Array.isArray(x.incomeHeads))x.incomeHeads=['Salary','Business','Sales','Freelance','Rent','Gift','Other'];if(!Array.isArray(x.incomePeople))x.incomePeople=[];if(!x.profile||typeof x.profile!=='object')x.profile={name:'',phone:'',familyName:'',photoData:'',openingCash:0,openingBank:0};if(!Array.isArray(x.familyMembers))x.familyMembers=[];if(!Array.isArray(x.guestPeople))x.guestPeople=[];if(!Array.isArray(x.guests))x.guests=[];if(await window.dayQuestConfirm('Replace current data with this backup?')){db=x;db.sideMenuOrder=normalizeSideMenuOrder(db.sideMenuOrder);db.supplierDetails=db.supplierDetails&&typeof db.supplierDetails==='object'&&!Array.isArray(db.supplierDetails)?db.supplierDetails:{};db.productDictionary=normalizeProductDictionary(db.productDictionary);db.settings=db.settings&&typeof db.settings==='object'?db.settings:{};if(!/^#[0-9a-f]{6}$/i.test(String(db.settings.quickButtonColor||'')))db.settings.quickButtonColor='#ee7d2f';db.incomes=Array.isArray(db.incomes)?db.incomes:[];db.quickActions=Array.isArray(db.quickActions)?db.quickActions:[];db.expenses=Array.isArray(db.expenses)?db.expenses:[];db.expenses.forEach(item=>{item.costMember=String(item.costMember||'').trim()});db.purchaseBills=Array.isArray(db.purchaseBills)?db.purchaseBills:[];db.supplierPayments=Array.isArray(db.supplierPayments)?db.supplierPayments:[];db.suppliers=Array.isArray(db.suppliers)?[...new Set(db.suppliers)]:[];
db.supplierDetails=db.supplierDetails&&typeof db.supplierDetails==='object'&&!Array.isArray(db.supplierDetails)?db.supplierDetails:{};
db.quickSuppliers=Array.isArray(db.quickSuppliers)?[...new Set(db.quickSuppliers.filter(name=>db.suppliers.includes(name)))]:[];db.productNames=Array.isArray(db.productNames)?db.productNames:[];
db.productNames=[...new Map(db.productNames.map(n=>[String(n||'').trim().toLocaleLowerCase(),String(n||'').trim()]).filter(([key,value])=>key&&value))].map(([key,value])=>value);db.productTypes=Array.isArray(db.productTypes)&&db.productTypes.length?db.productTypes:['Food & Grocery','Medicine','Household','Personal Care','Clothing','Education','Utilities','Other'];db.productTypes=[...new Map(db.productTypes.map(n=>[String(n||'').trim().toLocaleLowerCase(),String(n||'').trim()]).filter(([key,value])=>key&&value))].map(([key,value])=>value);db.consumptions=Array.isArray(db.consumptions)?db.consumptions:[];db.productions=Array.isArray(db.productions)?db.productions.filter(p=>p&&p.id&&p.product&&Number(p.quantity)>0):[];normalizePurchaseInventory();db.purchaseCategories=Array.isArray(db.purchaseCategories)&&db.purchaseCategories.length?db.purchaseCategories:['Assets','Staples','Fixed Ex.'];db.settings=db.settings&&typeof db.settings==='object'?db.settings:{themeColor:'#263b5c'};if(typeof db.settings.requireSupplierForDuePurchase!=='boolean')db.settings.requireSupplierForDuePurchase=true;if(typeof db.settings.allowPurchaseBillEdits!=='boolean')db.settings.allowPurchaseBillEdits=true;if(typeof db.settings.bankCreditOption!=='boolean')db.settings.bankCreditOption=false;db.expenseNames=Array.isArray(db.expenseNames)?db.expenseNames:['Groceries','Meal','Transport','Fuel','Rent','Electricity','Internet','Medicine','Shopping','Other'];db.units=Array.isArray(db.units)?db.units:['pcs','kg','g','litre','ml','hour','day','packet','box','trip','month'];db.purchaseBills.forEach(b=>{if(b.supplier&&!db.suppliers.includes(b.supplier))db.suppliers.push(b.supplier);(b.lines||[]).forEach(l=>{if(l.product&&!db.productNames.includes(l.product))db.productNames.push(l.product)})});db.supplierPayments.forEach(p=>{if(p.supplier&&!db.suppliers.includes(p.supplier))db.suppliers.push(p.supplier)});db.incomeHeads=Array.isArray(db.incomeHeads)?db.incomeHeads:['Salary','Business','Sales','Freelance','Rent','Gift','Other'];normalizePurchaseBillNumbers();db.productDefaults=db.productDefaults&&typeof db.productDefaults==='object'&&!Array.isArray(db.productDefaults)?db.productDefaults:{};normalizeUnifiedProductCatalog();db.profile=db.profile||{name:'',phone:'',phone2:'',familyName:'',photoData:'',openingCash:0,openingBank:0};db.profile.familyName=String(db.profile.familyName||'');db.profile.phone=String(db.profile.phone||'');db.profile.phone2=String(db.profile.phone2||'');db.profile.photoData=typeof db.profile.photoData==='string'&&db.profile.photoData.startsWith('data:image/')?db.profile.photoData:'';['country','division','district','subDistrict','village','road','religion','gender','birthDate'].forEach(field=>db.profile[field]=String(db.profile[field]||''));db.familyMembers=Array.isArray(db.familyMembers)?db.familyMembers.map(n=>String(n||'').trim()).filter(Boolean):[];db.memberProfiles=db.memberProfiles&&typeof db.memberProfiles==='object'&&!Array.isArray(db.memberProfiles)?db.memberProfiles:{};db.familyMembers=[...new Map(db.familyMembers.map(n=>[n.toLocaleLowerCase(),n])).values()];db.guestPeople=Array.isArray(db.guestPeople)?db.guestPeople.map(n=>String(n||'').trim()).filter(Boolean):[];db.guestPeople=[...new Map(db.guestPeople.map(n=>[n.toLocaleLowerCase(),n])).values()];db.guestRelations=db.guestRelations&&typeof db.guestRelations==='object'&&!Array.isArray(db.guestRelations)?db.guestRelations:{};db.guests=Array.isArray(db.guests)?db.guests.filter(g=>g&&Array.isArray(g.members)&&g.members.length&&/^\d{4}-\d{2}-\d{2}$/.test(String(g.entryDate||''))):[];db.guests.forEach(g=>{g.id=g.id||crypto.randomUUID();g.members=uniquePeople(g.members);g.outDate=String(g.outDate||'');if(g.outDate&&g.outDate<g.entryDate)g.outDate='';g.purpose=String(g.purpose||'');g.members.forEach(n=>{if(!assignablePeople().some(x=>x.toLocaleLowerCase()===String(n).toLocaleLowerCase()))db.guestPeople.push(String(n).trim())})});db.incomePeople=Array.isArray(db.incomePeople)?db.incomePeople:[];if(db.profile.name&&!db.familyMembers.some(n=>n.toLocaleLowerCase()===db.profile.name.toLocaleLowerCase()))db.familyMembers.unshift(db.profile.name);normalizeMemberAssignments();db.familyMembers.forEach(name=>{if(!db.incomePeople.includes(name))db.incomePeople.push(name)});db.incomes.forEach(item=>{item.incomeBy=String(item.incomeBy||'Unassigned').trim()||'Unassigned';if(!db.incomePeople.includes(item.incomeBy))db.incomePeople.push(item.incomeBy)});if(db.profile.name&&!db.incomePeople.includes(db.profile.name))db.incomePeople.unshift(db.profile.name);if(!db.incomePeople.includes('Unassigned'))db.incomePeople.push('Unassigned');fillChoices();loadProfileForm();applyThemeColor(db.settings.themeColor||'#263b5c',false);applySideMenuColor(db.settings.sideMenuColor||'#111d30',false);applyTopBarColor(db.settings.topBarColor||'#101827',false);applyQuickButtonColor(db.settings.quickButtonColor||'#ee7d2f',false);applyBackgroundColor(db.settings.backgroundColor||'#f3f5f9',false);applyFontColor(db.settings.fontColor||'#263b5c',false);renderPurchaseCategorySettings();renderMasterLists();save();alert('Backup restored.')}}catch{alert('That backup file is not valid.')}e.target.value=''};
const isAppleTouchDevice=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isAndroidDevice=/Android/i.test(navigator.userAgent);
const isMobileInstallDevice=isAppleTouchDevice||isAndroidDevice;
const isDayQuestStandalone=()=>window.matchMedia?.('(display-mode: standalone)').matches||window.matchMedia?.('(display-mode: fullscreen)').matches||navigator.standalone===true;
function updateDayQuestInstallButton(){
 const button=$('installBtn');if(!button)return;
 const installed=isDayQuestStandalone();
 button.hidden=installed||(!isMobileInstallDevice&&!deferredInstall);
 button.textContent='Install App';
 button.disabled=false;
 button.setAttribute('aria-label','Install DayQuest on this device');
}
function showDayQuestInstallHelp(){
 if(isAppleTouchDevice){
  alert('To install DayQuest on your iPhone or iPad:\n\n1. Open this page in Safari.\n2. Tap Share.\n3. Choose “Add to Home Screen”.\n4. Turn on “Open as Web App” if shown.\n5. Tap “Add”.');
  return;
 }
 if(isAndroidDevice){
  alert('To install DayQuest on Android:\n\n1. Open DayQuest in Chrome or Samsung Internet.\n2. Open the browser menu (⋮).\n3. Choose “Install app” or “Add to Home screen”.\n4. Confirm the installation.\n\nIf you do not see that option, open DayQuest directly in Chrome instead of an in-app browser, then refresh and try again.');
  return;
 }
 alert('Open DayQuest in your mobile browser and use the browser menu to choose “Install app” or “Add to Home screen”.');
}
updateDayQuestInstallButton();
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();
 deferredInstall=event;
 updateDayQuestInstallButton();
});
window.addEventListener('appinstalled',()=>{
 deferredInstall=null;
 updateDayQuestInstallButton();
});
$('installBtn').onclick=async()=>{
 const button=$('installBtn');
 if(isDayQuestStandalone()){updateDayQuestInstallButton();return}
 if(deferredInstall){
  const installEvent=deferredInstall;
  deferredInstall=null;
  button.disabled=true;
  button.textContent='Opening…';
  try{
   await installEvent.prompt();
   const choice=await installEvent.userChoice;
   if(choice?.outcome==='accepted'){
    button.hidden=true;
   }else{
    button.textContent='Install App';
    button.hidden=false;
   }
  }catch(error){
   console.warn('DayQuest install prompt could not be opened:',error);
   button.textContent='Install App';
   button.hidden=false;
   showDayQuestInstallHelp();
  }finally{
   button.disabled=false;
  }
  return;
 }
 showDayQuestInstallHelp();
};
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js?v=20261215-cloud-login-recovery-v3').then(registration=>{
 console.info('DayQuest offline support is ready:',registration.scope);
}).catch(error=>{
 console.warn('DayQuest offline support could not be registered:',error);
}));
const DAYQUEST_APP_URL='https://rakibhosendj.github.io/dayquest/?register=1';
async function copyDayQuestAppLink(){
 const status=$('shareDayQuestAppLinkStatus');
 try{
  if(navigator.clipboard?.writeText&&window.isSecureContext){
   await navigator.clipboard.writeText(DAYQUEST_APP_URL);
  }else{
   const field=document.createElement('textarea');
   field.value=DAYQUEST_APP_URL;field.setAttribute('readonly','');
   field.style.position='fixed';field.style.left='-9999px';field.style.top='0';
   document.body.appendChild(field);field.select();
   const copied=document.execCommand('copy');field.remove();
   if(!copied)throw new Error('Clipboard copy was not available.');
  }
  if(status)status.textContent='DayQuest app link copied.';
  return true;
 }catch(error){
  console.warn('DayQuest could not copy the app link:',error);
  if(status)status.textContent='Could not copy the DayQuest app link automatically.';
  return false;
 }
}
$('shareDayQuestAppLink').onclick=async()=>{
 const status=$('shareDayQuestAppLinkStatus');
 if(status)status.textContent='';
 if(typeof navigator.share==='function'){
  try{
   await navigator.share({title:'DayQuest',url:DAYQUEST_APP_URL});
   if(status)status.textContent='DayQuest shared successfully.';
  }catch(error){
   if(error?.name==='AbortError')return;
   console.warn('DayQuest share sheet could not be opened:',error);
   await copyDayQuestAppLink();
  }
 }else await copyDayQuestAppLink();
};
$('copyDayQuestAppLink').onclick=copyDayQuestAppLink;
// DayQuest cloud authentication and family-wide data sync.
// The browser contains only the Supabase project URL and publishable/anon key.
// Authorization is enforced by PostgreSQL Row Level Security; never put a service-role key here.
const CLOUD_CONFIG_KEY='dayquest_cloud_config_v1';
const CLOUD_META_KEY='dayquest_cloud_meta_v1';
let supabaseClient=null,cloudUser=null,cloudVersion=0,cloudReady=false,cloudDirty=false,cloudConflict=false,cloudRemoteChanged=false,cloudHydrating=false,cloudPasswordRecovery=false,cloudSyncTimer=null,cloudPollTimer=null,cloudSyncBusy=false,cloudLocalRevision=0,cloudBackupSnapshot=null,cloudStatusHideTimer=null;
function readJsonStore(key,fallback=null){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}}
const DAYQUEST_CLOUD_FALLBACK=Object.freeze({
 url:'https://nawdixjssgtephchndix.supabase.co',
 key:'sb_publishable_fnV7OxL7aGv8sw8lt4PX0Q_M9E4r8rg',
 source:'built-in-fallback'
});
function getCloudConfig(){
 const localConfig=readJsonStore(CLOUD_CONFIG_KEY,null);
 // A deliberate per-device override takes priority when complete.
 if(localConfig?.override===true&&localConfig.url&&localConfig.key)return localConfig;
 // Shared configuration is preferred; the built-in public fallback prevents
 // a missing/stale cloud-config.js from leaving the login form without a client.
 const shared=window.DAYQUEST_CLOUD_CONFIG||{};
 const sharedUrl=String(shared.supabaseUrl||shared.url||'').trim();
 const sharedKey=String(shared.publishableKey||shared.anonKey||shared.key||'').trim();
 if(sharedUrl&&sharedKey)return {url:sharedUrl,key:sharedKey,source:'deployment'};
 if(localConfig?.url&&localConfig?.key)return localConfig;
 return DAYQUEST_CLOUD_FALLBACK;
}
function isForbiddenSupabaseKey(value){
 const key=String(value||'').trim();if(!key||/^sb_secret_/i.test(key)||/service_role/i.test(key))return true;
 const parts=key.split('.');if(parts.length===3){try{const payload=parts[1].replace(/-/g,'+').replace(/_/g,'/');const decoded=JSON.parse(atob(payload.padEnd(Math.ceil(payload.length/4)*4,'=')));if(String(decoded.role||'').toLowerCase()==='service_role')return true}catch{}}
 return false;
}
function getCloudMeta(){return readJsonStore(CLOUD_META_KEY,{userId:null,version:0,dirty:false})||{userId:null,version:0,dirty:false}}
function writeCloudMeta(patch={}){const current=getCloudMeta();const next={...current,...patch,updatedAt:new Date().toISOString()};localStorage.setItem(CLOUD_META_KEY,JSON.stringify(next));return next}
function setCloudStatus(message,{conflict=false,remote=false,offline=false,autoHideMs=0}={}){
 clearTimeout(cloudStatusHideTimer);cloudStatusHideTimer=null;
 const updateButton=$('settingsUpdateCloudData');
 if(updateButton)updateButton.hidden=!remote;
 const bar=$('cloudSyncBar');if(!bar)return;
 // New cloud data is announced only in Settings; do not show a persistent banner.
 if(remote&&!conflict){hideCloudStatus();return}
 const important=conflict||offline||/failed|error|not ready|not connected|could not|cannot|cancelled|empty|needs an internet/i.test(String(message));
 if(!important){hideCloudStatus();return;}
 bar.hidden=false;$('cloudStatusText').textContent=message;
 $('cloudLoadLatest').hidden=!conflict;$('cloudDownloadLocal').hidden=true;
 $('cloudSyncNow').disabled=offline||cloudSyncBusy;
 bar.classList.toggle('is-warning',true);
}
function hideCloudStatus(){clearTimeout(cloudStatusHideTimer);cloudStatusHideTimer=null;const bar=$('cloudSyncBar');if(bar)bar.hidden=true}
function downloadJsonFile(value,name){const blob=new Blob([JSON.stringify(value,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
function localHasRecords(value=db){
 const recordArrays=['expenses','incomes','loans','moneyTransfers','purchaseBills','supplierPayments','productions','consumptions','guests','quests','quickActions','familyMembers','guestPeople','suppliers','productNames','incomePeople'];
 if(recordArrays.some(key=>Array.isArray(value?.[key])&&value[key].length>0))return true;
 if(value?.checks&&Object.keys(value.checks).length>0)return true;
 const defaultLists={
  expenseNames:['Groceries','Meal','Transport','Fuel','Rent','Electricity','Internet','Medicine','Shopping','Other'],
  purchaseCategories:['Assets','Staples','Fixed Ex.'],
  productTypes:['Food & Grocery','Medicine','Household','Personal Care','Clothing','Education','Utilities','Other'],
  units:['pcs','kg','g','litre','ml','hour','day','packet','box','trip','month'],
  incomeHeads:['Salary','Business','Sales','Freelance','Rent','Gift','Other']
 };
 if(Object.entries(defaultLists).some(([key,defaults])=>Array.isArray(value?.[key])&&JSON.stringify(value[key])!==JSON.stringify(defaults)))return true;
 const profile=value?.profile||{};
 if(['name','phone','familyName','photoData'].some(key=>String(profile[key]||'').trim()))return true;
 if(Number(profile.openingCash||0)!==0||Number(profile.openingBank||0)!==0)return true;
 const settings=value?.settings||{};
 return Object.keys(settings).some(key=>!['themeColor','fontColor','requireSupplierForDuePurchase','allowPurchaseBillEdits','bankCreditOption'].includes(key));
}
function createEmptyDayQuestDatabase(){
 return {
  expenses:[],quests:[],checks:{},expenseNames:['Groceries','Meal','Transport','Fuel','Rent','Electricity','Internet','Medicine','Shopping','Other'],
  quickActions:[],purchaseCategories:['Assets','Staples','Fixed Ex.'],productTypes:['Food & Grocery','Medicine','Household','Personal Care','Clothing','Education','Utilities','Other'],
  settings:{themeColor:'#263b5c',fontColor:'#263b5c',quickButtonColor:'#ee7d2f',backgroundColor:'#f3f5f9',sideMenuColor:'#111d30',topBarColor:'#101827',requireSupplierForDuePurchase:true,allowPurchaseBillEdits:true,bankCreditOption:false},
  units:['pcs','kg','g','litre','ml','hour','day','packet','box','trip','month'],incomes:[],incomeHeads:['Salary','Business','Sales','Freelance','Rent','Gift','Other'],incomePeople:[],
  profile:{name:'',phone:'',familyName:'',photoData:'',openingCash:0,openingBank:0},familyMembers:[],guestPeople:[],guests:[],
  purchaseBills:[],supplierPayments:[],suppliers:[],productNames:[],consumptions:[],productions:[],loans:[],moneyTransfers:[]
 };
}
let supabaseLibraryPromise=null;
async function loadSupabaseLibrary(){
 if(window.supabase?.createClient)return;
 if(!supabaseLibraryPromise){
  supabaseLibraryPromise=(async()=>{
   const sources=[
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js?v=20261215-cloud-login-recovery-v3',
    'https://unpkg.com/@supabase/supabase-js@2.119.0/dist/umd/supabase.js'
   ];
   const failures=[];
   for(const src of sources){
    try{
     await new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src=src;script.async=true;script.crossOrigin='anonymous';
      const timer=setTimeout(()=>{script.remove();reject(new Error('The Supabase library request timed out.'))},12000);
      script.onload=()=>{clearTimeout(timer);window.supabase?.createClient?resolve():reject(new Error('The Supabase library loaded without its client API.'))};
      script.onerror=()=>{clearTimeout(timer);script.remove();reject(new Error('Could not load the Supabase library from '+new URL(src).hostname+'.'))};
      document.head.appendChild(script);
     });
     if(window.supabase?.createClient)return;
    }catch(error){failures.push(error.message||String(error))}
   }
   throw new Error('DayQuest could not load its cloud login library. Check your internet connection or network restrictions. '+failures.join(' '));
  })().finally(()=>{supabaseLibraryPromise=null});
 }
 await supabaseLibraryPromise;
}
function makeSupabaseClient(){
 const config=getCloudConfig();
 if(!config?.url||!config?.key)throw new Error('The DayQuest cloud configuration is missing.');
 if(!window.supabase?.createClient)throw new Error('The Supabase library is not loaded yet.');
 return window.supabase.createClient(config.url,config.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:window.localStorage,storageKey:'dayquest-supabase-auth-v1'}});
}
let supabaseAuthListenerRegistered=false;
async function ensureSupabaseClient(){
 if(!window.supabase?.createClient)await loadSupabaseLibrary();
 if(!supabaseClient)supabaseClient=makeSupabaseClient();
 if(supabaseClient&&!supabaseAuthListenerRegistered){
  supabaseClient.auth.onAuthStateChange((event)=>{
   if(event==='PASSWORD_RECOVERY'){cloudPasswordRecovery=true;showAuthView('reset','Enter a new password for your Family Account.')}
  });
  supabaseAuthListenerRegistered=true;
 }
 return supabaseClient;
}
function rememberLoginIdentity(email,name=''){
 const identity={email:String(email||'').trim().toLowerCase(),name:String(name||'').trim()};
 if(!identity.email)return;
 try{localStorage.setItem('dayquest_last_login_identity_v1',JSON.stringify(identity))}catch{}
}
function getRememberedLoginIdentity(){
 try{const value=JSON.parse(localStorage.getItem('dayquest_last_login_identity_v1')||'null');return value&&typeof value.email==='string'?value:null}catch{return null}
}
let pendingEmailVerificationAddress='';
let verificationResendTimer=null;
function authRedirectUrl(){return new URL('./',location.href).href}
function maskAuthEmail(email){const value=String(email||'').trim(),at=value.indexOf('@');if(at<1)return value;const local=value.slice(0,at),domain=value.slice(at+1);return (local.length>2?local.slice(0,2):local.slice(0,1))+'•••@'+domain}
function showEmailVerification(email,message=''){pendingEmailVerificationAddress=String(email||'').trim().toLowerCase();$('verificationEmail').textContent=maskAuthEmail(pendingEmailVerificationAddress);showAuthView('verify',message||'Confirm your email before logging in. Open the latest email from DayQuest.');const button=$('resendSignupConfirmation');if(button){clearInterval(verificationResendTimer);verificationResendTimer=null;button.disabled=false;button.textContent='Resend confirmation email'}}
function applySignupProfile(metadata,email){const memberName=String(metadata.full_name||'').trim(),familyName=String(metadata.family_name||'').trim(),country=String(metadata.country||''),division=String(metadata.division||''),district=String(metadata.district||''),subDistrict=String(metadata.sub_district||''),village=String(metadata.village||''),road=String(metadata.road||''),phone=String(metadata.phone||''),phone2=String(metadata.phone2||''),religion=String(metadata.religion||''),gender=String(metadata.gender||''),birthDate=String(metadata.birth_date||''),address=String(metadata.address||composeMemberAddress({country,division,district,subDistrict,village,road}));db.profile={...db.profile,name:memberName,phone,phone2,address,country,division,district,subDistrict,village,road,religion,gender,birthDate,familyName};db.familyMembers=uniquePeople([memberName,...db.familyMembers]);db.incomePeople=uniquePeople([memberName,...db.incomePeople]);db.memberProfiles=db.memberProfiles&&typeof db.memberProfiles==='object'?db.memberProfiles:{};db.memberProfiles[memberProfileKey(memberName)]={fullName:memberName,phone,phone2,email,gender,religion,birthDate,relation:'',occupation:'',country,division,district,subDistrict,village,road,notes:''};localSaveOnly()}
function showAuthView(view,message=''){
 $('authScreen').hidden=false;$('appShell').hidden=true;document.title='Day Quest';hideCloudStatus();lockAdminCloudSettings();
 // Keep login fields directly interactive even after a failed session restore.
 ['loginEmail','loginPassword','signupFamilyName','signupMemberName','signupPhone','signupPhone2','signupCountry','signupDivision','signupDistrict','signupSubDistrict','signupVillage','signupRoad','signupGender','signupReligion','signupBirthDate','signupEmail','signupPassword','signupPasswordConfirm','recoveryPassword','recoveryPasswordConfirm'].forEach(id=>{const field=$(id);if(field){field.disabled=false;field.readOnly=false;field.removeAttribute('aria-disabled');field.style.pointerEvents='auto';field.style.userSelect='text'}});
 ['authSignupView','authLoginView','authResetView','authVerifyView'].forEach(id=>$(id).hidden=true);
 // Cloud connection editing is available only after login in Settings → Administrator.
 const target={signup:'authSignupView',login:'authLoginView',reset:'authResetView',verify:'authVerifyView'}[view]||'authLoginView';$(target).hidden=false;
 if(view==='login'){
  const remembered=getRememberedLoginIdentity();
  if(remembered&&$('loginEmail')&&!$('loginEmail').value)$('loginEmail').value=remembered.email;
 }
 $('authMessage').textContent=message;
}
function startAppSession(user,{offline=false}={}){
 $('authScreen').hidden=true;$('appShell').hidden=false;
  setSideMenuSectionOpen(null,false);
 const familyName=String(db.profile?.familyName||user?.user_metadata?.family_name||'').trim();
 $('userGreeting').textContent=`Signed in: ${familyName||user?.email||'Family Account'}`;
 refreshAdminCloudConfig();
 // Hydrate the authenticated workspace on every successful session restore.
 // The same-account fast path previously skipped this and could show a blank page.
 try{refreshAfterCloudLoad()}catch(error){console.error('DayQuest dashboard startup failed:',error);try{render()}catch(renderError){console.error('DayQuest dashboard render failed:',renderError)}}
 if(offline)hideCloudStatus();
 else if(cloudConflict)setCloudStatus('Cloud conflict: another device has newer records. Automatically loading the latest cloud data.',{conflict:true});
 else if(cloudRemoteChanged)setCloudStatus('A newer cloud copy is available from another device.',{remote:true});
 else if(cloudReady)hideCloudStatus();
}
function normalizeCloudDatabase(raw){
 const value=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 db={...db,...value};
 db.sideMenuOrder=normalizeSideMenuOrder(value.sideMenuOrder??db.sideMenuOrder);
 db.supplierDetails=db.supplierDetails&&typeof db.supplierDetails==='object'&&!Array.isArray(db.supplierDetails)?db.supplierDetails:{};
 db.productDictionary=normalizeProductDictionary(Array.isArray(value.productDictionary)?value.productDictionary:db.productDictionary);
 db.settings=db.settings&&typeof db.settings==='object'?db.settings:{};
 if(!/^#[0-9a-f]{6}$/i.test(String(db.settings.quickButtonColor||'')))db.settings.quickButtonColor='#ee7d2f';
 db.expenses=Array.isArray(db.expenses)?db.expenses:[];db.expenses.forEach(x=>{if(!['family','member','unassigned','members'].includes(x.costType))x.costType=x.costMember?'member':'unassigned';x.costMember=String(x.costMember||'').trim();if(x.costType==='member'&&!x.costMember)x.costType='unassigned'});
 db.quests=Array.isArray(db.quests)?db.quests:[];db.checks=db.checks&&typeof db.checks==='object'?db.checks:{};
 db.incomes=Array.isArray(db.incomes)?db.incomes:[];db.quickActions=Array.isArray(db.quickActions)?db.quickActions:[];
 db.moneyTransfers=Array.isArray(db.moneyTransfers)?db.moneyTransfers.filter(item=>item&&['Cash','Bank'].includes(item.from)&&['Cash','Bank'].includes(item.to)&&item.from!==item.to&&Number(item.amount)>0):[];
 db.loans=Array.isArray(db.loans)?db.loans:[];db.loans.forEach(loan=>{loan.id=String(loan.id||crypto.randomUUID());loan.type=loan.type==='taken'?'taken':'given';loan.amount=Math.max(0,Number(loan.amount)||0);loan.method=loan.method==='Bank'?'Bank':'Cash';loan.date=String(loan.date||'');loan.dueDate=String(loan.dueDate||'');loan.settlements=Array.isArray(loan.settlements)?loan.settlements:[];loan.installmentFrequency=['weekly','fortnightly','monthly'].includes(loan.installmentFrequency)?loan.installmentFrequency:'monthly';loan.installments=Array.isArray(loan.installments)?loan.installments:[];if(!loan.installments.length&&loan.dueDate)loan.installments=[{id:'legacy-'+loan.id,dueDate:loan.dueDate,amount:loan.amount}];loan.installments=loan.installments.map((item,index)=>({id:String(item.id||('installment-'+(index+1)+'-'+loan.id)),dueDate:String(item.dueDate||''),amount:Math.max(0,Number(item.amount)||0)})).filter(item=>item.dueDate&&item.amount>0);if(loan.installments.length)loan.dueDate=loan.installments[loan.installments.length-1].dueDate;loan.installmentCount=Math.max(1,Math.floor(Number(loan.installmentCount)||loan.installments.length||1))});
 db.settings.notificationPreferences={dailyQuest:true,expenseDue:true,incomeDue:true,loanGiven:true,loanTaken:true,enabled:false,...(db.settings.notificationPreferences&&typeof db.settings.notificationPreferences==='object'?db.settings.notificationPreferences:{})};
 db.purchaseBills=Array.isArray(db.purchaseBills)?db.purchaseBills:[];db.supplierPayments=Array.isArray(db.supplierPayments)?db.supplierPayments:[];
 normalizeBudgetPlanningCollections();
 db.suppliers=Array.isArray(db.suppliers)?[...new Set(db.suppliers)]:[];
db.supplierDetails=db.supplierDetails&&typeof db.supplierDetails==='object'&&!Array.isArray(db.supplierDetails)?db.supplierDetails:{};
db.quickSuppliers=Array.isArray(db.quickSuppliers)?[...new Set(db.quickSuppliers.filter(name=>db.suppliers.includes(name)))]:[];db.productNames=Array.isArray(db.productNames)?db.productNames:[];
 db.productTypes=Array.isArray(db.productTypes)&&db.productTypes.length?db.productTypes:['Food & Grocery','Medicine','Household','Personal Care','Clothing','Education','Utilities','Other'];
 db.purchaseCategories=Array.isArray(db.purchaseCategories)&&db.purchaseCategories.length?db.purchaseCategories:['Assets','Staples','Fixed Ex.'];
 db.units=Array.isArray(db.units)&&db.units.length?db.units:['pcs','kg','g','litre','ml','hour','day','packet','box','trip','month'];
 db.expenseNames=Array.isArray(db.expenseNames)?db.expenseNames:['Groceries','Meal','Transport','Fuel','Rent','Electricity','Internet','Medicine','Shopping','Other'];
 db.incomeHeads=Array.isArray(db.incomeHeads)?db.incomeHeads:['Salary','Business','Sales','Freelance','Rent','Gift','Other'];
 db.incomePeople=Array.isArray(db.incomePeople)?db.incomePeople:[];db.familyMembers=Array.isArray(db.familyMembers)?db.familyMembers.map(n=>String(n||'').trim()).filter(Boolean):[];
 db.guestPeople=Array.isArray(db.guestPeople)?db.guestPeople.map(n=>String(n||'').trim()).filter(Boolean):[];
 db.guests=Array.isArray(db.guests)?db.guests.filter(g=>g&&Array.isArray(g.members)&&g.members.length&&/^\d{4}-\d{2}-\d{2}$/.test(String(g.entryDate||''))):[];
 db.consumptions=Array.isArray(db.consumptions)?db.consumptions:[];db.productions=Array.isArray(db.productions)?db.productions.filter(x=>x&&x.id&&x.product&&Number(x.quantity)>0):[];
 db.profile=db.profile&&typeof db.profile==='object'?db.profile:{name:'',phone:'',familyName:'',photoData:'',openingCash:0,openingBank:0};
 db.profile.familyName=String(db.profile.familyName||'');db.profile.phone=String(db.profile.phone||'');db.profile.phone2=String(db.profile.phone2||'');db.profile.photoData=typeof db.profile.photoData==='string'&&db.profile.photoData.startsWith('data:image/')?db.profile.photoData:'';
 ['country','division','district','subDistrict','village','road','religion','gender','birthDate'].forEach(field=>db.profile[field]=String(db.profile[field]||''));
 db.memberProfiles=db.memberProfiles&&typeof db.memberProfiles==='object'&&!Array.isArray(db.memberProfiles)?db.memberProfiles:{};
 db.settings=db.settings&&typeof db.settings==='object'?db.settings:{themeColor:'#263b5c'};
 if(!/^#[0-9a-f]{6}$/i.test(String(db.settings.themeColor||'')))db.settings.themeColor='#263b5c';
 if(typeof db.settings.requireSupplierForDuePurchase!=='boolean')db.settings.requireSupplierForDuePurchase=true;
 if(typeof db.settings.allowPurchaseBillEdits!=='boolean')db.settings.allowPurchaseBillEdits=true;if(typeof db.settings.bankCreditOption!=='boolean')db.settings.bankCreditOption=false;
 db.productNames=[...new Map(db.productNames.map(n=>[String(n||'').trim().toLocaleLowerCase(),String(n||'').trim()]).filter(([k,v])=>k&&v))].map(([k,v])=>v);
 db.productTypes=[...new Map(db.productTypes.map(n=>[String(n||'').trim().toLocaleLowerCase(),String(n||'').trim()]).filter(([k,v])=>k&&v))].map(([k,v])=>v);
 db.units=[...new Map(db.units.map(n=>[String(n||'').trim().toLocaleLowerCase(),String(n||'').trim()]).filter(([k,v])=>k&&v))].map(([k,v])=>v);
 if(db.profile.name&&!db.familyMembers.some(n=>n.toLocaleLowerCase()===db.profile.name.toLocaleLowerCase()))db.familyMembers.unshift(db.profile.name);
 ensureAccountHolderMember();
 db.guests.forEach(g=>{g.id=g.id||crypto.randomUUID();g.members=uniquePeople(g.members);g.outDate=String(g.outDate||'');if(g.outDate&&g.outDate<g.entryDate)g.outDate='';g.purpose=String(g.purpose||'');g.members.forEach(n=>{if(!assignablePeople().some(x=>x.toLocaleLowerCase()===n.toLocaleLowerCase()))db.guestPeople.push(n)})});
 db.supplierPayments.forEach(x=>{if(x.supplier&&!db.suppliers.includes(x.supplier))db.suppliers.push(x.supplier)});
 db.purchaseBills.forEach(b=>{if(b.supplier&&!db.suppliers.includes(b.supplier))db.suppliers.push(b.supplier);(b.lines||[]).forEach(l=>{if(l.product&&!db.productNames.includes(l.product))db.productNames.push(l.product)})});
 db.quickActions=db.quickActions.filter(a=>a&&typeof a==='object'&&String(a.name||'').trim()&&Number(a.rate)>0);
 db.quickActions.forEach(a=>{a.id=String(a.id||crypto.randomUUID());a.name=String(a.name||'').trim();a.type=a.type==='income'?'income':'expense';a.rate=Number(a.rate||0);a.paymentType=a.paymentType==='Bank'?'Bank':'Cash';if(a.type==='income'){a.incomeType=String(a.incomeType||'Other');a.incomeBy=String(a.incomeBy||'Unassigned');if(!db.incomeHeads.includes(a.incomeType))db.incomeHeads.push(a.incomeType);if(!db.incomePeople.includes(a.incomeBy))db.incomePeople.push(a.incomeBy)}else{a.category=String(a.category||'Other');a.costMembers=uniquePeople(a.costMembers||[]);if(!db.expenseNames.some(n=>n.toLocaleLowerCase()===a.name.toLocaleLowerCase()))db.expenseNames.push(a.name)}});
 normalizePurchaseBillNumbers();normalizePurchaseInventory();normalizeMemberAssignments();
 db.productDefaults=db.productDefaults&&typeof db.productDefaults==='object'&&!Array.isArray(db.productDefaults)?db.productDefaults:{};
 normalizeUnifiedProductCatalog();
 db.familyMembers.forEach(n=>{if(!db.incomePeople.includes(n))db.incomePeople.push(n)});
 db.incomes.forEach(x=>{x.incomeBy=String(x.incomeBy||'Unassigned').trim()||'Unassigned';if(!db.incomePeople.includes(x.incomeBy))db.incomePeople.push(x.incomeBy)});
 if(db.profile.name&&!db.incomePeople.includes(db.profile.name))db.incomePeople.unshift(db.profile.name);if(!db.incomePeople.includes('Unassigned'))db.incomePeople.push('Unassigned');
}
function refreshAfterCloudLoad(){
 try{applyExpenseFormLayout();renderSharedBudgetList();fillChoices();fillQuickActionOptions();updateQuickActionTypeFields();renderQuickMemberOptions([]);fillProductionOptions();loadProfileForm();applyThemeColor(db.settings.themeColor||'#263b5c',false);applySideMenuColor(db.settings.sideMenuColor||'#111d30',false);applyTopBarColor(db.settings.topBarColor||'#101827',false);renderPurchaseCategorySettings();renderMasterLists();updateAppBrand();render();renderReport()}catch(error){console.error('DayQuest refresh after cloud load failed',error)}
}
function saveCloudMeta(version,dirty){writeCloudMeta({userId:cloudUser?.id||getCloudMeta().userId||null,version:Number(version||0),dirty:!!dirty})}
async function withCloudRequestTimeout(request,ms=20000){
 let timer;
 try{
  return await Promise.race([
   request,
   new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Cloud request timed out after 20 seconds. Check your internet connection and Supabase availability.')),ms)})
  ]);
 }finally{clearTimeout(timer)}
}
async function fetchCloudRow(){
 const request=supabaseClient.from('dayquest_family_data').select('payload,version,updated_at').eq('user_id',cloudUser.id).maybeSingle();
 const {data,error}=await withCloudRequestTimeout(request);
 if(error)throw error;return data||null;
}
async function fetchCloudVersion(){
 const request=supabaseClient.from('dayquest_family_data').select('version,updated_at').eq('user_id',cloudUser.id).maybeSingle();
 const {data,error}=await withCloudRequestTimeout(request);
 if(error)throw error;return data||null;
}
async function writeCloudSnapshot(payload,expectedVersion){
 // Apply the same hard timeout to the first cloud write as to database reads.
 // Without this, a stalled RPC can leave the login screen on "Loading" forever.
 const {data,error}=await withCloudRequestTimeout(
  supabaseClient.rpc('dayquest_save_family_data',{p_payload:payload,p_expected_version:Number(expectedVersion||0)}),
  20000
 );
 if(error)throw error;const rawVersion=Array.isArray(data)?data[0]?.dayquest_save_family_data??data[0]?.version??data[0]:data?.version??data;const version=Number(rawVersion);if(!Number.isFinite(version)||version<1)throw new Error('The cloud database returned an invalid version. Check the SQL migration and try again.');return version;
}
function queueCloudSave(){
 if(cloudHydrating)return;
 if(!cloudUser)return;
 cloudLocalRevision++;cloudDirty=true;saveCloudMeta(cloudVersion,true);
 if(cloudConflict){setCloudStatus('Cloud conflict: another device has newer records. Download this device copy or load the latest cloud data.',{conflict:true});return}
 if(!cloudReady||!navigator.onLine){hideCloudStatus();return}
 clearTimeout(cloudSyncTimer);hideCloudStatus();cloudSyncTimer=setTimeout(pushCloudData,900);
}
function describeCloudWriteError(error){
 const code=String(error?.code||'').trim(),message=String(error?.message||error||'Unknown cloud error').replace(/\\s+/g,' ').trim();
 if(code==='PGRST202'||/dayquest_save_family_data.*(not found|schema cache)|could not find the function/i.test(message))return 'Database setup is incomplete: the DayQuest save function is missing. Run the family-data SQL migration in Supabase.';
 if(code==='42P01'||/dayquest_family_data.*does not exist|relation .* does not exist/i.test(message))return 'Database setup is incomplete: the family-data table is missing. Run the family-data SQL migration in Supabase.';
 if(code==='42501'||/permission denied|row-level security/i.test(message))return 'Supabase denied the save. Check the family-data table permissions and RLS policy.';
 if(code==='P0001'&&/DAYQUEST_VERSION_CONFLICT/i.test(message))return 'Another device updated the family records.';
 const detail=[code,message].filter(Boolean).join(' · ');
 return detail.slice(0,220);
}
async function pushCloudData(){
 if(!cloudReady||!cloudUser||!navigator.onLine||cloudConflict||cloudSyncBusy)return;
 cloudSyncBusy=true;$('cloudSyncNow').disabled=true;
 const revision=cloudLocalRevision,expected=cloudVersion,payload=JSON.parse(JSON.stringify(db));
 try{
  const nextVersion=await writeCloudSnapshot(payload,expected);cloudVersion=nextVersion;cloudDirty=cloudLocalRevision!==revision;cloudRemoteChanged=false;saveCloudMeta(cloudVersion,cloudDirty);
  hideCloudStatus();
 }catch(error){
  if(/DAYQUEST_VERSION_CONFLICT/i.test(String(error.message||error))){cloudConflict=true;cloudReady=false;saveCloudMeta(cloudVersion,true);setCloudStatus('Another device updated the family records. Download this device copy or load the latest cloud data.',{conflict:true})}
  else{cloudDirty=true;saveCloudMeta(cloudVersion,true);setCloudStatus('Cloud sync failed — local records are safe. '+describeCloudWriteError(error),{offline:!navigator.onLine});console.error('DayQuest cloud save failed',error)}
 }finally{cloudSyncBusy=false;$('cloudSyncNow').disabled=false;if(cloudReady&&cloudDirty&&!cloudConflict){clearTimeout(cloudSyncTimer);cloudSyncTimer=setTimeout(pushCloudData,500)}}
}
function saveLocalSafetyCopy(){cloudBackupSnapshot=JSON.parse(JSON.stringify(db));return cloudBackupSnapshot}
function downloadCurrentLocalCopy(){downloadJsonFile(cloudBackupSnapshot||db,`dayquest-local-copy-${today()}.json`)}
function applyRemoteRow(row,{downloadBackup=false}={}){
 if(downloadBackup)downloadJsonFile(db,`dayquest-before-cloud-restore-${today()}.json`);
 cloudHydrating=true;db=JSON.parse(JSON.stringify(row.payload||{}));normalizeCloudDatabase(db);localStorage.setItem('dayquest_v1',JSON.stringify(db));cloudVersion=Number(row.version||0);cloudDirty=false;cloudConflict=false;cloudRemoteChanged=false;cloudReady=true;saveCloudMeta(cloudVersion,false);cloudHydrating=false;refreshAfterCloudLoad();
}
async function handleCloudConflict(row){
 const baseVersion=Number(getCloudMeta().version||cloudVersion||0);
 if(!row||!row.payload){cloudConflict=true;cloudReady=false;cloudRemoteChanged=false;cloudVersion=baseVersion;saveCloudMeta(baseVersion,true);startAppSession(cloudUser);setCloudStatus('A sync conflict was detected, but the latest cloud data could not be loaded. Tap Load latest cloud data to retry.',{conflict:true});return}
 // Cloud data wins on conflicts: automatically download a safety copy, then replace this device's older/conflicting data.
 saveLocalSafetyCopy();
 applyRemoteRow(row,{downloadBackup:true});
 setCloudStatus('Conflict resolved. Latest cloud data has been synced to this device.',{autoHideMs:2500});
 startAppSession(cloudUser);startCloudPolling();
}
async function connectCloudSession(user,{silent=false}={}){
 cloudUser=user;activeBudgetKey='';activeSharedBudgetContext=null;const meta=getCloudMeta(),sameUser=meta.userId===user.id,linkedToOtherAccount=!!meta.userId&&!sameUser;
 let row=null;
 try{row=await fetchCloudRow()}catch(error){
  const networkFailure=!navigator.onLine||/failed to fetch|networkerror|load failed|timeout|offline/i.test(String(error.message||error));
  if(networkFailure&&sameUser){
   cloudReady=false;cloudVersion=Number(meta.version||0);cloudDirty=!!meta.dirty;
   startAppSession(user,{offline:true});return;
  }
  cloudReady=false;cloudUser=null;
  const message=networkFailure
   ?'This device needs an internet connection for the first sign-in or when switching Family Accounts. Your existing local records have not been changed.'
   :'Cloud Database Preparing......';
  showAuthView('login',message);return;
 }
 const hasLocal=localHasRecords(db);
 if(!hasLocal&&user?.user_metadata){
  const m=user.user_metadata,n=String(m.full_name||'').trim();
  if(n){const d={country:String(m.country||''),district:String(m.district||''),village:String(m.village||''),road:String(m.road||''),religion:String(m.religion||''),gender:String(m.gender||''),birthDate:String(m.birth_date||'')};
   db.profile={...db.profile,name:n,phone:String(m.phone||''),phone2:String(m.phone2||''),familyName:String(m.family_name||''),...d,address:String(m.address||composeMemberAddress(d))};
   db.familyMembers=uniquePeople([n,...db.familyMembers]);db.incomePeople=uniquePeople([n,...db.incomePeople]);db.memberProfiles=db.memberProfiles||{};
   db.memberProfiles[memberProfileKey(n)]={fullName:n,phone:db.profile.phone,phone2:db.profile.phone2,email:String(user.email||''),...d,relation:'',occupation:'',notes:''};
   localStorage.setItem('dayquest_v1',JSON.stringify(db));
  }
 }
 // Never upload one Family Account's cached local data into a different account.
 // This matters on shared computers and when multiple family accounts use one browser.
 if(linkedToOtherAccount&&hasLocal){
  // Switch accounts without showing a backup warning or Continue/Cancel prompt.
  // Preserve the previous account's local records by downloading a safety copy automatically.
  downloadJsonFile(db,`dayquest-previous-family-backup-${today()}.json`);
  if(row){applyRemoteRow(row);startAppSession(user);startCloudPolling();return}
  db=createEmptyDayQuestDatabase();normalizeCloudDatabase(db);localStorage.setItem('dayquest_v1',JSON.stringify(db));
  cloudVersion=0;cloudReady=true;cloudDirty=true;cloudConflict=false;cloudRemoteChanged=false;saveCloudMeta(0,true);
  try{const version=await writeCloudSnapshot(JSON.parse(JSON.stringify(db)),0);cloudVersion=version;cloudDirty=false;saveCloudMeta(version,false);refreshAfterCloudLoad();startAppSession(user);startCloudPolling();return}
  catch(writeError){cloudReady=false;cloudDirty=true;saveCloudMeta(0,true);startAppSession(user,{offline:!navigator.onLine});setCloudStatus('A clean account copy is saved on this device, but the first cloud save failed. Tap Sync now when online.',{offline:!navigator.onLine});console.error(writeError);return}
 }
 if(row){
  const remoteVersion=Number(row.version||0);
  if(sameUser&&meta.dirty){
   cloudVersion=Number(meta.version||0);cloudDirty=true;
   if(remoteVersion!==cloudVersion){await handleCloudConflict(row);return}
   cloudReady=true;try{await pushCloudData()}catch{}startAppSession(user);startCloudPolling();return;
  }
  if(sameUser&&!meta.dirty&&remoteVersion===Number(meta.version||0)){
   cloudVersion=remoteVersion;cloudReady=true;cloudDirty=false;startAppSession(user);startCloudPolling();return;
  }
  if(!sameUser&&hasLocal){
   const remoteHasRecords=localHasRecords(row.payload||{});
   // Preserve this device copy automatically; don't block sign-in with a
   // Continue/Cancel dialog that can leave the login screen waiting.
   downloadJsonFile(db,`dayquest-before-account-sync-${today()}.json`);
   if(!remoteHasRecords){
    cloudReady=true;cloudVersion=remoteVersion;cloudDirty=true;saveCloudMeta(remoteVersion,true);
    try{const nextVersion=await writeCloudSnapshot(JSON.parse(JSON.stringify(db)),remoteVersion);cloudVersion=nextVersion;cloudDirty=false;saveCloudMeta(nextVersion,false);startAppSession(user);startCloudPolling();return}
    catch(writeError){if(/DAYQUEST_VERSION_CONFLICT/i.test(String(writeError.message||writeError))){const latest=await fetchCloudRow();if(latest)await handleCloudConflict(latest);else throw writeError;return}cloudReady=false;startAppSession(user,{offline:!navigator.onLine});setCloudStatus('Could not migrate local records: '+(writeError.message||'cloud write failed'),{offline:!navigator.onLine});return}
   }
   applyRemoteRow(row);startAppSession(user);startCloudPolling();return;
  }
  if(sameUser&&!meta.dirty&&remoteVersion!==Number(meta.version||0)){
   applyRemoteRow(row);startAppSession(user);startCloudPolling();return;
  }
  applyRemoteRow(row);startAppSession(user);startCloudPolling();return;
 }
 // No cloud document exists yet. Only unlinked local data (no previous auth user ID)
 // can be used for first migration. A different account's local data was handled above.
 if(!db.profile.familyName&&user.user_metadata?.family_name)db.profile.familyName=String(user.user_metadata.family_name);
 if(hasLocal){
  // Keep a downloadable safety copy, then migrate the unlinked local records
  // automatically instead of waiting for a modal response during sign-in.
  saveLocalSafetyCopy();
  downloadJsonFile(db,`dayquest-before-first-cloud-upload-${today()}.json`);
 }
 if(!hasLocal&&user.user_metadata?.family_name)db.profile.familyName=String(user.user_metadata.family_name||'');
 cloudReady=true;cloudVersion=0;cloudDirty=true;saveCloudMeta(0,true);
 try{const version=await writeCloudSnapshot(JSON.parse(JSON.stringify(db)),0);cloudVersion=version;cloudDirty=false;cloudReady=true;saveCloudMeta(version,false);localStorage.setItem('dayquest_v1',JSON.stringify(db));startAppSession(user);startCloudPolling()}
 catch(writeError){if(/DAYQUEST_VERSION_CONFLICT/i.test(String(writeError.message||writeError))){const latest=await fetchCloudRow();await handleCloudConflict(latest)}else{cloudReady=false;startAppSession(user,{offline:!navigator.onLine});setCloudStatus('Your records are still saved locally, but the first cloud upload failed. Check cloud setup and tap Sync now.',{offline:!navigator.onLine});console.error(writeError)}}
}

function startCloudPolling(){clearInterval(cloudPollTimer);cloudPollTimer=setInterval(checkCloudForUpdates,20000)}
async function checkCloudForUpdates(){
 if(!cloudUser||!cloudReady||!navigator.onLine||cloudSyncBusy)return;
 try{
  const row=await fetchCloudVersion();if(!row)return;
  const version=Number(row.version||0);
  if(version>cloudVersion){
   if(cloudDirty||getCloudMeta().dirty){
    const fullRow=await fetchCloudRow();if(fullRow)await handleCloudConflict(fullRow);
   }else{
    cloudRemoteChanged=true;
    setCloudStatus('Newer family data is available from another device.',{remote:true});
   }
  }else if(version<=cloudVersion){
   cloudRemoteChanged=false;
   const updateButton=$('settingsUpdateCloudData');if(updateButton)updateButton.hidden=true;
  }
 }catch(error){console.warn('DayQuest cloud check failed',error)}
}
async function loadLatestCloudData(){
 try{
  const row=await fetchCloudRow();if(!row){setCloudStatus('No cloud data row was found.');return}
  if(Number(row.version||0)<=cloudVersion){cloudRemoteChanged=false;$('settingsUpdateCloudData').hidden=true;return}
  // Keep a local safety backup automatically, then load only when the user clicks Update.
  applyRemoteRow(row,{downloadBackup:true});
  $('settingsUpdateCloudData').hidden=true;
  startAppSession(cloudUser);startCloudPolling();
 }catch(error){setCloudStatus('Could not load cloud data: '+(error.message||'connection error'),{conflict:true})}
}
async function manualCloudSync(){
 if(!cloudUser){setCloudStatus('Log in to a Family Account to sync.');return}
 if(!navigator.onLine){setCloudStatus('Offline — changes remain on this device until reconnection.',{offline:true});return}
 if(cloudConflict||cloudRemoteChanged){await loadLatestCloudData();return}
 if(!cloudReady){await connectCloudSession(cloudUser,{silent:true});return}
 if(cloudDirty||getCloudMeta().dirty){await pushCloudData();return}
 await checkCloudForUpdates();if(!cloudRemoteChanged&&!cloudConflict)setCloudStatus('Cloud is up to date · '+new Date().toLocaleTimeString(),{autoHideMs:3000});
}
async function initAuth(){
 // Show a usable screen immediately; never leave both the login and app hidden while
 // the browser restores a Supabase session.
 showAuthView('login','Connecting to your family account…');
 const config=getCloudConfig();
 if(!config?.url||!config?.key){showAuthView('login','DayQuest cloud connection is not configured. Please contact your administrator.');return}
 try{supabaseClient=await ensureSupabaseClient()}catch(error){showAuthView('login','DayQuest could not start its cloud connection. Please contact your administrator. '+(error.message||''));return}
 if(!supabaseClient){showAuthView('login','DayQuest cloud connection is unavailable. Please contact your administrator.');return}
 try{
  const {data,error}=await withCloudRequestTimeout(supabaseClient.auth.getSession(),10000);
  if(error)throw error;
  if(cloudPasswordRecovery){showAuthView('reset','Enter a new password for your Family Account.');return}
  if(data.session){if(data.session.user?.email_confirmed_at){await connectCloudSession(data.session.user);return}showEmailVerification(data.session.user?.email||getRememberedLoginIdentity()?.email||'','Please confirm your email address before using DayQuest.');return}
  const query=new URLSearchParams(location.search),authError=query.get('error_code')||query.get('error');if(authError)showAuthView('login',authError==='otp_expired'?'This confirmation link has expired. Request a new confirmation email below.':'The email confirmation link could not be completed. Please request a new one.');else showAuthView(query.get('register')==='1'?'signup':'login');
 }catch(error){
  console.warn('DayQuest session restore failed:',error);
  showAuthView('login','Could not restore your cloud session. Please log in again. '+(error.message||''));
 }
}
function refreshAdminCloudConfig(){
 const config=getCloudConfig()||{};
 $('cloudProjectUrl').value=config.url||'';
 $('cloudPublishableKey').value=config.key||'';
 $('adminCloudConnectionStatus').textContent=config.override
  ?'A browser-specific cloud connection override is active on this device.'
  :config.source==='deployment'
   ?'Using the shared DayQuest deployment connection. All devices use cloud-config.js by default.'
   :'No cloud connection is configured. Ask an administrator to repair the published cloud-config.js file.';
}

function bytesToBase64(bytes){
 let binary='';for(const value of bytes)binary+=String.fromCharCode(value);return btoa(binary);
}
function base64ToBytes(value){
 return Uint8Array.from(atob(value),character=>character.charCodeAt(0));
}
async function deriveAdminPasswordHash(password,salt,iterations=ADMIN_PASSWORD_ITERATIONS){
 if(!window.crypto?.subtle)throw new Error('Secure password protection is unavailable in this browser. Update your browser and try again.');
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations,hash:'SHA-256'},key,256);
 return new Uint8Array(bits);
}
async function makeAdminPasswordRecord(password){
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const hash=await deriveAdminPasswordHash(password,salt);
 return {version:1,algorithm:'PBKDF2-SHA-256',iterations:ADMIN_PASSWORD_ITERATIONS,salt:bytesToBase64(salt),hash:bytesToBase64(hash)};
}
async function verifyAdminPassword(password,record){
 if(!record||record.algorithm!=='PBKDF2-SHA-256'||!record.salt||!record.hash)return false;
 const actual=await deriveAdminPasswordHash(password,base64ToBytes(record.salt),Math.max(100000,Math.min(600000,Number(record.iterations)||ADMIN_PASSWORD_ITERATIONS)));
 const expected=base64ToBytes(record.hash);
 if(actual.length!==expected.length)return false;
 let difference=0;for(let i=0;i<actual.length;i++)difference|=actual[i]^expected[i];
 return difference===0;
}
function getAdminPasswordRecord(){return db.settings?.adminPasswordRecord||null}
function refreshAdminAccessGate(){
 const configured=!!getAdminPasswordRecord();
 $('adminAccessConfirmRow').hidden=configured;
 $('adminAccessPassword').value='';
 $('adminAccessPassword').minLength=configured?1:10;
 $('adminAccessPassword').autocomplete=configured?'current-password':'new-password';
 $('adminAccessIntro').textContent=configured
  ?'Administrator settings are hidden. Enter the separate administrator password to unlock them.'
  :'First-time setup: the family account owner should create the separate administrator password before other family members use this app.';
 $('adminAccessSubmit').textContent=configured?'Unlock Administrator':'Set Administrator Password';
 $('adminAccessMessage').textContent='';
}
function lockAdminCloudSettings(){
 adminCloudUnlocked=false;
 const panel=$('adminCloudSettings'),gate=$('adminAccessCard'),details=$('adminCloudConnection');
 if(panel)panel.hidden=true;
 if(gate)gate.hidden=true;
 if(details)details.open=false;
 const password=$('adminAccessPassword');if(password)password.value='';
 const confirmPassword=$('adminAccessConfirmPassword');if(confirmPassword)confirmPassword.value='';
}
function revealAdminAccessGate(){
 if(adminCloudUnlocked)return;
 const gate=$('adminAccessCard');if(!gate)return;
 refreshAdminAccessGate();
 gate.hidden=false;
 $('adminAccessPassword').focus({preventScroll:true});
}
let adminAccessTapCount=0,adminAccessTapTimer=null;
function handleAdminAccessGesture(){
 if(adminCloudUnlocked)return;
 adminAccessTapCount++;
 if(adminAccessTapTimer!==null)clearTimeout(adminAccessTapTimer);
 adminAccessTapTimer=setTimeout(()=>{adminAccessTapCount=0;adminAccessTapTimer=null},2500);
 if(adminAccessTapCount>=5){
  adminAccessTapCount=0;clearTimeout(adminAccessTapTimer);adminAccessTapTimer=null;
  revealAdminAccessGate();
 }
}
const settingsAdminTrigger=$('settingsTitle');
if(settingsAdminTrigger){
 settingsAdminTrigger.addEventListener('click',handleAdminAccessGesture);
 settingsAdminTrigger.addEventListener('keydown',event=>{
  if(event.key==='Enter'||event.key===' '){event.preventDefault();handleAdminAccessGesture()}
 });
}
function unlockAdminCloudSettings(){
 adminCloudUnlocked=true;
 $('adminAccessCard').hidden=true;
 $('adminCloudSettings').hidden=false;
 $('adminCloudConnection').open=true;
 refreshAdminCloudConfig();
}
$('adminAccessForm').onsubmit=async e=>{
 e.preventDefault();
 const password=$('adminAccessPassword').value;
 const record=getAdminPasswordRecord();
 const button=$('adminAccessSubmit');button.disabled=true;
 $('adminAccessMessage').textContent='';
 try{
  if(record){
   if(!await verifyAdminPassword(password,record))throw new Error('Incorrect administrator password.');
  }else{
   const confirmation=$('adminAccessConfirmPassword').value;
   if(password.length<10)throw new Error('Use at least 10 characters for the administrator password.');
   if(password!==confirmation)throw new Error('The administrator passwords do not match.');
   db.settings=db.settings&&typeof db.settings==='object'?db.settings:{};
   db.settings.adminPasswordRecord=await makeAdminPasswordRecord(password);
   save();
   $('adminAccessMessage').textContent='Administrator password created and saved with the shared family settings.';
  }
  $('adminAccessPassword').value='';$('adminAccessConfirmPassword').value='';
  unlockAdminCloudSettings();
 }catch(error){$('adminAccessMessage').textContent=error.message||'Could not unlock administrator settings.'}
 finally{button.disabled=false}
};
$('adminLockButton').onclick=()=>lockAdminCloudSettings();
$('adminChangePasswordForm').onsubmit=async e=>{
 e.preventDefault();
 const current=$('adminCurrentPassword').value,newPassword=$('adminNewPassword').value,confirmation=$('adminConfirmNewPassword').value;
 const button=$('adminChangePasswordForm').querySelector('button[type="submit"]');button.disabled=true;
 $('adminChangePasswordMessage').textContent='';
 try{
  if(!adminCloudUnlocked)throw new Error('Unlock Administrator Access first.');
  if(!await verifyAdminPassword(current,getAdminPasswordRecord()))throw new Error('Current administrator password is incorrect.');
  if(newPassword.length<10)throw new Error('Use at least 10 characters for the new password.');
  if(newPassword!==confirmation)throw new Error('The new passwords do not match.');
  db.settings.adminPasswordRecord=await makeAdminPasswordRecord(newPassword);
  save();$('adminChangePasswordForm').reset();
  $('adminChangePasswordMessage').textContent='Administrator password updated.';
 }catch(error){$('adminChangePasswordMessage').textContent=error.message||'Could not update administrator password.'}
 finally{button.disabled=false}
};
$('cloudConfigForm').onsubmit=async e=>{
 e.preventDefault();const url=$('cloudProjectUrl').value.trim().replace(/\/+$/,''),key=$('cloudPublishableKey').value.trim();
 try{
  const parsed=new URL(url);
  if(parsed.protocol!=='https:'&&parsed.hostname!=='localhost')throw new Error('Use your HTTPS Supabase project URL.');
  if(isForbiddenSupabaseKey(key))throw new Error('Use the public publishable key or legacy anon key only. Secret and service-role keys are blocked for safety.');
  if(!await window.dayQuestConfirm('Save a cloud connection override for this browser? This will sign out and reload DayQuest.'))return;
  localStorage.setItem(CLOUD_CONFIG_KEY,JSON.stringify({url,key,override:true}));
  try{await supabaseClient?.auth.signOut()}catch(error){console.warn('Could not sign out before applying the new cloud connection.',error)}
  await window.alert('Cloud connection saved successfully. DayQuest will reload to apply the new settings.');
  location.reload();
 }catch(error){$('adminCloudConfigMessage').textContent=error.message||'Enter a valid Supabase project URL and public key.'}
};
$('useSharedCloudConfig').onclick=async()=>{
 if(!await window.dayQuestConfirm('Remove this browser’s cloud override and use the shared cloud-config.js settings? DayQuest will sign out and reload.'))return;
 localStorage.removeItem(CLOUD_CONFIG_KEY);
 try{await supabaseClient?.auth.signOut()}catch(error){console.warn('Could not sign out before restoring shared cloud settings.',error)}
 await window.alert('Shared cloud settings restored successfully. DayQuest will reload now.');
 location.reload();
};
$('authSignupForm').onsubmit=async e=>{
 e.preventDefault();if(!supabaseClient){$('authMessage').textContent='DayQuest cloud connection is unavailable. Please try again later.';return}
 const familyName=$('signupFamilyName').value.trim(),memberName=$('signupMemberName').value.trim(),phone=$('signupPhone').value.trim(),phone2=$('signupPhone2').value.trim(),country=$('signupCountry').value.trim(),division=$('signupDivision').value.trim(),district=$('signupDistrict').value.trim(),subDistrict=$('signupSubDistrict').value.trim(),village=$('signupVillage').value.trim(),road=$('signupRoad').value.trim(),religion=$('signupReligion').value.trim(),gender=$('signupGender').value,birthDate=$('signupBirthDate').value,email=$('signupEmail').value.trim().toLowerCase(),password=$('signupPassword').value,confirmPassword=$('signupPasswordConfirm').value;
 const address=composeMemberAddress({country,division,district,subDistrict,village,road});
 if(!familyName||!memberName||!country||!division||!district||!village){$('authMessage').textContent='Enter the family name, account holder name, country, division, district and village.';return}
 if(!email||!$('signupEmail').checkValidity()){$('authMessage').textContent='Enter a valid email address.';return}
 if(password.length<8){$('authMessage').textContent='Use a password with at least 8 characters.';return}
 if(password!==confirmPassword){$('authMessage').textContent='The passwords do not match.';return}
 const button=$('authSignupForm').querySelector('button[type="submit"]');button.disabled=true;button.textContent='Creating account…';$('authMessage').textContent='Creating your DayQuest Family Account…';
 try{
  const metadata={family_name:familyName,full_name:memberName,phone,phone2,address,country,division,district,sub_district:subDistrict,village,road,religion,gender,birth_date:birthDate};
  const {data,error}=await withCloudRequestTimeout(supabaseClient.auth.signUp({email,password,options:{emailRedirectTo:authRedirectUrl(),data:metadata}}),20000);if(error)throw error;
  if(data.user&&Array.isArray(data.user.identities)&&data.user.identities.length===0){$('loginEmail').value=email;$('loginPassword').value='';showAuthView('login','A DayQuest account already exists for this email. Log in, or use Forgot password if needed.');return}
  rememberLoginIdentity(email,memberName);$('signupPassword').value='';$('signupPasswordConfirm').value='';
  if(data.session&&data.user?.email_confirmed_at){applySignupProfile(metadata,email);await connectCloudSession(data.user||data.session.user)}
  else showEmailVerification(email,'Your account request was received. Check your inbox and confirm your email before logging in.');
 }catch(error){console.error('DayQuest registration failed:',error);const message=String(error?.message||'');$('authMessage').textContent=/already registered|already exists|user already/i.test(message)?'A DayQuest account already exists for this email. Log in, or use Forgot password if needed.':/rate limit|too many requests/i.test(message)?'Too many registration attempts. Please wait a little and try again.':/invalid email/i.test(message)?'Enter a valid email address.':'DayQuest could not create your account right now. Please check your connection and try again.'}
 finally{button.disabled=false;button.textContent='Create Personal Account'}
};
$('authLoginForm').onsubmit=async e=>{
 e.preventDefault();
 // A page-render error must not leave the visible login form without a cloud client.
 if(!supabaseClient){
  try{await ensureSupabaseClient()}
  catch(error){console.error('DayQuest login cloud initialization failed:',error);$('authMessage').textContent='DayQuest could not start its cloud connection. Check your internet connection and reload the page. '+(error.message||'');return}
 }
 if(!supabaseClient){$('authMessage').textContent='DayQuest cloud connection is unavailable. Please try again later.';return}
 const email=$('loginEmail').value.trim().toLowerCase(),password=$('loginPassword').value,button=$('authLoginForm').querySelector('button[type="submit"]');
 if(!email||!$('loginEmail').checkValidity()){$('authMessage').textContent='Enter the email address used to register your Family Account.';return}
 button.disabled=true;button.textContent='Signing in…';$('authMessage').textContent='Signing in to DayQuest…';
 try{const {data,error}=await withCloudRequestTimeout(supabaseClient.auth.signInWithPassword({email,password}),20000);if(error)throw error;if(!data.user?.email_confirmed_at){$('loginPassword').value='';showEmailVerification(email,'Please confirm your email address before logging in.');return}rememberLoginIdentity(email,data.user?.user_metadata?.full_name||'');$('loginPassword').value='';$('authMessage').textContent='Signed in. Loading your family data…';await connectCloudSession(data.user||data.session.user)}
 catch(error){const code=String(error.code||'').toLowerCase(),message=String(error.message||''),unconfirmed=['email_not_confirmed','email_not_verified'].includes(code)||/email.*not confirmed|confirm.*email|email.*not verified/i.test(message),accountMissing=['user_not_found','email_not_found','account_not_found'].includes(code)||/user (does not exist|not found)|email (does not exist|not found)|account not found|not registered/i.test(message);
 if(unconfirmed){$('loginPassword').value='';showEmailVerification(email,'Your email address is not confirmed yet. Open the confirmation email or resend a new link below.')}
 else if(accountMissing){$('signupEmail').value=email;showAuthView('signup','No registered DayQuest Family Account was found for this email. Create your account to continue.')}
 else{const connectionProblem=/fetch failed|failed to fetch|network|timeout|503|502|500|database|server error|temporarily unavailable/i.test(message)||!navigator.onLine;$('authMessage').textContent=connectionProblem?'DayQuest is temporarily unable to connect. Check your internet connection and try again.':code==='invalid_credentials'?'Email or password is incorrect. If you have not registered yet, select Create Family Account.':'Unable to log in. Please check your details and try again.'}}
 finally{button.disabled=false;button.textContent='Log in'}
};
$('showLoginFromSignup').onclick=()=>showAuthView('login');$('showSignupFromLogin').onclick=()=>showAuthView('signup');
$('showLoginFromVerify').onclick=()=>showAuthView('login','After confirming your email, log in with your DayQuest password.');
$('resendSignupConfirmation').onclick=async()=>{
 const button=$('resendSignupConfirmation'),email=String(pendingEmailVerificationAddress||'').trim().toLowerCase();if(!email){$('authMessage').textContent='Return to registration or login and enter your email address first.';return}if(!supabaseClient||!navigator.onLine){$('authMessage').textContent='Connect to the internet before requesting another confirmation email.';return}
 button.disabled=true;button.textContent='Sending…';
 try{const {error}=await withCloudRequestTimeout(supabaseClient.auth.resend({type:'signup',email,options:{emailRedirectTo:authRedirectUrl()}}),20000);if(error)throw error;$('authMessage').textContent='If this address has a pending DayQuest registration, a new confirmation email has been requested. Check your inbox and spam folder.';let seconds=30;button.textContent='Resend in '+seconds+'s';clearInterval(verificationResendTimer);verificationResendTimer=setInterval(()=>{seconds--;if(seconds<=0){clearInterval(verificationResendTimer);verificationResendTimer=null;button.disabled=false;button.textContent='Resend confirmation email'}else button.textContent='Resend in '+seconds+'s'},1000)}
 catch(error){console.warn('DayQuest confirmation resend failed:',error);button.disabled=false;button.textContent='Resend confirmation email';$('authMessage').textContent=/rate limit|too many requests/i.test(String(error?.message||''))?'Please wait before requesting another confirmation email.':'DayQuest could not send a confirmation email right now. Check your connection and try again.'}
};
$('forgotCloudPassword').onclick=async()=>{
 const email=$('loginEmail').value.trim().toLowerCase();if(!email){$('authMessage').textContent='Enter your email address first.';return}
 try{const {error}=await supabaseClient.auth.resetPasswordForEmail(email,{redirectTo:location.href.split('#')[0]});if(error)throw error;$('authMessage').textContent='If this email belongs to an account, a password reset link has been sent.'}
 catch(error){$('authMessage').textContent=error.message||'Could not request a password reset.'}
};
$('authResetForm').onsubmit=async e=>{
 e.preventDefault();const password=$('recoveryPassword').value,confirmPassword=$('recoveryPasswordConfirm').value;if(password.length<8){$('authMessage').textContent='Use at least 8 characters.';return}if(password!==confirmPassword){$('authMessage').textContent='The passwords do not match.';return}
 try{const {error}=await supabaseClient.auth.updateUser({password});if(error)throw error;await supabaseClient.auth.signOut();cloudPasswordRecovery=false;$('recoveryPassword').value='';$('recoveryPasswordConfirm').value='';showAuthView('login','Password updated. Log in with your new password.')}
 catch(error){$('authMessage').textContent=error.message||'Could not update the password.'}
};
$('loginPasswordChangeForm').onsubmit=async e=>{
 e.preventDefault();
 const currentPassword=$('loginCurrentPassword').value,newPassword=$('loginNewPassword').value,confirmation=$('loginConfirmNewPassword').value;
 const button=$('loginPasswordChangeSubmit'),message=$('loginPasswordChangeMessage');
 message.textContent='';
 if(!supabaseClient||!cloudUser){message.textContent='Sign in to your Family Account before changing its login password.';return}
 if(!navigator.onLine){message.textContent='Connect to the internet before changing your login password.';return}
 if(newPassword.length<8){message.textContent='Use at least 8 characters for the new password.';return}
 if(newPassword!==confirmation){message.textContent='The new passwords do not match.';return}
 const email=String(cloudUser.email||'').trim().toLowerCase();
 if(!email){message.textContent='The signed-in account email is unavailable. Please log out and log in again.';return}
 button.disabled=true;button.textContent='Updating password…';
 try{
  const {data:loginData,error:loginError}=await supabaseClient.auth.signInWithPassword({email,password:currentPassword});
  if(loginError)throw new Error('Current login password is incorrect.');
  if(loginData?.user?.id!==cloudUser.id)throw new Error('The login confirmation did not match this Family Account.');
  cloudUser=loginData.user;
  const {error:updateError}=await supabaseClient.auth.updateUser({password:newPassword});
  if(updateError)throw updateError;
  $('loginPasswordChangeForm').reset();
  message.textContent='Login password changed successfully. You can use the new password on your other devices.';
  await window.alert('Login password updated successfully.');
 }catch(error){
  message.textContent=error.message||'Could not change the login password. Please try again.';
 }finally{
  button.disabled=false;button.textContent='Change Login Password';
 }
};
function clearExpenseIncomeRecords(){
 const salesMemoIds=new Set(db.incomes.filter(item=>item.salesMemo).map(item=>String(item.id)));
 db.expenses=[];db.incomes=[];db.moneyTransfers=[];
 if(Array.isArray(db.consumptions)&&salesMemoIds.size)db.consumptions=db.consumptions.filter(item=>!salesMemoIds.has(String(item.salesMemoId||'')));
}
function clearGuestRecords(){
 const guestNames=new Set([...db.guestPeople,...db.guests.flatMap(item=>item.members||[])].map(mealPersonKey));
 db.guestPeople=[];db.guests=[];
 db.mealPlan.guestAssignments={};db.mealPlan.guestChecks={};db.mealPlan.guestStatus={};
 guestNames.forEach(key=>{if(db.mealPlan.personDates)delete db.mealPlan.personDates[key]});
}
function clearFamilyMemberRecords(){
 const memberNames=db.familyMembers.slice(),memberKeys=new Set(memberNames.map(mealPersonKey));
 db.familyMembers=[];
 db.incomePeople=db.incomePeople.filter(name=>!memberKeys.has(mealPersonKey(name)));
 ['memberStatus','memberCounts','memberChecks'].forEach(key=>{
  const days=db.mealPlan[key]||{};
  Object.values(days).forEach(day=>memberNames.forEach(name=>{delete day[name]}));
 });
 Object.entries(db.mealPlan.guestAssignments||{}).forEach(([guest,names])=>{
  const remaining=(names||[]).filter(name=>!memberKeys.has(mealPersonKey(name)));
  if(remaining.length)db.mealPlan.guestAssignments[guest]=remaining;else delete db.mealPlan.guestAssignments[guest];
 });
 memberKeys.forEach(key=>{if(db.mealPlan.personDates)delete db.mealPlan.personDates[key]});
}
function applyProfileDeleteSelection(groups){
 // Reports are generated from records, so clearing Reports also clears every data group that feeds report totals.
 if(groups.has('reports'))['transactions','purchases','inventory','production','guests','members','meals','quests','budgets','loans'].forEach(group=>groups.add(group));
 if(groups.has('loans'))db.loans=[];
 // Profile deletion resets the starting balances, so its balance-transfer ledger must reset too.
 // Transfers are also treated as transactions and are cleared with the transaction group.
 db.profile={name:'',phone:'',familyName:'',photoData:'',openingCash:0,openingBank:0};
 db.moneyTransfers=[];
 if(groups.has('transactions'))clearExpenseIncomeRecords();
 if(groups.has('purchases')){
  const billIds=new Set(db.purchaseBills.map(bill=>String(bill.id)));
  db.purchaseBills=[];db.supplierPayments=[];db.suppliers=[];db.supplierDetails={};db.quickSuppliers=[];
  db.consumptions=db.consumptions.filter(item=>!billIds.has(String(item.billId||'')));
 }
 if(groups.has('inventory'))db.consumptions=[];
 if(groups.has('production')){
  const productionIds=new Set(db.productions.map(item=>String(item.id)));
  db.productions=[];
  db.consumptions=db.consumptions.filter(item=>!productionIds.has(String(item.productionId||''))&&!productionIds.has(String(item.billId||'').replace(/^production:/,'')));
 }
 if(groups.has('guests'))clearGuestRecords();
 if(groups.has('members'))clearFamilyMemberRecords();
 if(groups.has('meals'))db.mealPlan={defaultCount:3,dateCounts:{},memberStatus:{},memberCounts:{},memberChecks:{},personDates:{},guestStatus:{},guestAssignments:{},guestChecks:{},costPerMeal:0};
 if(groups.has('quests')){db.quests=[];db.checks={};}
 if(groups.has('budgets'))db.budgetPlans={};
 if(groups.has('lists')){
  db.productNames=[];
  db.productDictionary=normalizeProductDictionary(DEFAULT_PRODUCT_DICTIONARY.map(item=>({...item})));
  db.productDefaults={};
  db.settings.productCatalogueUnifiedV1=false;
  db.productDictionary=normalizeProductDictionary(db.productDictionary);
  normalizeUnifiedProductCatalog();
  db.expenseNames=['Groceries','Meal','Transport','Fuel','Rent','Electricity','Internet','Medicine','Shopping','Other'];
  db.incomeHeads=['Salary','Business','Sales','Freelance','Rent','Gift','Other'];
  db.purchaseCategories=['Assets','Staples','Fixed Ex.'];
  db.productTypes=['Food & Grocery','Medicine','Household','Personal Care','Clothing','Education','Utilities','Other'];
  db.units=['pcs','kg','g','litre','ml','hour','day','packet','box','trip','month'];
 }
 if(groups.has('quickButtons'))db.quickActions=[];
 if(groups.has('purchases')||groups.has('inventory')||groups.has('production'))recalculateProductionCostsFromInventory();
 $('profilePhotoInput').value='';
 loadProfileForm();fillChoices();renderPurchaseCategorySettings();renderMasterLists();renderProductDictionary();renderQuickMemberOptions([]);fillQuickActionOptions();
 save();
}
$('deleteProfileBtn').onclick=()=>{
 const dialog=$('deleteProfileDialog');
 if(!dialog||typeof dialog.showModal!=='function'){alert('DayQuest could not open the Delete Profile options. Please update your browser and try again.');return}
 dialog.querySelectorAll('[data-delete-group]').forEach(input=>input.checked=false);
 dialog.showModal();
};
$('deleteProfileCancel').onclick=()=>{$('deleteProfileDialog').close()};
$('confirmDeleteProfile').onclick=async()=>{
 const dialog=$('deleteProfileDialog'),button=$('confirmDeleteProfile');
 const groups=new Set([...dialog.querySelectorAll('[data-delete-group]:checked')].map(input=>input.dataset.deleteGroup));
 const labels=['Profile details',...Array.from(dialog.querySelectorAll('[data-delete-group]:checked')).map(input=>input.closest('label')?.querySelector('strong')?.textContent||input.dataset.deleteGroup)];
 const confirmed=await window.dayQuestConfirm('DayQuest will permanently delete the following selected data:\n\n'+labels.join('\n')+'\n\nReports will update from the remaining records. This action cannot be undone. Continue?');
 if(!confirmed)return;
 button.disabled=true;
 try{
  applyProfileDeleteSelection(groups);
  dialog.close();
  alert('DayQuest deleted the selected data. Any data you did not select has been kept.');
 }catch(error){
  console.error('DayQuest profile data deletion failed',error);
  alert('DayQuest could not complete the selected deletion. Your account login has not been deleted. Please check your data and try again.');
 }finally{button.disabled=false}
};
$('clearAllExpensesIncomeBtn').onclick=async()=>{
 const confirmed=await window.dayQuestConfirm('DayQuest will permanently clear all expense and income transactions, including balance transfers, Quick Expenses history, due balances, collections and sales memo entries. Quick button settings, family members, purchases, inventory, production and profile will remain. Continue?');
 if(!confirmed)return;
 clearExpenseIncomeRecords();save();
 alert('DayQuest cleared all expense and income transactions. Your quick button settings and other saved data remain.');
};
function requestDeleteAccountPassword(){
 const dialog=$('deleteAccountPasswordDialog'),input=$('deleteAccountPassword'),confirmButton=$('deleteAccountPasswordConfirm'),cancelButton=$('deleteAccountPasswordCancel');
 if(!dialog||typeof dialog.showModal!=='function')return window.dayQuestPrompt('Enter your current Family Account password to confirm permanent deletion:');
 input.value='';
 return new Promise(resolve=>{
  let finished=false;
  const finish=value=>{
   if(finished)return;finished=true;
   dialog.close();confirmButton.removeEventListener('click',accept);cancelButton.removeEventListener('click',cancel);input.removeEventListener('keydown',onKey);dialog.removeEventListener('cancel',onCancel);
   resolve(value);
  };
  const accept=()=>finish(input.value),cancel=()=>finish(null),onKey=event=>{if(event.key==='Enter'){event.preventDefault();accept()}},onCancel=event=>{event.preventDefault();cancel()};
  confirmButton.addEventListener('click',accept);cancelButton.addEventListener('click',cancel);input.addEventListener('keydown',onKey);dialog.addEventListener('cancel',onCancel);
  dialog.showModal();input.focus();
 });
}
$('deleteAccountBtn').onclick=async()=>{
 if(!supabaseClient||!cloudUser||!navigator.onLine){alert('Connect to the internet and sign in to your Family Account before deleting it.');return}
 if(!await window.dayQuestConfirm('Permanently delete this DayQuest Family Account? This removes the account login and its cloud access for every family member using this shared account. This action cannot be undone. Export a backup first if you need to keep a copy.'))return;
 const password=await requestDeleteAccountPassword();
 if(password===null)return;
 if(!String(password).trim()){alert('DayQuest requires your Family Account password. The account was not deleted.');return}
 const button=$('deleteAccountBtn');button.disabled=true;button.textContent='Deleting account…';
 try{
  const email=String(cloudUser.email||'').trim();
  if(!email)throw new Error('The signed-in Family Account email could not be verified.');
  const {data:verified,error:verifyError}=await supabaseClient.auth.signInWithPassword({email,password});
  if(verifyError)throw verifyError;
  if(verified.user?.id!==cloudUser.id)throw new Error('The confirmed login does not match this Family Account.');
  const {data,error}=await supabaseClient.functions.invoke('delete-account');
  if(error)throw error;
  if(data?.success!==true)throw new Error(data?.error||'The server did not confirm account deletion.');
  clearInterval(cloudPollTimer);clearTimeout(cloudSyncTimer);clearTimeout(cloudStatusHideTimer);
  try{await supabaseClient.auth.signOut({scope:'local'})}catch{}
  localStorage.removeItem('dayquest_v1');localStorage.removeItem(CLOUD_META_KEY);localStorage.removeItem('dayquest-supabase-auth-v1');
  cloudReady=false;cloudUser=null;cloudDirty=false;cloudConflict=false;cloudRemoteChanged=false;cloudVersion=0;
  db=createEmptyDayQuestDatabase();showAuthView('login','Your DayQuest Family Account has been permanently deleted.');
 }catch(error){
  console.error('DayQuest account deletion failed',error);
  const detail=String(error?.message||error||'');
  const networkFailure=/failed to send a request|failed to fetch|networkerror|load failed/i.test(detail);
  alert(networkFailure
   ? 'DayQuest could not connect to the Supabase delete-account function. It may not be deployed yet. Please deploy the delete-account Edge Function in Supabase, then try again.'
   : 'Account deletion failed: '+(detail||'Please check the Supabase function settings and try again.'));
 }finally{
  button.disabled=false;button.textContent='Permanently Delete Account';
 }
};
$('logoutBtn').onclick=async()=>{
 try{if(supabaseClient)await supabaseClient.auth.signOut()}catch(error){console.error('Cloud sign out failed',error)}
 cloudReady=false;cloudUser=null;cloudDirty=false;cloudConflict=false;cloudRemoteChanged=false;clearInterval(cloudPollTimer);hideCloudStatus();$('loginPassword').value='';showAuthView('login','You have been logged out. Your local family data remains saved on this device.')
};
$('cloudSyncNow').onclick=manualCloudSync;$('cloudLoadLatest').onclick=loadLatestCloudData;$('settingsUpdateCloudData').onclick=loadLatestCloudData;$('cloudDownloadLocal').onclick=downloadCurrentLocalCopy;
window.addEventListener('online',async()=>{if(!cloudUser)return;if(cloudConflict)return;const meta=getCloudMeta();if(!cloudReady){await connectCloudSession(cloudUser,{silent:true});return}if(meta.dirty||cloudDirty){cloudReady=true;pushCloudData()}else checkCloudForUpdates()});
window.addEventListener('offline',()=>{if(cloudUser)hideCloudStatus()});

// DayQuest-owned alert dialog and branded native confirmation/input dialogs.
function notificationPrefs(){
 const value=db.settings.notificationPreferences&&typeof db.settings.notificationPreferences==='object'?db.settings.notificationPreferences:{};
 return {dailyQuest:value.dailyQuest!==false,expenseDue:value.expenseDue!==false,incomeDue:value.incomeDue!==false,loanGiven:value.loanGiven!==false,loanTaken:value.loanTaken!==false,enabled:value.enabled===true,timeZone:value.timeZone||Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Dhaka'};
}
function renderNotificationSettings(){
 const prefs=notificationPrefs();
 $('notifyDailyQuest').checked=prefs.dailyQuest;$('notifyExpenseDue').checked=prefs.expenseDue;$('notifyIncomeDue').checked=prefs.incomeDue;
 $('notifyLoanGiven').checked=prefs.loanGiven;$('notifyLoanTaken').checked=prefs.loanTaken;
 const available='Notification' in window;
 const permission=available?Notification.permission:'unsupported';
 $('notificationPermissionStatus').textContent=permission==='granted'
  ?(prefs.enabled?'Background notifications are enabled on this device for your selected reminder categories.':'')
  :permission==='denied'?'Notifications are blocked in browser settings. Allow DayQuest notifications in your browser settings.'
  :permission==='unsupported'?'This browser does not support notifications.'
  :'';
 $('enableDayQuestNotifications').disabled=!available;$('disableDayQuestNotifications').disabled=!available;
}
function saveNotificationPreferences(){
 db.settings.notificationPreferences={...notificationPrefs(),dailyQuest:$('notifyDailyQuest').checked,expenseDue:$('notifyExpenseDue').checked,incomeDue:$('notifyIncomeDue').checked,loanGiven:$('notifyLoanGiven').checked,loanTaken:$('notifyLoanTaken').checked,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Dhaka'};
 localSaveOnly();renderNotificationSettings();syncNotificationSubscriptionPreferences();
}
async function syncNotificationSubscriptionPreferences(){
 if(!navigator.onLine||!cloudUser||!notificationPrefs().enabled)return;
 try{
  const registration=await navigator.serviceWorker.ready,subscription=await registration.pushManager.getSubscription();
  if(subscription)await saveNotificationSubscription(subscription);
 }catch(error){console.warn('DayQuest could not refresh notification preferences on the push service:',error)}
}
function urlBase64ToUint8Array(value){
 const padding='='.repeat((4-value.length%4)%4),base64=(value+padding).replace(/-/g,'+').replace(/_/g,'/'),raw=atob(base64);
 return Uint8Array.from([...raw].map(char=>char.charCodeAt(0)));
}
async function saveNotificationSubscription(subscription,removeEndpoint=subscription?.endpoint||null){
 if(!supabaseClient||!cloudUser)throw new Error('Sign in to your DayQuest Family Account first.');
 const {error}=await supabaseClient.functions.invoke('save-notification-subscription',{body:{subscription:subscription?subscription.toJSON():null,endpoint:subscription?.endpoint||removeEndpoint||null,preferences:notificationPrefs()}});
 if(error)throw error;
}
['notifyDailyQuest','notifyExpenseDue','notifyIncomeDue','notifyLoanGiven','notifyLoanTaken'].forEach(id=>$(id).addEventListener('change',saveNotificationPreferences));
$('enableDayQuestNotifications').onclick=async()=>{
 if(!('Notification' in window)||!('serviceWorker' in navigator)||!('PushManager' in window)){alert('This browser does not support background push notifications.');return}
 if(!navigator.onLine||!supabaseClient||!cloudUser){alert('Connect to the internet and sign in to DayQuest before enabling background notifications.');return}
 const config=window.DAYQUEST_CLOUD_CONFIG||{},publicKey=String(config.vapidPublicKey||'').trim();
 if(!publicKey){alert('The DayQuest administrator must add the VAPID public key to the shared cloud configuration and configure the matching private key in Supabase before background notifications can be enabled.');renderNotificationSettings();return}
 try{
  const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();
  if(permission!=='granted'){alert('Notification permission was not granted. You can change this in your browser settings.');renderNotificationSettings();return}
  const registration=await navigator.serviceWorker.ready;
  let subscription=await registration.pushManager.getSubscription();
  if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlBase64ToUint8Array(publicKey)});
  db.settings.notificationPreferences={...notificationPrefs(),enabled:true};
  await saveNotificationSubscription(subscription);
  localSaveOnly();renderNotificationSettings();
  alert('DayQuest background notifications are enabled on this device for the selected reminders.');
 }catch(error){console.error('DayQuest push subscription failed',error);alert('DayQuest could not enable background notifications. Check that the push-notification database and Edge Function have been deployed, then try again.')}
};
$('disableDayQuestNotifications').onclick=async()=>{
 try{
  const registration=await navigator.serviceWorker?.getRegistration(),subscription=await registration?.pushManager?.getSubscription();
  if(subscription){await saveNotificationSubscription(null,subscription.endpoint);await subscription.unsubscribe()}
  db.settings.notificationPreferences={...notificationPrefs(),enabled:false};localSaveOnly();renderNotificationSettings();
  alert('DayQuest notifications are disabled on this device.');
 }catch(error){console.error('DayQuest push unsubscribe failed',error);alert('DayQuest could not update the notification subscription. Try again while online.')}
};
let dayQuestDialogQueue=Promise.resolve();
function enqueueDayQuestDialog(task){const result=dayQuestDialogQueue.then(task,task);dayQuestDialogQueue=result.then(()=>undefined,()=>undefined);return result}
function showDayQuestSuccess(messageText){return enqueueDayQuestDialog(()=>showDayQuestSuccessNow(messageText))}
function showDayQuestSuccessNow(messageText){
 const dialog=$('dqSuccessDialog'),message=$('dqSuccessText'),button=$('dqSuccessOk');
 if(!dialog||!message||!button){
  console.error('DayQuest success dialog markup is missing:',String(messageText||'Saved successfully.'));
  return Promise.resolve(false);
 }
 // Keep the shared success dialog outside app panels and overflow/stacking wrappers.
 if(dialog.parentElement!==document.body)document.body.appendChild(dialog);
 message.textContent=String(messageText||'Saved Successfully.');
 // Reuse an already-open dialog instead of leaving later confirmations behind a stuck queue.
 if(dialog.open){console.warn('DayQuest success dialog was already open when queued action began.');return Promise.resolve(false)}
 return new Promise(resolve=>{
  let finished=false;
  const done=()=>{
   if(finished)return;
   finished=true;
   if(dialog.open)dialog.close();
   button.removeEventListener('click',done);
   dialog.removeEventListener('cancel',onCancel);
   dialog.classList.remove('dq-success-dialog-fallback');
   resolve(true);
  };
  const onCancel=event=>{event.preventDefault();done()};
  button.addEventListener('click',done);
  dialog.addEventListener('cancel',onCancel);
  try{
   if(typeof dialog.showModal==='function')dialog.showModal();
   else if(typeof dialog.show==='function')dialog.show();
   else {dialog.classList.add('dq-success-dialog-fallback');dialog.setAttribute('open','')}
  }catch(error){
   console.error('DayQuest could not open its native success dialog; using visible fallback:',error);
   dialog.classList.add('dq-success-dialog-fallback');
   dialog.style.position='fixed';dialog.style.inset='0';dialog.style.margin='auto';dialog.style.zIndex='100000';
   dialog.style.boxShadow='0 0 0 100vmax #10182788, 0 24px 70px #10182755';
   dialog.setAttribute('open','')
  }
 });
}
function installDayQuestMessageAlerts(){
 const dialog=$('dqMessageDialog'),title=$('dqMessageTitle'),message=$('dqMessageText'),ok=$('dqMessageOk');
 const nativeAlert=window.alert.bind(window),nativeConfirm=window.confirm.bind(window),nativePrompt=window.prompt.bind(window);
 const cleanMessage=value=>String(value??'')
  .replace(/\[[^\]]*\]\((?:https?:\/\/|www\.)[^)]+\)/gi,'')
  .replace(/\b(?:https?:\/\/|www\.)[^\s<>"']+/gi,'')
  .replace(/\b(?:github\.com|github\.io)(?:\/[^\s<>"']*)?/gi,'')
  .replace(/[ \t]{2,}/g,' ').trim();
 const withAppTitle=(callback,args)=>{
  const previousTitle=document.title;
  document.title='Day Quest';
  try{return callback(...args)}finally{document.title=previousTitle}
 };
 // Alerts use the in-app dialog. Message content is plain text, never HTML or a link.
 if(dialog&&title&&message&&ok){
  window.alert=value=>{
   const safeText=cleanMessage(value);
   return enqueueDayQuestDialog(()=>new Promise(resolve=>{
    title.textContent='DayQuest';
    message.textContent=safeText;
    ok.textContent='OK';
    $('dqMessageCancel').hidden=true;
    let finished=false;
    const done=()=>{
     if(finished)return;finished=true;
     dialog.close();ok.removeEventListener('click',done);resolve();
    };
    ok.addEventListener('click',done);
    dialog.addEventListener('cancel',event=>{event.preventDefault();done()},{once:true});
    try{if(typeof dialog.showModal==='function')dialog.showModal();else if(typeof dialog.show==='function')dialog.show();else{dialog.classList.add('dq-message-dialog-fallback');dialog.setAttribute('open','')}}catch(error){console.warn('DayQuest message dialog fallback:',error);dialog.classList.add('dq-message-dialog-fallback');dialog.setAttribute('open','')}
   })).catch(()=>withAppTitle(nativeAlert,[safeText]));
  };
 }else{
  window.alert=value=>withAppTitle(nativeAlert,[cleanMessage(value)]);
 }
 // Keep synchronous return values for existing app workflows while branding browser dialogs.
 window.dayQuestConfirm=messageText=>{
  const safeText=cleanMessage(messageText),cancel=$('dqMessageCancel');
  if(!(dialog&&title&&message&&ok&&cancel))return enqueueDayQuestDialog(()=>Promise.resolve(withAppTitle(nativeConfirm,[safeText])));
  return enqueueDayQuestDialog(()=>new Promise(resolve=>{
   title.textContent='DayQuest';
   message.textContent=safeText;
   ok.textContent='Continue';
   cancel.textContent='Cancel';
   cancel.hidden=false;
   let finished=false;
   const done=value=>{
    if(finished)return;finished=true;
    dialog.close();
    ok.removeEventListener('click',accept);
    cancel.removeEventListener('click',reject);
    dialog.removeEventListener('cancel',onCancel);
    cancel.hidden=true;ok.textContent='OK';
    resolve(value);
   };
   const accept=()=>done(true),reject=()=>done(false);
   const onCancel=event=>{event.preventDefault();reject()};
   ok.addEventListener('click',accept);
   cancel.addEventListener('click',reject);
   dialog.addEventListener('cancel',onCancel);
   try{if(typeof dialog.showModal==='function')dialog.showModal();else if(typeof dialog.show==='function')dialog.show();else{dialog.classList.add('dq-message-dialog-fallback');dialog.setAttribute('open','')}}catch(error){console.warn('DayQuest confirmation dialog fallback:',error);dialog.classList.add('dq-message-dialog-fallback');dialog.setAttribute('open','')}
  }));
 };
 window.dayQuestPrompt=(messageText,defaultValue='')=>{
  const safeText=cleanMessage(messageText),cancel=$('dqMessageCancel'),input=$('dqMessagePromptInput');
  if(!(dialog&&title&&message&&ok&&cancel&&input&&typeof dialog.showModal==='function')){
   return enqueueDayQuestDialog(()=>Promise.resolve(withAppTitle(nativePrompt,[safeText,String(defaultValue??'')])));
  }
  return enqueueDayQuestDialog(()=>new Promise(resolve=>{
   title.textContent='DayQuest';message.textContent=safeText;
   input.value=String(defaultValue??'');input.hidden=false;
   ok.textContent='Save';cancel.textContent='Cancel';cancel.hidden=false;
   let finished=false;
   const done=value=>{
    if(finished)return;finished=true;dialog.close();
    ok.removeEventListener('click',accept);cancel.removeEventListener('click',reject);
    input.removeEventListener('keydown',onKey);dialog.removeEventListener('cancel',onCancel);
    input.hidden=true;input.value='';cancel.hidden=true;ok.textContent='OK';
    resolve(value);
   };
   const accept=()=>done(input.value),reject=()=>done(null);
   const onKey=event=>{if(event.key==='Enter'){event.preventDefault();accept()}};
   const onCancel=event=>{event.preventDefault();reject()};
   ok.addEventListener('click',accept);cancel.addEventListener('click',reject);
   input.addEventListener('keydown',onKey);dialog.addEventListener('cancel',onCancel);
   try{if(typeof dialog.showModal==='function')dialog.showModal();else if(typeof dialog.show==='function')dialog.show();else{dialog.classList.add('dq-message-dialog-fallback');dialog.setAttribute('open','')}}catch(error){console.warn('DayQuest prompt dialog fallback:',error);dialog.classList.add('dq-message-dialog-fallback');dialog.setAttribute('open','')}
   input.focus();input.select();
  }));
 };
 window.confirm=messageText=>withAppTitle(nativeConfirm,[cleanMessage(messageText)]);
 window.prompt=function(messageText,defaultValue){
  const args=arguments.length>1?[cleanMessage(messageText),defaultValue]:[cleanMessage(messageText)];
  return withAppTitle(nativePrompt,args);
 };
}
installDayQuestMessageAlerts();
const nativeDayQuestAlert=window.alert;
window.alert=value=>{
 const text=String(value??'');
 const successVerbs='saved|updated|added|created|removed|deleted|recorded|completed|transferred|enabled|disabled|restored|imported|exported|copied|shared|sent';
 const isSuccess=new RegExp('^(?:\\s*(?:dayquest\\s+)?(?:success(?:fully)?|'+successVerbs+')\\b)|\\b(?:successfully|success)\\b|\\b(?:has|have|was|were|is|are|been)\\s+(?:successfully\\s+)?(?:'+successVerbs+')\\b','i').test(text);
 const isFailure=/\b(could not|couldn't|cannot|can't|failed|failure|error|unable to|invalid|unavailable|not saved|not updated|not added|not created|not removed|not deleted|no\s+(?:saved|updated|added|created|recorded|completed))\b/i.test(text);
 if(isSuccess&&!isFailure){
  if(pendingSaveAction){pendingSaveAction.noticeShown=true;pendingSaveAction=null}
  return showDayQuestSuccess(text);
 }
 return nativeDayQuestAlert(value);
};
function trackSaveUpdateButton(control){
 if(!control||control.closest('[data-quest-advance]'))return;
 const label=String(control.textContent||control.getAttribute('aria-label')||control.getAttribute('title')||control.id||control.name||control.type||'Action').replace(/\s+/g,' ').trim();
 // Ignore navigation, filters, modal openers, and line-add buttons; only track real data actions.
 if(!/\b(save|update|add|create|delete|remove|pay|payment|repay|collect|transfer|record|settle|import|restore|confirm)\b/i.test(label))return;
 if(/\b(add line|add item|add another|add member|add person|add supplier|add type|add category)\b/i.test(label))return;
 if(pendingSaveAction&&Date.now()-pendingSaveAction.time<180&&pendingSaveAction.label===label)return;
 const action={label,time:Date.now(),saved:false,noticeShown:false};
 pendingSaveAction=action;
 setTimeout(()=>{if(pendingSaveAction===action&&Date.now()-action.time>15000)pendingSaveAction=null},16000);
}
document.addEventListener('click',event=>trackSaveUpdateButton(event.target.closest('button,input[type="submit"],input[type="button"]')),true);
document.addEventListener('submit',event=>trackSaveUpdateButton(event.submitter||document.activeElement),true);
document.addEventListener('invalid',()=>{if(pendingSaveAction)pendingSaveAction=null},true);
updatePageBalanceTitle('home');
setupDQDateDisplays();
const reportToday=today();$('productReportFromDate').value=reportToday.slice(0,7)+'-01';$('productReportToDate').value=reportToday;fillChoices();loadProfileForm();calcTotal();$('dueFields').hidden=true;$('duePaidFromField').hidden=true;$('incomeDueFields').hidden=true;$('salesMemoWrap').hidden=true;resetSalesMemoForm();$('expenseDueActionForm').hidden=true;$('incomeCollectForm').hidden=true;$('incomeTotalPreview').textContent=money(0);

/* Remove the redundant Production page intro while keeping the main page title and form. */
(function removeProductionIntro(){
 const hideIntro=()=>{
  const nodes=[...document.querySelectorAll('body *')];
  const matches=nodes.filter(el=>{
   if(el===document.body||el.children.length===0)return false;
   const text=String(el.innerText||'').replace(/\\s+/g,' ').trim();
   return /Use inventory materials to create a finished product/i.test(text)&&/\\b0 batches\\b/i.test(text)&&/\\bProduction\\b/i.test(text);
  });
  matches.forEach(el=>{
   if(matches.some(other=>other!==el&&el.contains(other)))return;
   el.hidden=true;
   el.setAttribute('aria-hidden','true');
  });
 };
 hideIntro();
 const observer=new MutationObserver(hideIntro);
 if(document.body)observer.observe(document.body,{childList:true,subtree:true,characterData:true});
})();


/* DayQuest fix: restore saved opening loans and make Overview account tiles navigate explicitly. */
// Opening loans are stored in the profile and mirrored into the loan register.
// Rebuild that derived register on every launch so saved starting balances are included.
if(typeof syncOpeningLoansToRegister==='function'){
 syncOpeningLoansToRegister(db.profile?.openingLoans||[]);
 render();
}
// A single explicit route is used for both Accounts Summary cards and the Accounts submenu.
// The account report pane and its matching submenu are re-applied after normal tab navigation
// so the Reports panel can never fall back to the default Members Report by accident.
function openAccountReportPage(destination,{addBrowserHistory=true,skipHistory=false}={}){
 if(destination==='loans'){
  setTab('loans',{skipHistory});
  updateBackButton();
  return;
 }
 if(!['creditors','debitors'].includes(destination))return;
 const currentPage=document.querySelector('.panel.active')?.id||'home';
 if(addBrowserHistory){
  try{
   const currentState=history.state&&typeof history.state==='object'?history.state:{};
   history.pushState({...currentState,dayquestAccountReport:destination},'',window.location.href);
  }catch(error){console.warn('Could not add account navigation history entry:',error)}
 }
 if(['creditors','debitors'].includes(destination)){
  setTab(destination,{skipHistory:skipHistory||currentPage===destination});
  setSideMenuSectionOpen(document.querySelector('[data-menu-section="accounts"]'),true);
  if($('pageContextTitle'))$('pageContextTitle').textContent=destination==='creditors'?'Creditors':'Debtors';
  updateBackButton();return;
 }
 setTab('reports',{reportSection:destination,skipHistory:skipHistory||currentPage==='reports'});
 // Force the final visible page, pane, title and menu state from this one destination.
 activeReportSectionKey=destination;
 const showDueButton=$('showDueAccounts');if(showDueButton)showDueButton.hidden=!['creditors','debitors'].includes(destination);
 document.querySelectorAll('.panel').forEach(panel=>panel.classList.toggle('active',panel.id==='reports'));
 const chosenPane=document.querySelector('[data-report-pane="'+destination+'"]');
 document.querySelectorAll('[data-report-pane]').forEach(pane=>{
  pane.hidden=pane!==chosenPane;
  pane.classList.toggle('report-pane-all',false);
  pane.classList.toggle('report-pane-single',pane===chosenPane);
  const detail=pane.querySelector('.report-detail-disclosure');
  if(detail)detail.open=pane===chosenPane;
 });
 const reportMenuSection=document.querySelector('[data-menu-section="reports"]');
 setSideMenuSectionOpen(reportMenuSection,true);
 const heading=$('pageContextTitle');
 if(heading)heading.textContent=destination==='creditors'?'Creditors':'Debtors';
 updateBackButton();
 if(window.innerWidth<760)closeSidebar();
}
document.addEventListener('click',event=>{
 const card=event.target?.closest?.('#overviewAccountTotalsList [data-account-summary-route]');
 if(!card)return;
 const destination=card.dataset.accountSummaryRoute;
 if(!['creditors','debitors','loans'].includes(destination))return;
 event.preventDefault();
 event.stopPropagation();
 event.stopImmediatePropagation();
 openAccountReportPage(destination);
},true);


/* DayQuest individual-account Family / Clan workspace (phase 1). */
let dqFamilyRows=[];
let dqActiveFamilyId='';
function dqHubMessage(message,isError=false){const el=$('familyHubMessage');if(el){el.textContent=message||'';el.style.color=isError?'#b45353':'#526b91'}}
function dqSafeText(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function dqRpc(name,args){if(!supabaseClient||!cloudUser)throw new Error('Please log in with your personal account first.');const {data,error}=await withCloudRequestTimeout(supabaseClient.rpc(name,args),18000);if(error)throw error;return data}
async function loadFamilyClanHub(){
 if(!cloudUser||!supabaseClient)return;
 const list=$('familyMembershipList'),select=$('familyActiveSelect');
 if(list)list.innerHTML='<small>Loading Families…</small>';
 try{
  const {data,error}=await withCloudRequestTimeout(supabaseClient.from('dayquest_family_members').select('family_id,role,status,dayquest_families(id,name,join_code)').eq('user_id',cloudUser.id).eq('status','active'),15000);
  if(error)throw error;
  dqFamilyRows=(data||[]).map(row=>({id:row.family_id,role:row.role,status:row.status,family:Array.isArray(row.dayquest_families)?row.dayquest_families[0]:row.dayquest_families})).filter(row=>row.family?.id);
  if(!dqActiveFamilyId||!dqFamilyRows.some(row=>row.id===dqActiveFamilyId))dqActiveFamilyId=dqFamilyRows[0]?.id||'';
  if(select){select.innerHTML=dqFamilyRows.length?dqFamilyRows.map(row=>'<option value="'+dqSafeText(row.id)+'">'+dqSafeText(row.family.name)+'</option>').join(''):'<option value="">No Family yet — create one above</option>';select.value=dqActiveFamilyId}
  if(!dqFamilyRows.length&&$('familyCreateName')&&!$('familyCreateName').value)$('familyCreateName').value=String(db.profile?.familyName||'').trim();
  if(list)list.innerHTML=dqFamilyRows.length?dqFamilyRows.map(row=>'<div class="family-result-row"><span><strong>'+dqSafeText(row.family.name)+'</strong><small>'+dqSafeText(row.role||'Member')+' · '+(row.id===dqActiveFamilyId?'Active':'Member')+'</small></span><button type="button" class="secondary" data-family-activate="'+dqSafeText(row.id)+'">'+(row.id===dqActiveFamilyId?'Active':'Switch')+'</button></div>').join(''):'<small>No Family membership found. Create your first Family to begin.</small>';
  await loadMyClans();
 }catch(error){if(list)list.innerHTML='<small>Could not load Family memberships.</small>';dqHubMessage(error.message||'Could not load Family information.',true)}
}
async function loadMyClans(){
 const target=$('clanMembershipList');if(!target||!dqActiveFamilyId){if(target)target.innerHTML='<small>Select or create a Family first.</small>';return}
 try{
  const {data,error}=await withCloudRequestTimeout(supabaseClient.from('dayquest_clan_families').select('clan_id,status,dayquest_clans(id,name)').eq('family_id',dqActiveFamilyId).eq('status','active'),12000);
  if(error)throw error;
  const rows=(data||[]).map(row=>({status:row.status,clan:Array.isArray(row.dayquest_clans)?row.dayquest_clans[0]:row.dayquest_clans})).filter(row=>row.clan);
  target.innerHTML=rows.length?rows.map(row=>'<div class="family-result-row"><span><strong>'+dqSafeText(row.clan.name)+'</strong><small>Connected Clan</small></span><span>✓</span></div>').join(''):'<small>This Family is not connected to a Clan yet.</small>';
 }catch(error){target.innerHTML='<small>Clan connections are not available right now.</small>'}
}
$('familyCreateForm')?.addEventListener('submit',async event=>{event.preventDefault();const name=$('familyCreateName').value.trim();if(!name)return;const button=event.currentTarget.querySelector('button');button.disabled=true;try{await dqRpc('dayquest_create_family',{p_name:name});$('familyCreateName').value='';dqHubMessage('Family created.');await loadFamilyClanHub()}catch(error){dqHubMessage(error.message||'Could not create Family.',true)}finally{button.disabled=false}});
$('familyActiveSelect')?.addEventListener('change',async event=>{dqActiveFamilyId=event.target.value;await loadMyClans()});
$('familyMembershipList')?.addEventListener('click',async event=>{const button=event.target.closest('[data-family-activate]');if(!button)return;dqActiveFamilyId=button.dataset.familyActivate;$('familyActiveSelect').value=dqActiveFamilyId;await loadFamilyClanHub()});
$('familySearchForm')?.addEventListener('submit',async event=>{event.preventDefault();const query=$('familySearchInput').value.trim(),target=$('familySearchResults');target.innerHTML='<small>Searching…</small>';try{const rows=await dqRpc('dayquest_search_families',{p_query:query});target.innerHTML=(rows||[]).length?rows.map(row=>'<div class="family-result-row"><span><strong>'+dqSafeText(row.family_name)+'</strong><small>Family · request approval to join</small></span><button type="button" class="secondary" data-family-request="'+dqSafeText(row.family_id)+'">Request</button></div>').join(''):'<small>No matching Family found.</small>'}catch(error){target.innerHTML='<small>Search unavailable. Try again.</small>';dqHubMessage(error.message||'Family search failed.',true)}});
$('familySearchResults')?.addEventListener('click',async event=>{const button=event.target.closest('[data-family-request]');if(!button)return;button.disabled=true;try{await dqRpc('dayquest_request_family_join',{p_family_id:button.dataset.familyRequest});button.textContent='Requested';dqHubMessage('Join request sent. A Family Owner or Admin must approve it.')}catch(error){button.disabled=false;dqHubMessage(error.message||'Could not send join request.',true)}});
$('clanCreateForm')?.addEventListener('submit',async event=>{event.preventDefault();if(!dqActiveFamilyId){dqHubMessage('Create or select a Family first.',true);return}const name=$('clanCreateName').value.trim(),button=event.currentTarget.querySelector('button');if(!name)return;button.disabled=true;try{await dqRpc('dayquest_create_clan',{p_name:name,p_family_id:dqActiveFamilyId});$('clanCreateName').value='';dqHubMessage('Clan created and connected to the active Family.');await loadMyClans()}catch(error){dqHubMessage(error.message||'Could not create Clan.',true)}finally{button.disabled=false}});
$('clanSearchForm')?.addEventListener('submit',async event=>{event.preventDefault();const query=$('clanSearchInput').value.trim(),target=$('clanSearchResults');if(!dqActiveFamilyId){dqHubMessage('Create or select a Family first.',true);return}target.innerHTML='<small>Searching…</small>';try{const rows=await dqRpc('dayquest_search_clans',{p_query:query});target.innerHTML=(rows||[]).length?rows.map(row=>'<div class="family-result-row"><span><strong>'+dqSafeText(row.clan_name)+'</strong><small>Clan · request approval to connect this Family</small></span><button type="button" class="secondary" data-clan-request="'+dqSafeText(row.clan_id)+'">Request</button></div>').join(''):'<small>No matching Clan found.</small>'}catch(error){target.innerHTML='<small>Search unavailable. Try again.</small>';dqHubMessage(error.message||'Clan search failed.',true)}});
$('clanSearchResults')?.addEventListener('click',async event=>{const button=event.target.closest('[data-clan-request]');if(!button)return;button.disabled=true;try{await dqRpc('dayquest_request_clan_join',{p_clan_id:button.dataset.clanRequest,p_family_id:dqActiveFamilyId});button.textContent='Requested';dqHubMessage('Clan connection request sent for approval.')}catch(error){button.disabled=false;dqHubMessage(error.message||'Could not request Clan connection.',true)}});
const dqOriginalStartAppSession=startAppSession;
startAppSession=function(user,options){dqOriginalStartAppSession(user,options);loadFamilyClanHub().catch(()=>{});};

// Start authentication before the dashboard render. If a page renderer throws,
// the login screen and cloud client remain usable instead of silently blocking sign-in.
initAuth().catch(error=>{
 console.error('DayQuest authentication startup failed:',error);
 showAuthView('login','DayQuest could not start its cloud connection. Please reload and try again.');
});
try{render()}catch(error){
 console.error('DayQuest initial page render failed:',error);
}
