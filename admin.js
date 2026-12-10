const STORAGE_KEY="hortash-products-v1";
const initialProducts=[
{id:1,name:"مانتو کتی تابستانی",category:"مانتو و کت",price:1250000,old:1580000,tag:"جدید",filter:"جدید",stock:8,img:"https://images.unsplash.com/photo-1551232864-3f0890e580d9?auto=format&fit=crop&w=700&q=80",desc:"مانتو کتی سبک و خوش‌دوخت.",sizes:["S","M","L"],colors:["مشکی","کرم"]},
{id:2,name:"پیراهن بهاری یاسی",category:"پیراهن",price:980000,old:1190000,tag:"پرفروش",filter:"پرفروش",stock:5,img:"https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=700&q=80",desc:"پیراهنی لطیف با رنگی شاد.",sizes:["M","L"],colors:["یاسی","سفید"]}
];
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat("fa-IR").format(n||0)+" تومان";
let products=loadProducts(), chosenImage="";
function loadProducts(){try{const saved=localStorage.getItem(STORAGE_KEY);return saved?JSON.parse(saved):initialProducts}catch{return initialProducts}}
function saveProducts(){localStorage.setItem(STORAGE_KEY,JSON.stringify(products))}
function notify(message){$("toast").textContent=message;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2200)}
function checkedValues(id){return [...$(id).querySelectorAll('input:checked')].map(x=>x.value)}
function setChecks(id,values){$(id).querySelectorAll('input').forEach(x=>x.checked=values.includes(x.value))}
function render(){
 $("statProducts").textContent=new Intl.NumberFormat("fa-IR").format(products.length);
 $("statStock").textContent=new Intl.NumberFormat("fa-IR").format(products.reduce((s,p)=>s+getTotalStock(p),0));
 $("statOut").textContent=new Intl.NumberFormat("fa-IR").format(products.filter(p=>getTotalStock(p)<=0).length);
 const q=$("adminSearch").value.trim().toLowerCase();
 const list=products.filter(p=>(p.name+" "+p.category).toLowerCase().includes(q));
 $("emptyProducts").hidden=list.length>0;
 $("productRows").innerHTML=list.map(p=>`<tr><td><div class="product-cell"><img src="${p.img||''}" alt=""><b>${escapeHtml(p.name)}</b></div></td><td>${escapeHtml(p.category)}</td><td>${money(p.price)}</td><td>${new Intl.NumberFormat("fa-IR").format(getTotalStock(p))}</td><td><span class="status ${getTotalStock(p)<=0?'out':''}">${getTotalStock(p)>0?'موجود':'ناموجود'}</span></td><td><div class="row-actions"><button data-edit="${p.id}">ویرایش</button><button class="delete" data-delete="${p.id}">حذف</button></div></td></tr>`).join("");
}
function getTotalStock(p){return Array.isArray(p.variants)?p.variants.reduce((sum,v)=>sum+Number(v.stock||0),0):Number(p.stock||0)}
function getVariantStock(p,size,color){if(Array.isArray(p.variants)){const v=p.variants.find(x=>x.size===size&&x.color===color);return v?Number(v.stock||0):0}return Number(p.stock||0)}
function selectedVariantPairs(){const sizes=checkedValues("sizes"),colors=checkedValues("colors");return sizes.flatMap(size=>colors.map(color=>({size,color})));}
function renderVariantInputs(existing=[]){
 const host=$("variantInventory"), pairs=selectedVariantPairs();
 host.innerHTML=pairs.length?pairs.map(v=>{const old=existing.find(x=>x.size===v.size&&x.color===v.color);return `<label class="variant-row"><span><b>${escapeHtml(v.color)}</b><small>سایز ${escapeHtml(v.size)}</small></span><input type="number" min="0" step="1" data-variant-size="${escapeHtml(v.size)}" data-variant-color="${escapeHtml(v.color)}" value="${old?Number(old.stock||0):0}" aria-label="تعداد ${escapeHtml(v.color)} سایز ${escapeHtml(v.size)}"></label>`}).join(""):'<p class="empty">ابتدا حداقل یک سایز و یک رنگ انتخاب کن.</p>';
 updateStockTotal();
}
function readVariantInputs(){return [...$("variantInventory").querySelectorAll("[data-variant-size]")].map(input=>({size:input.dataset.variantSize,color:input.dataset.variantColor,stock:Math.max(0,Number(input.value)||0)}));}
function updateStockTotal(){$("stock").value=readVariantInputs().reduce((s,v)=>s+v.stock,0);}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function resetForm(){
 $("productEditor").reset();$("editId").value="";$("stock").value=0;$("formTitle").textContent="افزودن محصول جدید";$("saveButton").textContent="ثبت محصول";$("imageUrl").value="";$("imageFile").value="";chosenImage="";$("imagePreview").hidden=true;$("imageHint").hidden=false;$("formMessage").textContent="";
 setChecks("sizes",["S","M","L"]);setChecks("colors",["مشکی","سفید"]);renderVariantInputs([]);
}
function preview(src){if(!src){$("imagePreview").hidden=true;$("imageHint").hidden=false;return}$("imagePreview").src=src;$("imagePreview").hidden=false;$("imageHint").hidden=true}
$("imageUrl").addEventListener("input",()=>{chosenImage=$("imageUrl").value.trim();preview(chosenImage)});
$("imageFile").addEventListener("change",e=>{const file=e.target.files[0];if(!file)return;if(file.size>1200000){notify("حجم عکس بهتر است کمتر از ۱٫۲ مگابایت باشد.");e.target.value="";return}const reader=new FileReader();reader.onload=()=>{chosenImage=reader.result;preview(chosenImage);$("imageUrl").value=""};reader.readAsDataURL(file)});
$("productEditor").addEventListener("submit",e=>{
 e.preventDefault();
 const id=$("editId").value?Number($("editId").value):Date.now();
 const previous=products.find(p=>p.id===id);
 const variants=readVariantInputs();
 const item={id,name:$("name").value.trim(),category:$("category").value,price:Number($("price").value),old:Number($("oldPrice").value)||Number($("price").value),stock:variants.reduce((s,v)=>s+v.stock,0),variants,tag:$("tag").value,filter:$("tag").value==="پرفروش"?"پرفروش":"جدید",desc:$("description").value.trim(),img:chosenImage||previous?.img||"",sizes:[...new Set(variants.map(v=>v.size))],colors:[...new Set(variants.map(v=>v.color))]};
 if(!item.img){$("formMessage").textContent="لطفاً عکس محصول را انتخاب یا آدرس آن را وارد کن.";return}
 if(item.sizes.length===0||item.colors.length===0){$("formMessage").textContent="حداقل یک سایز و یک رنگ انتخاب کن.";return}
 if(previous)products=products.map(p=>p.id===id?item:p);else products.unshift(item);
 saveProducts();render();resetForm();$("formMessage").textContent="محصول با موفقیت ذخیره شد.";notify("اطلاعات محصول ذخیره شد.");
});
$("productRows").addEventListener("click",e=>{
 const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");
 if(edit){const p=products.find(x=>x.id===Number(edit.dataset.edit));if(!p)return;
 $("editId").value=p.id;$("name").value=p.name;$("category").value=p.category;$("price").value=p.price;$("oldPrice").value=p.old||"";$("stock").value=getTotalStock(p);$("tag").value=p.tag||"جدید";$("description").value=p.desc||"";$("imageUrl").value=p.img?.startsWith("data:")?"":p.img||"";chosenImage=p.img||"";preview(chosenImage);setChecks("sizes",p.sizes||[]);setChecks("colors",p.colors||[]);renderVariantInputs(p.variants||[]);$("formTitle").textContent="ویرایش محصول";$("saveButton").textContent="ذخیره تغییرات";$("productForm").scrollIntoView({behavior:"smooth"});}
 if(del){const p=products.find(x=>x.id===Number(del.dataset.delete));if(!p)return;if(confirm(`محصول «${p.name}» حذف شود؟`)){products=products.filter(x=>x.id!==p.id);saveProducts();render();notify("محصول حذف شد.");}}
});
$("resetForm").onclick=resetForm;$("adminSearch").addEventListener("input",render);
["sizes","colors"].forEach(id=>$(id).addEventListener("change",()=>renderVariantInputs(readVariantInputs())));
$("variantInventory").addEventListener("input",updateStockTotal);
products=products.map(p=>{if(Array.isArray(p.variants))return p;const sizes=p.sizes||["فری‌سایز"],colors=p.colors||["مشکی"];let remaining=Number(p.stock||0);const variants=sizes.flatMap(size=>colors.map(color=>{const stock=remaining;remaining=0;return {size,color,stock}}));return {...p,variants,stock:Number(p.stock||0)};});
saveProducts();
renderVariantInputs([]);
render();

const ORDERS_API = "https://script.google.com/macros/s/AKfycbycVG6qqGfi2Ac3a__6mBsZKTlusALsoBoyHNmuBJ-3Lv7c5jEYQuRNRdMhMIilA4U/exec";

const ORDER_STATUSES = [
  "سفارش ثبت شد",
  "در حال آماده‌سازی",
  "آماده ارسال",
  "تحویل به پست",
  "ارسال‌شده",
  "تحویل‌شده",
  "لغو‌شده"
];

let remoteOrders = [];
let adminKey = sessionStorage.getItem("hortash-admin-key") || "";

async function apiRequest(data) {
  const response = await fetch(ORDERS_API, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify({
      ...data,
      adminKey
    })
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.message || "خطا در ارتباط با سرور");
  }

  return result;
}

async function loadOrders() {
  try {
    if (!adminKey) {
      adminKey = prompt("کلید مدیریت Hortash را وارد کنید:");
      if (!adminKey) return;
      sessionStorage.setItem("hortash-admin-key", adminKey);
    }

    const result = await apiRequest({
      action: "listOrders"
    });

    remoteOrders = result.orders || [];
    renderOrders();
  } catch (error) {
    alert("دریافت سفارش‌ها ناموفق بود: " + error.message);
  }
}

function getOrders() {
  return remoteOrders;
}

function renderOrders() {
  const orders = getOrders();

  $("emptyOrders").hidden = orders.length > 0;

  $("orderRows").innerHTML = orders.map(o => `
    <tr>
      <td>${escapeHTML(o.code)}</td>
      <td>${escapeHTML(o.customer?.fullName || "")}</td>
      <td>${Number(o.total || 0).toLocaleString("fa-IR")} تومان</td>
      <td>${escapeHTML(o.status || "")}</td>
      <td>${escapeHTML(o.paymentStatus || "")}</td>
      <td>
        <button type="button" data-order="${escapeHTML(o.code)}">
          مشاهده
        </button>
      </td>
    </tr>
  `).join("");
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

$("orderRows").addEventListener("click", event => {
  const button = event.target.closest("[data-order]");
  if (!button) return;

  const order = getOrders().find(
    item => item.code === button.dataset.order
  );

  if (!order) return;

  $("orderDetails").hidden = false;

  $("orderDetails").innerHTML = `
    <h3>سفارش ${escapeHTML(order.code)}</h3>
    <p>نام مشتری: ${escapeHTML(order.customer?.fullName || "")}</p>
    <p>موبایل: ${escapeHTML(order.customer?.phone || "")}</p>
    <p>استان: ${escapeHTML(order.customer?.province || "")}</p>
    <p>شهر: ${escapeHTML(order.customer?.city || "")}</p>
    <p>آدرس: ${escapeHTML(order.customer?.address || "")}</p>
    <p>کد پستی: ${escapeHTML(order.customer?.postalCode || "")}</p>
    <p>مبلغ کل: ${Number(order.total || 0).toLocaleString("fa-IR")} تومان</p>
    <p>روش پرداخت: ${escapeHTML(order.paymentMethod || "")}</p>
    ${order.receiptId ? `
  <button type="button" id="viewReceipt"
    data-file="${escapeHTML(order.receiptId)}">
    مشاهده تصویر رسید
  </button>
  <div id="receiptPreview"></div>
` : "<p>رسیدی ثبت نشده است.</p>"}

    <label for="editOrderStatus">وضعیت سفارش</label>
    <select id="editOrderStatus">
      ${ORDER_STATUSES.map(status => `
        <option value="${escapeHTML(status)}"
          ${status === order.status ? "selected" : ""}>
          ${escapeHTML(status)}
        </option>
      `).join("")}
    </select>

    <label for="editPaymentStatus">وضعیت پرداخت</label>
    <select id="editPaymentStatus">
      ${["در انتظار بررسی", "تأیید شده", "رد شده"].map(status => `
        <option value="${status}"
          ${status === order.paymentStatus ? "selected" : ""}>
          ${status}
        </option>
      `).join("")}
    </select>

    <button type="button" id="saveOrderChanges"
      data-code="${escapeHTML(order.code)}">
      ذخیره تغییرات
    </button>
  `;
});

$("orderDetails").addEventListener("click", async event => {
   if (event.target.id === "viewReceipt") {
    const receiptId = event.target.dataset.file;
    const preview = $("receiptPreview");

    preview.textContent = "در حال دریافت رسید...";

    try {
      const result = await apiRequest({
        action: "getReceipt",
        receiptId: receiptId
      });

      const url = `data:${result.mimeType};base64,${result.base64}`;

      preview.replaceChildren();

      if (result.mimeType === "application/pdf") {
        const frame = document.createElement("iframe");
        frame.src = url;
        frame.width = "100%";
        frame.height = "600";
        preview.appendChild(frame);
      } else {
        const img = document.createElement("img");
        img.src = url;
        img.alt = "تصویر رسید پرداخت";
        img.style.maxWidth = "100%";
        img.style.height = "auto";
        preview.appendChild(img);
      }
    } catch (error) {
      preview.textContent = "خطا در دریافت رسید: " + error.message;
    }

    return;
  }
  if (event.target.id !== "saveOrderChanges") return;

  const code = event.target.dataset.code;

  try {
    await apiRequest({
      action: "updateOrder",
      orderId: code,
      orderStatus: $("editOrderStatus").value,
      paymentStatus: $("editPaymentStatus").value
    });

    alert("تغییرات ذخیره شد.");
    await loadOrders();
    $("orderDetails").hidden = true;
  } catch (error) {
    alert("ذخیره ناموفق بود: " + error.message);
  }
});

$("refreshOrders").onclick = loadOrders;

loadOrders();
