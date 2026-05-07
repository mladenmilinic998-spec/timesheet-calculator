import TimesheetCalculator from "@/components/TimesheetCalculator";
import calculatorLogo from "@/assets/calculator-logo.png";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto flex items-center gap-3 px-4 py-3">
          <div className="relative">
            <img
              src={calculatorLogo}
              alt="Timesheet Calculator"
              width={44}
              height={44}
              className="rounded-lg shadow-md ring-1 ring-border/50"
            />
            <div className="absolute inset-0 rounded-lg shadow-[0_0_12px_hsl(var(--primary)/0.15)]" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground leading-tight">
              Evidencija radnih sati
            </h1>
            <p className="text-xs text-muted-foreground">
              Timesheet kalkulator
            </p>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 py-6">
        <TimesheetCalculator />
      </main>

      {/* Footer */}
      <footer className="border-t py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Timesheet Calculator
      </footer>
    </div>
  );
};

export default Index;
