<template>
  <div class="contact-form-container">
    <form @submit.prevent="handleSubmit" class="contact-form">
      <h2>Оставить заявку</h2>

      <!-- Имя -->
      <div class="form-group">
        <label for="name">Ваше имя</label>
        <input
          id="name"
          v-model="form.name"
          type="text"
          placeholder="Иван Иванов"
          required
        />
      </div>

      <!-- Телефон (обязательное) -->
      <div class="form-group">
        <label for="phone">
          Телефон
          <span class="required">*</span>
        </label>
        <input
          id="phone"
          v-model="form.phone"
          type="tel"
          placeholder="+7 (999) 123-45-67"
          required
        />
      </div>

      <!-- Email -->
      <div class="form-group">
        <label for="email">Email</label>
        <input
          id="email"
          v-model="form.email"
          type="email"
          placeholder="ivan@example.com"
        />
      </div>

      <!-- Услуга/Товар -->
      <div class="form-group">
        <label for="service">Интересующая техника или услуга</label>
        <select id="service" v-model="form.service">
          <option value="">-- Выберите технику/услугу --</option>
          <option value="Аренда экскаватора">Аренда экскаватора</option>
          <option value="Аренда бульдозера">Аренда бульдозера</option>
          <option value="Аренда погрузчика">Аренда погрузчика</option>
          <option value="Аренда самосвала">Аренда самосвала</option>
          <option value="Аренда компрессора">Аренда компрессора</option>
          <option value="Доставка техники">Доставка техники</option>
          <option value="Прочее">Прочее</option>
        </select>
      </div>

      <!-- Комментарий -->
      <div class="form-group">
        <label for="comment">Комментарий</label>
        <textarea
          id="comment"
          v-model="form.comment"
          placeholder="Расскажите подробнее о вашей заявке..."
          rows="4"
        ></textarea>
      </div>

      <!-- Статус и ошибки -->
      <div v-if="errorMessage" class="alert alert-error">
        ❌ {{ errorMessage }}
      </div>

      <div v-if="successMessage" class="alert alert-success">
        ✅ {{ successMessage }}
      </div>

      <!-- Кнопка отправки -->
      <button type="submit" :disabled="isSubmitting" class="btn-submit">
        {{ isSubmitting ? "Отправка..." : "Отправить заявку" }}
      </button>

      <!-- Соглашение на обработку данных -->
      <p class="disclaimer">
        Нажимая кнопку "Отправить", вы соглашаетесь с
        <a href="/privacy-policy" target="_blank"
          >политикой конфиденциальности</a
        >
      </p>
    </form>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { submitContactForm } from "@/services/contactService";

const form = ref({
  name: "",
  phone: "",
  email: "",
  service: "",
  comment: "",
});

const isSubmitting = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

const handleSubmit = async () => {
  errorMessage.value = "";
  successMessage.value = "";
  isSubmitting.value = true;

  try {
    const result = await submitContactForm(form.value);

    if (result.success) {
      successMessage.value = result.message;
      // Очищаем форму
      form.value = {
        name: "",
        phone: "",
        email: "",
        service: "",
        comment: "",
      };
      // Скрываем сообщение через 5 секунд
      setTimeout(() => {
        successMessage.value = "";
      }, 5000);
    } else {
      errorMessage.value = result.error || "Ошибка при отправке заявки";
    }
  } catch (err) {
    errorMessage.value = "Произошла неожиданная ошибка. Попробуйте позже.";
    console.error("Form submission error:", err);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.contact-form-container {
  max-width: 500px;
  margin: 0 auto;
  padding: 20px;
}

.contact-form {
  background: #fff;
  border-radius: 8px;
  padding: 30px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.contact-form h2 {
  margin-bottom: 20px;
  color: #333;
  font-size: 24px;
}

.form-group {
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
}

.form-group label {
  margin-bottom: 8px;
  color: #555;
  font-weight: 500;
}

.required {
  color: #e74c3c;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  font-family: inherit;
  transition: border-color 0.3s;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}

.form-group textarea {
  resize: vertical;
  min-height: 100px;
}

.alert {
  padding: 12px 15px;
  border-radius: 4px;
  margin-bottom: 15px;
  font-size: 14px;
}

.alert-error {
  background-color: #fee;
  color: #c33;
  border: 1px solid #fcc;
}

.alert-success {
  background-color: #efe;
  color: #3c3;
  border: 1px solid #cfc;
}

.btn-submit {
  width: 100%;
  padding: 14px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s;
  margin-bottom: 15px;
}

.btn-submit:hover:not(:disabled) {
  background-color: #2980b9;
}

.btn-submit:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
}

.disclaimer {
  font-size: 12px;
  color: #999;
  text-align: center;
}

.disclaimer a {
  color: #3498db;
  text-decoration: none;
}

.disclaimer a:hover {
  text-decoration: underline;
}

/* Responsive */
@media (max-width: 600px) {
  .contact-form {
    padding: 20px;
  }

  .contact-form h2 {
    font-size: 20px;
  }
}
</style>
