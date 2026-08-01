import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, UserPlus } from "lucide-react";
import { useApp } from "@/lib/store";
import { toast } from "sonner";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const LeadParserModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { addLead } = useApp();
  const [rawText, setRawText] = useState("");
  const [parsedName, setParsedName] = useState("");
  const [parsedPhone, setParsedPhone] = useState("");
  const [parsedArea, setParsedArea] = useState("");
  const [parsedBudget, setParsedBudget] = useState<number>(12000);
  const [parsedMoveIn, setParsedMoveIn] = useState("");

  const handleParseText = () => {
    if (!rawText.trim()) {
      toast.error("Please paste WhatsApp or inquiry text first.");
      return;
    }

    // Heuristic Smart Lead Parsing
    const phoneMatch = rawText.match(/(\+91[\s-]?)?[6-9]\d{9}/);
    const phone = phoneMatch ? phoneMatch[0].replace(/[\s-]/g, "") : "";

    const lines = rawText.split("\n").map((l) => l.trim()).filter(Boolean);
    let name = "";
    let area = "";
    let budget = 12000;

    lines.forEach((line) => {
      if (/name|hi|hello|i am/i.test(line) && !name) {
        const cleaned = line.replace(/^(name|hi|hello|i am|this is)[:\s-]*/i, "");
        if (cleaned.length < 30) name = cleaned;
      }
      if (/hsr|koramangala|indiranagar|bellandur|whitefield|marathahalli|jp nagar|electronic city/i.test(line)) {
        const areaMatch = line.match(/(hsr|koramangala|indiranagar|bellandur|whitefield|marathahalli|jp nagar|electronic city)/i);
        if (areaMatch) area = areaMatch[0];
      }
      const budgetMatch = line.match(/(\d{4,5})\s*(k|k\/month|budget|per month|inr|rs|₹)?/i);
      if (budgetMatch) {
        const val = parseInt(budgetMatch[1]);
        if (val >= 4000 && val <= 80000) budget = val;
      }
    });

    if (!name && lines.length > 0) {
      name = lines[0].substring(0, 20);
    }

    setParsedName(name || "New Prospect");
    setParsedPhone(phone || "9876543210");
    setParsedArea(area || "HSR Layout");
    setParsedBudget(budget);
    setParsedMoveIn(new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0]);

    toast.success("Lead text parsed successfully!");
  };

  const handleCreateLead = () => {
    if (!parsedName || !parsedPhone) {
      toast.error("Please ensure Name and Phone number are present.");
      return;
    }

    addLead({
      name: parsedName,
      phone: parsedPhone,
      source: "Direct WhatsApp Ingestion",
      budget: Number(parsedBudget),
      preferredArea: parsedArea,
      moveInDate: parsedMoveIn,
      intent: "hot",
      tags: ["Direct Ingestion", "AI Parsed"],
    });

    toast.success(`Lead ${parsedName} added to CRM!`);
    onClose();
    setRawText("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md border-slate-700 bg-slate-900 text-slate-100">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold text-sky-400">
            <Sparkles className="h-5 w-5 text-sky-400" />
            Direct Lead Ingestion & Parser
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Paste unformatted WhatsApp, email, or chat text to parse into a clean lead record.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2 text-sm">
          <div>
            <Label className="text-slate-300">Raw Lead Inquiry Text</Label>
            <textarea
              rows={3}
              placeholder="e.g. Hi, my name is Rahul Sharma (9876543210). Looking for a PG in HSR Layout with budget 14000 per month."
              value={rawText}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setRawText(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-800 p-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
            <Button
              size="sm"
              onClick={handleParseText}
              className="mt-2 w-full bg-sky-600/20 hover:bg-sky-600/30 text-sky-300 border border-sky-500/40 text-xs gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Smart Parse Raw Text
            </Button>
          </div>

          <div className="pt-2 border-t border-slate-800 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs text-slate-400">Lead Name</Label>
                <Input
                  value={parsedName}
                  onChange={(e) => setParsedName(e.target.value)}
                  className="h-8 text-xs bg-slate-800 border-slate-700 text-slate-100"
                />
              </div>
              <div>
                <Label className="text-xs text-slate-400">Phone</Label>
                <Input
                  value={parsedPhone}
                  onChange={(e) => setParsedPhone(e.target.value)}
                  className="h-8 text-xs bg-slate-800 border-slate-700 text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs text-slate-400">Preferred Area</Label>
                <Input
                  value={parsedArea}
                  onChange={(e) => setParsedArea(e.target.value)}
                  className="h-8 text-xs bg-slate-800 border-slate-700 text-slate-100"
                />
              </div>
              <div>
                <Label className="text-xs text-slate-400">Budget (₹)</Label>
                <Input
                  type="number"
                  value={parsedBudget}
                  onChange={(e) => setParsedBudget(Number(e.target.value))}
                  className="h-8 text-xs bg-slate-800 border-slate-700 text-slate-100"
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} className="border-slate-700 text-slate-300 hover:bg-slate-800">
            Cancel
          </Button>
          <Button onClick={handleCreateLead} className="bg-sky-600 hover:bg-sky-500 text-white text-xs gap-1.5">
            <UserPlus className="h-4 w-4" />
            Ingest Lead to CRM
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
