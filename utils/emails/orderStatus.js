import { sendEmail } from "../sendEmail.js";

export const sendOrderStatusEmail = async ({
  to,
  username,
  orderId,
  status,
  adminNote,
}) => {
  try {
    if (!to) return;

    const subject = `Order #${orderId} status updated to ${status}`;
    const noteHtml = adminNote
      ? `<p><strong>Admin Note:</strong> ${adminNote}</p>`
      : "";

    const html = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h3>Order Status Update</h3>
        <p>Hello ${username || "Customer"},</p>
        <p>Your order (<strong>#${orderId}</strong>) status is now: <strong>${status}</strong>.</p>
        ${noteHtml}
      </div>
    `;

    await sendEmail(to, subject, html);
  } catch (err) {
    console.error("Failed to send order status email:", err.message);
  }
};