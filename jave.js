
import { db } from "./firebase.js";

import {
  collection,
  addDoc,
  getDocs
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const usersRef = collection(db, "users");

const saveBtn = document.getElementById("saveBtn");

saveBtn.addEventListener("click", async () => {
  const username = document.getElementById("username").value.trim();

  if (!username) {
    alert("اكتب اسمك الأول");
    return;
  }

  try {
    await addDoc(usersRef, {
      name: username,
      createdAt: new Date()
    });

    alert("تم حفظ البيانات بنجاح!");

    document.getElementById("username").value = "";

    loadUsers();

  } catch (error) {
    console.error(error);
    alert("حصل خطأ أثناء حفظ البيانات");
  }
});

async function loadUsers() {
  try {
    const snapshot = await getDocs(usersRef);

    const list = document.getElementById("usersList");
    list.innerHTML = "";

    snapshot.forEach((doc) => {
      const li = document.createElement("li");
      li.textContent = doc.data().name;
      list.appendChild(li);
    });

  } catch (error) {
    console.error("Error loading users:", error);
  }
}

loadUsers();


document.addEventListener("DOMContentLoaded", function () {
  // ==========================================
  // 1. كود تعبئة وتحديث تاريخ الميلاد (لصفحة page1.html)
  // ==========================================
  const daySelect = document.getElementById("day");
  const monthSelect = document.getElementById("month");
  const yearSelect = document.getElementById("year");

  if (daySelect && monthSelect && yearSelect) {
    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    const months = [
      "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
      "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
    ];

    months.forEach((name, index) => {
      const option = document.createElement("option");
      option.value = index + 1;
      option.textContent = name;
      monthSelect.appendChild(option);
    });
    monthSelect.value = currentMonth;

    for (let y = currentYear; y >= currentYear - 100; y--) {
      const option = document.createElement("option");
      option.value = y;
      option.textContent = y;
      yearSelect.appendChild(option);
    }
    yearSelect.value = currentYear;

    function updateDays(defaultDay) {
      const previousDay = defaultDay || parseInt(daySelect.value, 10) || 1;
      const month = parseInt(monthSelect.value, 10);
      const year = parseInt(yearSelect.value, 10);

      const daysInMonth = new Date(year, month, 0).getDate();

      daySelect.innerHTML = "";
      for (let d = 1; d <= daysInMonth; d++) {
        const option = document.createElement("option");
        option.value = d;
        option.textContent = d;
        daySelect.appendChild(option);
      }

      daySelect.value = previousDay <= daysInMonth ? previousDay : daysInMonth;
    }

    updateDays(currentDay);
    monthSelect.addEventListener("change", () => updateDays());
    yearSelect.addEventListener("change", () => updateDays());
  }

  // ==========================================
  // 2. دوال مساعدة للأمان والرسائل
  // ==========================================
  function showMessage(text, type) {
    const msgBox = document.getElementById("formMessage");
    if (!msgBox) return;
    msgBox.textContent = text;
    msgBox.className = "form-message " + type;
  }

  function sanitizeText(str) {
    return String(str).trim().replace(/[<>]/g, "");
  }

  async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  // ==========================================
  // 3. معالجة نموذج إنشاء الحساب (page1.html)
  // ==========================================
  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const firstName = sanitizeText(document.getElementById("firstname").value);
      const lastName = sanitizeText(document.getElementById("lastname").value);
      const email = sanitizeText(document.getElementById("email").value).toLowerCase();
      const password = document.getElementById("password").value;
      const gender = document.getElementById("gender").value;
      const birthdate = `${yearSelect.value}-${monthSelect.value}-${daySelect.value}`;

      if (password.length < 8) {
        showMessage("كلمة السر يجب أن تكون 8 أحرف على الأقل.", "error");
        return;
      }

      const hashedPassword = await hashPassword(password);
      const users = JSON.parse(localStorage.getItem("demo_users") || "[]");

      if (users.some((u) => u.email === email)) {
        showMessage("هذا البريد الإلكتروني مسجل بالفعل.", "error");
        return;
      }

      users.push({
        firstName,
        lastName,
        email,
        password: hashedPassword,
        gender,
        birthdate,
        createdAt: new Date().toISOString()
      });

      localStorage.setItem("demo_users", JSON.stringify(users));
      showMessage("تم إنشاء الحساب بنجاح! جاري تحويلك لتسجيل الدخول...", "success");

      setTimeout(() => {
        window.location.href = "page2.html";
      }, 1500);
    });
  }

  // ==========================================
  // 4. معالجة نموذج تسجيل الدخول (page2.html)
  // ==========================================
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const email = sanitizeText(document.getElementById("email").value).toLowerCase();
      const password = document.getElementById("password").value;
      const hashedPassword = await hashPassword(password);

      const users = JSON.parse(localStorage.getItem("demo_users") || "[]");
      const matchedUser = users.find(
        (u) => u.email === email && u.password === hashedPassword
      );

      if (!matchedUser) {
        showMessage("البريد الإلكتروني أو كلمة السر غير صحيحة.", "error");
        return;
      }

      sessionStorage.setItem("current_user", JSON.stringify({
        firstName: matchedUser.firstName,
        lastName: matchedUser.lastName,
        email: matchedUser.email
      }));

      showMessage(`أهلاً بك يا ${matchedUser.firstName}! تم تسجيل الدخول بنجاح.`, "success");
    });
  }

  // ==========================================
  // 5. معالجة نموذج البحث عن الحساب (page3.html)
  // ==========================================
  const recoverForm = document.getElementById("recoverForm");
  if (recoverForm) {
    recoverForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const email = sanitizeText(document.getElementById("recoverEmail").value).toLowerCase();
      const users = JSON.parse(localStorage.getItem("demo_users") || "[]");
      const foundUser = users.find((u) => u.email === email);

      if (!foundUser) {
        showMessage("لم يتم العثور على حساب بهذا البريد الإلكتروني.", "error");
        return;
      }

      showMessage(
        `تم العثور على الحساب (${foundUser.firstName} ${foundUser.lastName}). في النسخة الحقيقية يتم إرسال رابط استعادة كلمة السر إلى بريدك.`,
        "success"
      );
    });
  }
});
