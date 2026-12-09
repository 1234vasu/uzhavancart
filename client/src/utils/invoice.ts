import { formatINR } from "../data/agrovoroData";
import type { AdminSettings, Order } from "../types";

export function downloadInvoice(order: Order, settings: AdminSettings) {
  const rows = order.items
    .map(
      (item, index) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #e5e7eb;">${index + 1}</td>
        <td style="padding:10px;border-bottom:1px solid #e5e7eb;">${item.name}</td>
        <td style="padding:10px;border-bottom:1px solid #e5e7eb;text-align:center;">${item.quantity}</td>
        <td style="padding:10px;border-bottom:1px solid #e5e7eb;text-align:right;">${formatINR(item.unitPrice)}</td>
        <td style="padding:10px;border-bottom:1px solid #e5e7eb;text-align:center;">${item.gstRate}%</td>
        <td style="padding:10px;border-bottom:1px solid #e5e7eb;text-align:right;">${formatINR(item.unitPrice * item.quantity)}</td>
      </tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>UzhavanKart Tax Invoice - ${order.id}</title>
</head>
<body style="font-family:Inter,Arial,sans-serif;color:#263238;margin:40px;background:#fff;">
  <div style="max-width:800px;margin:auto;border:1px solid #d1d5db;border-radius:12px;padding:32px;">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #1B5E20;padding-bottom:20px;margin-bottom:24px;">
      <div>
        <h1 style="margin:0;color:#1B5E20;font-size:28px;">UzhavanKart</h1>
        <p style="margin:4px 0 0;font-size:12px;color:#795548;">Smart Tools for Better Farming</p>
        <p style="margin:8px 0 0;font-size:12px;color:#4b5563;">${settings.address}</p>
        <p style="margin:2px 0 0;font-size:12px;color:#4b5563;">GSTIN: ${settings.gstin} | Phone: ${settings.phone}</p>
      </div>
      <div style="text-align:right;">
        <div style="font-size:18px;font-weight:700;color:#1B5E20;">TAX INVOICE</div>
        <div style="font-size:13px;margin-top:6px;">Invoice / Order ID: <strong>${order.id}</strong></div>
        <div style="font-size:13px;">Date: ${order.orderDate}</div>
        <div style="font-size:13px;">Tracking: ${order.trackingNumber}</div>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;margin-bottom:24px;font-size:13px;">
      <div>
        <strong style="color:#795548;">Billed & Shipped To:</strong><br/>
        ${order.customerName}<br/>
        ${order.address}<br/>
        ${order.district}, ${order.state} - ${order.pinCode}<br/>
        Mobile: ${order.mobile} | Email: ${order.email}
      </div>
      <div style="text-align:right;">
        <strong style="color:#795548;">Payment Details:</strong><br/>
        Method: ${order.paymentMethod}<br/>
        Status: ${order.paymentStatus}<br/>
        Order Status: ${order.status}
      </div>
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:24px;">
      <thead>
        <tr style="background:#F8F7F0;color:#1B5E20;text-align:left;">
          <th style="padding:10px;">#</th>
          <th style="padding:10px;">Tool / Equipment</th>
          <th style="padding:10px;text-align:center;">Qty</th>
          <th style="padding:10px;text-align:right;">Unit Price</th>
          <th style="padding:10px;text-align:center;">GST</th>
          <th style="padding:10px;text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div style="max-width:300px;margin-left:auto;font-size:13px;">
      <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Subtotal:</span><span>${formatINR(order.subtotal)}</span></div>
      <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Discount ${order.couponCode ? `(${order.couponCode})` : ""}:</span><span>-${formatINR(order.discount)}</span></div>
      <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>GST Breakdown:</span><span>${formatINR(order.gstAmount)}</span></div>
      <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Shipping Charges:</span><span>${order.shippingCharge === 0 ? "FREE" : formatINR(order.shippingCharge)}</span></div>
      <div style="display:flex;justify-content:space-between;padding:10px 0;margin-top:6px;border-top:2px solid #1B5E20;font-size:16px;font-weight:700;color:#1B5E20;">
        <span>Grand Total (INR):</span><span>${formatINR(order.totalAmount)}</span>
      </div>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${order.id}-UzhavanKart-Invoice.html`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function downloadCSVReport(
  filename: string,
  headers: string[],
  rows: (string | number)[][],
) {
  const csv = [
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
