import { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RotateCcw, CalendarDays, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

const MONTHS = [
  "Januar", "Februar", "Mart", "April", "Maj", "Jun",
  "Jul", "Avgust", "Septembar", "Oktobar", "Novembar", "Decembar",
];

const DAYS_SHORT = ["Ned", "Pon", "Uto", "Sre", "Čet", "Pet", "Sub"];

const HISTORY_KEY = "all-timesheets";

interface SavedMonth {
  month: number;
  year: number;
  days: number[];
  hourlyRate: number;
  totalHours: number;
  totalEarnings: number;
}

interface HistoryEntry {
  id: string;
  month: number;
  year: number;
  totalHours: number;
  totalEarnings: number;
}

function getDaysInMonth(month: number, year: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function storageKey(month: number, year: number): string {
  return `timesheet-${String(month + 1).padStart(2, "0")}-${year}`;
}

function loadMonth(month: number, year: number, days: number): { hours: number[]; rate: number } {
  try {
    const raw = localStorage.getItem(storageKey(month, year));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedMonth> & { hours?: number[] };
      const hoursArr = (parsed.days ?? parsed.hours) as number[] | undefined;
      const hours = Array.isArray(hoursArr) && hoursArr.length === days
        ? hoursArr
        : new Array(days).fill(0);
      const rate = typeof parsed.hourlyRate === "number" ? parsed.hourlyRate : 0;
      return { hours, rate };
    }
  } catch {}
  return { hours: new Array(days).fill(0), rate: 0 };
}

function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

function formatNumber(n: number): string {
  return n.toLocaleString("sr-RS").replace(/,/g, ".");
}

export default function TimesheetCalculator() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());
  const [hours, setHours] = useState<number[]>([]);
  const [hourlyRate, setHourlyRate] = useState<number>(0);
  const [generated, setGenerated] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());

  const generate = useCallback(() => {
    const days = getDaysInMonth(month, year);
    const { hours: h, rate } = loadMonth(month, year, days);
    setHours(h);
    setHourlyRate(rate);
    setGenerated(true);
  }, [month, year]);

  // auto-generate on first render and when month/year changes
  useEffect(() => { generate(); }, [generate]);

  const totalHours = useMemo(() => hours.reduce((s, h) => s + h, 0), [hours]);
  const totalEarnings = totalHours * hourlyRate;

  const handleHourChange = (index: number, value: string) => {
    const cleaned = value.replace(/[^0-9]/g, "");
    let num = cleaned === "" ? 0 : parseInt(cleaned, 10);
    if (num > 24) num = 24;
    setHours((prev) => {
      const next = [...prev];
      next[index] = num;
      return next;
    });
  };

  const handleRateChange = (value: string) => {
    const cleaned = value.replace(/[^0-9]/g, "");
    setHourlyRate(cleaned === "" ? 0 : parseInt(cleaned, 10));
  };

  const handleReset = () => {
    if (hours.length === 0) return;
    setHours(new Array(hours.length).fill(0));
    setHourlyRate(0);
    localStorage.removeItem(storageKey(month, year));
    toast.success("Mesec je resetovan.");
  };

  const handleSave = () => {
    if (totalHours === 0) {
      toast.error("Nema unetih sati za čuvanje.");
      return;
    }
    const data: SavedMonth = {
      month,
      year,
      days: hours,
      hourlyRate,
      totalHours,
      totalEarnings,
    };
    localStorage.setItem(storageKey(month, year), JSON.stringify(data));

    // update history
    const existing = loadHistory();
    const filtered = existing.filter((e) => !(e.month === month && e.year === year));
    const entry: HistoryEntry = {
      id: `${year}-${month}-${Date.now()}`,
      month,
      year,
      totalHours,
      totalEarnings,
    };
    const next = [entry, ...filtered].sort((a, b) =>
      b.year !== a.year ? b.year - a.year : b.month - a.month
    );
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    setHistory(next);

    toast.success("Uspešno sačuvano");
  };

  const handleDeleteHistory = (id: string) => {
    const next = history.filter((e) => e.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    setHistory(next);
    toast.success("Stavka obrisana.");
  };

  const years = Array.from({ length: 11 }, (_, i) => now.getFullYear() - 5 + i);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="rounded-lg border bg-card p-4 shadow-sm space-y-3">
        <div className="flex gap-2 items-end flex-wrap">
          <div className="w-44">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Mesec</label>
            <Select value={String(month)} onValueChange={(v) => setMonth(Number(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {MONTHS.map((m, i) => (
                  <SelectItem key={i} value={String(i)}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-28">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Godina</label>
            <Select value={String(year)} onValueChange={(v) => setYear(Number(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {years.map((y) => (
                  <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-40">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Satnica (RSD/h)</label>
            <Input
              value={hourlyRate === 0 ? "" : String(hourlyRate)}
              placeholder="0"
              inputMode="numeric"
              onChange={(e) => handleRateChange(e.target.value)}
            />
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button onClick={generate} className="gap-1">
            <CalendarDays className="h-4 w-4" /> Generiši mesec
          </Button>
          <Button
            onClick={handleSave}
            className="gap-1 bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))] hover:bg-[hsl(var(--success))]/90"
          >
            <Save className="h-4 w-4" /> Sačuvaj mesec
          </Button>
          <Button variant="destructive" onClick={handleReset} className="gap-1">
            <RotateCcw className="h-4 w-4" /> Resetuj
          </Button>
        </div>
      </div>

      {/* Summary */}
      {generated && (
        <div className="rounded-lg border bg-card p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              Ukupno sati — {MONTHS[month]} {year}
            </span>
            <span className="text-3xl font-bold text-primary">{totalHours}h</span>
          </div>
          <div className="flex items-center justify-between border-t pt-2">
            <span className="text-sm font-medium text-muted-foreground">Ukupna zarada</span>
            <span className="text-2xl font-bold text-foreground">
              {formatNumber(totalEarnings)} <span className="text-base text-muted-foreground">RSD</span>
            </span>
          </div>
        </div>
      )}

      {/* Table */}
      {generated && hours.length > 0 && (
        <div className="rounded-lg border overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/60">
                <th className="text-left p-3 font-semibold text-muted-foreground w-12">#</th>
                <th className="text-left p-3 font-semibold text-muted-foreground">Datum</th>
                <th className="text-left p-3 font-semibold text-muted-foreground">Dan</th>
                <th className="text-center p-3 font-semibold text-muted-foreground w-28">Sati</th>
              </tr>
            </thead>
            <tbody>
              {hours.map((h, i) => {
                const date = new Date(year, month, i + 1);
                const dayIndex = date.getDay();
                const isWeekend = dayIndex === 0 || dayIndex === 6;
                const dd = String(i + 1).padStart(2, "0");
                const mm = String(month + 1).padStart(2, "0");

                return (
                  <tr
                    key={i}
                    className={`border-t transition-colors ${
                      isWeekend
                        ? "bg-destructive/10 hover:bg-destructive/15"
                        : "hover:bg-muted/30"
                    }`}
                  >
                    <td className="p-3 text-muted-foreground">{i + 1}</td>
                    <td className="p-3 font-medium">{dd}.{mm}.{year}</td>
                    <td className={`p-3 ${isWeekend ? "text-destructive font-medium" : "text-muted-foreground"}`}>
                      {DAYS_SHORT[dayIndex]}
                    </td>
                    <td className="p-2">
                      <Input
                        className="w-20 mx-auto text-center h-8"
                        value={h === 0 ? "" : String(h)}
                        placeholder="0"
                        onChange={(e) => handleHourChange(i, e.target.value)}
                        inputMode="numeric"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* History */}
      <div className="rounded-lg border bg-card shadow-sm">
        <div className="p-4 border-b">
          <h2 className="font-semibold text-foreground">Sačuvani meseci</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Pregled svih sačuvanih unosa</p>
        </div>
        {history.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            Još uvek nema sačuvanih meseci.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/60">
                <th className="text-left p-3 font-semibold text-muted-foreground">Mesec</th>
                <th className="text-right p-3 font-semibold text-muted-foreground">Sati</th>
                <th className="text-right p-3 font-semibold text-muted-foreground">Zarada</th>
                <th className="w-12"></th>
              </tr>
            </thead>
            <tbody>
              {history.map((e) => (
                <tr key={e.id} className="border-t hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-medium">{MONTHS[e.month]} {e.year}</td>
                  <td className="p-3 text-right">{e.totalHours}h</td>
                  <td className="p-3 text-right font-semibold">
                    {formatNumber(e.totalEarnings)} <span className="text-xs text-muted-foreground">RSD</span>
                  </td>
                  <td className="p-2 text-right">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDeleteHistory(e.id)}
                      className="h-8 w-8 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
