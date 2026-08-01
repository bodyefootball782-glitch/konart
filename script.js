/* ===================================================
   KONART
   SCRIPT.JS
=================================================== */

import { db } from "./firebase.js";

import {
collection,
doc,
getDoc,
addDoc,
onSnapshot,
query,
orderBy
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* ===========================
   ELEMENTS
=========================== */

const galleryGrid=document.getElementById("galleryGrid");
const productsGrid=document.getElementById("productsGrid");

const loader=document.getElementById("loader");

const bgMusic=document.getElementById("bgMusic");

const websiteName=document.getElementById("websiteName");

const heroTitle=document.getElementById("heroTitle");

const heroText=document.getElementById("heroText");

/* ===========================
   DATA
=========================== */

let settings={};

let links={};

let language="en";

let musicVolume=.5;

/* ===========================
   LOADER
=========================== */

window.addEventListener("load",()=>{

setTimeout(()=>{

if(loader){

loader.style.opacity="0";

loader.style.pointerEvents="none";

}

},1000);

});

/* ===========================
   SETTINGS
=========================== */

async function loadSettings(){

try{

const snap=await getDoc(

doc(db,"settings","website")

);

if(!snap.exists()) return;

settings=snap.data();

applySettings();

}catch(err){

console.error(err);

}

}

function applySettings(){

if(settings.websiteName){

document.title=settings.websiteName;

if(websiteName)

websiteName.innerHTML=settings.websiteName;

}

if(settings.heroTitle && heroTitle)

heroTitle.innerHTML=settings.heroTitle;

if(settings.heroText && heroText)

heroText.innerHTML=settings.heroText;

if(settings.background){

document.body.style.backgroundImage=

`url(${settings.background})`;

}

if(settings.music && bgMusic){

bgMusic.src=settings.music;

bgMusic.volume=musicVolume;

bgMusic.play().catch(()=>{});

}

}

/* ===========================
   LINKS
=========================== */

async function loadLinks(){

try{

const snap=await getDoc(

doc(db,"settings","links")

);

if(!snap.exists()) return;

links=snap.data();

Object.keys(links).forEach(key=>{

const btn=document.getElementById(key);

if(btn){

btn.href=links[key];

}

});

}catch(err){

console.error(err);

}

}

/* ===========================
   START
=========================== */

window.addEventListener("DOMContentLoaded",()=>{

loadSettings();

loadLinks();

});
/* ===========================
   GALLERY
=========================== */

let gallery = [];

function renderGallery() {

    if (!galleryGrid) return;

    galleryGrid.innerHTML = "";

    gallery.forEach((item) => {

        const card = document.createElement("div");

        card.className = "gallery-card";

        card.innerHTML = `
            <img src="${item.image}" alt="KONART" loading="lazy">
        `;

        card.onclick = () => {

            openLightbox(item.image);

        };

        galleryGrid.appendChild(card);

    });

}

/* ===========================
   FIREBASE GALLERY
=========================== */

function listenGallery() {

    const q = query(

        collection(db, "gallery"),

        orderBy("time", "desc")

    );

    onSnapshot(q, (snapshot) => {

        gallery = [];

        snapshot.forEach((doc) => {

            gallery.push({

                id: doc.id,

                ...doc.data()

            });

        });

        renderGallery();

        updateGalleryCounter();

    });

}

/* ===========================
   COUNTER
=========================== */

function updateGalleryCounter() {

    const counter = document.getElementById("galleryCounter");

    if (!counter) return;

    counter.innerHTML = `${gallery.length} / 20`;

}

/* ===========================
   LIGHTBOX
=========================== */

function openLightbox(src) {

    const lightbox = document.getElementById("lightbox");

    const image = document.getElementById("lightboxImage");

    if (!lightbox || !image) return;

    image.src = src;

    lightbox.classList.add("active");

}

window.closeLightbox = function () {

    const lightbox = document.getElementById("lightbox");

    if (lightbox) {

        lightbox.classList.remove("active");

    }

};

/* ===========================
   AUTO START
=========================== */

listenGallery();
/* ===========================
   PRODUCTS
=========================== */

let products = [];
let selectedProduct = null;

function listenProducts() {

    const q = query(
        collection(db, "products"),
        orderBy("createdAt", "desc")
    );

    onSnapshot(q, (snapshot) => {

        products = [];

        snapshot.forEach((item) => {

            products.push({
                id: item.id,
                ...item.data()
            });

        });

        renderProducts();

    });

}

function renderProducts() {

    if (!productsGrid) return;

    productsGrid.innerHTML = "";

    products.forEach((product) => {

        const card = document.createElement("div");

        card.className = "product-card";

        card.innerHTML = `

            <img src="${product.image}" loading="lazy">

            <h3>${product.name}</h3>

            <p class="price">${product.price}</p>

            <p class="description">

                ${product.description || ""}

            </p>

            <button class="order-btn">

                ORDER

            </button>

        `;

        card.querySelector(".order-btn").onclick = () => {

            openOrder(product);

        };

        productsGrid.appendChild(card);

    });

}

/* ===========================
   ORDER POPUP
=========================== */

function openOrder(product) {

    selectedProduct = product;

    const popup = document.getElementById("orderPopup");

    const title = document.getElementById("orderProduct");

    if (title) {

        title.innerHTML = product.name;

    }

    if (popup) {

        popup.classList.add("active");

    }

}

window.closeOrder = function () {

    const popup = document.getElementById("orderPopup");

    if (popup) {

        popup.classList.remove("active");

    }

    selectedProduct = null;

};

/* ===========================
   START PRODUCTS
=========================== */

listenProducts();
/* ===========================
   SEND ORDER
=========================== */

window.sendOrder = async function () {

    if (!selectedProduct) {

        alert("Please select a product.");

        return;

    }

    const name = document.getElementById("customerName").value.trim();
    const discord = document.getElementById("customerDiscord").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const notes = document.getElementById("customerNotes").value.trim();

    if (name === "") {

        alert("Please enter your name.");

        return;

    }

    try {

        await addDoc(collection(db, "orders"), {

            product: selectedProduct.name,
            productId: selectedProduct.id,

            name: name,
            discord: discord,
            phone: phone,
            notes: notes,

            createdAt: Date.now()

        });

        document.getElementById("customerName").value = "";
        document.getElementById("customerDiscord").value = "";
        document.getElementById("customerPhone").value = "";
        document.getElementById("customerNotes").value = "";

        closeOrder();

        alert("Order sent successfully.");

    } catch (err) {

        console.error(err);

        alert("Failed to send order.");

    }

};

/* ===========================
   POPUP EVENTS
=========================== */

const popup = document.getElementById("orderPopup");

if (popup) {

    popup.addEventListener("click", (e) => {

        if (e.target === popup) {

            closeOrder();

        }

    });

}

/* ===========================
   ESC KEY
=========================== */

document.addEventListener("keydown", (e) => {

    if (e.key === "Escape") {

        closeOrder();
        closeLightbox();

    }

});
/* ===========================
   LANGUAGE
=========================== */

let currentLanguage = localStorage.getItem("language") || "en";

function applyLanguage() {

document.documentElement.lang = currentLanguage;

document.documentElement.dir =
currentLanguage === "ar" ? "rtl" : "ltr";

document.querySelectorAll("[data-ar]").forEach(element=>{

element.innerHTML =
currentLanguage==="ar"
? element.dataset.ar
: element.dataset.en;

});

}

window.changeLanguage=function(){

currentLanguage =
currentLanguage==="ar"
? "en"
: "ar";

localStorage.setItem(
"language",
currentLanguage
);

applyLanguage();

};

/* ===========================
   MUSIC
=========================== */

const musicButton =
document.getElementById("musicButton");

const volumeSlider =
document.getElementById("volumeSlider");

if(bgMusic){

bgMusic.volume=.5;

}

if(volumeSlider){

volumeSlider.value=50;

volumeSlider.oninput=function(){

bgMusic.volume=this.value/100;

};

}

window.toggleMusic=function(){

if(!bgMusic) return;

if(bgMusic.paused){

bgMusic.play();

if(musicButton)
musicButton.classList.add("active");

}else{

bgMusic.pause();

if(musicButton)
musicButton.classList.remove("active");

}

};

/* ===========================
   SETTINGS MENU
=========================== */

window.toggleSettings=function(){

const menu=document.getElementById("settingsMenu");

if(!menu) return;

menu.classList.toggle("show");

};

/* ===========================
   SMOOTH SCROLL
=========================== */

document
.querySelectorAll('a[href^="#"]')
.forEach(link=>{

link.onclick=function(e){

e.preventDefault();

const target=document.querySelector(
this.getAttribute("href")
);

if(target){

target.scrollIntoView({

behavior:"smooth"

});

}

};

});

/* ===========================
   START
=========================== */

applyLanguage();

console.log("KONART Loaded Successfully");