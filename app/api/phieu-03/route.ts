import { NextRequest } from "next/server";
import { db } from "@/db";
import { phieu03Submissions } from "@/db/schema";
import { phieu03Schema } from "@/lib/schemas/phieu-03";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const result = phieu03Schema.safeParse(body);
  if (!result.success) {
    return Response.json({ errors: result.error.flatten() }, { status: 422 });
  }

  const data = result.data;

  await db.insert(phieu03Submissions).values({
    quy:                  data.quy,
    nam:                  data.nam,
    uyBan:                data.uyBan,
    tinhTp:               data.tinhTP,
    maTinh:               data.maTinh,
    xaPhuong:             data.xaPhuong,
    maXa:                 data.maXa,
    thonAp:               data.thonAp,
    phone:                data.phone,
    fax:                  data.fax,
    email:                data.email,
    coCongTrinh:          data.coCongTrinh,
    donViThucHien:        data.donViThucHien,
    congTrinhXayDung:     data.congTrinhXayDung,
    nhaOHoanThanh:        data.nhaOHoanThanh,
    nguoiCungCapThongTin: data.nguoiCungCapThongTin,
  });

  return Response.json({ success: true });
}
