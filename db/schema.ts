import { pgTable, serial, text, timestamp, jsonb } from "drizzle-orm/pg-core";

export const phieu03Submissions = pgTable("phieu_03_submissions", {
  id: serial("id").primaryKey(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  quy: text("quy"),
  nam: text("nam"),
  uyBan: text("uy_ban"),
  tinhTp: text("tinh_tp"),
  maTinh: text("ma_tinh"),
  xaPhuong: text("xa_phuong"),
  maXa: text("ma_xa").array(),
  thonAp: text("thon_ap"),
  phone: text("phone"),
  fax: text("fax"),
  email: text("email"),
  coCongTrinh: text("co_cong_trinh"),
  donViThucHien: jsonb("don_vi_thuc_hien"),
  congTrinhXayDung: jsonb("cong_trinh_xay_dung"),
  nhaOHoanThanh: jsonb("nha_o_hoan_thanh"),
  nguoiCungCapThongTin: jsonb("nguoi_cung_cap_thong_tin"),
});
