const SUPABASE_URL = "https://tmvrhpihduottvhmrlfd.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_vzFCFJwtwyfwhR_SZ7hg-Q_rLnLPYbn";
const CART_KEY = "lumeo_quote_v1";
const starterProducts = [
 {id:"s1",name:"Site vitrine essentiel",price:490,category:"Sites web",description:"Un site responsive de 1 à 3 pages pour présenter votre activité et faciliter la prise de contact.",image:""},
 {id:"s2",name:"Site vitrine sur mesure",price:890,category:"Sites web",description:"Un site personnalisé jusqu'à 6 pages, conçu autour de votre identité et de vos objectifs.",image:""},
 {id:"s3",name:"Boutique en ligne",price:1290,category:"Sites web",description:"Une boutique en ligne pensée pour présenter vos produits et démarrer votre activité e-commerce.",image:""},
 {id:"s4",name:"Identité visuelle",price:190,category:"Identité visuelle",description:"Une base visuelle cohérente pour donner un style reconnaissable à votre marque.",image:""},
 {id:"s5",name:"Accompagnement web",price:120,category:"Accompagnement",description:"Une session de conseil pour clarifier vos besoins et définir les prochaines étapes de votre présence en ligne.",image:""}
];
let products = starterProducts;
let cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
let activeFilter = "Tous";
let searchQuery = "";
const supabaseClient = window.supabase && window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const euro = n => new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(n);

async function loadProducts(){
 if(!supabaseClient) return;
 const {data,error}=await supabaseClient.from("services").select("*").order("name",{ascending:true});
 if(error){
  console.error("Impossible de charger les services Supabase :", error);
  return;
 }
 if(data) products=data;
 renderProducts();
 renderAdmin();
}
function saveCart(){localStorage.setItem(CART_KEY,JSON.stringify(cart));}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function escapeAttr(s=""){return escapeHtml(s);}

function renderProducts(){
 const grid=document.getElementById("productGrid");
 const query=searchQuery.trim().toLocaleLowerCase("fr");
 const shown=products.filter(p=>{
  const matchesFilter=activeFilter==="Tous"||p.category===activeFilter;
  const searchable=[p.name,p.description,p.category].filter(Boolean).join(" ").toLocaleLowerCase("fr");
  return matchesFilter&&(!query||searchable.includes(query));
 });
 grid.innerHTML=shown.map(p=>`<article class="product-card"><button class="product-image product-image-button" type="button" data-view="${escapeAttr(p.id)}" aria-label="Voir ${escapeAttr(p.name)} en détail">${p.image?`<img src="${escapeAttr(p.image)}" alt="${escapeAttr(p.name)}" onerror="this.remove()">`:`<div class="image-placeholder">LUMÉO</div>`}<span class="zoom-hint">Voir le service ↗</span></button><div class="product-info"><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||"Service LUMÉO")}</p><span class="product-price">À partir de ${euro(p.price)}</span><button class="add-button" data-add="${escapeAttr(p.id)}" aria-label="Sélectionner ${escapeAttr(p.name)}">Choisir +</button></div></article>`).join("");
 const emptyNote=document.getElementById("emptyNote");
 emptyNote.hidden=shown.length>0;
 emptyNote.textContent=query?`Aucun service ne correspond à « ${searchQuery.trim()} ».`:"Aucun service dans cette catégorie pour le moment.";
 document.getElementById("searchStatus").textContent=query?`${shown.length} service${shown.length>1?"s":""} trouvé${shown.length>1?"s":""}`:"";
 grid.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>addToCart(b.dataset.add)));
 grid.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>openProductDetails(b.dataset.view)));
}

const productModal=document.getElementById("productModal");
function openProductDetails(id){
 const p=products.find(x=>x.id===id); if(!p)return;
 const media=document.getElementById("productModalMedia");
 media.innerHTML=p.image?`<img src="${escapeAttr(p.image)}" alt="${escapeAttr(p.name)}" onerror="this.outerHTML='<div class=\'image-placeholder\'>Photo indisponible</div>'">`:`<div class="image-placeholder">LUMÉO</div>`;
 document.getElementById("productModalName").textContent=p.name;
 document.getElementById("productModalDescription").textContent=p.description||"Sélection LUMÉO";
 document.getElementById("productModalPrice").textContent=`À partir de ${euro(p.price)}`;
 document.getElementById("productModalAdd").onclick=()=>{productModal.hidden=true;addToCart(id);};
 productModal.hidden=false;
}
document.getElementById("productModalClose").onclick=()=>productModal.hidden=true;
productModal.addEventListener("click",e=>{if(e.target===productModal)productModal.hidden=true;});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!productModal.hidden)productModal.hidden=true;});

function renderCart(){
 document.getElementById("cartCount").textContent=cart.reduce((s,x)=>s+x.qty,0);
 document.getElementById("cartTotal").textContent=euro(cart.reduce((s,x)=>s+x.price*x.qty,0));
 document.getElementById("cartItems").innerHTML=cart.length?cart.map(x=>`<div class="cart-row"><div><strong>${escapeHtml(x.name)}</strong><small>Quantité : ${x.qty} · dès ${euro(x.price)}</small></div><button class="remove" data-remove="${escapeAttr(x.id)}">Retirer</button></div>`).join(""):"<p class='muted'>Aucun service sélectionné pour le moment.</p>";
 document.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{cart=cart.filter(x=>x.id!==b.dataset.remove);saveCart();renderCart();}));
}
function addToCart(id){const p=products.find(x=>x.id===id);if(!p)return;const found=cart.find(x=>x.id===id);found?found.qty++:cart.push({...p,qty:1});saveCart();renderCart();document.getElementById("cartOverlay").hidden=false;}

document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");activeFilter=b.dataset.filter;renderProducts();}));
const searchInput=document.getElementById("productSearch");
const clearSearch=document.getElementById("clearSearch");
searchInput.addEventListener("input",()=>{searchQuery=searchInput.value;clearSearch.hidden=!searchQuery;renderProducts();});
clearSearch.addEventListener("click",()=>{searchInput.value="";searchQuery="";clearSearch.hidden=true;renderProducts();searchInput.focus();});
document.getElementById("cartOpen").onclick=()=>document.getElementById("cartOverlay").hidden=false;
document.getElementById("cartClose").onclick=()=>document.getElementById("cartOverlay").hidden=true;
document.getElementById("cartOverlay").addEventListener("click",e=>{if(e.target.id==="cartOverlay")e.currentTarget.hidden=true;});
document.getElementById("checkoutBtn").onclick=()=>{
 if(!cart.length){document.getElementById("checkoutMessage").textContent="Sélectionnez au moins un service pour préparer votre demande.";return;}
 const lines=cart.map(x=>`- ${x.name} (quantité : ${x.qty}) — à partir de ${euro(x.price*x.qty)}`);
 const total=euro(cart.reduce((sum,x)=>sum+x.price*x.qty,0));
 const subject=encodeURIComponent("Demande de devis LUMÉO");
 const body=encodeURIComponent(`Bonjour LUMÉO,\n\nJe souhaite échanger au sujet de cette sélection :\n${lines.join("\n")}\n\nEstimation de départ : ${total}\n\nVoici quelques détails sur mon projet :\n`);
 window.location.href=`https://mail.google.com/mail/?view=cm&fs=1&to=lumeo.contacts.fr@gmail.com&su=${subject}&body=${body}`;
};

const adminModal=document.getElementById("adminModal");
document.getElementById("adminOpen").onclick=()=>adminModal.hidden=false;
document.getElementById("adminClose").onclick=()=>adminModal.hidden=true;
adminModal.addEventListener("click",e=>{if(e.target===adminModal)adminModal.hidden=true;});

async function showAdminSession(){
 if(!supabaseClient)return;
 const {data:{session}}=await supabaseClient.auth.getSession();
 if(session){
  document.getElementById("adminLogin").hidden=true;
  document.getElementById("adminPanel").hidden=false;
  renderAdmin();
 }
}
document.getElementById("loginBtn").onclick=async()=>{
 if(!supabaseClient){alert("Supabase n'est pas chargé.");return;}
 const email=document.getElementById("adminEmail").value.trim();
 const password=document.getElementById("adminPassword").value;
 const {error}=await supabaseClient.auth.signInWithPassword({email,password});
 if(error){alert("Connexion refusée : "+error.message);return;}
 document.getElementById("adminLogin").hidden=true;
 document.getElementById("adminPanel").hidden=false;
 document.getElementById("adminPassword").value="";
 await loadProducts();
};
document.getElementById("logoutBtn").onclick=async()=>{
 if(supabaseClient)await supabaseClient.auth.signOut();
 document.getElementById("adminPanel").hidden=true;
 document.getElementById("adminLogin").hidden=false;
};
function renderAdmin(){
 document.getElementById("adminProducts").innerHTML=products.map(p=>`<div class="admin-product-row"><span>${escapeHtml(p.name)} — dès ${euro(p.price)}</span><button data-delete="${escapeAttr(p.id)}">Supprimer</button></div>`).join("")||"<p class='muted'>Aucun service.</p>";
 document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{
  if(!supabaseClient)return;
  const {error}=await supabaseClient.from("services").delete().eq("id",b.dataset.delete);
  if(error){alert("Suppression impossible : "+error.message);return;}
  await loadProducts();
 });
}
document.getElementById("productForm").addEventListener("submit",async e=>{
 e.preventDefault();
 if(!supabaseClient)return;
 const f=new FormData(e.currentTarget);
 const service={
  id:"p"+Date.now(),
  name:f.get("name").trim(),
  price:Number(f.get("price")),
  category:f.get("category"),
  image:f.get("image").trim(),
  description:f.get("description").trim()
 };
 const {error}=await supabaseClient.from("services").insert(service);
 if(error){alert("Ajout impossible : "+error.message);return;}
 await loadProducts();
 e.currentTarget.reset();
});
document.getElementById("year").textContent=new Date().getFullYear();
renderProducts();
renderCart();
showAdminSession();
loadProducts();
