<template>
  <div class="admin-panel">
    <div class="header">
      <h1>📋 Управление заявками</h1>
      <button @click="refreshContacts" class="btn-refresh">
        🔄 Обновить
      </button>
    </div>

    <!-- Фильтры -->
    <div class="filters">
      <select v-model="filterStatus" @change="applyFilters">
        <option value="">Все статусы</option>
        <option value="new">Новые</option>
        <option value="in_progress">В обработке</option>
        <option value="completed">Завершённые</option>
        <option value="rejected">Отклонённые</option>
      </select>

      <input
        v-model="searchQuery"
        type="text"
        placeholder="Поиск по телефону или email..."
        @input="applyFilters"
      />
    </div>

    <!-- Таблица заявок -->
    <div v-if="contacts.length > 0" class="contacts-table">
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Дата</th>
              <th>Имя</th>
              <th>Телефон</th>
              <th>Email</th>
              <th>Услуга</th>
              <th>Статус</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="contact in paginatedContacts"
              :key="contact.id"
              class="contact-row"
            >
              <td class="date">
                {{ formatDate(contact.created_at) }}
              </td>
              <td class="name">{{ contact.name || "—" }}</td>
              <td class="phone">
                <a :href="`tel:${contact.phone}`">{{ contact.phone }}</a>
              </td>
              <td class="email">
                <a
                  v-if="contact.email"
                  :href="`mailto:${contact.email}`"
                >
                  {{ contact.email }}
                </a>
                <span v-else>—</span>
              </td>
              <td class="service">{{ contact.service || "—" }}</td>
              <td class="status">
                <select
                  :value="contact.status"
                  @change="updateStatus(contact.id, $event.target.value)"
                  class="status-select"
                >
                  <option value="new">Новая</option>
                  <option value="in_progress">В обработке</option>
                  <option value="completed">Завершена</option>
                  <option value="rejected">Отклонена</option>
                </select>
              </td>
              <td class="actions">
                <button
                  @click="viewDetails(contact)"
                  class="btn-small btn-view"
                  title="Просмотр"
                >
                  👁️
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Пусто -->
    <div v-else class="empty-state">
      <p>📭 Заявок не найдено</p>
    </div>

    <!-- Пагинация -->
    <div v-if="totalPages > 1" class="pagination">
      <button
        @click="currentPage--"
        :disabled="currentPage === 1"
        class="btn-page"
      >
        ← Назад
      </button>

      <span class="page-info">
        Страница {{ currentPage }} из {{ totalPages }}
      </span>

      <button
        @click="currentPage++"
        :disabled="currentPage === totalPages"
        class="btn-page"
      >
        Далее →
      </button>
    </div>

    <!-- Модальное окно деталей -->
    <div v-if="selectedContact" class="modal" @click="selectedContact = null">
      <div class="modal-content" @click.stop>
        <button @click="selectedContact = null" class="btn-close">✕</button>

        <h2>Детали заявки</h2>

        <div class="detail">
          <strong>ID:</strong>
          <code>{{ selectedContact.id }}</code>
        </div>

        <div class="detail">
          <strong>Имя:</strong>
          <span>{{ selectedContact.name || "—" }}</span>
        </div>

        <div class="detail">
          <strong>Телефон:</strong>
          <a :href="`tel:${selectedContact.phone}`">
            {{ selectedContact.phone }}
          </a>
        </div>

        <div class="detail">
          <strong>Email:</strong>
          <a v-if="selectedContact.email" :href="`mailto:${selectedContact.email}`">
            {{ selectedContact.email }}
          </a>
          <span v-else>—</span>
        </div>

        <div class="detail">
          <strong>Услуга:</strong>
          <span>{{ selectedContact.service || "—" }}</span>
        </div>

        <div class="detail">
          <strong>Комментарий:</strong>
          <p>{{ selectedContact.comment || "—" }}</p>
        </div>

        <div class="detail">
          <strong>Статус:</strong>
          <select
            :value="selectedContact.status"
            @change="updateStatus(selectedContact.id, $event.target.value)"
          >
            <option value="new">Новая</option>
            <option value="in_progress">В обработке</option>
            <option value="completed">Завершена</option>
            <option value="rejected">Отклонена</option>
          </select>
        </div>

        <div class="detail">
          <strong>Создана:</strong>
          <span>{{ formatDateTime(selectedContact.created_at) }}</span>
        </div>

        <div class="detail">
          <strong>Обновлена:</strong>
          <span>{{ formatDateTime(selectedContact.updated_at) }}</span>
        </div>
      </div>
    </div>

    <!-- Уведомления -->
    <div v-if="notification" class="notification" :class="notification.type">
      {{ notification.message }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { getContacts, updateContactStatus } from "@/services/contactService";

const contacts = ref([]);
const selectedContact = ref(null);
const filterStatus = ref("");
const searchQuery = ref("");
const currentPage = ref(1);
const itemsPerPage = 10;
const notification = ref(null);

const filteredContacts = computed(() => {
  return contacts.value.filter((contact) => {
    const statusMatch =
      !filterStatus.value || contact.status === filterStatus.value;
    const searchMatch =
      !searchQuery.value ||
      contact.phone.includes(searchQuery.value) ||
      (contact.email && contact.email.includes(searchQuery.value));
    return statusMatch && searchMatch;
  });
});

const totalPages = computed(() => {
  return Math.ceil(filteredContacts.value.length / itemsPerPage);
});

const paginatedContacts = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return filteredContacts.value.slice(start, end);
});

const refreshContacts = async () => {
  const result = await getContacts({
    limit: 100,
  });

  if (result.success) {
    contacts.value = result.data;
    showNotification("Заявки обновлены", "success");
  } else {
    showNotification("Ошибка при загрузке заявок", "error");
  }
};

const applyFilters = () => {
  currentPage.value = 1;
};

const updateStatus = async (contactId, newStatus) => {
  const result = await updateContactStatus(contactId, newStatus);

  if (result.success) {
    const index = contacts.value.findIndex((c) => c.id === contactId);
    if (index >= 0) {
      contacts.value[index].status = newStatus;
      if (selectedContact.value && selectedContact.value.id === contactId) {
        selectedContact.value.status = newStatus;
      }
    }
    showNotification("Статус обновлён", "success");
  } else {
    showNotification("Ошибка при обновлении статуса", "error");
  }
};

const viewDetails = (contact) => {
  selectedContact.value = contact;
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

const formatDateTime = (dateString) => {
  return new Date(dateString).toLocaleString("ru-RU", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const showNotification = (message, type) => {
  notification.value = { message, type };
  setTimeout(() => {
    notification.value = null;
  }, 3000);
};

onMounted(() => {
  refreshContacts();
});
</script>

<style scoped>
.admin-panel {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header h1 {
  margin: 0;
  font-size: 28px;
}

.btn-refresh {
  padding: 10px 20px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.btn-refresh:hover {
  background-color: #2980b9;
}

.filters {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.filters select,
.filters input {
  flex: 1;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.contacts-table {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.table-scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

thead {
  background-color: #f8f9fa;
  border-bottom: 2px solid #dee2e6;
}

th {
  padding: 12px;
  text-align: left;
  font-weight: 600;
  color: #333;
}

td {
  padding: 12px;
  border-bottom: 1px solid #dee2e6;
}

tbody tr:hover {
  background-color: #f8f9fa;
}

.date {
  color: #666;
  font-size: 13px;
}

.phone,
.email {
  color: #3498db;
}

.phone a,
.email a {
  text-decoration: none;
  color: #3498db;
}

.phone a:hover,
.email a:hover {
  text-decoration: underline;
}

.status-select {
  padding: 6px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
}

.actions {
  text-align: center;
}

.btn-small {
  padding: 6px 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: opacity 0.2s;
}

.btn-small:hover {
  opacity: 0.8;
}

.btn-view {
  background-color: #e8f4f8;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #999;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  margin-top: 20px;
}

.btn-page {
  padding: 8px 16px;
  background-color: #f0f0f0;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

.btn-page:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: #666;
  font-size: 14px;
}

/* Modal */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  padding: 30px;
  max-width: 500px;
  width: 90%;
  position: relative;
  max-height: 90vh;
  overflow-y: auto;
}

.btn-close {
  position: absolute;
  top: 10px;
  right: 10px;
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
}

.modal-content h2 {
  margin-top: 0;
  margin-bottom: 20px;
}

.detail {
  margin-bottom: 15px;
}

.detail strong {
  display: block;
  color: #333;
  margin-bottom: 5px;
}

.detail code {
  background: #f5f5f5;
  padding: 4px 8px;
  border-radius: 3px;
  font-family: monospace;
  font-size: 12px;
}

.detail p {
  margin: 0;
  word-break: break-word;
  white-space: pre-wrap;
}

/* Notifications */
.notification {
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 15px 20px;
  border-radius: 4px;
  color: white;
  z-index: 999;
  animation: slideIn 0.3s ease;
}

.notification.success {
  background-color: #27ae60;
}

.notification.error {
  background-color: #e74c3c;
}

@keyframes slideIn {
  from {
    transform: translateX(400px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* Responsive */
@media (max-width: 768px) {
  .header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .filters {
    flex-direction: column;
  }

  table {
    font-size: 12px;
  }

  th,
  td {
    padding: 8px;
  }

  .modal-content {
    width: 95%;
  }
}
</style>
