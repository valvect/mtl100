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
 * Отправить форму заказа
 * Сохраняет в таблицу orders в Supabase
 */
export const submitOrderForm = async (formData) => {
  try {
    const { error } = await supabase.from("orders").insert({
      name: formData.name || "",
      phone: formData.phone,
      email: formData.email || "",
      address: formData.address || "",
      comment: formData.comment || "",
      items: formData.items || [],
      total: formData.total || 0,
      source: "mlt100",
    });

    if (error) throw error;

    return {
      success: true,
      message: "Спасибо! Ваш заказ принят. Мы скоро свяжемся с вами.",
    };
  } catch (err) {
    console.error("❌ Error:", err);
    return {
      success: false,
      error:
        "Ошибка при оформлении заказа. Пожалуйста, позвоните нам: +7 (949) 051-71-36",
    };
  }
};

/**
 * Универсальная функция для совместимости
 */
export const submitForm = async (formData, formType = "contact") => {
  if (formType === "order") {
    return submitOrderForm(formData);
  }
  return submitContactForm(formData);
};
