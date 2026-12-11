const orderConfirmationTemplate = (order, user = {}) => {
  const itemsRows = (order.items || [])
    .map((item) => {
      const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 0);
      return `
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.name}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${item.quantity}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">${Number(item.price).toFixed(2)}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">${lineTotal.toFixed(2)}</td>
        </tr>
      `;
    })
    .join('');

  return `
    <div dir="ltr" style="font-family: Arial, sans-serif; line-height: 1.6; color: #222;">
      <h2>Hello ${user.username || 'Customer'}, your order has been confirmed</h2>
      <p><strong>Order ID:</strong> ${order._id}</p>
      <p><strong>Payment Method:</strong> ${order.paymentMethod || 'cash'}</p>

      <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
        <thead>
          <tr style="background-color: #f4f4f4;">
            <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Product</th>
            <th style="padding: 8px; border: 1px solid #ddd; text-align: center;">Quantity</th>
            <th style="padding: 8px; border: 1px solid #ddd; text-align: right;">Price</th>
            <th style="padding: 8px; border: 1px solid #ddd; text-align: right;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>

      <div style="margin-top: 16px;">
        ${order.subtotal !== undefined ? `<p><strong>Subtotal:</strong> ${Number(order.subtotal).toFixed(2)}</p>` : ''}
        ${order.discount !== undefined ? `<p><strong>Discount:</strong> ${Number(order.discount).toFixed(2)}</p>` : ''}
        ${order.shippingFee !== undefined ? `<p><strong>Shipping Fee:</strong> ${Number(order.shippingFee).toFixed(2)}</p>` : ''}
        ${order.tax !== undefined ? `<p><strong>Tax:</strong> ${Number(order.tax).toFixed(2)}</p>` : ''}
        <p style="font-size: 16px;"><strong>Total Price:</strong> ${Number(order.totalPrice || 0).toFixed(2)}</p>
      </div>
    </div>
  `;
};

export default orderConfirmationTemplate;