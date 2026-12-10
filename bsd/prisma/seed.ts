import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
async function main() {
  const y = new Date().getFullYear(), hash = (p: string) => bcrypt.hash(p, 10);
  await prisma.systemSetting.upsert({ where: { id: 1 }, update: {}, create: { id: 1, enrollmentFee: 500, monthlyFee: 100 } });
  const adminMobile = process.env.ADMIN_SEED_MOBILE ?? "9999999999";
  await prisma.member.upsert({ where: { mobile: adminMobile }, update: { membershipCode: "BSD-ADMIN", role: "ADMIN", status: "ACTIVE" },
    create: { applicationNo: `APP-${y}-000`, membershipCode: "BSD-ADMIN", fullName: "Samaaj Admin", guardianName: "-", address: "Dhakuakhana, Assam", dob: new Date("1985-01-01"), bloodGroup: "O+",
      mobile: adminMobile, passwordHash: await hash(process.env.ADMIN_SEED_PASSWORD ?? "ChangeMe@123"), role: "ADMIN", status: "ACTIVE" } });
  const base = { guardianName: "Sample Guardian", address: "Ward 3, Dhakuakhana", dob: new Date("1990-05-10"), bloodGroup: "B+", passwordHash: await hash("Member@123") };
  await prisma.member.upsert({ where: { mobile: "9000000001" }, update: {}, create: { ...base, applicationNo: `APP-${y}-001`, fullName: "Ramesh Pending", mobile: "9000000001" } });
  await prisma.member.upsert({ where: { mobile: "9000000002" }, update: {}, create: { ...base, applicationNo: `APP-${y}-002`, fullName: "Sunita Approved", mobile: "9000000002", membershipCode: `BSD-${y}-001`, status: "APPROVED_UNPAID", approvedAt: new Date() } });
  const active = await prisma.member.upsert({ where: { mobile: "9000000003" }, update: {}, create: { ...base, applicationNo: `APP-${y}-003`, fullName: "Anil Active", mobile: "9000000003", membershipCode: `BSD-${y}-002`, status: "ACTIVE", approvedAt: new Date() } });
  const now = new Date();
  await prisma.payment.upsert({
    where: { receiptNo: `RCP-${y}-SEED` },
    update: {},
    create: { receiptNo: `RCP-${y}-SEED`, memberId: active.id, paymentType: "ENROLLMENT", amount: 500, paymentMode: "OFFLINE_CASH" },
  });
  await prisma.monthlyDue.upsert({ where: { memberId_month_year: { memberId: active.id, month: now.getMonth() + 1, year: y } }, update: {}, create: { memberId: active.id, month: now.getMonth() + 1, year: y, amount: 100 } });
  if (!(await prisma.event.count())) await prisma.event.create({ data: { title: "Chhath Puja Mahotsav", eventDate: new Date(`${y}-11-07`), venue: "Dhakuakhana Ghat", organizerName: "Ramesh Singh, Sunita Devi", totalCollected: 25000, expenseDetails: "Decoration ₹8,000; Prasad ₹10,000; Sound ₹4,000; Misc ₹2,000", description: "Community celebration of Chhath Puja.", isPublished: true } });
}
main().finally(() => prisma.$disconnect());
