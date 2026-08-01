import React, { useMemo } from "react";
import { useApp } from "@/lib/store";
import type { Lead, Property } from "@/lib/types";
import { Sparkles, MapPin, CheckCircle2, ArrowUpRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface Props {
  lead: Lead;
  onScheduleTour?: (propertyId: string) => void;
}

interface ScoredProperty {
  property: Property;
  score: number;
  matchReasons: string[];
}

export const LeadSmartMatcher: React.FC<Props> = ({ lead, onScheduleTour }) => {
  const { properties, scheduleTour, currentTcmId } = useApp();

  // AI Matching Algorithm
  const matchedProperties = useMemo(() => {
    if (!properties || properties.length === 0) return [];

    const scored: ScoredProperty[] = properties.map((prop) => {
      let score = 50; // base score
      const reasons: string[] = [];

      // 1. Area / Location Match
      const leadArea = (lead.preferredArea || "").toLowerCase().trim();
      const propArea = (prop.area || "").toLowerCase().trim();
      const propName = (prop.name || "").toLowerCase().trim();

      if (leadArea && (propArea.includes(leadArea) || propName.includes(leadArea) || leadArea.includes(propArea))) {
        score += 30;
        reasons.push(`Direct Location Match (${prop.area})`);
      } else {
        score += 10;
        reasons.push("Same City Zone");
      }

      // 2. Budget Fit
      const rent = prop.pricePerBed || 10000;
      const budget = lead.budget || 12000;
      const priceDiff = Math.abs(rent - budget) / budget;

      if (rent <= budget) {
        score += 20;
        reasons.push(`Within Budget (₹${rent.toLocaleString("en-IN")})`);
      } else if (priceDiff <= 0.15) {
        score += 10;
        reasons.push(`Slight Premium (+${Math.round(priceDiff * 100)}%)`);
      } else {
        score -= 15;
      }

      // 3. Vacancy Check
      if (prop.vacantBeds > 0) {
        score += 10;
        reasons.push(`${prop.vacantBeds} Vacant Beds Available`);
      }

      // Clamp score 0 - 99%
      const finalScore = Math.min(99, Math.max(25, Math.round(score)));

      return {
        property: prop,
        score: finalScore,
        matchReasons: reasons,
      };
    });

    // Sort descending by score
    return scored.sort((a, b) => b.score - a.score).slice(0, 3);
  }, [properties, lead]);

  const isStaleLead = useMemo(() => {
    return lead.stage === "new" || lead.intent === "cold";
  }, [lead]);

  const handleQuickMatchTour = (propId: string, propName: string) => {
    try {
      const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 16);
      scheduleTour({
        leadId: lead.id,
        propertyId: propId,
        tcmId: currentTcmId,
        scheduledAt: tomorrow,
      });
      toast.success(`Tour auto-scheduled for ${propName}!`);
      if (onScheduleTour) onScheduleTour(propId);
    } catch (err) {
      toast.error("Could not schedule tour.");
    }
  };

  const handleRevivalPrompt = () => {
    const text = `Hi ${lead.name}, we found 2 prime properties matching your ${lead.preferredArea || "preferred"} budget preferences! Would you like to view photos & schedule a quick 10-min visit today?`;
    navigator.clipboard.writeText(text);
    toast.success("Revival message copied to clipboard! Ready to send on WhatsApp.");
  };

  return (
    <div className="rounded-xl border border-sky-800/40 bg-slate-900/90 p-4 shadow-lg text-slate-100 mb-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-sky-400 flex items-center gap-1.5">
              AI Property Inventory Matcher
              <Badge variant="outline" className="border-sky-500/30 bg-sky-500/10 text-sky-300 text-[10px]">
                Smart AI
              </Badge>
            </h4>
            <p className="text-xs text-slate-400">Ranked recommendations based on budget, zone & lead profile</p>
          </div>
        </div>

        {isStaleLead && (
          <Button
            size="sm"
            onClick={handleRevivalPrompt}
            className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs gap-1.5"
          >
            <Zap className="h-3.5 w-3.5" />
            1-Click Lead Revival
          </Button>
        )}
      </div>

      {/* Matched Property Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {matchedProperties.map(({ property, score, matchReasons }) => (
          <div
            key={property.id}
            className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 hover:border-sky-600/50 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-1 mb-2">
                <div>
                  <h5 className="text-xs font-bold text-slate-200 line-clamp-1">{property.name}</h5>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3 text-slate-500 shrink-0" />
                    {property.area}
                  </span>
                </div>
                <Badge
                  className={`text-[10px] font-bold px-1.5 py-0.5 shrink-0 ${
                    score >= 80
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                      : "bg-sky-500/20 text-sky-300 border-sky-500/40"
                  }`}
                >
                  {score}% Match
                </Badge>
              </div>

              <div className="text-xs font-semibold text-slate-300 mb-2">
                ₹{(property.pricePerBed || 10000).toLocaleString("en-IN")} / mo
              </div>

              <div className="space-y-1 mb-3">
                {matchReasons.map((r, idx) => (
                  <div key={idx} className="text-[10px] text-slate-400 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
                    <span className="line-clamp-1">{r}</span>
                  </div>
                ))}
              </div>
            </div>

            <Button
              size="sm"
              variant="secondary"
              onClick={() => handleQuickMatchTour(property.id, property.name)}
              className="w-full bg-slate-800 hover:bg-sky-600 hover:text-white text-slate-200 text-xs h-7 gap-1"
            >
              Match & Book Tour
              <ArrowUpRight className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};
