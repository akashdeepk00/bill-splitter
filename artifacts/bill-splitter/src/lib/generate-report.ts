import html2canvas from "html2canvas";
import type { ProjectDetail, SettlementsResponse } from "@workspace/api-client-react";

function formatRupees(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount);
}

function formatDate(dateStr: string | Date) {
  const date = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export async function generateProjectReport(project: ProjectDetail, settlements: SettlementsResponse) {
  const el = document.createElement("div");
  el.style.cssText = `
    position: fixed;
    left: -9999px;
    top: 0;
    width: 800px;
    background: #ffffff;
    font-family: 'Inter', 'Segoe UI', sans-serif;
    padding: 0;
    z-index: -1;
  `;

  const totalSpend = project.expenses.reduce((sum, e) => sum + e.amount, 0);

  el.innerHTML = `
    <div style="background:#ffffff; width:800px; padding:0;">
      <!-- Header -->
      <div style="background:linear-gradient(135deg,#0d9488,#059669); padding:40px 48px 32px; color:#fff;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div>
            <div style="font-size:13px; font-weight:600; letter-spacing:2px; opacity:0.8; text-transform:uppercase; margin-bottom:8px;">SplitEase Report</div>
            <div style="font-size:34px; font-weight:800; line-height:1.1;">${project.name}</div>
            ${project.description ? `<div style="font-size:15px; opacity:0.85; margin-top:8px;">${project.description}</div>` : ""}
          </div>
          <div style="text-align:right; opacity:0.85; font-size:13px;">
            <div style="font-weight:600;">Generated on</div>
            <div>${formatDate(new Date())}</div>
            <div style="margin-top:8px; font-weight:600;">Created on</div>
            <div>${formatDate(project.createdAt)}</div>
          </div>
        </div>

        <!-- Summary Pills -->
        <div style="display:flex; gap:16px; margin-top:28px;">
          <div style="background:rgba(255,255,255,0.2); border-radius:12px; padding:12px 20px;">
            <div style="font-size:11px; font-weight:600; opacity:0.8; text-transform:uppercase; letter-spacing:1px;">Total Spend</div>
            <div style="font-size:22px; font-weight:800;">${formatRupees(totalSpend)}</div>
          </div>
          <div style="background:rgba(255,255,255,0.2); border-radius:12px; padding:12px 20px;">
            <div style="font-size:11px; font-weight:600; opacity:0.8; text-transform:uppercase; letter-spacing:1px;">Members</div>
            <div style="font-size:22px; font-weight:800;">${project.members.length}</div>
          </div>
          <div style="background:rgba(255,255,255,0.2); border-radius:12px; padding:12px 20px;">
            <div style="font-size:11px; font-weight:600; opacity:0.8; text-transform:uppercase; letter-spacing:1px;">Expenses</div>
            <div style="font-size:22px; font-weight:800;">${project.expenses.length}</div>
          </div>
        </div>
      </div>

      <div style="padding:40px 48px;">

        <!-- Members -->
        <div style="margin-bottom:36px;">
          <div style="font-size:13px; font-weight:700; color:#0d9488; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:16px;">Members</div>
          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            ${project.members.map(m => `
              <div style="display:flex; align-items:center; gap:10px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:50px; padding:8px 16px 8px 10px;">
                <div style="width:32px; height:32px; border-radius:50%; background:#0d9488; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:14px; flex-shrink:0;">${m.name.charAt(0).toUpperCase()}</div>
                <span style="font-weight:600; font-size:14px; color:#1a1a1a;">${m.name}</span>
              </div>
            `).join("")}
          </div>
        </div>

        <!-- Expenses Table -->
        <div style="margin-bottom:36px;">
          <div style="font-size:13px; font-weight:700; color:#0d9488; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:16px;">Expense Details</div>
          <table style="width:100%; border-collapse:collapse;">
            <thead>
              <tr style="background:#f8fafc;">
                <th style="text-align:left; padding:10px 14px; font-size:12px; font-weight:700; color:#64748b; text-transform:uppercase; letter-spacing:0.5px; border-bottom:2px solid #e2e8f0;">Description</th>
                <th style="text-align:left; padding:10px 14px; font-size:12px; font-weight:700; color:#64748b; text-transform:uppercase; letter-spacing:0.5px; border-bottom:2px solid #e2e8f0;">Paid By</th>
                <th style="text-align:left; padding:10px 14px; font-size:12px; font-weight:700; color:#64748b; text-transform:uppercase; letter-spacing:0.5px; border-bottom:2px solid #e2e8f0;">Split Among</th>
                <th style="text-align:right; padding:10px 14px; font-size:12px; font-weight:700; color:#64748b; text-transform:uppercase; letter-spacing:0.5px; border-bottom:2px solid #e2e8f0;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${project.expenses.map((e, i) => {
                const splitNames = e.splitAmong.map(id => project.members.find(m => m.id === id)?.name).filter(Boolean).join(", ");
                return `
                  <tr style="background:${i % 2 === 0 ? "#ffffff" : "#f8fafc"};">
                    <td style="padding:12px 14px; font-weight:600; font-size:14px; color:#1a1a1a; border-bottom:1px solid #f1f5f9;">${e.description}</td>
                    <td style="padding:12px 14px; font-size:14px; color:#0d9488; font-weight:600; border-bottom:1px solid #f1f5f9;">${e.paidByName}</td>
                    <td style="padding:12px 14px; font-size:13px; color:#64748b; border-bottom:1px solid #f1f5f9;">${splitNames}</td>
                    <td style="padding:12px 14px; font-weight:700; font-size:14px; color:#1a1a1a; text-align:right; border-bottom:1px solid #f1f5f9;">${formatRupees(e.amount)}</td>
                  </tr>
                `;
              }).join("")}
              <tr style="background:#f0fdf4;">
                <td colspan="3" style="padding:14px; font-weight:800; font-size:14px; color:#1a1a1a; text-align:right; border-top:2px solid #bbf7d0;">Total</td>
                <td style="padding:14px; font-weight:800; font-size:16px; color:#0d9488; text-align:right; border-top:2px solid #bbf7d0;">${formatRupees(totalSpend)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Balances -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:24px; margin-bottom:36px;">
          <div>
            <div style="font-size:13px; font-weight:700; color:#0d9488; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:16px;">Individual Balances</div>
            <div style="border-radius:14px; border:1px solid #e2e8f0; overflow:hidden;">
              ${settlements.balances.map((b, i) => `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 16px; background:${i % 2 === 0 ? "#ffffff" : "#f8fafc"}; border-bottom:1px solid #f1f5f9;">
                  <span style="font-weight:600; font-size:14px;">${b.memberName}</span>
                  <span style="font-weight:700; font-size:14px; color:${b.balance > 0 ? "#059669" : b.balance < 0 ? "#e11d48" : "#64748b"};">
                    ${b.balance > 0 ? "+" : ""}${formatRupees(b.balance)}
                  </span>
                </div>
              `).join("")}
            </div>
          </div>

          <div>
            <div style="font-size:13px; font-weight:700; color:#0d9488; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:16px;">How to Settle Up</div>
            ${settlements.settlements.length === 0 ? `
              <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:14px; padding:24px; text-align:center;">
                <div style="font-size:24px; margin-bottom:8px;">🎉</div>
                <div style="font-weight:700; color:#059669; font-size:15px;">Everyone is settled up!</div>
              </div>
            ` : `
              <div style="border-radius:14px; border:1px solid #e2e8f0; overflow:hidden;">
                ${settlements.settlements.map((s, i) => `
                  <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 16px; background:${i % 2 === 0 ? "#ffffff" : "#f8fafc"}; border-bottom:1px solid #f1f5f9;">
                    <div style="font-size:14px;">
                      <span style="font-weight:700;">${s.from}</span>
                      <span style="color:#64748b; margin:0 8px;">→</span>
                      <span style="font-weight:700;">${s.to}</span>
                    </div>
                    <span style="font-weight:700; font-size:14px; color:#0d9488;">${formatRupees(s.amount)}</span>
                  </div>
                `).join("")}
              </div>
            `}
          </div>
        </div>

        <!-- Footer -->
        <div style="text-align:center; padding-top:20px; border-top:2px solid #f0fdf4; color:#94a3b8; font-size:12px;">
          Generated by <strong style="color:#0d9488;">SplitEase</strong> • ${formatDate(new Date())}
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(el);

  try {
    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      width: 800,
      logging: false,
    });

    const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${project.name.replace(/[^a-z0-9]/gi, "_")}_report.jpg`;
    link.click();
  } finally {
    document.body.removeChild(el);
  }
}
