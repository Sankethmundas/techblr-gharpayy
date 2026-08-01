import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, FileText, CheckCircle } from "lucide-react";
import { generateBookingContractPDF, BookingContractData } from "@/lib/booking-contract";
import type { Lead } from "@/lib/types";
import { toast } from "sonner";

interface Props {
  lead: Lead;
  isOpen: boolean;
  onClose: () => void;
}

export const BookingContractModal: React.FC<Props> = ({ lead, isOpen, onClose }) => {
  const [propertyName, setPropertyName] = useState(lead.preferredArea ? `${lead.preferredArea} PG / Apartment` : "Gharpayy Premium PG");
  const [propertyAddress, setPropertyAddress] = useState(`${lead.preferredArea || "HSR Layout"}, Bangalore`);
  const [roomType, setRoomType] = useState("Single / Double Sharing");
  const [monthlyRent, setMonthlyRent] = useState(lead.budget || 12000);
  const [securityDeposit, setSecurityDeposit] = useState((lead.budget || 12000) * 2);
  const [tokenAmount, setTokenAmount] = useState(2000);
  const [moveInDate, setMoveInDate] = useState(lead.moveInDate || new Date().toISOString().split("T")[0]);

  const handleGeneratePDF = () => {
    try {
      const data: BookingContractData = {
        bookingId: `BK-${Math.floor(100000 + Math.random() * 900000)}`,
        leadName: lead.name,
        leadPhone: lead.phone,
        propertyName,
        propertyAddress,
        roomType,
        monthlyRent: Number(monthlyRent),
        securityDeposit: Number(securityDeposit),
        tokenAmount: Number(tokenAmount),
        moveInDate,
        agentName: "Gharpayy Operations Exec",
        issueDate: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      };

      generateBookingContractPDF(data);
      toast.success("Digital Token Receipt & Contract PDF generated!");
      onClose();
    } catch (err) {
      toast.error("Failed to generate receipt PDF.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg border-slate-700 bg-slate-900 text-slate-100">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold text-sky-400">
            <FileText className="h-5 w-5 text-sky-400" />
            Digital Tenant Booking Contract & Token Receipt
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Generate an official, digitally verified PDF booking receipt for <span className="font-semibold text-slate-200">{lead.name}</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-slate-300">Property Name</Label>
              <Input
                value={propertyName}
                onChange={(e) => setPropertyName(e.target.value)}
                className="mt-1 bg-slate-800 border-slate-700 text-slate-100"
              />
            </div>
            <div>
              <Label className="text-slate-300">Room Type</Label>
              <Input
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                className="mt-1 bg-slate-800 border-slate-700 text-slate-100"
              />
            </div>
          </div>

          <div>
            <Label className="text-slate-300">Property Address</Label>
            <Input
              value={propertyAddress}
              onChange={(e) => setPropertyAddress(e.target.value)}
              className="mt-1 bg-slate-800 border-slate-700 text-slate-100"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="text-slate-300">Token Paid (₹)</Label>
              <Input
                type="number"
                value={tokenAmount}
                onChange={(e) => setTokenAmount(Number(e.target.value))}
                className="mt-1 bg-slate-800 border-slate-700 text-emerald-400 font-semibold"
              />
            </div>
            <div>
              <Label className="text-slate-300">Monthly Rent (₹)</Label>
              <Input
                type="number"
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(Number(e.target.value))}
                className="mt-1 bg-slate-800 border-slate-700 text-slate-100"
              />
            </div>
            <div>
              <Label className="text-slate-300">Deposit (₹)</Label>
              <Input
                type="number"
                value={securityDeposit}
                onChange={(e) => setSecurityDeposit(Number(e.target.value))}
                className="mt-1 bg-slate-800 border-slate-700 text-slate-100"
              />
            </div>
          </div>

          <div>
            <Label className="text-slate-300">Target Move-In Date</Label>
            <Input
              type="date"
              value={moveInDate}
              onChange={(e) => setMoveInDate(e.target.value)}
              className="mt-1 bg-slate-800 border-slate-700 text-slate-100"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0 mt-2">
          <Button variant="outline" onClick={onClose} className="border-slate-700 text-slate-300 hover:bg-slate-800">
            Cancel
          </Button>
          <Button onClick={handleGeneratePDF} className="bg-sky-600 hover:bg-sky-500 text-white font-medium gap-2">
            <Download className="h-4 w-4" />
            Generate & Download PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
