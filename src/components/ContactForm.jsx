import { useState } from "react";
import { submitContactForm } from "../services/formService";

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // 'success', 'error', null

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const result = await submitContactForm(formData);

      if (result.success) {
        setStatus({ type: "success", message: result.message });
        setFormData({ name: "", phone: "", message: "" });
      } else {
        setStatus({ type: "error", message: result.error });
      }
    } catch (err) {
      console.error("Form error:", err);
      setStatus({
        type: "error",
        message: "Ошибка при отправке. Попробуйте позже.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="contact-form">
      <div className="form-group">
        <input
          type="text"
          name="name"
          placeholder="Ваше имя *"
          value={formData.name}
          onChange={handleChange}
          required
          disabled={loading}
        />
      </div>

      <div className="form-group">
        <input
          type="tel"
          name="phone"
          placeholder="Телефон *"
          value={formData.phone}
          onChange={handleChange}
          required
          disabled={loading}
        />
      </div>

      <div className="form-group">
        <textarea
          name="message"
          placeholder="Ваше сообщение"
          rows="4"
          value={formData.message}
          onChange={handleChange}
          disabled={loading}
        />
      </div>

      <button type="submit" className="btn" disabled={loading}>
        {loading ? "Отправляем..." : "Отправить"}
      </button>

      {status && (
        <div className={`form-status form-status--${status.type}`}>
          {status.message}
        </div>
      )}
    </form>
  );
}
