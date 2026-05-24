import { z } from "zod";

// ── Helpers ────────────────────────────────────────────────────────────────

export const phoneRe = /^(0[3-9][0-9]{8}|\+84[3-9][0-9]{8})$/;
const yearRe = /^\d{4}$/;

const optionalPhone = z
  .string()
  .optional()
  .refine((v) => !v || phoneRe.test(v.replace(/\s/g, "")), {
    message: "Số điện thoại không hợp lệ (VD: 0912345678)",
  });

const optionalMonth = z
  .string()
  .optional()
  .refine((v) => !v || (parseInt(v) >= 1 && parseInt(v) <= 12), {
    message: "Tháng phải từ 1 đến 12",
  });

const optionalYear = z
  .string()
  .optional()
  .refine((v) => !v || yearRe.test(v), { message: "Năm phải là 4 chữ số" });

const optionalNonNegative = z
  .string()
  .optional()
  .refine((v) => !v || parseFloat(v) >= 0, { message: "Phải ≥ 0" });

// ── Row schemas ────────────────────────────────────────────────────────────

export const constructionRowSchema = z
  .object({
    tenCongTrinh:   z.string(),
    loaiCongTrinh:  z.string(),
    maNganh:        z.string(),
    khoiCongThang:  optionalMonth,
    khoiCongNam:    optionalYear,
    hoanThanhThang: optionalMonth,
    hoanThanhNam:   optionalYear,
    tongGiaTri:     z.string(),
    thucHienQuy:    optionalNonNegative,
    duTinhQuy:      optionalNonNegative,
    congDon:        optionalNonNegative,
  })
  .superRefine((row, ctx) => {
    const anyFilled = Object.values(row).some((v) => v?.trim());
    if (!anyFilled) return;

    if (!row.tenCongTrinh.trim())
      ctx.addIssue({ code: "custom", path: ["tenCongTrinh"], message: "Cần nhập tên công trình" });
    if (!row.loaiCongTrinh.trim())
      ctx.addIssue({ code: "custom", path: ["loaiCongTrinh"], message: "Bắt buộc" });
    if (!row.maNganh.trim())
      ctx.addIssue({ code: "custom", path: ["maNganh"], message: "Bắt buộc" });

    if (!row.tongGiaTri.trim())
      ctx.addIssue({ code: "custom", path: ["tongGiaTri"], message: "Bắt buộc" });
    else if (parseFloat(row.tongGiaTri) < 0)
      ctx.addIssue({ code: "custom", path: ["tongGiaTri"], message: "Phải ≥ 0" });

    if (
      row.khoiCongNam && row.hoanThanhNam &&
      yearRe.test(row.khoiCongNam) && yearRe.test(row.hoanThanhNam)
    ) {
      const start = parseInt(row.khoiCongNam) * 12 + parseInt(row.khoiCongThang ?? "0");
      const end   = parseInt(row.hoanThanhNam) * 12 + parseInt(row.hoanThanhThang ?? "0");
      if (end < start)
        ctx.addIssue({ code: "custom", path: ["hoanThanhNam"], message: "Hoàn thành phải sau khởi công" });
    }

    if (row.tongGiaTri && row.thucHienQuy && row.duTinhQuy) {
      const total   = parseFloat(row.tongGiaTri);
      const done    = parseFloat(row.thucHienQuy);
      const planned = parseFloat(row.duTinhQuy);
      if (!isNaN(total) && !isNaN(done) && !isNaN(planned) && done + planned > total)
        ctx.addIssue({ code: "custom", path: ["thucHienQuy"], message: "Thực hiện + dự tính vượt tổng giá trị" });
    }
  });

export const nhaORowSchema = z
  .object({
    tenCongTrinh:    z.string(),
    loaiCongTrinh:   z.string(),
    maCongTrinh:     z.string(),
    khoiCongThang:   optionalMonth,
    khoiCongNam:     optionalYear,
    dienTich:        z.string().optional(),
    giaTriHoanThanh: optionalNonNegative,
  })
  .superRefine((row, ctx) => {
    const anyFilled = Object.values(row).some((v) => v?.trim());
    if (!anyFilled) return;

    if (!row.tenCongTrinh.trim())
      ctx.addIssue({ code: "custom", path: ["tenCongTrinh"], message: "Cần nhập tên công trình" });
    if (!row.loaiCongTrinh.trim())
      ctx.addIssue({ code: "custom", path: ["loaiCongTrinh"], message: "Bắt buộc" });
    if (!row.maCongTrinh.trim())
      ctx.addIssue({ code: "custom", path: ["maCongTrinh"], message: "Bắt buộc" });

    if (row.dienTich?.trim()) {
      const v = parseFloat(row.dienTich);
      if (isNaN(v) || v <= 0)
        ctx.addIssue({ code: "custom", path: ["dienTich"], message: "Phải > 0" });
    }
  });

// ── Top-level schema ───────────────────────────────────────────────────────

export const phieu03Schema = z
  .object({
    quy: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập quý")
      .refine((v) => ["1", "2", "3", "4"].includes(v), { message: "Quý phải từ 1 đến 4" }),

    nam: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập năm")
      .refine((v) => yearRe.test(v), { message: "Năm phải là 4 chữ số" })
      .refine((v) => { const y = parseInt(v); return y >= 2000 && y <= 2100; }, {
        message: "Năm phải trong khoảng 2000–2100",
      }),

    uyBan:    z.string().trim().min(1, "Vui lòng nhập tên ủy ban"),
    tinhTP:   z.string().trim().min(1, "Vui lòng nhập tỉnh/TP"),
    maTinh:   z.string().optional(),
    xaPhuong: z.string().trim().min(1, "Vui lòng nhập xã/phường"),
    maXa:     z.array(z.string()).optional(),
    thonAp:   z.string().optional(),

    phone: optionalPhone,
    fax:   z.string().optional(),
    email: z
      .string()
      .optional()
      .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
        message: "Email không hợp lệ",
      }),

    coCongTrinh: z
      .enum(["co", "khong"] as const)
      .refine((v) => v !== undefined, { message: "Vui lòng chọn một trong hai" }),

    donViThucHien: z.object({
      thueDN:    z.boolean(),
      tuXayDung: z.boolean(),
    }),

    congTrinhXayDung: z.array(constructionRowSchema),
    nhaOHoanThanh:    z.array(nhaORowSchema),

    nguoiCungCapThongTin: z.object({
      hoTen:     z.string().trim().min(1, "Vui lòng nhập họ tên"),
      dienThoai: optionalPhone,
      chucVu:    z.string().optional(),
      phongBan:  z.string().optional(),
    }),
  })
  .superRefine((data, ctx) => {
    if (
      data.coCongTrinh === "co" &&
      !data.donViThucHien.thueDN &&
      !data.donViThucHien.tuXayDung
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["donViThucHien"],
        message: "Vui lòng chọn ít nhất một đơn vị thực hiện",
      });
    }

    const endInterview =
      data.coCongTrinh === "khong" ||
      (data.coCongTrinh === "co" &&
        data.donViThucHien.thueDN &&
        !data.donViThucHien.tuXayDung);

    if (!endInterview && data.coCongTrinh === "co") {
      const hasRow = data.congTrinhXayDung.some((r) => r.tenCongTrinh.trim());
      if (!hasRow)
        ctx.addIssue({
          code: "custom",
          path: ["congTrinhXayDung"],
          message: "Vui lòng nhập ít nhất một công trình (Mục II)",
        });
    }
  });

export type Phieu03Body = z.infer<typeof phieu03Schema>;

// ── Error path → flat UI key mapper ───────────────────────────────────────
// Maps Zod issue paths to the flat keys used by the form's `errors` state.

export function mapZodErrors(error: z.ZodError): Record<string, string> {
  const flat: Record<string, string> = {};

  for (const issue of error.issues) {
    const p = issue.path;
    let key: string;

    if (p[0] === "congTrinhXayDung" && typeof p[1] === "number" && p[2]) {
      key = `row_${p[1]}_${String(p[2])}`;
    } else if (p[0] === "nhaOHoanThanh" && typeof p[1] === "number" && p[2]) {
      key = `nhaO_${p[1]}_${String(p[2])}`;
    } else if (p[0] === "congTrinhXayDung") {
      key = "rows";
    } else if (p[0] === "nguoiCungCapThongTin") {
      const sub = p[1];
      if (sub === "hoTen") key = "providerName";
      else if (sub === "dienThoai") key = "providerPhone";
      else key = String(sub);
    } else if (p.length === 0) {
      key = "_form";
    } else {
      key = String(p[0]);
    }

    if (!flat[key]) flat[key] = issue.message;
  }

  return flat;
}
