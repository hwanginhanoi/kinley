"use client";

import { useState } from "react";
import { phieu03Schema, mapZodErrors } from "@/lib/schemas/phieu-03";

interface ConstructionRow {
  tenCongTrinh: string;
  loaiCongTrinh: string;
  maNganh: string;
  khoiCongThang: string;
  khoiCongNam: string;
  hoanThanhThang: string;
  hoanThanhNam: string;
  tongGiaTri: string;
  thucHienQuy: string;
  duTinhQuy: string;
  congDon: string;
}

interface NhaORow {
  tenCongTrinh: string;
  loaiCongTrinh: string;
  maCongTrinh: string;
  khoiCongThang: string;
  khoiCongNam: string;
  dienTich: string;
  giaTriHoanThanh: string;
}

type Errors = Partial<Record<string, string>>;

const emptyRow = (): ConstructionRow => ({
  tenCongTrinh: "",
  loaiCongTrinh: "",
  maNganh: "",
  khoiCongThang: "",
  khoiCongNam: "",
  hoanThanhThang: "",
  hoanThanhNam: "",
  tongGiaTri: "",
  thucHienQuy: "",
  duTinhQuy: "",
  congDon: "",
});

const emptyNhaORow = (): NhaORow => ({
  tenCongTrinh: "",
  loaiCongTrinh: "",
  maCongTrinh: "",
  khoiCongThang: "",
  khoiCongNam: "",
  dienTich: "",
  giaTriHoanThanh: "",
});

function Err({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="text-red-500 text-xs mt-0.5">{msg}</p>;
}

export default function Phieu03XDXQForm() {
  const [quy, setQuy] = useState("");
  const [nam, setNam] = useState("");

  // Section I
  const [uyBan, setUyBan] = useState("");
  const [tinhTP, setTinhTP] = useState("");
  const [maTinh, setMaTinh] = useState("");
  const [xaPhuong, setXaPhuong] = useState("");
  const [maXa, setMaXa] = useState(["", "", "", ""]);
  const [thonAp, setThonAp] = useState("");
  const [phone, setPhone] = useState("");
  const [fax, setFax] = useState("");
  const [email, setEmail] = useState("");

  // Question 3
  const [coCongTrinh, setCoCongTrinh] = useState<"co" | "khong" | null>(null);
  const [donViThucHien, setDonViThucHien] = useState<{
    thueDN: boolean;
    tuXayDung: boolean;
  }>({ thueDN: false, tuXayDung: false });

  // Section II
  const [rows, setRows] = useState<ConstructionRow[]>(
    Array.from({ length: 5 }, emptyRow)
  );

  // Section III
  const [nhaORows, setNhaORows] = useState<NhaORow[]>(
    Array.from({ length: 5 }, emptyNhaORow)
  );

  // Information provider
  const [providerName, setProviderName] = useState("");
  const [providerPhone, setProviderPhone] = useState("");
  const [providerPosition, setProviderPosition] = useState("");
  const [providerDept, setProviderDept] = useState("");

  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<"success" | "error" | null>(
    null
  );

  const endInterview =
    coCongTrinh === "khong" ||
    (coCongTrinh === "co" && donViThucHien.thueDN && !donViThucHien.tuXayDung);

  const clearError = (key: string) =>
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  const validate = (): Errors => {
    const result = phieu03Schema.safeParse({
      quy, nam, uyBan, tinhTP, maTinh, xaPhuong, maXa, thonAp,
      phone, fax, email, coCongTrinh, donViThucHien,
      congTrinhXayDung: rows,
      nhaOHoanThanh: nhaORows,
      nguoiCungCapThongTin: {
        hoTen: providerName,
        dienThoai: providerPhone,
        chucVu: providerPosition,
        phongBan: providerDept,
      },
    });
    return result.success ? {} : mapZodErrors(result.error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      // Scroll to the first error
      setTimeout(() => {
        document
          .querySelector("[data-error='true']")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setSubmitResult(null);
    try {
      const res = await fetch("/api/phieu-03", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quy,
          nam,
          uyBan,
          tinhTP,
          maTinh,
          xaPhuong,
          maXa,
          thonAp,
          phone,
          fax,
          email,
          coCongTrinh,
          donViThucHien,
          congTrinhXayDung: rows,
          nhaOHoanThanh: nhaORows,
          nguoiCungCapThongTin: {
            hoTen: providerName,
            dienThoai: providerPhone,
            chucVu: providerPosition,
            phongBan: providerDept,
          },
        }),
      });

      if (res.status === 422) {
        const { errors: serverErrors } = await res.json();
        // Merge Zod fieldErrors into local errors state
        const flat: Record<string, string> = {};
        for (const [field, msgs] of Object.entries(
          serverErrors.fieldErrors as Record<string, string[]>
        )) {
          if (msgs?.[0]) flat[field] = msgs[0];
        }
        if (serverErrors.formErrors?.[0]) {
          flat._form = serverErrors.formErrors[0];
        }
        setErrors(flat);
        setSubmitResult(null);
        return;
      }

      setSubmitResult(res.ok ? "success" : "error");
    } catch {
      setSubmitResult("error");
    } finally {
      setSubmitting(false);
    }
  };

  const updateRow = (
    index: number,
    field: keyof ConstructionRow,
    value: string
  ) => {
    setRows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, [field]: value } : r))
    );
    clearError(`row_${index}_${field}`);
    clearError("rows");
  };

  const addRow = () => setRows((prev) => [...prev, emptyRow()]);

  const sumField = (field: keyof ConstructionRow) =>
    rows.reduce((acc, r) => {
      const n = parseFloat(r[field]);
      return acc + (isNaN(n) ? 0 : n);
    }, 0);

  const formatSum = (field: keyof ConstructionRow) => {
    const s = sumField(field);
    return s === 0 ? "" : s.toLocaleString("vi-VN");
  };

  const updateNhaORow = (index: number, field: keyof NhaORow, value: string) => {
    setNhaORows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, [field]: value } : r))
    );
    clearError(`nhaO_${index}_${field}`);
  };

  const addNhaORow = () => setNhaORows((prev) => [...prev, emptyNhaORow()]);

  const sumNhaOField = (field: keyof NhaORow) =>
    nhaORows.reduce((acc, r) => {
      const n = parseFloat(r[field]);
      return acc + (isNaN(n) ? 0 : n);
    }, 0);

  const formatNhaOSum = (field: keyof NhaORow) => {
    const s = sumNhaOField(field);
    return s === 0 ? "" : s.toLocaleString("vi-VN");
  };

  // Utility: border class for underline inputs
  const uBorder = (key: string) =>
    errors[key] ? "border-b border-red-500" : "border-b border-black";

  // Utility: border class for box inputs
  const bBorder = (key: string) =>
    errors[key] ? "border border-red-500" : "border border-black";

  // Utility: highlight class for inputs inside table cells
  const cellInputCls = (key: string) =>
    errors[key]
      ? "w-full outline-none text-xs bg-red-50 ring-1 ring-red-400 rounded-sm"
      : "w-full outline-none text-xs";

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 print:bg-white print:py-0 print:px-0">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-5xl bg-white border border-black print:border-none"
      >
        {/* Header */}
        <div className="grid grid-cols-2 border-b border-black text-sm">
          <div className="p-2 border-r border-black font-medium">
            Phiếu số 03/XDX_Q
          </div>
          <div className="p-2 font-bold text-center">CỤC THỐNG KÊ</div>
        </div>

        {/* Title */}
        <div className="border-b border-black text-center py-3 px-4">
          <h1 className="font-bold text-base uppercase">
            PHIẾU THU THẬP THÔNG TIN VỀ CÔNG TRÌNH XÂY DỰNG TRÊN ĐỊA BÀN
          </h1>
          <h1 className="font-bold text-base uppercase">XÃ/PHƯỜNG/ĐẶC KHU</h1>
          <div className="flex items-center justify-center gap-2 mt-2 text-sm">
            <span>Quý</span>
            <div data-error={!!errors.quy ? "true" : undefined}>
              <input
                value={quy}
                onChange={(e) => {
                  setQuy(e.target.value);
                  clearError("quy");
                }}
                className={`${uBorder("quy")} w-12 text-center outline-none`}
                placeholder="..."
                maxLength={1}
              />
              <Err msg={errors.quy} />
            </div>
            <span>Năm</span>
            <div data-error={!!errors.nam ? "true" : undefined}>
              <input
                value={nam}
                onChange={(e) => {
                  setNam(e.target.value);
                  clearError("nam");
                }}
                className={`${uBorder("nam")} w-16 text-center outline-none`}
                placeholder="..."
                maxLength={4}
              />
              <Err msg={errors.nam} />
            </div>
          </div>
        </div>

        {/* Note */}
        <div className="border-b border-black text-center py-1 px-4">
          <p className="text-xs italic">
            (Áp dụng đối với xã/phường/đặc khu được chọn mẫu điều tra)
          </p>
        </div>

        {/* Legal notice */}
        <div className="grid grid-cols-2 border-b border-black text-xs">
          <div className="p-3 border-r border-black italic leading-5">
            Thực hiện Quyết định số ..../QĐ-CTK ngày ..... tháng ..... Năm 2025
            của Cục trưởng Cục Thống kê về việc điều tra hoạt động xây dựng.
          </div>
          <div className="p-3 leading-5">
            <p>
              - Nghĩa vụ cung cấp thông tin được quy định theo Luật Thống kê;
            </p>
            <p>
              - Thông tin cung cấp theo phiếu này chỉ nhằm phục vụ công tác
              thống kê và được bảo mật theo Luật định.
            </p>
          </div>
        </div>

        {/* Section I */}
        <div className="px-4 py-2 border-b border-black">
          <h2 className="font-bold text-sm mb-3">I. THÔNG TIN CHUNG</h2>

          {/* Q1 */}
          <div className="mb-3 text-sm" data-error={!!errors.uyBan ? "true" : undefined}>
            <label className="font-semibold">
              1. Ủy ban nhân dân xã/phường/đặc khu:
            </label>
            <input
              value={uyBan}
              onChange={(e) => {
                setUyBan(e.target.value);
                clearError("uyBan");
              }}
              className={`${uBorder("uyBan")} w-full outline-none mt-1 pb-0.5`}
            />
            <Err msg={errors.uyBan} />
          </div>

          {/* Q2 */}
          <div className="mb-3 text-sm">
            <p className="font-semibold mb-2">2. Địa chỉ:</p>

            {/* Province */}
            <div className="flex items-start gap-2 mb-2">
              <div className="flex-1" data-error={!!errors.tinhTP ? "true" : undefined}>
                <span>Tỉnh/TP trực thuộc TW:</span>
                <input
                  value={tinhTP}
                  onChange={(e) => {
                    setTinhTP(e.target.value);
                    clearError("tinhTP");
                  }}
                  className={`${uBorder("tinhTP")} w-full outline-none pb-0.5`}
                />
                <Err msg={errors.tinhTP} />
              </div>
              <input
                value={maTinh}
                onChange={(e) => setMaTinh(e.target.value)}
                className="border border-black w-10 h-7 text-center text-xs outline-none mt-4"
                maxLength={2}
              />
            </div>

            {/* Commune */}
            <div className="flex items-start gap-1 mb-2">
              <div className="flex-1" data-error={!!errors.xaPhuong ? "true" : undefined}>
                <span>Xã/phường/đặc khu:</span>
                <input
                  value={xaPhuong}
                  onChange={(e) => {
                    setXaPhuong(e.target.value);
                    clearError("xaPhuong");
                  }}
                  className={`${uBorder("xaPhuong")} w-full outline-none pb-0.5`}
                />
                <Err msg={errors.xaPhuong} />
              </div>
              <div className="flex gap-1 mt-4">
                {maXa.map((v, i) => (
                  <input
                    key={i}
                    value={v}
                    onChange={(e) => {
                      const updated = [...maXa];
                      updated[i] = e.target.value;
                      setMaXa(updated);
                    }}
                    className="border border-black w-8 h-7 text-center text-xs outline-none"
                    maxLength={1}
                  />
                ))}
              </div>
            </div>

            {/* Street */}
            <div className="mb-2">
              <span>Thôn, ấp (số nhà, đường phố):</span>
              <input
                value={thonAp}
                onChange={(e) => setThonAp(e.target.value)}
                className="border-b border-black w-full outline-none pb-0.5"
              />
            </div>

            {/* Phone & Fax */}
            <div className="flex gap-6 mb-2">
              <div data-error={!!errors.phone ? "true" : undefined}>
                <div className="flex items-center gap-2">
                  <span className="whitespace-nowrap">Số điện thoại liên hệ:</span>
                  <input
                    value={phone}
                    onChange={(e) => { setPhone(e.target.value); clearError("phone"); }}
                    className={`${bBorder("phone")} h-7 px-1 text-sm outline-none w-40`}
                  />
                </div>
                <Err msg={errors.phone} />
              </div>
              <div className="flex items-center gap-2">
                <span>Số Fax:</span>
                <input
                  value={fax}
                  onChange={(e) => setFax(e.target.value)}
                  className="border border-black h-7 px-1 text-sm outline-none w-40"
                />
              </div>
            </div>

            {/* Email */}
            <div data-error={!!errors.email ? "true" : undefined}>
              <div className="flex items-center gap-2">
                <span>Email:</span>
                <input
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearError("email");
                  }}
                  className={`${uBorder("email")} flex-1 outline-none pb-0.5`}
                  type="text"
                />
              </div>
              <Err msg={errors.email} />
            </div>
          </div>

          {/* Q3 */}
          <div className="text-sm">
            <p className="font-semibold mb-2">
              3. Trong quý [trước] hoặc quý [báo cáo] xã/phường/đặc khu có xây
              dựng công trình nào trên địa bàn không?
            </p>

            <div
              className="flex gap-12 mb-3"
              data-error={!!errors.coCongTrinh ? "true" : undefined}
            >
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 border border-black"
                  checked={coCongTrinh === "co"}
                  onChange={() => {
                    setCoCongTrinh(coCongTrinh === "co" ? null : "co");
                    clearError("coCongTrinh");
                  }}
                />
                <span>Có</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 border border-black"
                  checked={coCongTrinh === "khong"}
                  onChange={() => {
                    setCoCongTrinh(coCongTrinh === "khong" ? null : "khong");
                    clearError("coCongTrinh");
                  }}
                />
                <span>Không &gt;&gt; Kết thúc phỏng vấn</span>
              </label>
            </div>
            <Err msg={errors.coCongTrinh} />

            {coCongTrinh === "co" && (
              <div className="ml-4">
                <p className="mb-2 italic text-xs">
                  Nếu có, hoạt động xây dựng của xã/phường/đặc khu do đơn vị
                  nào thực hiện:
                </p>
                <div
                  className="flex gap-12 mb-1"
                  data-error={!!errors.donViThucHien ? "true" : undefined}
                >
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-4 h-4 border border-black"
                      checked={donViThucHien.thueDN}
                      onChange={(e) => {
                        setDonViThucHien((prev) => ({
                          ...prev,
                          thueDN: e.target.checked,
                        }));
                        clearError("donViThucHien");
                      }}
                    />
                    <span>Thuê doanh nghiệp</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-4 h-4 border border-black"
                      checked={donViThucHien.tuXayDung}
                      onChange={(e) => {
                        setDonViThucHien((prev) => ({
                          ...prev,
                          tuXayDung: e.target.checked,
                        }));
                        clearError("donViThucHien");
                      }}
                    />
                    <span>Tự xây dựng hoặc thuê cá thể thi công</span>
                  </label>
                </div>
                <Err msg={errors.donViThucHien} />
                <p className="text-xs italic text-gray-600 mt-1">
                  Nếu chỉ chọn &quot;thuê doanh nghiệp&quot; thì kết thúc phỏng
                  vấn
                </p>
              </div>
            )}

            {endInterview && (
              <div className="mt-3 p-2 bg-yellow-50 border border-yellow-300 text-yellow-800 text-xs rounded">
                KẾT THÚC PHỎNG VẤN
              </div>
            )}
          </div>
        </div>

        {/* Section II */}
        {!endInterview && coCongTrinh === "co" && (
          <div className="px-4 py-2">
            <h2 className="font-bold text-sm mb-1">
              II. CÔNG TRÌNH XÂY DỰNG THỰC HIỆN TRONG KỲ
            </h2>
            <p className="text-xs italic mb-1">
              (Không bao gồm chi phí đền bù, giải phóng mặt bằng, tiền thuê
              mua quyền sử dụng đất)
            </p>
            {errors.rows && (
              <p
                className="text-red-500 text-xs mb-2"
                data-error="true"
              >
                {errors.rows}
              </p>
            )}

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-black p-1 text-center align-middle w-8">
                      TT
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-36">
                      Tên công trình
                      <br />
                      <span className="font-normal italic">
                        (Ghi lần lượt từng công trình xây dựng thực hiện trong kỳ)
                      </span>
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-20">
                      Loại công trình (*)
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-16">
                      Mã ngành (cấp 5)
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-20">
                      Thời gian khởi công
                      <br />
                      <span className="font-normal">(Tháng/năm)</span>
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-20">
                      Thời gian hoàn thành/Dự kiến hoàn thành
                      <br />
                      <span className="font-normal">(Tháng/năm)</span>
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-20">
                      Tổng giá trị công trình
                      <br />
                      <span className="font-normal">(Triệu đồng)</span>
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-20">
                      Thực hiện quý [Trước] [Báo cáo]
                      <br />
                      <span className="font-normal">(Triệu đồng)</span>
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-20">
                      Dự tính quý [Báo cáo]
                      <br />
                      <span className="font-normal">(Triệu đồng)</span>
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-20">
                      Cộng dồn từ đầu năm đến cuối quý [Báo cáo]
                      <br />
                      <span className="font-normal">(Triệu đồng)</span>
                    </th>
                  </tr>
                  <tr className="bg-gray-100">
                    {["A", "B", "C", "D", "E", "G", "1", "2", "3", "4"].map(
                      (col) => (
                        <th
                          key={col}
                          className="border border-black p-1 text-center font-medium"
                        >
                          {col}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="border border-black p-1 text-center text-gray-500">
                        {i + 1}
                      </td>
                      <td
                        className="border border-black p-0.5"
                        title={errors[`row_${i}_tenCongTrinh`]}
                      >
                        <textarea
                          value={row.tenCongTrinh}
                          onChange={(e) =>
                            updateRow(i, "tenCongTrinh", e.target.value)
                          }
                          className={`w-full outline-none resize-none text-xs leading-tight min-h-[3rem] ${errors[`row_${i}_tenCongTrinh`] ? "bg-red-50 ring-1 ring-red-400 rounded-sm" : ""}`}
                          rows={2}
                        />
                      </td>
                      <td
                        className="border border-black p-0.5"
                        title={errors[`row_${i}_loaiCongTrinh`]}
                      >
                        <input
                          value={row.loaiCongTrinh}
                          onChange={(e) =>
                            updateRow(i, "loaiCongTrinh", e.target.value)
                          }
                          className={cellInputCls(`row_${i}_loaiCongTrinh`)}
                        />
                      </td>
                      <td
                        className="border border-black p-0.5"
                        title={errors[`row_${i}_maNganh`]}
                      >
                        <input
                          value={row.maNganh}
                          onChange={(e) =>
                            updateRow(i, "maNganh", e.target.value)
                          }
                          className={cellInputCls(`row_${i}_maNganh`)}
                        />
                      </td>
                      <td className="border border-black p-0.5">
                        <div className="flex gap-0.5">
                          <input
                            value={row.khoiCongThang}
                            onChange={(e) =>
                              updateRow(i, "khoiCongThang", e.target.value)
                            }
                            className={`w-8 outline-none text-xs border-b text-center ${errors[`row_${i}_khoiCongThang`] ? "border-red-400 bg-red-50" : "border-gray-300"}`}
                            title={errors[`row_${i}_khoiCongThang`]}
                            placeholder="T"
                            maxLength={2}
                          />
                          <span className="text-gray-400">/</span>
                          <input
                            value={row.khoiCongNam}
                            onChange={(e) =>
                              updateRow(i, "khoiCongNam", e.target.value)
                            }
                            className={`w-12 outline-none text-xs border-b text-center ${errors[`row_${i}_khoiCongNam`] ? "border-red-400 bg-red-50" : "border-gray-300"}`}
                            title={errors[`row_${i}_khoiCongNam`]}
                            placeholder="Năm"
                            maxLength={4}
                          />
                        </div>
                      </td>
                      <td className="border border-black p-0.5">
                        <div className="flex gap-0.5">
                          <input
                            value={row.hoanThanhThang}
                            onChange={(e) =>
                              updateRow(i, "hoanThanhThang", e.target.value)
                            }
                            className={`w-8 outline-none text-xs border-b text-center ${errors[`row_${i}_hoanThanhThang`] ? "border-red-400 bg-red-50" : "border-gray-300"}`}
                            title={errors[`row_${i}_hoanThanhThang`]}
                            placeholder="T"
                            maxLength={2}
                          />
                          <span className="text-gray-400">/</span>
                          <input
                            value={row.hoanThanhNam}
                            onChange={(e) =>
                              updateRow(i, "hoanThanhNam", e.target.value)
                            }
                            className={`w-12 outline-none text-xs border-b text-center ${errors[`row_${i}_hoanThanhNam`] ? "border-red-400 bg-red-50" : "border-gray-300"}`}
                            title={errors[`row_${i}_hoanThanhNam`]}
                            placeholder="Năm"
                            maxLength={4}
                          />
                        </div>
                      </td>
                      {(
                        [
                          "tongGiaTri",
                          "thucHienQuy",
                          "duTinhQuy",
                          "congDon",
                        ] as const
                      ).map((field) => (
                        <td
                          key={field}
                          className="border border-black p-0.5"
                          title={errors[`row_${i}_${field}`]}
                        >
                          <input
                            value={row[field]}
                            onChange={(e) => updateRow(i, field, e.target.value)}
                            className={`w-full outline-none text-xs text-right ${errors[`row_${i}_${field}`] ? "bg-red-50 ring-1 ring-red-400 rounded-sm" : ""}`}
                            type="number"
                            min="0"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="bg-gray-50 font-semibold">
                    <td
                      colSpan={6}
                      className="border border-black p-1 text-center text-xs"
                    >
                      Tổng số
                    </td>
                    <td className="border border-black p-1 text-right text-xs">
                      {formatSum("tongGiaTri")}
                    </td>
                    <td className="border border-black p-1 text-right text-xs">
                      {formatSum("thucHienQuy")}
                    </td>
                    <td className="border border-black p-1 text-right text-xs">
                      {formatSum("duTinhQuy")}
                    </td>
                    <td className="border border-black p-1 text-right text-xs">
                      {formatSum("congDon")}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <button
              type="button"
              onClick={addRow}
              className="mt-2 text-xs text-blue-600 underline hover:text-blue-800 print:hidden"
            >
              + Thêm công trình
            </button>
          </div>
        )}

        {/* Section III */}
        {!endInterview && coCongTrinh === "co" && (
          <div className="px-4 py-2 border-t border-black">
            <h2 className="font-bold text-sm mb-1">
              III. NHÀ Ở XÂY DỰNG MỚI HOÀN THÀNH TRONG NĂM
            </h2>
            <p className="text-xs italic mb-3">
              (Phiếu này chỉ thu thập Công trình nhà ở (mã 41010) vào quý I
              hằng năm, số liệu là số năm trước)
            </p>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-black p-1 text-center align-middle w-8">
                      TT
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-36">
                      Tên công trình
                      <br />
                      <span className="font-normal italic">
                        (Ghi lần lượt từng công trình xây dựng thực hiện trong kỳ)
                      </span>
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-20">
                      Loại công trình (*)
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-20">
                      Mã công trình
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-24">
                      Thời gian khởi công
                      <br />
                      <span className="font-normal">(Tháng/năm)</span>
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-24">
                      Diện tích xây dựng mới hoàn thành
                      <br />
                      <span className="font-normal">(m²)</span>
                    </th>
                    <th className="border border-black p-1 text-center align-middle w-24">
                      Giá trị công trình xây dựng hoàn thành
                      <br />
                      <span className="font-normal">(Triệu đồng)</span>
                    </th>
                  </tr>
                  <tr className="bg-gray-100">
                    {["A", "B", "C", "D", "1", "2", "3"].map((col) => (
                      <th
                        key={col}
                        className="border border-black p-1 text-center font-medium"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {nhaORows.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="border border-black p-1 text-center text-gray-500">
                        {i + 1}
                      </td>
                      <td
                        className="border border-black p-0.5"
                        title={errors[`nhaO_${i}_tenCongTrinh`]}
                      >
                        <textarea
                          value={row.tenCongTrinh}
                          onChange={(e) =>
                            updateNhaORow(i, "tenCongTrinh", e.target.value)
                          }
                          className={`w-full outline-none resize-none text-xs leading-tight min-h-12 ${errors[`nhaO_${i}_tenCongTrinh`] ? "bg-red-50 ring-1 ring-red-400 rounded-sm" : ""}`}
                          rows={2}
                        />
                      </td>
                      <td
                        className="border border-black p-0.5"
                        title={errors[`nhaO_${i}_loaiCongTrinh`]}
                      >
                        <input
                          value={row.loaiCongTrinh}
                          onChange={(e) =>
                            updateNhaORow(i, "loaiCongTrinh", e.target.value)
                          }
                          className={cellInputCls(`nhaO_${i}_loaiCongTrinh`)}
                        />
                      </td>
                      <td
                        className="border border-black p-0.5"
                        title={errors[`nhaO_${i}_maCongTrinh`]}
                      >
                        <input
                          value={row.maCongTrinh}
                          onChange={(e) =>
                            updateNhaORow(i, "maCongTrinh", e.target.value)
                          }
                          className={cellInputCls(`nhaO_${i}_maCongTrinh`)}
                        />
                      </td>
                      <td className="border border-black p-0.5">
                        <div className="flex gap-0.5">
                          <input
                            value={row.khoiCongThang}
                            onChange={(e) =>
                              updateNhaORow(i, "khoiCongThang", e.target.value)
                            }
                            className={`w-8 outline-none text-xs border-b text-center ${errors[`nhaO_${i}_khoiCongThang`] ? "border-red-400 bg-red-50" : "border-gray-300"}`}
                            title={errors[`nhaO_${i}_khoiCongThang`]}
                            placeholder="T"
                            maxLength={2}
                          />
                          <span className="text-gray-400">/</span>
                          <input
                            value={row.khoiCongNam}
                            onChange={(e) =>
                              updateNhaORow(i, "khoiCongNam", e.target.value)
                            }
                            className={`w-12 outline-none text-xs border-b text-center ${errors[`nhaO_${i}_khoiCongNam`] ? "border-red-400 bg-red-50" : "border-gray-300"}`}
                            title={errors[`nhaO_${i}_khoiCongNam`]}
                            placeholder="Năm"
                            maxLength={4}
                          />
                        </div>
                      </td>
                      <td
                        className="border border-black p-0.5"
                        title={errors[`nhaO_${i}_dienTich`]}
                      >
                        <input
                          value={row.dienTich}
                          onChange={(e) =>
                            updateNhaORow(i, "dienTich", e.target.value)
                          }
                          className={`w-full outline-none text-xs text-right ${errors[`nhaO_${i}_dienTich`] ? "bg-red-50 ring-1 ring-red-400 rounded-sm" : ""}`}
                          type="number"
                          min="0"
                        />
                      </td>
                      <td
                        className="border border-black p-0.5"
                        title={errors[`nhaO_${i}_giaTriHoanThanh`]}
                      >
                        <input
                          value={row.giaTriHoanThanh}
                          onChange={(e) =>
                            updateNhaORow(i, "giaTriHoanThanh", e.target.value)
                          }
                          className={`w-full outline-none text-xs text-right ${errors[`nhaO_${i}_giaTriHoanThanh`] ? "bg-red-50 ring-1 ring-red-400 rounded-sm" : ""}`}
                          type="number"
                          min="0"
                        />
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-gray-50 font-semibold">
                    <td
                      colSpan={5}
                      className="border border-black p-1 text-center text-xs"
                    >
                      Tổng số
                    </td>
                    <td className="border border-black p-1 text-right text-xs">
                      {formatNhaOSum("dienTich")}
                    </td>
                    <td className="border border-black p-1 text-right text-xs">
                      {formatNhaOSum("giaTriHoanThanh")}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <button
              type="button"
              onClick={addNhaORow}
              className="mt-2 text-xs text-blue-600 underline hover:text-blue-800 print:hidden"
            >
              + Thêm công trình
            </button>

            <p className="mt-3 text-xs italic">
              <strong>Ghi chú: Cột C:</strong> Ghi mã 1 nếu là công trình xây
              dựng mới; ghi mã 2 nếu là công trình sửa chữa, nâng cấp
            </p>
          </div>
        )}

        {/* Information provider */}
        <div className="px-4 py-3 border-t border-black text-sm">
          <p className="font-bold mb-2">Người cung cấp thông tin</p>
          <div
            className="mb-2"
            data-error={!!errors.providerName ? "true" : undefined}
          >
            <div className="flex items-center gap-2">
              <span className="whitespace-nowrap">1. Họ và tên:</span>
              <input
                value={providerName}
                onChange={(e) => {
                  setProviderName(e.target.value);
                  clearError("providerName");
                }}
                className={`${uBorder("providerName")} flex-1 outline-none pb-0.5`}
              />
            </div>
            <Err msg={errors.providerName} />
          </div>
          <div className="mb-2" data-error={!!errors.providerPhone ? "true" : undefined}>
            <div className="flex items-center gap-2">
              <span className="whitespace-nowrap">2. Điện thoại:</span>
              <input
                value={providerPhone}
                onChange={(e) => { setProviderPhone(e.target.value); clearError("providerPhone"); }}
                className={`${uBorder("providerPhone")} flex-1 outline-none pb-0.5`}
              />
            </div>
            <Err msg={errors.providerPhone} />
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="whitespace-nowrap">3. Chức vụ:</span>
              <input
                value={providerPosition}
                onChange={(e) => setProviderPosition(e.target.value)}
                className="border-b border-black w-40 outline-none pb-0.5"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="whitespace-nowrap">Phòng/ban:</span>
              <input
                value={providerDept}
                onChange={(e) => setProviderDept(e.target.value)}
                className="border-b border-black w-40 outline-none pb-0.5"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="px-4 py-4 border-t border-black print:hidden">
          {Object.keys(errors).length > 0 && (
            <p className="text-red-600 text-sm mb-3">
              {errors._form ?? "Vui lòng kiểm tra và điền đầy đủ thông tin bắt buộc."}
            </p>
          )}
          {submitResult === "success" && (
            <p className="text-green-700 text-sm mb-3">
              Phiếu đã được nộp thành công!
            </p>
          )}
          {submitResult === "error" && (
            <p className="text-red-600 text-sm mb-3">
              Có lỗi xảy ra. Vui lòng thử lại.
            </p>
          )}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 text-sm border border-gray-400 rounded hover:bg-gray-100"
            >
              In phiếu
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? "Đang nộp..." : "Nộp phiếu"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
