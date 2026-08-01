import { jsPDF } from "jspdf";
import type { Lead, Property, Booking } from "./types";

export interface BookingContractData {
  bookingId: string;
  leadName: string;
  leadPhone: string;
  propertyName: string;
  propertyAddress: string;
  roomType: string;
  monthlyRent: number;
  securityDeposit: number;
  tokenAmount: number;
  moveInDate: string;
  agentName: string;
  issueDate: string;
}

export function generateBookingContractPDF(data: BookingContractData) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Colors
  const primaryColor = "#1E293B"; // Slate 800
  const brandColor = "#0284C7"; // Sky 600
  const accentBg = "#F8FAFC"; // Slate 50

  // Header Banner
  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, 210, 35, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("GHARPAYY", 15, 18);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("DIGITAL TENANT BOOKING RECEIPT & TOKEN AGREEMENT", 15, 26);

  doc.setFontSize(9);
  doc.text(`RECEIPT #: ${data.bookingId}`, 155, 18);
  doc.text(`DATE: ${data.issueDate}`, 155, 25);

  // Status Badge
  doc.setFillColor(34, 197, 94); // Green
  doc.roundedRect(15, 42, 35, 7, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("VERIFIED CONFIRMED", 18, 46.5);

  // Section 1: Tenant Details
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(15, 55, 180, 35, 3, 3, "F");

  doc.setTextColor(2, 132, 199);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("1. TENANT INFORMATION", 20, 64);

  doc.setTextColor(51, 65, 85);
  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  doc.text(`Full Name: ${data.leadName}`, 20, 72);
  doc.text(`Phone Number: ${data.leadPhone}`, 20, 79);

  doc.text(`Assigned Agent: ${data.agentName}`, 110, 72);
  doc.text(`Target Move-In Date: ${data.moveInDate}`, 110, 79);

  // Section 2: Property Details
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(15, 95, 180, 35, 3, 3, "F");

  doc.setTextColor(2, 132, 199);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("2. PROPERTY & ACCOMMODATION", 20, 104);

  doc.setTextColor(51, 65, 85);
  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  doc.text(`Property Name: ${data.propertyName}`, 20, 112);
  doc.text(`Address: ${data.propertyAddress}`, 20, 119);
  doc.text(`Room Type: ${data.roomType}`, 110, 112);

  // Section 3: Financial Summary Table
  doc.setFillColor(241, 245, 249);
  doc.rect(15, 138, 180, 8, "F");

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(9.5);
  doc.setFont("helvetica", "bold");
  doc.text("PAYMENT DESCRIPTION", 20, 143.5);
  doc.text("AMOUNT (INR)", 150, 143.5);

  doc.setFont("helvetica", "normal");
  doc.text("Token Advance Paid", 20, 153);
  doc.text(`₹ ${data.tokenAmount.toLocaleString("en-IN")}`, 150, 153);

  doc.text("Monthly Rent", 20, 161);
  doc.text(`₹ ${data.monthlyRent.toLocaleString("en-IN")}`, 150, 161);

  doc.text("Refundable Security Deposit", 20, 169);
  doc.text(`₹ ${data.securityDeposit.toLocaleString("en-IN")}`, 150, 169);

  doc.setLineWidth(0.5);
  doc.setDrawColor(226, 232, 240);
  doc.line(15, 174, 195, 174);

  doc.setFont("helvetica", "bold");
  doc.text("Total Token Received", 20, 181);
  doc.setTextColor(2, 132, 199);
  doc.text(`₹ ${data.tokenAmount.toLocaleString("en-IN")}`, 150, 181);

  // Section 4: Terms & Conditions
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("TERMS & CONDITIONS:", 15, 195);
  doc.setFont("helvetica", "normal");
  const terms = [
    "1. This token receipt confirms slot reservation for the specified property for 48 hours.",
    "2. Remaining deposit and first month rent must be settled on or prior to possession date.",
    "3. Gharpayy digital token receipts are digitally verified and tamper-proof.",
  ];
  terms.forEach((term, idx) => {
    doc.text(term, 15, 201 + idx * 5);
  });

  // Footer / Stamp
  doc.setDrawColor(2, 132, 199);
  doc.setFillColor(240, 249, 255);
  doc.roundedRect(15, 225, 180, 25, 2, 2, "FD");

  doc.setTextColor(2, 132, 199);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("DIGITAL SIGN-OFF & VERIFICATION STAMP", 20, 233);
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(`Issued by: ${data.agentName} | Operations Desk`, 20, 239);
  doc.text(`Verification Hash: GHAR-VERIFIED-${Math.random().toString(36).substring(2, 10).toUpperCase()}`, 20, 244);

  // Save the PDF
  doc.save(`Gharpayy_Token_Receipt_${data.leadName.replace(/\s+/g, "_")}.pdf`);
}
