import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { LayoutGrid, Rows3, MapPin, Clock, ChevronRight, Plus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { PageHeader, tone } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { pipelineStages, type Requirement } from "@/lib/mock-data";
import { getRequirements, addRequirement } from "@/lib/api";

export const Route = createFileRoute("/requirements")({
  head: () => ({ meta: [{ title: "Requirements · talentlab" }, { name: "description", content: "All client requirements with stage progress." }] }),
  component: RequirementsPage,
});

const urgencyTone: Record<Requirement["urgency"], string> = {
  Critical: "pastel-pink",
  High: "pastel-yellow",
  Normal: "pastel-blue",
};

function RequirementsPage() {
  const queryClient = useQueryClient();
  const { data: requirements = [], isLoading } = useQuery({
    queryKey: ["requirements"],
    queryFn: getRequirements,
  });

  const [view, setView] = useState<"cards" | "table">("cards");
  const [open, setOpen] = useState<Requirement | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Requirements"
        subtitle="Every open role across every client. Stage progress is live."
        actions={
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-full bg-muted/60 p-1">
              <Button size="sm" variant={view === "cards" ? "default" : "ghost"} className="rounded-full" onClick={() => setView("cards")}>
                <LayoutGrid className="mr-1.5 h-4 w-4" /> Cards
              </Button>
              <Button size="sm" variant={view === "table" ? "default" : "ghost"} className="rounded-full" onClick={() => setView("table")}>
                <Rows3 className="mr-1.5 h-4 w-4" /> Table
              </Button>
            </div>
            <Button onClick={() => setIsAdding(true)} className="rounded-full bg-[var(--ink)] text-background"><Plus className="mr-2 h-4 w-4" /> New Requirement</Button>
          </div>
        }
      />

      {view === "cards" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {requirements.map((r) => {
            const total = Object.values(r.stages).reduce((a, b) => a + b, 0);
            return (
              <button key={r.id} onClick={() => setOpen(r)} className="card-pastel bg-card text-left transition hover:-translate-y-0.5 hover:shadow-lg">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className={`grid h-12 w-12 place-items-center rounded-2xl text-lg font-bold ${tone("pastel-yellow")}`}>{r.initial}</span>
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{r.client} · {r.id}</div>
                      <div className="text-base font-semibold leading-tight">{r.role}</div>
                    </div>
                  </div>
                  <Badge className={`rounded-full ${tone(urgencyTone[r.urgency])}`}>{r.urgency}</Badge>
                </div>

                <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {r.location}</span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {r.deadlineDays}d to close</span>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <span>Pipeline</span>
                    <span>{total} candidates</span>
                  </div>
                  <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-muted">
                    {pipelineStages.map((s) => {
                      const w = (r.stages[s.key] / total) * 100;
                      return <span key={s.key} style={{ width: `${w}%`, background: s.color }} />;
                    })}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {pipelineStages.map((s) => (
                      <span key={s.key} className="inline-flex items-center gap-1 rounded-full bg-muted/60 px-2 py-0.5 text-[10px]">
                        <span className="h-2 w-2 rounded-full" style={{ background: s.color }} /> {s.label} {r.stages[s.key]}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs">
                  <span className="font-semibold">{r.band}</span>
                  <span className="inline-flex items-center text-muted-foreground">Open detail <ChevronRight className="ml-0.5 h-3 w-3" /></span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="card-pastel bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Urgency</TableHead>
                <TableHead>Band</TableHead>
                <TableHead className="text-right">Pipeline</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requirements.map((r) => (
                <TableRow key={r.id} className="cursor-pointer" onClick={() => setOpen(r)}>
                  <TableCell><span className="font-medium">{r.client}</span><div className="text-xs text-muted-foreground">{r.id}</div></TableCell>
                  <TableCell>{r.role}</TableCell>
                  <TableCell className="text-muted-foreground">{r.location}</TableCell>
                  <TableCell><Badge className={`rounded-full ${tone(urgencyTone[r.urgency])}`}>{r.urgency}</Badge></TableCell>
                  <TableCell>{r.band}</TableCell>
                  <TableCell className="text-right">{Object.values(r.stages).reduce((a, b) => a + b, 0)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          {open && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-3">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl text-lg font-bold ${tone("pastel-yellow")}`}>{open.initial}</span>
                  <div>
                    <SheetTitle className="text-xl">{open.role}</SheetTitle>
                    <SheetDescription>{open.client} · {open.location} · {open.band}</SheetDescription>
                  </div>
                </div>
              </SheetHeader>
              <div className="mt-6 space-y-5">
                <div className="card-pastel bg-muted/40">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Job description</h4>
                  <p className="mt-2 text-sm leading-relaxed">{open.jd}</p>
                </div>
                <div>
                  <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Candidate kanban</h4>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {pipelineStages.map((s) => (
                      <div key={s.key} className="rounded-2xl p-3" style={{ background: s.color }}>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink)]/70">{s.label}</div>
                        <div className="mt-1 text-2xl font-semibold text-[var(--ink)]">{open.stages[s.key]}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      <RequirementIntakeDialog open={isAdding} onOpenChange={setIsAdding} onSuccess={() => { setIsAdding(false); queryClient.invalidateQueries({ queryKey: ["requirements"] }); }} />
    </div>
  );
}

function RequirementIntakeDialog({ open, onOpenChange, onSuccess }: { open: boolean, onOpenChange: (open: boolean) => void, onSuccess: () => void }) {
  const [jdText, setJdText] = useState("");
  const [isParsing, setIsParsing] = useState(false);

  const [formData, setFormData] = useState({ 
    client: "", 
    role: "", 
    location: "", 
    urgency: "Normal" as Requirement["urgency"],
    deadlineDays: 30,
    band: "L3",
    jd: "",
    workModel: "Hybrid" as Requirement["workModel"],
    noticePeriod: 60,
    mustHaves: "",
    niceToHaves: "",
    interviewProcess: "1. Screening\\n2. Technical Round\\n3. Culture Fit"
  });
  
  const addMutation = useMutation({
    mutationFn: (data: Omit<Requirement, "id" | "initial" | "stages">) => addRequirement(data),
    onSuccess: onSuccess,
  });

  const handleParseJD = () => {
    if (!jdText.trim()) return;
    setIsParsing(true);
    
    setTimeout(() => {
      const text = jdText.toLowerCase();
      let role = "Software Engineer";
      let location = "Bangalore";
      let model = "Hybrid";
      let urgency = "Normal";

      if (text.includes("senior") || text.includes("lead")) role = "Senior " + role;
      if (text.includes("remote")) model = "Remote";
      if (text.includes("urgent") || text.includes("asap")) urgency = "Critical";

      setFormData(prev => ({
        ...prev,
        role,
        location,
        workModel: model as any,
        urgency: urgency as any,
        jd: jdText,
        mustHaves: "React, Node.js, SQL"
      }));

      setIsParsing(false);
    }, 1200);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMutation.mutate({
      ...formData,
      mustHaves: formData.mustHaves.split(",").map(s => s.trim()).filter(s => s),
      niceToHaves: formData.niceToHaves.split(",").map(s => s.trim()).filter(s => s),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Client Requirement Intake</DialogTitle>
          <DialogDescription>Create a new requirement manually or extract from a client's Job Description.</DialogDescription>
        </DialogHeader>
        
        <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-2">
          
          <div className="space-y-4">
            <div className="card-pastel bg-[var(--pastel-blue)] p-4 text-[var(--pastel-blue-ink)]">
              <h4 className="font-bold">AI JD Extractor</h4>
              <p className="mt-1 text-xs opacity-90">Paste the raw email or JD document from the client to automatically populate the strict fields.</p>
            </div>
            <textarea 
              className="min-h-[300px] w-full rounded-xl border bg-muted/20 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ink)]/50"
              placeholder="Paste the Job Description here..."
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
            />
            <Button 
              type="button" 
              variant="outline" 
              className="w-full rounded-xl"
              onClick={handleParseJD}
              disabled={!jdText.trim() || isParsing}
            >
              {isParsing ? "Extracting Details..." : "Auto-Fill Fields from JD"}
            </Button>
          </div>

          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-muted-foreground">Requirement Details</h4>
            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold">Client Company</label>
                  <Input required value={formData.client} onChange={(e) => setFormData({...formData, client: e.target.value})} className="h-8 text-sm" />
                </div>
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold">Role Title</label>
                  <Input required value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="h-8 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold">Location</label>
                  <Input required value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} className="h-8 text-sm" />
                </div>
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold">Work Model</label>
                  <select required value={formData.workModel} onChange={(e) => setFormData({...formData, workModel: e.target.value as any})} className="flex h-8 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm">
                    <option>Remote</option><option>Hybrid</option><option>On-site</option>
                  </select>
                </div>
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold">Urgency</label>
                  <select required value={formData.urgency} onChange={(e) => setFormData({...formData, urgency: e.target.value as any})} className="flex h-8 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm">
                    <option>Normal</option><option>High</option><option>Critical</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold">Max Notice Period (Days)</label>
                  <Input type="number" required value={formData.noticePeriod} onChange={(e) => setFormData({...formData, noticePeriod: parseInt(e.target.value)})} className="h-8 text-sm" />
                </div>
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold">Deadline to close (Days)</label>
                  <Input type="number" required value={formData.deadlineDays} onChange={(e) => setFormData({...formData, deadlineDays: parseInt(e.target.value)})} className="h-8 text-sm" />
                </div>
              </div>

              <div className="grid gap-1.5">
                <label className="text-xs font-semibold">Must-Have Skills (comma separated)</label>
                <Input required value={formData.mustHaves} onChange={(e) => setFormData({...formData, mustHaves: e.target.value})} className="h-8 text-sm" placeholder="e.g. React, Node.js, 5+ yrs exp" />
              </div>

              <div className="grid gap-1.5">
                <label className="text-xs font-semibold">Nice-to-Have Skills</label>
                <Input value={formData.niceToHaves} onChange={(e) => setFormData({...formData, niceToHaves: e.target.value})} className="h-8 text-sm" placeholder="e.g. GraphQL, AWS" />
              </div>

              <div className="grid gap-1.5">
                <label className="text-xs font-semibold">Interview Process Rounds</label>
                <textarea required value={formData.interviewProcess} onChange={(e) => setFormData({...formData, interviewProcess: e.target.value})} className="min-h-[60px] w-full rounded-md border bg-transparent p-2 text-sm" />
              </div>
              
              <div className="pt-2">
                <Button type="submit" disabled={addMutation.isPending || !formData.client} className="w-full rounded-xl bg-[var(--ink)] text-background">
                  {addMutation.isPending ? "Saving..." : "Create Requirement"}
                </Button>
              </div>
            </form>
          </div>
        </div>

      </DialogContent>
    </Dialog>
  );
}
