const PHONE = '919252610222';
const PACKS = {
  '250g': { label: '250 g', price: 90 },
  '500g': { label: '500 g', price: 180 },
  '1kg': { label: '1 kg', price: 360 },
  '5kg': { label: '5 kg', price: 1700 }
};
const basket = { '250g': 0, '500g': 0, '1kg': 0, '5kg': 0 };
const count = document.querySelector('.cart-count');
const toast = document.querySelector('.toast');
let toastTimer;
const formatRupees = value => `₹${value.toLocaleString('en-IN')}`;
const basketQuantity = () => Object.values(basket).reduce((sum, quantity) => sum + quantity, 0);
const basketTotal = () => Object.entries(basket).reduce((sum, [id, quantity]) => sum + quantity * PACKS[id].price, 0);

function renderBasket() {
  const quantity = basketQuantity();
  const total = basketTotal();
  count.textContent = quantity;
  document.querySelector('.bag-button').setAttribute('aria-label', `Basket, ${quantity} pack${quantity === 1 ? '' : 's'}, subtotal ${formatRupees(total)}`);
  document.querySelector('#basket-subtotal').textContent = formatRupees(total);
  document.querySelector('#basket-lines').textContent = quantity
    ? Object.entries(basket).filter(([, amount]) => amount > 0).map(([id, amount]) => `${amount} × ${PACKS[id].label}`).join(' · ')
    : 'Choose a pack to begin.';
  Object.entries(basket).forEach(([id, amount]) => {
    const output = document.querySelector(`[data-pack-count="${id}"]`);
    output.textContent = amount;
    output.parentElement.querySelector('[data-step="-1"]').disabled = amount === 0;
  });
  const list = document.querySelector('#basket-items');
  list.replaceChildren();
  const selected = Object.entries(basket).filter(([, amount]) => amount > 0);
  if (!selected.length) {
    const empty = document.createElement('p');
    empty.className = 'basket-empty';
    empty.textContent = 'Your basket is waiting for some chai.';
    list.append(empty);
  } else {
    selected.forEach(([id, amount]) => {
      const pack = PACKS[id];
      const row = document.createElement('div');
      row.className = 'basket-item';
      const details = document.createElement('div');
      details.className = 'basket-item-details';
      const name = document.createElement('strong');
      name.textContent = `${pack.label} Sangopang Santari Chai`;
      const unit = document.createElement('span');
      unit.textContent = `${formatRupees(pack.price)} per pack`;
      details.append(name, unit);
      const controls = document.createElement('div');
      controls.className = 'basket-item-controls';
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.textContent = '−';
      minus.setAttribute('aria-label', `Remove one ${pack.label} pack`);
      minus.dataset.basketPack = id;
      minus.dataset.basketStep = '-1';
      const amountText = document.createElement('span');
      amountText.textContent = amount;
      amountText.setAttribute('aria-label', `Quantity ${amount}`);
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.textContent = '+';
      plus.setAttribute('aria-label', `Add one ${pack.label} pack`);
      plus.dataset.basketPack = id;
      plus.dataset.basketStep = '1';
      controls.append(minus, amountText, plus);
      const lineTotal = document.createElement('strong');
      lineTotal.className = 'basket-line-total';
      lineTotal.textContent = formatRupees(amount * pack.price);
      row.append(details, controls, lineTotal);
      list.append(row);
    });
  }
  document.querySelector('#basket-total').textContent = formatRupees(total);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2700);
}

document.querySelectorAll('.pack-stepper button').forEach(button => button.addEventListener('click', () => {
  const id = button.dataset.pack;
  const next = Math.max(0, Math.min(20, basket[id] + Number(button.dataset.step)));
  basket[id] = next;
  renderBasket();
  if (Number(button.dataset.step) > 0) showToast(`${PACKS[id].label} pack added · subtotal ${formatRupees(basketTotal())}`);
}));

function openWhatsAppOrder() {
  if (!basketQuantity()) {
    showToast('Choose a tea pack to start your order.');
    document.querySelector('#our-tea').scrollIntoView({ behavior: 'smooth' });
    return;
  }
  const lines = Object.entries(basket).filter(([, quantity]) => quantity > 0)
    .map(([id, quantity]) => `• ${quantity} × ${PACKS[id].label} at ${formatRupees(PACKS[id].price)} each = ${formatRupees(quantity * PACKS[id].price)}`);
  const profileLine = customerProfile ? `\nCustomer: ${customerProfile.name}\nPhone: ${customerProfile.phone}` : '';
  const order = `Hello Jugal! I'd like to order Jugal Sangopang Santari Chai:\n${lines.join('\n')}\nTea subtotal: ${formatRupees(basketTotal())}${profileLine}\nPlease confirm delivery availability, charges and payment details.`;
  window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(order)}`, '_blank', 'noopener');
}
document.querySelector('.order-button').addEventListener('click', openWhatsAppOrder);
document.querySelector('.basket-order').addEventListener('click', openWhatsAppOrder);
document.querySelector('#basket-items').addEventListener('click', event => {
  const button = event.target.closest('[data-basket-pack]');
  if (!button) return;
  const id = button.dataset.basketPack;
  basket[id] = Math.max(0, Math.min(20, basket[id] + Number(button.dataset.basketStep)));
  renderBasket();
});

document.querySelector('.bag-button').addEventListener('click', event => {
  event.preventDefault();
  document.querySelector('.basket-dialog').showModal();
});
document.querySelector('.basket-close').addEventListener('click', () => document.querySelector('.basket-dialog').close());
document.querySelector('.basket-continue').addEventListener('click', () => document.querySelector('.basket-dialog').close());
document.querySelector('.basket-dialog').addEventListener('click', event => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});

renderBasket();

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
menuButton.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  nav.classList.toggle('open', !expanded);
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));
nav.querySelectorAll('.guide-open').forEach(button => button.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

const buddyPanel = document.querySelector('.buddy-panel');
const buddyLauncher = document.querySelector('.buddy-launcher');
function setBuddy(open) {
  buddyPanel.classList.toggle('open', open);
  buddyPanel.setAttribute('aria-hidden', String(!open));
  buddyLauncher.setAttribute('aria-expanded', String(open));
  if (open) buddyPanel.querySelector('input').focus();
}
buddyLauncher.addEventListener('click', () => setBuddy(!buddyPanel.classList.contains('open')));
document.querySelector('.buddy-close').addEventListener('click', () => setBuddy(false));

function buddyAnswer(question) {
  const q = question.toLowerCase().replace(/[’']/g, '');
  const has = (...words) => words.some(word => q.includes(word));
  if (has('hello', 'hi ', 'hey', 'namaste')) {
    return 'Hi! I can help with pack sizes, prices, delivery, ordering and brewing. What would you like to know?';
  }
  if (has('5 kg', '5kg', 'bulk', 'save', 'saving', 'value')) {
    return 'The 5 kg value pack is ₹1,700, which works out to ₹340 per kg. That is ₹100 less than five 1 kg packs.';
  }
  if (has('price', 'cost', 'rate', 'how much', 'pack size', 'sizes', '250 g', '250g', '500 g', '500g', '1 kg', '1kg', '5 kg', '5kg')) {
    return 'Here are the pack prices: 250 g — ₹90; 500 g — ₹180; 1 kg — ₹360; 5 kg — ₹1,700. The 5 kg pack is the value pack.';
  }
  if (has('deliver', 'shipping', 'ship', 'where', 'area', 'pin code', 'pincode', 'city', 'nagaur', 'rajasthan', 'delhi', 'mumbai', 'jaipur', 'panipat', 'state')) {
    return 'JUGAL is from Nagaur, Rajasthan. Delivery is available across Rajasthan and many Indian states, including Delhi, Mumbai, Jaipur and Panipat. Please call or WhatsApp +91 92526 10222 with your pin code to confirm availability and charges.';
  }
  if (has('order', 'buy', 'basket', 'purchase', 'checkout')) {
    return 'Choose any Sangopang Santari Chai pack and tap + to add it. You can mix sizes and edit quantities in Your basket. “Order on WhatsApp” prepares your pack list and tea subtotal. Send the message to Jugal, then confirm delivery availability, charges and payment details directly. This site does not take online payment.';
  }
  if (has('brew', 'make tea', 'make chai', 'cup', 'boil', 'milk', 'sugar')) {
    return 'For a starting recipe, boil about ¾ cup water for one cup. Add 1 teaspoon of JUGAL Sangopang Santari Chai and simmer 2–3 minutes. Add milk and sugar if you like, simmer gently, then strain. Adjust the strength to your taste. ☕';
  }
  if (has('taste', 'quality', 'flavour', 'flavor', 'about the tea', 'sangopang', 'santari', 'special')) {
    return 'Jugal Sangopang Santari Chai is a rich, full-bodied everyday tea with a lovely colour and a taste that pairs well with milk.';
  }
  if (has('ingredient', 'health', 'benefit', 'organic', 'caffeine', 'return', 'refund', 'payment', 'delivery time')) {
    return 'I don’t have confirmed details for that. Please check the packet or ask Jugal directly on +91 92526 10222, and they can help.';
  }
  return 'I can help with JUGAL pack prices, delivery areas, placing an order and brewing tips. For other questions, call or WhatsApp Jugal on +91 92526 10222.';
}
function sendMessage(message) {
  const text = message.trim();
  if (!text) return;
  const messages = document.querySelector('.buddy-messages');
  const userBubble = document.createElement('div');
  userBubble.className = 'chat-bubble user-bubble';
  userBubble.textContent = text;
  messages.append(userBubble);
  const answer = document.createElement('div');
  answer.className = 'chat-bubble bot-bubble';
  answer.textContent = buddyAnswer(text);
  messages.append(answer);
  messages.scrollTop = messages.scrollHeight;
}
document.querySelector('.buddy-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = event.currentTarget.querySelector('input');
  sendMessage(input.value);
  input.value = '';
});
document.querySelectorAll('.quick-questions button').forEach(button => button.addEventListener('click', () => sendMessage(button.dataset.question)));

const guide = document.querySelector('.welcome-guide');
function rememberGuide() {
  try { localStorage.setItem('jugal-guide-seen', 'yes'); } catch { /* Storage can be unavailable in private browsing. */ }
}
function openGuide() {
  if (!guide.open) guide.showModal();
}
document.querySelectorAll('.guide-open').forEach(button => button.addEventListener('click', openGuide));
document.querySelector('.guide-close').addEventListener('click', () => guide.close());
document.querySelector('.guide-done').addEventListener('click', () => guide.close());
guide.addEventListener('close', rememberGuide);
let guideSeen = false;
try { guideSeen = localStorage.getItem('jugal-guide-seen') === 'yes'; } catch { guideSeen = false; }
if (!guideSeen) window.setTimeout(openGuide, 1350);

document.querySelector('#year').textContent = new Date().getFullYear();
let installPrompt = null;
const installButtons = [...document.querySelectorAll('.install-button, .install-launcher')];
const installDialog = document.querySelector('.install-dialog');
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});
async function installJugal() {
  if (!installPrompt) {
    if (!installDialog.open) installDialog.showModal();
    return;
  }
  const promptEvent = installPrompt;
  installPrompt = null;
  await promptEvent.prompt();
  const choice = await promptEvent.userChoice;
  if (choice.outcome === 'accepted') installButtons.forEach(button => { button.hidden = true; });
}
installButtons.forEach(button => button.addEventListener('click', installJugal));
document.querySelector('.install-dialog-close').addEventListener('click', () => installDialog.close());
document.querySelector('.install-dialog-done').addEventListener('click', () => installDialog.close());
window.addEventListener('appinstalled', () => {
  installButtons.forEach(button => { button.hidden = true; });
  showToast('JUGAL is installed on your device.');
});
if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) {
  installButtons.forEach(button => { button.hidden = true; });
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(() => {}));
}

/* Device-local customer profile. No phone verification or server storage. */
const profileDialog = document.querySelector('.profile-dialog');
const profileForm = document.querySelector('.profile-form');
const profileButton = document.querySelector('.profile-open');
const profileRemove = document.querySelector('.profile-remove');
const profileKey = 'jugal-customer-profile-v1';
let customerProfile = null;
try {
  const saved = JSON.parse(localStorage.getItem(profileKey) || 'null');
  if (saved && typeof saved.name === 'string' && typeof saved.phone === 'string') customerProfile = saved;
} catch { /* Storage may be disabled. */ }
function updateProfileUI() {
  profileButton.textContent = customerProfile ? 'My order details' : 'Order details';
  profileRemove.hidden = !customerProfile;
  profileForm.elements.name.value = customerProfile ? customerProfile.name : '';
  profileForm.elements.phone.value = customerProfile ? customerProfile.phone : '';
  document.querySelector('#profile-title').textContent = customerProfile ? 'My order details' : 'Order details';
}
profileButton.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  updateProfileUI();
  profileDialog.showModal();
});
document.querySelector('.profile-close').addEventListener('click', () => profileDialog.close());
profileForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = profileForm.elements.name.value.trim();
  const phone = profileForm.elements.phone.value.trim();
  const digits = phone.replace(/\D/g, '');
  if (!name) {
    profileForm.elements.name.setCustomValidity('Please enter your name.');
    profileForm.elements.name.reportValidity();
    return;
  }
  if (!/^[+0-9 ()-]+$/.test(phone) || digits.length < 10 || digits.length > 15) {
    profileForm.elements.phone.setCustomValidity('Please enter a valid phone number with 10 to 15 digits.');
    profileForm.elements.phone.reportValidity();
    return;
  }
  customerProfile = { name, phone };
  try { localStorage.setItem(profileKey, JSON.stringify(customerProfile)); } catch { /* Session-only fallback. */ }
  updateProfileUI();
  profileDialog.close();
  showToast('Profile saved for this device.');
});
profileForm.addEventListener('input', event => event.target.setCustomValidity(''));
profileRemove.addEventListener('click', () => {
  customerProfile = null;
  try { localStorage.removeItem(profileKey); } catch { /* Storage may be disabled. */ }
  updateProfileUI();
  profileDialog.close();
  showToast('Profile removed from this device.');
});
updateProfileUI();

