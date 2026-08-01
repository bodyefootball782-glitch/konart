import { db, storage } from "./firebase.js";

import {
collection,
doc,
setDoc,
addDoc,
deleteDoc,
getDoc,
getDocs,
onSnapshot,
updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import {
ref,
uploadBytes,
getDownloadURL,
deleteObject
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

/* ===========================
   KONART ADMIN
=========================== */

const ADMIN_PASSWORD = "PROJECTKONART1";

const loginPage = document.getElementById("loginPage");
const dashboard = document.getElementById("dashboard");

const galleryGrid = document.getElementById("galleryAdminGrid");
const productsGrid = document.getElementById("productsAdmin");
const ordersGrid = document.getElementById("ordersContainer");

const galleryCount = document.getElementById("galleryCount");
const productsCount = document.getElementById("productsCount");
const ordersCount = document.getElementById("ordersCount");

window.login=function(){

const pass=document.getElementById("adminPassword").value;

if(pass!==ADMIN_PASSWORD){

alert("Wrong Password");

return;

}

loginPage.style.display="none";

dashboard.style.display="flex";

loadDashboard();

}

window.logout=function(){

location.reload();

}

window.showSection=function(id){

document.querySelectorAll(".content section").forEach(section=>{

section.style.display="none";

});

document.getElementById(id).style.display="block";

}

function toast(text){

const div=document.createElement("div");

div.className="toast";

div.innerHTML=text;

document.body.appendChild(div);

setTimeout(()=>{

div.remove();

},2500);

}

async function loadDashboard(){

listenGallery();

listenProducts();

listenOrders();

loadLinks();

loadSettings();

}
/* ===========================
   GALLERY
=========================== */

window.uploadGallery=async function(){

const input=document.getElementById("galleryUpload");

const files=input.files;

if(files.length===0){

toast("Choose Images");

return;

}

for(const file of files){

const imageRef=ref(

storage,

"gallery/"+Date.now()+"_"+file.name

);

await uploadBytes(imageRef,file);

const url=await getDownloadURL(imageRef);

await addDoc(collection(db,"gallery"),{

image:url,

path:imageRef.fullPath,

time:Date.now()

});

}

toast("Images Uploaded");

}

function listenGallery(){

onSnapshot(collection(db,"gallery"),snapshot=>{

galleryGrid.innerHTML="";

galleryCount.innerHTML=snapshot.size+" / 20";

snapshot.forEach(docu=>{

const data=docu.data();

const card=document.createElement("div");

card.className="gallery-card";

card.innerHTML=`

<img src="${data.image}">

<button onclick="deleteGallery('${docu.id}','${data.path}')">

Delete

</button>

`;

galleryGrid.appendChild(card);

});

});

}

window.deleteGallery=async function(id,path){

await deleteObject(ref(storage,path));

await deleteDoc(doc(db,"gallery",id));

toast("Image Deleted");

}
/* ===========================
   PRODUCTS
=========================== */

window.addProduct = async function () {

const name = document.getElementById("productName").value.trim();
const price = document.getElementById("productPrice").value.trim();
const description = document.getElementById("productDescription").value.trim();
const file = document.getElementById("productImage").files[0];

if (!name || !price || !file) {

toast("Complete all fields");

return;

}

try{

const imageRef = ref(
storage,
"products/" + Date.now() + "_" + file.name
);

await uploadBytes(imageRef,file);

const imageUrl = await getDownloadURL(imageRef);

await addDoc(collection(db,"products"),{

name:name,
price:price,
description:description,
image:imageUrl,
path:imageRef.fullPath,
createdAt:Date.now()

});

document.getElementById("productName").value="";
document.getElementById("productPrice").value="";
document.getElementById("productDescription").value="";
document.getElementById("productImage").value="";

toast("Product Added");

}catch(err){

console.error(err);

toast("Upload Failed");

}

};

function listenProducts(){

onSnapshot(collection(db,"products"),(snapshot)=>{

productsGrid.innerHTML="";

productsCount.innerHTML=snapshot.size;

snapshot.forEach((item)=>{

const data=item.data();

const card=document.createElement("div");

card.className="card";

card.innerHTML=`

<img src="${data.image}" style="width:100%;border-radius:15px;">

<h3>${data.name}</h3>

<p>${data.price}</p>

<button onclick="deleteProduct('${item.id}','${data.path}')">

Delete

</button>

`;

productsGrid.appendChild(card);

});

});

}

window.deleteProduct = async function(id,path){

try{

await deleteObject(ref(storage,path));

await deleteDoc(doc(db,"products",id));

toast("Product Deleted");

}catch(err){

console.error(err);

toast("Delete Failed");

}

};
/* ===========================
   ORDERS
=========================== */

function listenOrders(){

onSnapshot(collection(db,"orders"),(snapshot)=>{

if(!ordersGrid) return;

ordersGrid.innerHTML="";

if(ordersCount){

ordersCount.innerHTML=snapshot.size;

}

snapshot.forEach((order)=>{

const data=order.data();

const card=document.createElement("div");

card.className="card";

card.innerHTML=`

<h3>${data.product || "Unknown Product"}</h3>

<p><b>Name:</b> ${data.name || "-"}</p>

<p><b>Discord:</b> ${data.discord || "-"}</p>

<p><b>Phone:</b> ${data.phone || "-"}</p>

<p><b>Notes:</b> ${data.notes || "-"}</p>

<p><b>Date:</b> ${
data.createdAt
? new Date(data.createdAt).toLocaleString()
: "-"
}</p>

<button onclick="deleteOrder('${order.id}')">

Delete

</button>

`;

ordersGrid.appendChild(card);

});

});

}

/* ===========================
   DELETE ORDER
=========================== */

window.deleteOrder = async function(id){

try{

await deleteDoc(doc(db,"orders",id));

toast("Order Deleted");

}catch(err){

console.error(err);

toast("Delete Failed");

}

};

/* ===========================
   DASHBOARD COUNTERS
=========================== */

async function refreshCounters(){

const gallerySnap=await getDocs(collection(db,"gallery"));

const productsSnap=await getDocs(collection(db,"products"));

const ordersSnap=await getDocs(collection(db,"orders"));

if(galleryCount){

galleryCount.innerHTML=gallerySnap.size+" / 20";

}

if(productsCount){

productsCount.innerHTML=productsSnap.size;

}

if(ordersCount){

ordersCount.innerHTML=ordersSnap.size;

}

}
/* ===========================
   WEBSITE SETTINGS
=========================== */

window.saveSettings = async function () {

try{

const websiteName =
document.getElementById("websiteNameInput").value.trim();

const heroTitle =
document.getElementById("heroTitleInput").value.trim();

const heroText =
document.getElementById("heroTextInput").value.trim();

let background = "";

let music = "";

const backgroundFile =
document.getElementById("backgroundUpload").files[0];

const musicFile =
document.getElementById("musicUpload").files[0];

/* Upload Background */

if(backgroundFile){

const bgRef = ref(
storage,
"settings/background_"+Date.now()
);

await uploadBytes(bgRef,backgroundFile);

background = await getDownloadURL(bgRef);

}

/* Upload Music */

if(musicFile){

const musicRef = ref(
storage,
"settings/music_"+Date.now()
);

await uploadBytes(musicRef,musicFile);

music = await getDownloadURL(musicRef);

}

/* Get Old Data */

const oldDoc = await getDoc(
doc(db,"settings","website")
);

let oldData = {};

if(oldDoc.exists()){

oldData = oldDoc.data();

}

/* Save */

await setDoc(

doc(db,"settings","website"),

{

websiteName,

heroTitle,

heroText,

background:
background || oldData.background || "",

music:
music || oldData.music || ""

},

{ merge:true }

);

toast("Settings Saved");

}catch(err){

console.error(err);

toast("Save Failed");

}

};

/* ===========================
   SOCIAL LINKS
=========================== */

window.saveLinks = async function(){

try{

await setDoc(

doc(db,"settings","links"),

{

facebook:
document.getElementById("facebookInput").value,

instagram:
document.getElementById("instagramInput").value,

tiktok:
document.getElementById("tiktokInput").value,

whatsapp:
document.getElementById("whatsappInput").value,

donation:
document.getElementById("donationInput").value

},

{merge:true}

);

toast("Links Saved");

}catch(err){

console.error(err);

toast("Save Failed");

}

};
/* ===========================
   LOAD SETTINGS
=========================== */

async function loadSettings(){

try{

const snap = await getDoc(
doc(db,"settings","website")
);

if(snap.exists()){

const data = snap.data();

if(document.getElementById("websiteNameInput"))
document.getElementById("websiteNameInput").value=data.websiteName||"";

if(document.getElementById("heroTitleInput"))
document.getElementById("heroTitleInput").value=data.heroTitle||"";

if(document.getElementById("heroTextInput"))
document.getElementById("heroTextInput").value=data.heroText||"";

}

}catch(err){

console.error(err);

}

}

/* ===========================
   LOAD LINKS
=========================== */

async function loadLinks(){

try{

const snap = await getDoc(
doc(db,"settings","links")
);

if(snap.exists()){

const data=snap.data();

if(document.getElementById("facebookInput"))
document.getElementById("facebookInput").value=data.facebook||"";

if(document.getElementById("instagramInput"))
document.getElementById("instagramInput").value=data.instagram||"";

if(document.getElementById("tiktokInput"))
document.getElementById("tiktokInput").value=data.tiktok||"";

if(document.getElementById("whatsappInput"))
document.getElementById("whatsappInput").value=data.whatsapp||"";

if(document.getElementById("donationInput"))
document.getElementById("donationInput").value=data.donation||"";

}

}catch(err){

console.error(err);

}

}

/* ===========================
   REALTIME SETTINGS
=========================== */

onSnapshot(

doc(db,"settings","website"),

(snapshot)=>{

if(!snapshot.exists()) return;

const data=snapshot.data();

if(document.getElementById("websiteNameInput"))
document.getElementById("websiteNameInput").value=data.websiteName||"";

if(document.getElementById("heroTitleInput"))
document.getElementById("heroTitleInput").value=data.heroTitle||"";

if(document.getElementById("heroTextInput"))
document.getElementById("heroTextInput").value=data.heroText||"";

}

);

/* ===========================
   START
=========================== */

window.addEventListener("DOMContentLoaded",()=>{

if(loginPage){

loginPage.style.display="flex";

}

if(dashboard){

dashboard.style.display="none";

}

refreshCounters();

});
/* ===========================
   SEARCH
=========================== */

window.searchProducts = function () {

const value = document
.getElementById("searchProduct")
.value
.toLowerCase();

document.querySelectorAll(".card").forEach(card=>{

const text = card.innerText.toLowerCase();

card.style.display = text.includes(value)
? "block"
: "none";

});

};

/* ===========================
   EXPORT ORDERS
=========================== */

window.exportOrders = async function(){

const snap = await getDocs(
collection(db,"orders")
);

let text="";

snap.forEach(order=>{

const data=order.data();

text+=
`Name : ${data.name}
Discord : ${data.discord}
Phone : ${data.phone}
Product : ${data.product}
Notes : ${data.notes}

-------------------------

`;

});

const blob=new Blob([text],{

type:"text/plain"

});

const a=document.createElement("a");

a.href=URL.createObjectURL(blob);

a.download="orders.txt";

a.click();

toast("Orders Exported");

};

/* ===========================
   CLEAR ORDERS
=========================== */

window.clearOrders = async function(){

if(!confirm("Delete All Orders ?"))

return;

const snap = await getDocs(

collection(db,"orders")

);

for(const order of snap.docs){

await deleteDoc(

doc(db,"orders",order.id)

);

}

toast("Orders Deleted");

};

/* ===========================
   REFRESH
=========================== */

window.refreshDashboard=function(){

refreshCounters();

listenGallery();

listenProducts();

listenOrders();

loadSettings();

loadLinks();

toast("Updated");

};
./* ===========================
   DRAG & DROP
=========================== */

const dropZone = document.getElementById("dropZone");

if(dropZone){

dropZone.addEventListener("dragover",(e)=>{

e.preventDefault();

dropZone.classList.add("drag");

});

dropZone.addEventListener("dragleave",()=>{

dropZone.classList.remove("drag");

});

dropZone.addEventListener("drop",(e)=>{

e.preventDefault();

dropZone.classList.remove("drag");

const files=e.dataTransfer.files;

if(files.length){

const input=document.getElementById("galleryUpload");

if(input){

input.files=files;

}

}

});

}

/* ===========================
   SHORTCUTS
=========================== */

document.addEventListener("keydown",(e)=>{

if(e.ctrlKey && e.key==="s"){

e.preventDefault();

saveSettings();

}

if(e.key==="Escape"){

document.querySelectorAll(".popup").forEach(p=>{

p.style.display="none";

});

}

});

/* ===========================
   COUNTERS
=========================== */

setInterval(()=>{

refreshCounters();

},15000);

/* ===========================
   FINISH
=========================== */

console.log("%cKONART ADMIN READY",
"color:#00aaff;font-size:18px;font-weight:bold;");