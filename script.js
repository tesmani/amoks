/* Set the merchant phone in international format, e.g. 2348012345678 */
const MERCHANT_PHONE = "2347035497359"; // your number


document.addEventListener("DOMContentLoaded", () => {

  /* NAV DROPDOWN */
  const dropBtn = document.querySelector(".drop-btn");
  const dropPanel = document.querySelector(".drop-panel");
  if (dropBtn && dropPanel) {
    dropBtn.addEventListener("click", () => {
      const open = dropPanel.style.display === "flex";
      dropPanel.style.display = open ? "none" : "flex";
      dropPanel.setAttribute("aria-hidden", open ? "true" : "false");
      dropBtn.setAttribute("aria-expanded", String(!open));
    });
    document.addEventListener("click", (e) => {
      if (!dropPanel.contains(e.target) && !dropBtn.contains(e.target)) {
        dropPanel.style.display = "none";
        dropPanel.setAttribute("aria-hidden", "true");
        dropBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* SELECT JUMP (top menuSelect) */
  const menuSelect = document.getElementById("menuSelect");
  if (menuSelect) {
    menuSelect.addEventListener("change", (e) => {
      const id = e.target.value;
      document.getElementById(id).scrollIntoView({behavior:"smooth"});
    });
  }

  /* ORDER FLOW: open modal when clicking Order; WhatsApp from buttons */
  const orderBtns = document.querySelectorAll(".order-btn");
  const waBtns = document.querySelectorAll(".wa-btn");
  const modal = document.getElementById("orderModal");
  const closeModal = document.getElementById("closeModal") || document.querySelector(".modal-close");
  const orderItemName = document.getElementById("orderItemName");
  const orderQty = document.getElementById("orderQty");
  const orderNote = document.getElementById("orderNote");
  const modalWhatsApp = document.getElementById("modalWhatsApp");
  let activeItem = null;

  function findProductCard(el){
    return el.closest(".product-card") || el.closest(".item");
  }
  function readDataFromCard(card){
    if(!card) return null;
    return {
      name: card.dataset.name || card.getAttribute("data-name"),
      code: card.dataset.code || card.getAttribute("data-code"),
      price: card.dataset.price || card.getAttribute("data-price")
    };
  }

  orderBtns.forEach(btn => btn.addEventListener("click", (e) => {
    const card = findProductCard(e.currentTarget);
    activeItem = readDataFromCard(card);
    if (!activeItem) return;
    orderItemName.innerHTML = `<strong>Item:</strong> ${sanitize(activeItem.name)} (${activeItem.code}) — ₦${activeItem.price}`;
    orderQty.value = 1;
    orderNote.value = "";
    showModal();
  }));

  waBtns.forEach(btn => btn.addEventListener("click", (e) => {
    const card = findProductCard(e.currentTarget);
    const item = readDataFromCard(card);
    if (!item) return;
    openWhatsApp(buildWhatsappMessage(item,1,""));
  }));

  if(modalWhatsApp){
    modalWhatsApp.addEventListener("click", () => {
      if (!activeItem) return;
      const q = Math.max(1, parseInt(orderQty.value) || 1);
      const note = orderNote.value || "";
      openWhatsApp(buildWhatsappMessage(activeItem, q, note));
    });
  }

  if(closeModal){
    closeModal.addEventListener("click", () => modal.setAttribute("aria-hidden","true"));
  }
  window.addEventListener("keydown", (e) => { if(e.key==="Escape") modal.setAttribute("aria-hidden","true"); });

  function showModal(){ modal.setAttribute("aria-hidden","false"); }

  /* CONTACT FORM -> WhatsApp prefill */
  const contactForm = document.getElementById("contactForm");
  const contactWa = document.getElementById("contactWa");
  if(contactForm){
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(contactForm);
      const name = data.get("name") || "Customer";
      const phone = data.get("phone") || "";
      const email = data.get("email") || "";
      const message = data.get("message") || "";
      const msg = `Hello! I want to contact you.%0AName: ${encodeURIComponent(name)}%0APhone: ${encodeURIComponent(phone)}%0AEmail: ${encodeURIComponent(email)}%0AMessage: ${encodeURIComponent(message)}`;
      openWhatsApp(msg);
    });
  }
  if(contactWa){
    contactWa.addEventListener("click", (e) => {
      e.preventDefault();
      openWhatsApp(encodeURIComponent("Hello! I'd like to order. Please send menu and prices."));
    });
  }

  /* top WhatsApp button */
  const whatsappTop = document.getElementById("whatsappTop");
  if(whatsappTop){
    whatsappTop.addEventListener("click", (e) => {
      e.preventDefault();
      openWhatsApp(encodeURIComponent("Hi! I want to order. Please send today's menu and specials."));
    });
  }

  /* build whatsapp message */
  function buildWhatsappMessage(item, qty=1, note=""){
    const name = encodeURIComponent(item.name);
    const code = encodeURIComponent(item.code);
    const quantity = encodeURIComponent(qty);
    const price = encodeURIComponent(item.price);
    const noteEnc = note ? encodeURIComponent(note) : "";
    const message = `Hi! I want to order *${name}* (Code: ${code})%0AQty: ${quantity}%0APrice per unit: ₦${price}%0A${note ? "Note: " + noteEnc + "%0A" : ""}Please confirm availability and delivery.`;
    return message;
  }
  function openWhatsApp(encodedMessage){
    if (!MERCHANT_PHONE || MERCHANT_PHONE.includes("234 703 549 7359")) {
      alert("Please set MERCHANT_PHONE in script.js.");
      return;
    }
    const url = `https://wa.me/${MERCHANT_PHONE}?text=${encodedMessage}`;
    window.open(url, "_blank");
  }

  function sanitize(str){ return String(str).replace(/[&<>"']/g, (m)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }

  /* small hover parallax on rep svgs */
  document.querySelectorAll(".rep-3d").forEach(rep => {
    rep.addEventListener("mousemove", (e) => {
      const rect = rep.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const svg = rep.querySelector(".rep-svg");
      if(svg) svg.style.transform = `rotateY(${x*12}deg) rotateX(${y*-8}deg) translateZ(6px)`;
    });
    rep.addEventListener("mouseleave", () => {
      const svg = rep.querySelector(".rep-svg");
      if(svg) svg.style.transform = '';
    });
  });

  /* Reviews carousel basic */
  const carousel = document.querySelector(".reviews-carousel");
  if(carousel){
    const items = Array.from(carousel.children);
    let idx = 0;
    const prevBtn = document.querySelector(".carousel-btn.prev");
    const nextBtn = document.querySelector(".carousel-btn.next");
    function showIndex(i){
      idx = (i + items.length) % items.length;
      const offset = items.slice(0, idx).reduce((w,el) => w + el.getBoundingClientRect().width + parseInt(getComputedStyle(el).marginRight || 0), 0);
      carousel.scrollTo({left: offset, behavior: "smooth"});
    }
    if(prevBtn) prevBtn.addEventListener("click", ()=> showIndex(idx-1));
    if(nextBtn) nextBtn.addEventListener("click", ()=> showIndex(idx+1));
    // auto-advance
    setInterval(()=> showIndex(idx+1), 6000);
  }

});

// make images fade in when loaded and mark broken ones
document.querySelectorAll('.rep-img').forEach(img => {
  // if already cached and complete
  if (img.complete && img.naturalWidth !== 0) {
    img.classList.add('loaded');
  } else if (img.complete && img.naturalWidth === 0) {
    // broken
    img.closest('.rep-3d').classList.add('rep-3d--broken');
  }

  img.addEventListener('load', () => {
    img.classList.add('loaded');
    img.closest('.rep-3d')?.classList.remove('rep-3d--broken');
  });

  img.addEventListener('error', () => {
    img.classList.remove('loaded');
    const container = img.closest('.rep-3d');
    if (container) {
      container.classList.add('rep-3d--broken');
      // optional: remove broken img so placeholder shows
      img.style.display = 'none';
    }
  });
});
