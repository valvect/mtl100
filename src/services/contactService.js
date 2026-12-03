import { supabase } from "../lib/supabase";

/**
 * Отправить форму контактов
 * Сохраняет в таблицу contacts в Supabase
 */
export const submitContactForm = async (formData) => {
  try {
    const { error } = await supabase.from("contacts").insert({
      name: formData.name || "",
      phone: formData.phone,
      comment: formData.message || formData.comment || "",
      source: "mlt100",
    });

    if (error) throw error;

    return {
      success: true,
      message:
        "Спасибо! Ваша заявка принята. Мы свяжемся с вами в ближайшее время.",
    };
  } catch (err) {
    console.error("❌ Error:", err);
    return {
      success: false,
      error:
        "Ошибка при отправке заявки. Пожалуйста, позвоните нам: +7 (949) 051-71-36",
    };
  }
};

/**
 * Получить все заявки (для админ панели)
 */
export const getContacts = async (filters = {}) => {
  try {
    let query = supabase.from("contacts").select("*");

    // Фильтры
    if (filters.status) {
      query = query.eq("status", filters.status);
    }
    if (filters.search) {
      query = query.or(
        `phone.ilike.%${filters.search}%,email.ilike.%${filters.search}%`,
      );
    }

    // Сортировка
    query = query.order("created_at", { ascending: false });

    // Пагинация
    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;
    if (error) throw error;

    return { success: true, data };
  } catch (err) {
    console.error("Error fetching contacts:", err);
    return { success: false, error: err.message };
  }
};

/**
 * Обновить статус заявки
 */
export const updateContactStatus = async (contactId, status) => {
  try {
    const { error } = await supabase
      .from("contacts")
      .update({ status })
      .eq("id", contactId);

    if (error) throw error;
    return { success: true };
  } catch (err) {
    console.error("Error updating contact:", err);
    return { success: false, error: err.message };
  }
};
