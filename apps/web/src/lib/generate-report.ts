import html2canvas from "html2canvas";
import type { ProjectDetail, SettlementsResponse } from "@workspace/api-client-react";
import { generateAvatarSvg } from "./avatar";

function formatRupees(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount);
}

function formatDate(dateStr: string | Date) {
  const date = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function avatarB64(name: string, size = 32): string {
  const svg = generateAvatarSvg(name, size);
  return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
}

export async function generateProjectReport(project: ProjectDetail, settlements: SettlementsResponse) {
  const el = document.createElement("div");
  el.style.cssText = "position:fixed;left:-9999px;top:0;width:720px;background:#fff;font-family:Georgia,'Times New Roman',Times,serif;z-index:-1;";

  const totalSpend = project.expenses.reduce((sum, e) => sum + e.amount, 0);

  el.innerHTML = `
    <div style="width:720px;background:#fff;font-family:Georgia,'Times New Roman',Times,serif;">

      <!-- Header -->
      <div style="background:linear-gradient(135deg,#0d9488,#059669);padding:28px 36px 22px;color:#fff;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div>
            <div style="font-size:11px;font-weight:600;letter-spacing:2px;opacity:0.75;text-transform:uppercase;margin-bottom:4px;font-family:Georgia,serif;">SplitEase Report</div>
            <div style="font-size:28px;font-weight:700;line-height:1.15;font-family:Georgia,serif;">${project.name}</div>
            ${project.description ? `<div style="font-size:13px;opacity:0.8;margin-top:4px;font-family:Georgia,serif;">${project.description}</div>` : ""}
          </div>
          <div style="text-align:right;font-size:11px;opacity:0.8;">
            <div style="font-weight:600;">Generated</div>
            <div>${formatDate(new Date())}</div>
            <div style="margin-top:4px;font-weight:600;">Created</div>
            <div>${formatDate(project.createdAt)}</div>
          </div>
        </div>

        <!-- Pills -->
        <div style="display:flex;gap:12px;margin-top:20px;">
          <div style="background:rgba(255,255,255,0.2);border-radius:10px;padding:10px 18px;">
            <div style="font-size:10px;font-weight:600;opacity:0.8;text-transform:uppercase;letter-spacing:1px;font-family:Georgia,serif;">Total Spend</div>
            <div style="font-size:20px;font-weight:700;font-family:Georgia,serif;">${formatRupees(totalSpend)}</div>
          </div>
          <div style="background:rgba(255,255,255,0.2);border-radius:10px;padding:10px 18px;">
            <div style="font-size:10px;font-weight:600;opacity:0.8;text-transform:uppercase;letter-spacing:1px;font-family:Georgia,serif;">Members</div>
            <div style="font-size:20px;font-weight:700;font-family:Georgia,serif;">${project.members.length}</div>
          </div>
          <div style="background:rgba(255,255,255,0.2);border-radius:10px;padding:10px 18px;">
            <div style="font-size:10px;font-weight:600;opacity:0.8;text-transform:uppercase;letter-spacing:1px;font-family:Georgia,serif;">Expenses</div>
            <div style="font-size:20px;font-weight:700;font-family:Georgia,serif;">${project.expenses.length}</div>
          </div>
        </div>
      </div>

      <div style="padding:28px 36px;">

        <!-- Members -->
        <div style="margin-bottom:24px;">
          <div style="font-size:11px;font-weight:700;color:#0d9488;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:12px;font-family:Georgia,serif;">Members</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            ${project.members.map(m => `
              <div style="display:flex;align-items:center;gap:8px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:50px;padding:5px 12px 5px 5px;">
                <img src="${avatarB64(m.name, 30)}" width="30" height="30" style="border-radius:50%;" />
                <span style="font-weight:600;font-size:13px;color:#1a1a1a;font-family:Georgia,serif;">${m.name}</span>
              </div>
            `).join("")}
          </div>
        </div>

        <!-- Expenses Table -->
        <div style="margin-bottom:24px;">
          <div style="font-size:11px;font-weight:700;color:#0d9488;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:12px;font-family:Georgia,serif;">Expense Details</div>
          <table style="width:100%;border-collapse:collapse;font-family:Georgia,serif;">
            <thead>
              <tr style="background:#f8fafc;">
                <th style="text-align:left;padding:8px 12px;font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;border-bottom:2px solid #e2e8f0;">Description</th>
                <th style="text-align:left;padding:8px 12px;font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;border-bottom:2px solid #e2e8f0;">Paid By</th>
                <th style="text-align:left;padding:8px 12px;font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;border-bottom:2px solid #e2e8f0;">Split Among</th>
                <th style="text-align:right;padding:8px 12px;font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;border-bottom:2px solid #e2e8f0;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${project.expenses.map((e, i) => {
                const splitNames = e.splitAmong.map(id => project.members.find(m => m.id === id)?.name).filter(Boolean).join(", ");
                return `
                  <tr style="background:${i % 2 === 0 ? "#ffffff" : "#f8fafc"};">
                    <td style="padding:9px 12px;font-weight:600;font-size:13px;color:#1a1a1a;border-bottom:1px solid #f1f5f9;">${e.description}</td>
                    <td style="padding:9px 12px;font-size:13px;color:#0d9488;font-weight:600;border-bottom:1px solid #f1f5f9;">
                      <span style="display:inline-flex;align-items:center;gap:5px;">
                        <img src="${avatarB64(e.paidByName ?? "", 22)}" width="22" height="22" style="border-radius:50%;vertical-align:middle;" />
                        ${e.paidByName}
                      </span>
                    </td>
                    <td style="padding:9px 12px;font-size:12px;color:#64748b;border-bottom:1px solid #f1f5f9;">${splitNames}</td>
                    <td style="padding:9px 12px;font-weight:700;font-size:13px;color:#1a1a1a;text-align:right;border-bottom:1px solid #f1f5f9;">${formatRupees(e.amount)}</td>
                  </tr>
                `;
              }).join("")}
              <tr style="background:#f0fdf4;">
                <td colspan="3" style="padding:10px 12px;font-weight:800;font-size:13px;color:#1a1a1a;text-align:right;border-top:2px solid #bbf7d0;font-family:Georgia,serif;">Total</td>
                <td style="padding:10px 12px;font-weight:800;font-size:15px;color:#0d9488;text-align:right;border-top:2px solid #bbf7d0;font-family:Georgia,serif;">${formatRupees(totalSpend)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Settlements -->
        <div style="margin-bottom:24px;">
          <div style="font-size:11px;font-weight:700;color:#0d9488;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:12px;font-family:Georgia,serif;">How to Settle Up</div>
          ${settlements.settlements.length === 0 ? `
            <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:18px;text-align:center;">
              <div style="font-size:22px;margin-bottom:6px;">🎉</div>
              <div style="font-weight:700;color:#059669;font-size:14px;font-family:Georgia,serif;">Everyone is settled up!</div>
            </div>
          ` : `
            <div style="border-radius:12px;border:1px solid #e2e8f0;overflow:hidden;">
              ${settlements.settlements.map((s, i) => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 16px;background:${i % 2 === 0 ? "#ffffff" : "#f8fafc"};border-bottom:1px solid #f1f5f9;">
                  <div style="display:flex;align-items:center;gap:8px;font-size:13px;font-family:Georgia,serif;">
                    <img src="${avatarB64(s.from, 26)}" width="26" height="26" style="border-radius:50%;" />
                    <span style="font-weight:700;">${s.from}</span>
                    <span style="color:#94a3b8;font-size:16px;">→</span>
                    <img src="${avatarB64(s.to, 26)}" width="26" height="26" style="border-radius:50%;" />
                    <span style="font-weight:700;">${s.to}</span>
                  </div>
                  <span style="font-weight:700;font-size:14px;color:#0d9488;font-family:Georgia,serif;">${formatRupees(s.amount)}</span>
                </div>
              `).join("")}
            </div>
          `}
        </div>

        <!-- Footer -->
        <div style="text-align:center;padding-top:16px;border-top:2px solid #f0fdf4;font-family:Georgia,serif;">
          <span style="color:#94a3b8;font-size:12px;">Generated by <strong style="color:#0d9488;">SplitEase</strong> · Created by <strong style="color:#0d9488;">Akashdeep</strong> · ${formatDate(new Date())}</span>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(el);

  try {
    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      width: 720,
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
